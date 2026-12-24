from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.entities import Restaurant, Destination

from app.schemas.restaurant import (
    RestaurantCreate,
    RestaurantUpdate,
    RestaurantResponse
)

from app.utils.dependencies import require_admin


router = APIRouter(prefix="/restaurants", tags=["Restaurants"])


# 1. Add a restaurant - ADMIN ONLY
@router.post(
    "/",
    response_model=RestaurantResponse,
    status_code=status.HTTP_201_CREATED
)
def create_restaurant(
    restaurant: RestaurantCreate,
    db: Session = Depends(get_db),
    current_admin=Depends(require_admin)
):
    destination = db.query(Destination).filter(
        Destination.id == restaurant.destination_id
    ).first()

    if not destination:
        raise HTTPException(
            status_code=404,
            detail="Destination not found"
        )

    new_restaurant = Restaurant(**restaurant.model_dump())

    db.add(new_restaurant)
    db.commit()
    db.refresh(new_restaurant)

    return new_restaurant


# 2. Get all restaurants - PUBLIC
@router.get("/", response_model=list[RestaurantResponse])
def get_restaurants(db: Session = Depends(get_db)):
    return db.query(Restaurant).all()


# 3. Get restaurants by destination - PUBLIC
@router.get(
    "/destination/{destination_id}",
    response_model=list[RestaurantResponse]
)
def get_restaurants_by_destination(
    destination_id: int,
    db: Session = Depends(get_db)
):
    destination = db.query(Destination).filter(
        Destination.id == destination_id
    ).first()

    if not destination:
        raise HTTPException(
            status_code=404,
            detail="Destination not found"
        )

    return db.query(Restaurant).filter(
        Restaurant.destination_id == destination_id
    ).all()


# 4. Get restaurant by ID - PUBLIC
@router.get("/{restaurant_id}", response_model=RestaurantResponse)
def get_restaurant(
    restaurant_id: int,
    db: Session = Depends(get_db)
):
    restaurant = db.query(Restaurant).filter(
        Restaurant.id == restaurant_id
    ).first()

    if not restaurant:
        raise HTTPException(
            status_code=404,
            detail="Restaurant not found"
        )

    return restaurant


# 5. Update restaurant - ADMIN ONLY
@router.put("/{restaurant_id}", response_model=RestaurantResponse)
def update_restaurant(
    restaurant_id: int,
    restaurant_data: RestaurantUpdate,
    db: Session = Depends(get_db),
    current_admin=Depends(require_admin)
):
    restaurant = db.query(Restaurant).filter(
        Restaurant.id == restaurant_id
    ).first()

    if not restaurant:
        raise HTTPException(
            status_code=404,
            detail="Restaurant not found"
        )

    update_data = restaurant_data.model_dump(exclude_unset=True)

    if (
        "name" in restaurant_data.model_fields_set
        and update_data["name"] is None
    ):
        raise HTTPException(
            status_code=400,
            detail="Name cannot be null"
        )

    if "destination_id" in update_data:
        if update_data["destination_id"] is None:
            raise HTTPException(
                status_code=400,
                detail="Destination ID cannot be null"
            )

        destination = db.query(Destination).filter(
            Destination.id == update_data["destination_id"]
        ).first()

        if not destination:
            raise HTTPException(
                status_code=404,
                detail="Destination not found"
            )

    for key, value in update_data.items():
        setattr(restaurant, key, value)

    db.commit()
    db.refresh(restaurant)

    return restaurant


# 6. Delete restaurant - ADMIN ONLY
@router.delete("/{restaurant_id}")
def delete_restaurant(
    restaurant_id: int,
    db: Session = Depends(get_db),
    current_admin=Depends(require_admin)
):
    restaurant = db.query(Restaurant).filter(
        Restaurant.id == restaurant_id
    ).first()

    if not restaurant:
        raise HTTPException(
            status_code=404,
            detail="Restaurant not found"
        )

    db.delete(restaurant)
    db.commit()

    return {"message": "Restaurant deleted successfully"}
