
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.entities import Attraction, Destination

from app.schemas.attraction import (
    AttractionCreate,
    AttractionUpdate,
    AttractionResponse
)

from app.utils.dependencies import require_admin


router = APIRouter(
    prefix="/attractions",
    tags=["Attractions"]
)


# 1. Create attraction - ADMIN ONLY
@router.post("/", response_model=AttractionResponse)
def create_attraction(
    attraction: AttractionCreate,
    db: Session = Depends(get_db),
    current_admin=Depends(require_admin)
):
    destination = db.query(Destination).filter(
        Destination.id == attraction.destination_id
    ).first()

    if not destination:
        raise HTTPException(
            status_code=404,
            detail="Destination not found"
        )

    new_attraction = Attraction(
        **attraction.model_dump()
    )

    db.add(new_attraction)
    db.commit()
    db.refresh(new_attraction)

    return new_attraction


# 2. Get all attractions - PUBLIC
@router.get("/", response_model=list[AttractionResponse])
def get_attractions(db: Session = Depends(get_db)):
    return db.query(Attraction).all()


# 3. Get attraction by ID - PUBLIC
@router.get("/{attraction_id}", response_model=AttractionResponse)
def get_attraction(
    attraction_id: int,
    db: Session = Depends(get_db)
):
    attraction = db.query(Attraction).filter(
        Attraction.id == attraction_id
    ).first()

    if not attraction:
        raise HTTPException(
            status_code=404,
            detail="Attraction not found"
        )

    return attraction


# 4. Get attractions by destination - PUBLIC
@router.get(
    "/destination/{destination_id}",
    response_model=list[AttractionResponse]
)
def get_destination_attractions(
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

    return db.query(Attraction).filter(
        Attraction.destination_id == destination_id
    ).all()


# 5. Update attraction - ADMIN ONLY
@router.put("/{attraction_id}", response_model=AttractionResponse)
def update_attraction(
    attraction_id: int,
    updated_data: AttractionUpdate,
    db: Session = Depends(get_db),
    current_admin=Depends(require_admin)
):
    attraction = db.query(Attraction).filter(
        Attraction.id == attraction_id
    ).first()

    if not attraction:
        raise HTTPException(
            status_code=404,
            detail="Attraction not found"
        )

    data = updated_data.model_dump(exclude_unset=True)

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
        setattr(attraction, key, value)

    db.commit()
    db.refresh(attraction)

    return attraction


# 6. Delete attraction - ADMIN ONLY
@router.delete("/{attraction_id}")
def delete_attraction(
    attraction_id: int,
    db: Session = Depends(get_db),
    current_admin=Depends(require_admin)
):
    attraction = db.query(Attraction).filter(
        Attraction.id == attraction_id
    ).first()

    if not attraction:
        raise HTTPException(
            status_code=404,
            detail="Attraction not found"
        )

    db.delete(attraction)
    db.commit()

    return {
        "message": "Attraction deleted successfully"
    }
