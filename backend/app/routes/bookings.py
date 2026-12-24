from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from secrets import token_hex
from app.database import get_db
from app.models.entities import ( Booking, Trip, Hotel, Transport, Attraction )
from app.schemas.booking import ( BookingCreate, BookingUpdate, BookingResponse )
from app.utils.dependencies import get_current_user
from app.models.entities import User


router = APIRouter(prefix="/bookings", tags=["Bookings"])


# Check whether the trip belongs to the logged-in customer
def get_user_trip(trip_id: int, user_id: int, db: Session):
    trip = db.query(Trip).filter(Trip.id == trip_id, Trip.user_id == user_id).first()
    if not trip:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Trip not found")
    return trip


# Validate the selected hotel, transport or attraction
def validate_booking_item(booking_type: str, item_id: int, destination_id: int, db: Session):
    item_models = {"hotel": Hotel, "transport": Transport, "attraction": Attraction}
    model = item_models.get(booking_type.lower())
    if not model:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid booking type")
    item = db.query(model).filter(model.id == item_id, model.destination_id == destination_id).first()
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Selected item not found for this destination")
    return item


# 1. Create a booking
@router.post(
    "/",
    response_model=BookingResponse,
    status_code=status.HTTP_201_CREATED
)
def create_booking(
    booking_data: BookingCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    trip = get_user_trip(
        booking_data.trip_id,
        current_user.id,
        db
    )

    booking_type = booking_data.booking_type.lower()

    validate_booking_item(
        booking_type,
        booking_data.item_id,
        trip.destination_id,
        db
    )

    if booking_type == "hotel":
        if not booking_data.start_date or not booking_data.end_date:
            raise HTTPException(
                status_code=400,
                detail="Hotel bookings require check-in and check-out dates"
            )

    if booking_type in ["transport", "attraction"]:
        if not booking_data.start_date:
            raise HTTPException(
                status_code=400,
                detail="A booking start date is required"
            )

    if (
        booking_data.start_date
        and booking_data.end_date
        and booking_data.start_date > booking_data.end_date
    ):
        raise HTTPException(
            status_code=400,
            detail="End date cannot be before start date"
        )

    if trip.start_date and booking_data.start_date:
        if booking_data.start_date < trip.start_date:
            raise HTTPException(
                status_code=400,
                detail="Booking start date is before the trip"
            )

    if trip.end_date and booking_data.end_date:
        if booking_data.end_date > trip.end_date:
            raise HTTPException(
                status_code=400,
                detail="Booking end date is after the trip"
            )

    if trip.end_date and booking_data.start_date:
        if booking_data.start_date > trip.end_date:
            raise HTTPException(
                status_code=400,
                detail="Booking start date is after the trip"
            )

    new_booking = Booking(
        trip_id=booking_data.trip_id,
        booking_type=booking_type,
        item_id=booking_data.item_id,
        booking_reference="TSQ-" + token_hex(4).upper(),
        booking_date=booking_data.booking_date,
        start_date=booking_data.start_date,
        end_date=booking_data.end_date,
        number_of_people=booking_data.number_of_people,
        total_amount=booking_data.total_amount,
        status="pending"
    )

    db.add(new_booking)
    db.commit()
    db.refresh(new_booking)

    return new_booking


# 2. Get all bookings of the logged-in customer
@router.get("/my", response_model=list[BookingResponse])
def get_my_bookings(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    bookings = (
        db.query(Booking)
        .join(Trip, Booking.trip_id == Trip.id)
        .filter(Trip.user_id == current_user.id)
        .order_by(Booking.created_at.desc())
        .all()
    )

    return bookings


# 3. Get bookings for a particular trip
@router.get("/trip/{trip_id}", response_model=list[BookingResponse])
def get_trip_bookings(
    trip_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    get_user_trip(trip_id, current_user.id, db)

    return db.query(Booking).filter(
        Booking.trip_id == trip_id
    ).all()


# 4. Get a booking by ID
@router.get("/{booking_id}", response_model=BookingResponse)
def get_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    booking = (
        db.query(Booking)
        .join(Trip, Booking.trip_id == Trip.id)
        .filter(
            Booking.id == booking_id,
            Trip.user_id == current_user.id
        )
        .first()
    )

    if not booking:
        raise HTTPException(
            status_code=404,
            detail="Booking not found"
        )

    return booking


# 5. Update booking details
@router.put("/{booking_id}", response_model=BookingResponse)
def update_booking(
    booking_id: int,
    booking_data: BookingUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    booking = (
        db.query(Booking)
        .join(Trip, Booking.trip_id == Trip.id)
        .filter(
            Booking.id == booking_id,
            Trip.user_id == current_user.id
        )
        .first()
    )

    if not booking:
        raise HTTPException(
            status_code=404,
            detail="Booking not found"
        )

    if "status" in booking_data.model_fields_set:
        raise HTTPException(
            status_code=400,
            detail="Use the cancellation endpoint to cancel a booking"
        )

    if booking.status == "cancelled":
        raise HTTPException(
            status_code=400,
            detail="Cancelled bookings cannot be updated"
        )

    update_data = booking_data.model_dump(
        exclude_unset=True,
        exclude_none=True
    )

    booking_start = update_data.get("start_date", booking.start_date)
    booking_end = update_data.get("end_date", booking.end_date)

    if booking_start and booking_end and booking_start > booking_end:
        raise HTTPException(
            status_code=400,
            detail="End date cannot be before start date"
        )

    trip = db.query(Trip).filter(
        Trip.id == booking.trip_id
    ).first()

    if trip.start_date and booking_start:
        if booking_start < trip.start_date:
            raise HTTPException(
                status_code=400,
                detail="Booking start date is before the trip"
            )

    if trip.end_date and booking_end:
        if booking_end > trip.end_date:
            raise HTTPException(
                status_code=400,
                detail="Booking end date is after the trip"
            )

    if trip.end_date and booking_start:
        if booking_start > trip.end_date:
            raise HTTPException(
                status_code=400,
                detail="Booking start date is after the trip"
            )

    for key, value in update_data.items():
        setattr(booking, key, value)

    db.commit()
    db.refresh(booking)

    return booking


# 6. Cancel a booking
@router.patch("/{booking_id}/cancel", response_model=BookingResponse)
def cancel_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    booking = (
        db.query(Booking)
        .join(Trip, Booking.trip_id == Trip.id)
        .filter(
            Booking.id == booking_id,
            Trip.user_id == current_user.id
        )
        .first()
    )

    if not booking:
        raise HTTPException(
            status_code=404,
            detail="Booking not found"
        )

    if booking.status == "cancelled":
        raise HTTPException(
            status_code=400,
            detail="Booking is already cancelled"
        )

    booking.status = "cancelled"

    db.commit()
    db.refresh(booking)

    return booking