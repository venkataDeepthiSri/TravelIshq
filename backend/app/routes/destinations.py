from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from app.database import get_db
from app import models
from app.schemas.destination import (
    DestinationCreate,
    DestinationUpdate,
    DestinationResponse
)
from app.utils.dependencies import require_admin


router = APIRouter(
    prefix="/destinations",
    tags=["Destinations"]
)


# 1. Create destination - ADMIN ONLY
@router.post(
    "/",
    response_model=DestinationResponse,
    status_code=status.HTTP_201_CREATED
)
def create_destination(
    destination: DestinationCreate,
    db: Session = Depends(get_db),
    current_admin=Depends(require_admin)
):
    new_destination = models.Destination(
        **destination.model_dump()
    )

    db.add(new_destination)
    try:
        db.commit()
    except IntegrityError as error:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Destination slug already exists"
        ) from error

    db.refresh(new_destination)

    return new_destination


# 2. Get all destinations - PUBLIC
@router.get("/", response_model=list[DestinationResponse])
def get_destinations(db: Session = Depends(get_db)):
    return db.query(models.Destination).all()


# 3. Get destination by ID - PUBLIC
@router.get("/{destination_id}", response_model=DestinationResponse)
def get_destination(
    destination_id: int,
    db: Session = Depends(get_db)
):
    destination = db.query(models.Destination).filter(
        models.Destination.id == destination_id
    ).first()

    if not destination:
        raise HTTPException(
            status_code=404,
            detail="Destination not found"
        )

    return destination


# 4. Update destination - ADMIN ONLY
@router.put("/{destination_id}", response_model=DestinationResponse)
def update_destination(
    destination_id: int,
    updated_data: DestinationUpdate,
    db: Session = Depends(get_db),
    current_admin=Depends(require_admin)
):
    destination = db.query(models.Destination).filter(
        models.Destination.id == destination_id
    ).first()

    if not destination:
        raise HTTPException(
            status_code=404,
            detail="Destination not found"
        )

    data = updated_data.model_dump(exclude_unset=True)

    for field_name in ("slug", "name", "city"):
        if (
            field_name in updated_data.model_fields_set
            and data[field_name] is None
        ):
            raise HTTPException(
                status_code=400,
                detail=f"{field_name.replace('_', ' ').title()} cannot be null"
            )

    for key, value in data.items():
        setattr(destination, key, value)

    try:
        db.commit()
    except IntegrityError as error:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Destination slug already exists"
        ) from error

    db.refresh(destination)

    return destination


# 5. Delete destination - ADMIN ONLY
@router.delete("/{destination_id}")
def delete_destination(
    destination_id: int,
    db: Session = Depends(get_db),
    current_admin=Depends(require_admin)
):
    destination = db.query(models.Destination).filter(
        models.Destination.id == destination_id
    ).first()

    if not destination:
        raise HTTPException(
            status_code=404,
            detail="Destination not found"
        )

    trip_ids = [
        trip.id for trip in db.query(models.Trip).filter(
            models.Trip.destination_id == destination.id
        ).all()
    ]

    if trip_ids:
        db.query(models.Booking).filter(
            models.Booking.trip_id.in_(trip_ids)
        ).delete(synchronize_session=False)
        db.query(models.TripExpense).filter(
            models.TripExpense.trip_id.in_(trip_ids)
        ).delete(synchronize_session=False)
        db.query(models.Itinerary).filter(
            models.Itinerary.trip_id.in_(trip_ids)
        ).delete(synchronize_session=False)
        db.query(models.Trip).filter(
            models.Trip.id.in_(trip_ids)
        ).delete(synchronize_session=False)

    db.query(models.Attraction).filter(
        models.Attraction.destination_id == destination.id
    ).delete(synchronize_session=False)
    db.query(models.Hotel).filter(
        models.Hotel.destination_id == destination.id
    ).delete(synchronize_session=False)
    db.query(models.Restaurant).filter(
        models.Restaurant.destination_id == destination.id
    ).delete(synchronize_session=False)
    db.query(models.Transport).filter(
        models.Transport.destination_id == destination.id
    ).delete(synchronize_session=False)

    db.delete(destination)
    db.commit()

    return {"message": "Destination deleted successfully"}
