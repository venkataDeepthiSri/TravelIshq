from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.entities import Transport, Destination
from fastapi import APIRouter, Depends, HTTPException, Query
from app.schemas.transport import (
    TransportCreate,
    TransportUpdate,
    TransportResponse
)
from app.utils.dependencies import require_admin


router = APIRouter(prefix="/transport", tags=["Transport"])


# 1. Add transport - ADMIN ONLY
@router.post(
    "/",
    response_model=TransportResponse,
    status_code=status.HTTP_201_CREATED
)
def create_transport(
    transport: TransportCreate,
    db: Session = Depends(get_db),
    current_admin=Depends(require_admin)
):
    destination = db.query(Destination).filter(
        Destination.id == transport.destination_id
    ).first()

    if not destination:
        raise HTTPException(
            status_code=404,
            detail="Destination not found"
        )

    new_transport = Transport(**transport.model_dump())

    db.add(new_transport)
    db.commit()
    db.refresh(new_transport)

    return new_transport


# 2. Get all transport options - PUBLIC
@router.get("/", response_model=list[TransportResponse])
def get_all_transport(db: Session = Depends(get_db)):
    return db.query(Transport).all()


# 3. Get transport by destination - PUBLIC
@router.get(
    "/destination/{destination_id}",
    response_model=list[TransportResponse]
)
def get_transport_by_destination(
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

    return db.query(Transport).filter(
        Transport.destination_id == destination_id
    ).all()

# 4. Recommend transport based on user preferences - PUBLIC
@router.get(
    "/recommendations/{destination_id}",
    response_model=list[TransportResponse]
)
def recommend_transport(
    destination_id: int,
    transport_type: str = None,
    max_cost: float = Query(default=None, ge=0),
    origin: str = None,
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

    query = db.query(Transport).filter(
        Transport.destination_id == destination_id
    )

    if transport_type:
        query = query.filter(
            Transport.transport_type.ilike(
                f"%{transport_type}%"
            )
        )

    if max_cost is not None:
        query = query.filter(
            Transport.estimated_cost <= max_cost
        )

    if origin:
        query = query.filter(
            Transport.origin.ilike(f"%{origin}%")
        )

    return query.order_by(
        Transport.estimated_cost.asc()
    ).all()




# 4. Get transport by ID - PUBLIC
@router.get("/{transport_id}", response_model=TransportResponse)
def get_transport(
    transport_id: int,
    db: Session = Depends(get_db)
):
    transport = db.query(Transport).filter(
        Transport.id == transport_id
    ).first()

    if not transport:
        raise HTTPException(
            status_code=404,
            detail="Transport not found"
        )

    return transport


# 5. Update transport - ADMIN ONLY
@router.put("/{transport_id}", response_model=TransportResponse)
def update_transport(
    transport_id: int,
    transport_data: TransportUpdate,
    db: Session = Depends(get_db),
    current_admin=Depends(require_admin)
):
    transport = db.query(Transport).filter(
        Transport.id == transport_id
    ).first()

    if not transport:
        raise HTTPException(
            status_code=404,
            detail="Transport not found"
        )

    update_data = transport_data.model_dump(exclude_unset=True)

    if (
        "transport_type" in transport_data.model_fields_set
        and update_data["transport_type"] is None
    ):
        raise HTTPException(
            status_code=400,
            detail="Transport type cannot be null"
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
        setattr(transport, key, value)

    db.commit()
    db.refresh(transport)

    return transport


# 6. Delete transport - ADMIN ONLY
@router.delete("/{transport_id}")
def delete_transport(
    transport_id: int,
    db: Session = Depends(get_db),
    current_admin=Depends(require_admin)
):
    transport = db.query(Transport).filter(
        Transport.id == transport_id
    ).first()

    if not transport:
        raise HTTPException(
            status_code=404,
            detail="Transport not found"
        )

    db.delete(transport)
    db.commit()

    return {"message": "Transport deleted successfully"}
