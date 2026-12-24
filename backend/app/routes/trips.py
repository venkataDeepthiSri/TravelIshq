
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.entities import Trip, User, Destination
from app.schemas.trip import TripCreate, TripUpdate, TripResponse
from app.utils.dependencies import get_current_user

router = APIRouter(prefix="/trips", tags=["Trips"])


# 1. Create a trip
@router.post("/", response_model=TripResponse)
def create_trip(
    trip: TripCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    destination = db.query(Destination).filter(
        Destination.id == trip.destination_id
    ).first()

    if not destination:
        raise HTTPException(status_code=404, detail="Destination not found")

    if trip.number_of_travellers < 1:
        raise HTTPException(
            status_code=400,
            detail="Number of travellers must be at least 1"
        )

    if trip.start_date and trip.end_date:
        if trip.end_date < trip.start_date:
            raise HTTPException(
                status_code=400,
                detail="End date cannot be before start date"
            )

    new_trip = Trip(
        **trip.model_dump(),
        user_id=current_user.id
    )

    db.add(new_trip)
    db.commit()
    db.refresh(new_trip)

    return new_trip


# 2. Get all trips belonging to the logged-in user
@router.get("/", response_model=list[TripResponse])
def get_all_trips(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return db.query(Trip).filter(
        Trip.user_id == current_user.id
    ).all()


# 3. Get trips by authenticated user
@router.get("/user/me", response_model=list[TripResponse])
def get_user_trips(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return db.query(Trip).filter(
        Trip.user_id == current_user.id
    ).all()


# 4. Get trip by ID
@router.get("/{trip_id}", response_model=TripResponse)
def get_trip(
    trip_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    trip = db.query(Trip).filter(
        Trip.id == trip_id,
        Trip.user_id == current_user.id
    ).first()

    if not trip:
        raise HTTPException(
            status_code=404,
            detail="Trip not found"
        )

    return trip


# 5. Update trip
@router.put("/{trip_id}", response_model=TripResponse)
def update_trip(
    trip_id: int,
    trip_data: TripUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    trip = db.query(Trip).filter(
        Trip.id == trip_id,
        Trip.user_id == current_user.id
    ).first()

    if not trip:
        raise HTTPException(
            status_code=404,
            detail="Trip not found"
        )

    update_data = trip_data.model_dump(exclude_unset=True)

    if "destination_id" in update_data:
        destination = db.query(Destination).filter(
            Destination.id == update_data["destination_id"]
        ).first()

        if not destination:
            raise HTTPException(
                status_code=404,
                detail="Destination not found"
            )

    new_start = update_data.get("start_date", trip.start_date)
    new_end = update_data.get("end_date", trip.end_date)

    if new_start and new_end and new_end < new_start:
        raise HTTPException(
            status_code=400,
            detail="End date cannot be before start date"
        )

    travellers = update_data.get(
        "number_of_travellers",
        trip.number_of_travellers
    )

    if travellers is not None and travellers < 1:
        raise HTTPException(
            status_code=400,
            detail="Number of travellers must be at least 1"
        )

    for key, value in update_data.items():
        setattr(trip, key, value)

    db.commit()
    db.refresh(trip)

    return trip


# 6. Delete trip
@router.delete("/{trip_id}")
def delete_trip(
    trip_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    trip = db.query(Trip).filter(
        Trip.id == trip_id,
        Trip.user_id == current_user.id
    ).first()

    if not trip:
        raise HTTPException(
            status_code=404,
            detail="Trip not found"
        )

    db.delete(trip)
    db.commit()

    return {"message": "Trip deleted successfully"}
