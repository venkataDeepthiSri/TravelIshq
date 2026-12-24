from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.entities import Hotel, Destination
from fastapi import APIRouter, Depends, HTTPException, Query
from app.schemas.hotel import (
    HotelCreate,
    HotelUpdate,
    HotelResponse
)

from app.utils.dependencies import require_admin


router = APIRouter(
    prefix="/hotels",
    tags=["Hotels"]
)


# 1. Create hotel - ADMIN ONLY
@router.post(
    "/",
    response_model=HotelResponse,
    status_code=status.HTTP_201_CREATED
)
def create_hotel(
    hotel: HotelCreate,
    db: Session = Depends(get_db),
    current_admin=Depends(require_admin)
):
    destination = db.query(Destination).filter(
        Destination.id == hotel.destination_id
    ).first()

    if not destination:
        raise HTTPException(
            status_code=404,
            detail="Destination not found"
        )

    new_hotel = Hotel(**hotel.model_dump())

    db.add(new_hotel)
    db.commit()
    db.refresh(new_hotel)

    return new_hotel


# 2. Get all hotels - PUBLIC
@router.get("/", response_model=list[HotelResponse])
def get_hotels(db: Session = Depends(get_db)):
    return db.query(Hotel).all()

# 3. Recommend hotels based on user preferences - PUBLIC
@router.get(
    "/recommendations/{destination_id}",
    response_model=list[HotelResponse]
)
def recommend_hotels(
    destination_id: int,
    min_price: float = Query(default=0, ge=0),
    max_price: float = Query(default=None, ge=0),
    min_rating: float = Query(default=None, ge=0, le=5),
    amenities: str = None,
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

    query = db.query(Hotel).filter(
        Hotel.destination_id == destination_id,
        Hotel.price_per_night >= min_price
    )

    if max_price is not None:
        query = query.filter(
            Hotel.price_per_night <= max_price
        )

    if min_rating is not None:
        query = query.filter(
            Hotel.rating >= min_rating
        )

    if amenities:
        query = query.filter(
            Hotel.amenities.ilike(f"%{amenities}%")
        )

    return query.order_by(
        Hotel.rating.desc(),
        Hotel.price_per_night.asc()
    ).all()


# 3. Get hotel by ID - PUBLIC
@router.get("/{hotel_id}", response_model=HotelResponse)
def get_hotel(
    hotel_id: int,
    db: Session = Depends(get_db)
):
    hotel = db.query(Hotel).filter(
        Hotel.id == hotel_id
    ).first()

    if not hotel:
        raise HTTPException(
            status_code=404,
            detail="Hotel not found"
        )

    return hotel


# 4. Get hotels by destination - PUBLIC
@router.get(
    "/destination/{destination_id}",
    response_model=list[HotelResponse]
)
def get_destination_hotels(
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

    return db.query(Hotel).filter(
        Hotel.destination_id == destination_id
    ).all()


# 5. Update hotel - ADMIN ONLY
@router.put("/{hotel_id}", response_model=HotelResponse)
def update_hotel(
    hotel_id: int,
    updated_data: HotelUpdate,
    db: Session = Depends(get_db),
    current_admin=Depends(require_admin)
):
    hotel = db.query(Hotel).filter(
        Hotel.id == hotel_id
    ).first()

    if not hotel:
        raise HTTPException(
            status_code=404,
            detail="Hotel not found"
        )

    data = updated_data.model_dump(exclude_unset=True)

    if (
        "name" in updated_data.model_fields_set
        and data["name"] is None
    ):
        raise HTTPException(
            status_code=400,
            detail="Name cannot be null"
        )

    if "destination_id" in data:
        if data["destination_id"] is None:
            raise HTTPException(
                status_code=400,
                detail="Destination ID cannot be null"
            )

        destination = db.query(Destination).filter(
            Destination.id == data["destination_id"]
        ).first()

        if not destination:
            raise HTTPException(
                status_code=404,
                detail="Destination not found"
            )

    for key, value in data.items():
        setattr(hotel, key, value)

    db.commit()
    db.refresh(hotel)

    return hotel


# 6. Delete hotel - ADMIN ONLY
@router.delete("/{hotel_id}")
def delete_hotel(
    hotel_id: int,
    db: Session = Depends(get_db),
    current_admin=Depends(require_admin)
):
    hotel = db.query(Hotel).filter(
        Hotel.id == hotel_id
    ).first()

    if not hotel:
        raise HTTPException(
            status_code=404,
            detail="Hotel not found"
        )

    db.delete(hotel)
    db.commit()

    return {
        "message": "Hotel deleted successfully"
    }
