
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.entities import (
    User,
    Trip,
    Destination,
    Itinerary,
    Booking,
    TripExpense
)
from app.utils.dependencies import get_current_user


router = APIRouter(
    prefix="/dashboard",
    tags=["Trip Dashboard"]
)


# 1. Get all trips for the logged-in user
@router.get("/my-trips")
def get_my_trip_dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    trips = db.query(Trip).filter(
        Trip.user_id == current_user.id
    ).order_by(Trip.start_date.desc()).all()

    result = []

    for trip in trips:
        destination = db.query(Destination).filter(
            Destination.id == trip.destination_id
        ).first()

        itinerary_count = db.query(Itinerary).filter(
            Itinerary.trip_id == trip.id
        ).count()

        bookings = db.query(Booking).filter(
            Booking.trip_id == trip.id
        ).all()

        expenses = db.query(TripExpense).filter(
            TripExpense.trip_id == trip.id
        ).all()

        actual_expenses = sum(
            float(expense.amount or 0)
            for expense in expenses
        )

        result.append({
            "trip_id": trip.id,
            "trip_name": trip.trip_name,
            "destination": (
                destination.name if destination else None
            ),
            "start_date": trip.start_date,
            "end_date": trip.end_date,
            "number_of_travellers": trip.number_of_travellers,
            "total_budget": float(trip.total_budget or 0),
            "interests": trip.interests,
            "itinerary_activity_count": itinerary_count,
            "booking_count": len(bookings),
            "actual_expenses": round(actual_expenses, 2),
            "remaining_budget_after_actual_expenses": round(
                float(trip.total_budget or 0) - actual_expenses,
                2
            )
        })

    return {
        "user_id": current_user.id,
        "total_trips": len(result),
        "trips": result
    }


# 2. Get complete dashboard for one trip
@router.get("/trips/{trip_id}")
def get_trip_dashboard(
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

    destination = db.query(Destination).filter(
        Destination.id == trip.destination_id
    ).first()

    itinerary = db.query(Itinerary).filter(
        Itinerary.trip_id == trip_id
    ).order_by(
        Itinerary.day_number,
        Itinerary.sequence_number
    ).all()

    bookings = db.query(Booking).filter(
        Booking.trip_id == trip_id
    ).order_by(Booking.created_at.desc()).all()

    expenses = db.query(TripExpense).filter(
        TripExpense.trip_id == trip_id
    ).order_by(TripExpense.expense_date.desc()).all()

    planned_itinerary_cost = sum(
        float(item.estimated_cost or 0)
        for item in itinerary
    )

    active_bookings = [
        booking for booking in bookings
        if booking.status != "cancelled"
    ]

    booking_total = sum(
        float(booking.total_amount or 0)
        for booking in active_bookings
    )

    actual_expenses = sum(
        float(expense.amount or 0)
        for expense in expenses
    )

    planned_budget = float(trip.total_budget or 0)

    return {
        "trip": {
            "id": trip.id,
            "trip_name": trip.trip_name,
            "destination": (
                destination.name if destination else None
            ),
            "start_date": trip.start_date,
            "end_date": trip.end_date,
            "number_of_travellers": trip.number_of_travellers,
            "total_budget": planned_budget,
            "interests": trip.interests
        },

        "itinerary": [
            {
                "id": item.id,
                "day_number": item.day_number,
                "activity_name": item.activity_name,
                "activity_type": item.activity_type,
                "description": item.description,
                "scheduled_time": item.scheduled_time,
                "estimated_cost": float(
                    item.estimated_cost or 0
                ),
                "address": item.address,
                "sequence_number": item.sequence_number
            }
            for item in itinerary
        ],

        "bookings": [
            {
                "id": booking.id,
                "booking_type": booking.booking_type,
                "booking_reference": booking.booking_reference,
                "booking_date": booking.booking_date,
                "start_date": booking.start_date,
                "end_date": booking.end_date,
                "number_of_people": booking.number_of_people,
                "total_amount": float(booking.total_amount),
                "status": booking.status
            }
            for booking in bookings
        ],

        "expenses": [
            {
                "id": expense.id,
                "category": expense.category,
                "description": expense.description,
                "amount": float(expense.amount),
                "expense_date": expense.expense_date
            }
            for expense in expenses
        ],

        "budget_summary": {
            "planned_budget": planned_budget,
            "itinerary_cost": round(
                planned_itinerary_cost, 2
            ),
            "active_booking_cost": round(
                booking_total, 2
            ),
            "actual_expenses": round(
                actual_expenses, 2
            ),
            "remaining_after_actual_expenses": round(
                planned_budget - actual_expenses, 2
            ),
            "within_budget_after_actual_expenses": (
                actual_expenses <= planned_budget
            )
        }
    }
