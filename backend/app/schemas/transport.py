from pydantic import BaseModel, ConfigDict, Field
from typing import Optional


class TransportCreate(BaseModel):
    destination_id: int = Field(ge=1)
    transport_type: str = Field(min_length=1)
    provider: Optional[str] = None
    origin: Optional[str] = None
    estimated_cost: Optional[float] = Field(default=None, ge=0)
    duration: Optional[str] = None
    booking_url: Optional[str] = None


class TransportUpdate(BaseModel):
    destination_id: Optional[int] = Field(default=None, ge=1)
    transport_type: Optional[str] = Field(default=None, min_length=1)
    provider: Optional[str] = None
    origin: Optional[str] = None
    estimated_cost: Optional[float] = Field(default=None, ge=0)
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