
from datetime import date

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.entities import (
    Hotel,
    Transport,
    Destination,
    Restaurant,
    Attraction
)
from app.schemas.estimate import TripEstimateRequest


router = APIRouter(
    prefix="/estimates",
    tags=["Trip Cost Estimation"]
)


@router.post("/trip")
def estimate_trip_cost(
    estimate: TripEstimateRequest,
    db: Session = Depends(get_db)
):
    # Validate dates
    if estimate.end_date <= estimate.start_date:
        raise HTTPException(
            status_code=400,
            detail="End date must be after start date"
        )

    # Validate destination
    destination = db.query(Destination).filter(
        Destination.id == estimate.destination_id
    ).first()

    if not destination:
        raise HTTPException(
            status_code=404,
            detail="Destination not found"
        )

    # Validate selected hotel
    hotel = db.query(Hotel).filter(
        Hotel.id == estimate.hotel_id,
        Hotel.destination_id == estimate.destination_id
    ).first()

    if not hotel:
        raise HTTPException(
            status_code=404,
            detail="Hotel not found for this destination"
        )

    # Validate selected transport
    transport = db.query(Transport).filter(
        Transport.id == estimate.transport_id,
        Transport.destination_id == estimate.destination_id
    ).first()

    if not transport:
        raise HTTPException(
            status_code=404,
            detail="Transport not found for this destination"
        )
    
    # Validate selected restaurant, if provided
    restaurant = None

    if estimate.restaurant_id is not None:
        restaurant = db.query(Restaurant).filter(
            Restaurant.id == estimate.restaurant_id,
            Restaurant.destination_id == estimate.destination_id
        ).first()

        if not restaurant:
            raise HTTPException(
                status_code=404,
                detail="Restaurant not found for this destination"
            )

    # Validate selected attractions
    attractions = []

    if estimate.attraction_ids:
        if len(set(estimate.attraction_ids)) != len(
            estimate.attraction_ids
        ):
            raise HTTPException(
                status_code=400,
                detail="Duplicate attraction IDs are not allowed"
            )

        attractions = db.query(Attraction).filter(
            Attraction.id.in_(estimate.attraction_ids),
            Attraction.destination_id == estimate.destination_id
        ).all()

        if len(attractions) != len(estimate.attraction_ids):
            raise HTTPException(
                status_code=404,
                detail="One or more attractions were not found for this destination"
            )


    # Calculate number of nights
    number_of_nights = (
        estimate.end_date - estimate.start_date
    ).days

    # Calculate accommodation cost (one room)
    accommodation_cost = (
        float(hotel.price_per_night or 0)
        * number_of_nights
    )

    # Use the listed transport estimate
    transport_cost = float(
        transport.estimated_cost or 0
    )
    
    # Calculate food cost
    number_of_days = number_of_nights + 1

    food_cost = 0

    if restaurant:
        food_cost = (
            float(restaurant.average_cost or 0)
            * estimate.number_of_travellers
            * estimate.meals_per_day
            * number_of_days
        )

    # Calculate sightseeing cost
    sightseeing_cost = sum(
        float(attraction.entry_fee or 0)
        * estimate.number_of_travellers
        for attraction in attractions
    )

    # Calculate complete estimated cost
    total_estimated_cost = (
        accommodation_cost
        + transport_cost
        + food_cost
        + sightseeing_cost
    )


    total_estimated_cost = (
        accommodation_cost + transport_cost
    )

    budget = estimate.total_budget

    remaining_budget = (
        float(budget) - total_estimated_cost
        if budget is not None else None
    )

    return {
        "destination": destination.name,
        "travel_dates": {
            "start_date": estimate.start_date,
            "end_date": estimate.end_date,
            "number_of_nights": number_of_nights,
            "number_of_travellers": estimate.number_of_travellers
        },
        "selected_hotel": {
            "hotel_id": hotel.id,
            "hotel_name": hotel.name,
            "price_per_night": float(
                hotel.price_per_night or 0
            ),
            "number_of_rooms": 1,
            "accommodation_cost": accommodation_cost
        },
        "selected_transport": {
            "transport_id": transport.id,
            "provider": transport.provider,
            "transport_type": transport.transport_type,
            "estimated_cost": transport_cost
        },
        "selected_restaurant": (
    {
        "restaurant_id": restaurant.id,
        "restaurant_name": restaurant.name,
        "average_cost_per_person": float(
            restaurant.average_cost or 0
        ),
        "meals_per_day": estimate.meals_per_day,
        "food_cost": food_cost
    }
    if restaurant else None
),

"selected_attractions": [
    {
        "attraction_id": attraction.id,
        "attraction_name": attraction.name,
        "entry_fee_per_person": float(
            attraction.entry_fee or 0
        )
    }
    for attraction in attractions
],
        "cost_summary": {
            "accommodation_cost": accommodation_cost,
            "transport_cost": transport_cost,
            "total_estimated_cost": total_estimated_cost,
            "food_cost": food_cost,
"sightseeing_cost": sightseeing_cost,
            "planned_budget": (
                float(budget) if budget is not None else None
            ),
            "remaining_budget": remaining_budget,
            "within_budget": (
                total_estimated_cost <= float(budget)
                if budget is not None else None
            )
        }
    }
