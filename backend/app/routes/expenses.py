from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database import get_db
from app.models.entities import (
    TripExpense,
    Trip,
    User,
    Itinerary,
    Booking
)
from app.schemas.expense import (
    ExpenseCreate,
    ExpenseUpdate,
    ExpenseResponse
)
from app.utils.dependencies import get_current_user

router = APIRouter(prefix="/expenses", tags=["Expenses"])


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


# Helper: Verify expense ownership
def get_user_expense(expense_id: int, user_id: int, db: Session):
    expense = db.query(TripExpense).join(
        Trip, TripExpense.trip_id == Trip.id
    ).filter(
        TripExpense.id == expense_id,
        Trip.user_id == user_id
    ).first()

    if not expense:
        raise HTTPException(
            status_code=404,
            detail="Expense not found"
        )

    return expense


# 1. Add an expense
@router.post(
    "/",
    response_model=ExpenseResponse,
    status_code=status.HTTP_201_CREATED
)
def create_expense(
    expense: ExpenseCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    get_user_trip(expense.trip_id, current_user.id, db)

    if expense.amount <= 0:
        raise HTTPException(
            status_code=400,
            detail="Amount must be greater than zero"
        )

    new_expense = TripExpense(**expense.model_dump())

    db.add(new_expense)
    db.commit()
    db.refresh(new_expense)

    return new_expense


# 2. Get all expenses belonging to current user
@router.get("/", response_model=list[ExpenseResponse])
def get_all_expenses(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return db.query(TripExpense).join(
        Trip, TripExpense.trip_id == Trip.id
    ).filter(
        Trip.user_id == current_user.id
    ).all()


# 3. Get expenses by trip
@router.get("/trip/{trip_id}", response_model=list[ExpenseResponse])
def get_trip_expenses(
    trip_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    get_user_trip(trip_id, current_user.id, db)

    return db.query(TripExpense).filter(
        TripExpense.trip_id == trip_id
    ).all()


# 4. Get budget summary for a trip
@router.get("/trip/{trip_id}/summary")
def get_budget_summary(
    trip_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    trip = get_user_trip(trip_id, current_user.id, db)

    total_expenses = db.query(
        func.coalesce(func.sum(TripExpense.amount), 0)
    ).filter(
        TripExpense.trip_id == trip_id
    ).scalar()

    planned_budget = trip.total_budget or 0
    remaining_budget = planned_budget - total_expenses

    return {
        "trip_id": trip_id,
        "planned_budget": planned_budget,
        "total_expenses": float(total_expenses),
        "remaining_budget": remaining_budget,
        "within_budget": total_expenses <= planned_budget
    }

# 4A. Comprehensive trip budget dashboard
@router.get("/trip/{trip_id}/budget")
def get_comprehensive_budget(
    trip_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    trip = get_user_trip(trip_id, current_user.id, db)

    planned_budget = float(trip.total_budget or 0)

    # 1. Calculate planned itinerary costs
    itinerary_items = db.query(Itinerary).filter(
        Itinerary.trip_id == trip_id
    ).all()

    itinerary_cost = sum(
        float(item.estimated_cost or 0)
        for item in itinerary_items
    )

    itinerary_breakdown = {}

    for item in itinerary_items:
        category = item.activity_type or "Other"

        itinerary_breakdown[category] = (
            itinerary_breakdown.get(category, 0)
            + float(item.estimated_cost or 0)
        )

    # 2. Calculate active hotel and transport bookings
    bookings = db.query(Booking).filter(
        Booking.trip_id == trip_id,
        Booking.status != "cancelled"
    ).all()

    booking_breakdown = {
        "hotel": 0.0,
        "transport": 0.0,
        "attraction": 0.0
    }

    for booking in bookings:
        booking_type = booking.booking_type.lower()

        if booking_type in booking_breakdown:
            booking_breakdown[booking_type] += float(
                booking.total_amount or 0
            )

    hotel_transport_cost = (
        booking_breakdown["hotel"]
        + booking_breakdown["transport"]
    )

    # Attraction bookings are shown separately to avoid
    # double-counting attraction costs already in the itinerary.
    projected_cost = itinerary_cost + hotel_transport_cost

    # 3. Calculate actual recorded expenses
    expenses = db.query(TripExpense).filter(
        TripExpense.trip_id == trip_id
    ).all()

    actual_expenses = sum(
        float(expense.amount or 0)
        for expense in expenses
    )

    expense_breakdown = {}

    for expense in expenses:
        category = expense.category or "Other"

        expense_breakdown[category] = (
            expense_breakdown.get(category, 0)
            + float(expense.amount or 0)
        )

    # 4. Calculate budget balances
    remaining_after_plans = planned_budget - projected_cost
    remaining_after_actual = planned_budget - actual_expenses

    
    # 5. Calculate budget utilization and alerts
    budget_utilization = (
        (projected_cost / planned_budget) * 100
        if planned_budget > 0 else 0
    )

    budget_alerts = []

    if planned_budget <= 0:
        budget_status = "budget_not_set"
        budget_alerts.append("Please set a trip budget.")

    elif projected_cost > planned_budget:
        budget_status = "over_budget"
        budget_alerts.append(
            "Your projected trip cost exceeds your budget."
        )

    elif budget_utilization >= 80:
        budget_status = "warning"
        budget_alerts.append(
            "You have used at least 80% of your planned budget."
        )

    else:
        budget_status = "healthy"

    # 6. Calculate daily planned itinerary costs
    daily_breakdown = {}

    for item in itinerary_items:
        day = str(item.day_number)

        daily_breakdown[day] = (
            daily_breakdown.get(day, 0)
            + float(item.estimated_cost or 0)
        )

    daily_breakdown = {
        f"day_{day}": round(amount, 2)
        for day, amount in sorted(
            daily_breakdown.items(),
            key=lambda entry: int(entry[0])
        )
    }


    return {
        "trip_id": trip_id,
        "trip_name": trip.trip_name,
        "planned_budget": planned_budget,

        "planned_costs": {
            "itinerary_cost": round(itinerary_cost, 2),
            "hotel_booking_cost": round(
                booking_breakdown["hotel"], 2
            ),
            "transport_booking_cost": round(
                booking_breakdown["transport"], 2
            ),
            "projected_total": round(projected_cost, 2)
        },

        "itinerary_breakdown": {
            key: round(value, 2)
            for key, value in itinerary_breakdown.items()
        },

        "booking_breakdown": {
            key: round(value, 2)
            for key, value in booking_breakdown.items()
        },

        "actual_expenses": round(actual_expenses, 2),

        "expense_breakdown": {
            key: round(value, 2)
            for key, value in expense_breakdown.items()
        },

        "remaining_after_plans": round(
            remaining_after_plans, 2
        ),

        "remaining_after_actual_expenses": round(
            remaining_after_actual, 2
        ),
                "budget_utilization_percentage": round(
            budget_utilization, 2
        ),

        "budget_status": budget_status,

        "budget_alerts": budget_alerts,

        "daily_breakdown": daily_breakdown,

        "within_budget": projected_cost <= planned_budget
    }


# 5. Get expense by ID
@router.get("/{expense_id}", response_model=ExpenseResponse)
def get_expense(
    expense_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return get_user_expense(expense_id, current_user.id, db)


# 6. Update expense
@router.put("/{expense_id}", response_model=ExpenseResponse)
def update_expense(
    expense_id: int,
    expense_data: ExpenseUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    expense = get_user_expense(
        expense_id,
        current_user.id,
        db
    )

    update_data = expense_data.model_dump(exclude_unset=True)

    if (
        "category" in expense_data.model_fields_set
        and update_data["category"] is None
    ):
        raise HTTPException(
            status_code=400,
            detail="Category cannot be null"
        )

    if "trip_id" in update_data:
        if update_data["trip_id"] is None:
            raise HTTPException(
                status_code=400,
                detail="Trip ID cannot be null"
            )

        get_user_trip(
            update_data["trip_id"],
            current_user.id,
            db
        )

    new_amount = update_data.get("amount", expense.amount)

    if new_amount is None or new_amount <= 0:
        raise HTTPException(
            status_code=400,
            detail="Amount must be greater than zero"
        )

    for key, value in update_data.items():
        setattr(expense, key, value)

    db.commit()
    db.refresh(expense)

    return expense


# 7. Delete expense
@router.delete("/{expense_id}")
def delete_expense(
    expense_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    expense = get_user_expense(
        expense_id,
        current_user.id,
        db
    )

    db.delete(expense)
    db.commit()

    return {"message": "Expense deleted successfully"}
