
from pydantic import BaseModel, ConfigDict
from typing import Optional


class TransportCreate(BaseModel):
    destination_id: int
    transport_type: str
    provider: Optional[str] = None
    origin: Optional[str] = None
    estimated_cost: Optional[float] = None
    duration: Optional[str] = None
    booking_url: Optional[str] = None


class TransportUpdate(BaseModel):
    destination_id: Optional[int] = None
    transport_type: Optional[str] = None
    provider: Optional[str] = None
    origin: Optional[str] = None
    estimated_cost: Optional[float] = None
    duration: Optional[str] = None
    booking_url: Optional[str] = None


class TransportResponse(BaseModel):
    id: int
    destination_id: int
    transport_type: str
    provider: Optional[str] = None
    origin: Optional[str] = None
    estimated_cost: Optional[float] = None
    duration: Optional[str] = None
    booking_url: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)
