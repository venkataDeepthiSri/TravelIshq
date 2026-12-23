
from datetime import datetime, time, timedelta

from sqlalchemy.orm import Session

from app.models.entities import Trip, Attraction, Restaurant, Itinerary


def generate_itinerary(trip: Trip, db: Session):
    if not trip.start_date or not trip.end_date:
        raise ValueError("Trip dates are required")

    total_days = (trip.end_date - trip.start_date).days + 1

    if total_days <= 0:
        raise ValueError("Invalid trip dates")

    existing_activities = db.query(Itinerary).filter(
        Itinerary.trip_id == trip.id
    ).count()

    if existing_activities:
        raise ValueError(
            "An itinerary already exists for this trip"
        )

    attractions = db.query(Attraction).filter(
        Attraction.destination_id == trip.destination_id
    ).all()

    if not attractions:
        raise ValueError("No attractions available")

    restaurants = db.query(Restaurant).filter(
        Restaurant.destination_id == trip.destination_id
    ).order_by(Restaurant.id).all()

    if not restaurants:
        raise ValueError("No restaurants available for this destination")

    interests = [
        item.strip().lower()
        for item in (trip.interests or "").split(",")
        if item.strip()
    ]

    def relevance(attraction):
        text = " ".join([
            attraction.name or "",
            attraction.category or "",
            attraction.description or ""
        ]).lower()

        return sum(1 for item in interests if item in text)

    attractions.sort(key=relevance, reverse=True)

    generated = []
    daily_attractions = {}
    day_number = 1
    next_available_time = time(9, 0)

    base_date = datetime(2000, 1, 1)

    # Schedule sightseeing attractions
    for attraction in attractions:

        visit_hours = attraction.estimated_visit_hours or 2

        if visit_hours <= 0:
            visit_hours = 2

        duration = timedelta(hours=visit_hours)

        opening_time = attraction.opening_time or time(9, 0)
        closing_time = attraction.closing_time

        while True:

            if day_number > total_days:
                raise ValueError(
                    "Not enough trip days for all attractions"
                )

            # Maximum two attractions per day
            if daily_attractions.get(day_number, 0) >= 2:
                day_number += 1
                next_available_time = time(9, 0)
                continue

            scheduled_time = max(
                next_available_time,
                opening_time
            )

            start = datetime.combine(
                base_date,
                scheduled_time
            )

            end = start + duration

            # Keep the lunch break free: 1 PM to 2 PM
            if start.time() < time(14, 0) and end.time() > time(13, 0):
                scheduled_time = max(
                    time(14, 0),
                    opening_time
                )

                start = datetime.combine(
                    base_date,
                    scheduled_time
                )

                end = start + duration

            # Avoid overlapping dinner at 7 PM
            if end.time() > time(19, 0):
                day_number += 1
                next_available_time = time(9, 0)
                continue

            # Respect attraction closing time
            if closing_time and end.time() > closing_time:
                day_number += 1
                next_available_time = time(9, 0)
                continue

            break

        travellers = trip.number_of_travellers or 1

        activity = Itinerary(
            trip_id=trip.id,
            day_number=day_number,
            activity_name=attraction.name,
            activity_type=attraction.category or "Attraction",
            description=attraction.description,
            scheduled_time=scheduled_time,
            estimated_cost=(attraction.entry_fee or 0) * travellers,
            address=attraction.address
        )

        generated.append(activity)

        daily_attractions[day_number] = (
            daily_attractions.get(day_number, 0) + 1
        )

        next_available_time = (
            end + timedelta(minutes=30)
        ).time()

    # Add lunch and dinner on sightseeing days
    
    # Schedule meals for every day of the trip
    for day in range(1, total_days + 1):

        lunch_restaurant = restaurants[
            (day - 1) % len(restaurants)
        ]

        dinner_restaurant = restaurants[
            day % len(restaurants)
        ]

        travellers = trip.number_of_travellers or 1

        meals = [
            (lunch_restaurant, "Lunch", time(13, 0)),
            (dinner_restaurant, "Dinner", time(19, 0))
        ]

        for restaurant, meal_name, meal_time in meals:

            generated.append(
                Itinerary(
                    trip_id=trip.id,
                    day_number=day,
                    activity_name=f"{meal_name} at {restaurant.name}",
                    activity_type="Restaurant",
                    description=(
                        f"{meal_name} - "
                        f"{restaurant.cuisine or 'Food'}"
                    ),
                    scheduled_time=meal_time,
                    estimated_cost=(
                        restaurant.average_cost or 0
                    ) * travellers,
                    address=restaurant.address
                )
            )

        # Add a flexible activity on days without sightseeing
        if daily_attractions.get(day, 0) == 0:

            generated.append(
                Itinerary(
                    trip_id=trip.id,
                    day_number=day,
                    activity_name="Free Time / Explore at Your Own Pace",
                    activity_type="Free Time",
                    description=(
                        "Flexible time for relaxation or "
                        "exploring nearby places."
                    ),
                    scheduled_time=time(10, 0),
                    estimated_cost=0,
                    address=None
                )
            )


    # Sort by day and time, then assign sequence numbers
    generated.sort(
        key=lambda item: (
            item.day_number,
            item.scheduled_time
        )
    )

    sequence_by_day = {}

    for activity in generated:
        day = activity.day_number

        sequence_by_day[day] = (
            sequence_by_day.get(day, 0) + 1
        )

        activity.sequence_number = sequence_by_day[day]

    db.add_all(generated)
    db.commit()

    for activity in generated:
        db.refresh(activity)

    return generated
