from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.services.itinerary_generator import generate_itinerary
from app.database import get_db
from app.models.entities import Itinerary, Trip, User
from app.schemas.itinerary import (
    ItineraryCreate,
    ItineraryUpdate,
    ItineraryResponse
)
from app.utils.dependencies import get_current_user

router = APIRouter(prefix="/itineraries", tags=["Itineraries"])


# Helper: Verify trip ownership
def get_user_trip(trip_id: int, user_id: int, db: Session):
    trip = db.query(Trip).filter(
        Trip.id == trip_id,
        Trip.user_id == user_id
    ).first()

    if not trip:
        raise HTTPException(
            status_code=404,
            detail="Trip not found"
        )

    return trip


# Helper: Verify itinerary ownership
def get_user_itinerary(itinerary_id: int, user_id: int, db: Session):
    itinerary = db.query(Itinerary).join(
        Trip, Itinerary.trip_id == Trip.id
    ).filter(
        Itinerary.id == itinerary_id,
        Trip.user_id == user_id
    ).first()

    if not itinerary:
        raise HTTPException(
            status_code=404,
            detail="Itinerary not found"
        )

    return itinerary


# 1. Create itinerary activity
@router.post(
    "/",
    response_model=ItineraryResponse,
    status_code=status.HTTP_201_CREATED
)
def create_itinerary(
    itinerary: ItineraryCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    trip = get_user_trip(
        itinerary.trip_id,
        current_user.id,
        db
    )

    if itinerary.day_number < 1:
        raise HTTPException(
            status_code=400,
            detail="Day number must be at least 1"
        )

    if itinerary.sequence_number < 1:
        raise HTTPException(
            status_code=400,
            detail="Sequence number must be at least 1"
        )

    if itinerary.estimated_cost < 0:
        raise HTTPException(
            status_code=400,
            detail="Estimated cost cannot be negative"
        )

    if trip.start_date and trip.end_date:
        trip_duration = (trip.end_date - trip.start_date).days + 1

        if itinerary.day_number > trip_duration:
            raise HTTPException(
                status_code=400,
                detail="Day number exceeds the trip duration"
            )

    new_itinerary = Itinerary(**itinerary.model_dump())

    db.add(new_itinerary)
    db.commit()
    db.refresh(new_itinerary)

    return new_itinerary


# 2. Get all itinerary activities belonging to current user
@router.get("/", response_model=list[ItineraryResponse])
def get_all_itineraries(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return db.query(Itinerary).join(
        Trip, Itinerary.trip_id == Trip.id
    ).filter(
        Trip.user_id == current_user.id
    ).order_by(
        Itinerary.trip_id,
        Itinerary.day_number,
        Itinerary.sequence_number
    ).all()


# 3. Get itinerary activities by trip
@router.get("/trip/{trip_id}", response_model=list[ItineraryResponse])
def get_itinerary_by_trip(
    trip_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    get_user_trip(trip_id, current_user.id, db)

    return db.query(Itinerary).filter(
        Itinerary.trip_id == trip_id
    ).order_by(
        Itinerary.day_number,
        Itinerary.sequence_number
    ).all()


# 4. Get itinerary by ID
@router.get("/{itinerary_id}", response_model=ItineraryResponse)
def get_itinerary(
    itinerary_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return get_user_itinerary(
        itinerary_id,
        current_user.id,
        db
    )


# 5. Update itinerary
@router.put("/{itinerary_id}", response_model=ItineraryResponse)
def update_itinerary(
    itinerary_id: int,
    itinerary_data: ItineraryUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    itinerary = get_user_itinerary(
        itinerary_id,
        current_user.id,
        db
    )

    update_data = itinerary_data.model_dump(exclude_unset=True)

    if (
        "activity_name" in itinerary_data.model_fields_set
        and update_data["activity_name"] is None
    ):
        raise HTTPException(
            status_code=400,
            detail="Activity name cannot be null"
        )

    if (
        "trip_id" in itinerary_data.model_fields_set
        and update_data["trip_id"] is None
    ):
        raise HTTPException(
            status_code=400,
            detail="Trip ID cannot be null"
        )

    new_trip_id = update_data.get("trip_id", itinerary.trip_id)

    trip = get_user_trip(
        new_trip_id,
        current_user.id,
        db
    )

    new_day = update_data.get(
        "day_number",
        itinerary.day_number
    )

    new_sequence = update_data.get(
        "sequence_number",
        itinerary.sequence_number
    )

    new_cost = update_data.get(
        "estimated_cost",
        itinerary.estimated_cost
    )

    if new_day is None or new_day < 1:
        raise HTTPException(
            status_code=400,
            detail="Day number must be at least 1"
        )

    if new_sequence is None or new_sequence < 1:
        raise HTTPException(
            status_code=400,
            detail="Sequence number must be at least 1"
        )

    if new_cost is not None and new_cost < 0:
        raise HTTPException(
            status_code=400,
            detail="Estimated cost cannot be negative"
        )

    if trip.start_date and trip.end_date:
        trip_duration = (trip.end_date - trip.start_date).days + 1

        if new_day > trip_duration:
            raise HTTPException(
                status_code=400,
                detail="Day number exceeds the trip duration"
            )

    for key, value in update_data.items():
        setattr(itinerary, key, value)

    db.commit()
    db.refresh(itinerary)

    return itinerary


# 6. Delete itinerary activity
@router.delete("/{itinerary_id}")
def delete_itinerary(
    itinerary_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    itinerary = get_user_itinerary(
        itinerary_id,
        current_user.id,
        db
    )

    db.delete(itinerary)
    db.commit()

    return {"message": "Itinerary deleted successfully"}


# 7. Generate itinerary automatically
@router.post(
    "/generate/{trip_id}",
    response_model=list[ItineraryResponse]
)
def generate_trip_itinerary(
    trip_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    trip = get_user_trip(
        trip_id,
        current_user.id,
        db
    )

    try:
        generated_activities = generate_itinerary(
            trip,
            db
        )

        return generated_activities

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )
