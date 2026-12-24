
from fastapi import APIRouter, Depends, HTTPException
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
@router.post("/", response_model=DestinationResponse)
def create_destination(
    destination: DestinationCreate,
    db: Session = Depends(get_db),
    current_admin=Depends(require_admin)
):
    new_destination = models.Destination(
        **destination.model_dump()
    )

    db.add(new_destination)
    db.commit()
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

    for key, value in data.items():
        setattr(destination, key, value)

    db.commit()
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

    db.delete(destination)
    db.commit()

    return {"message": "Destination deleted successfully"}
