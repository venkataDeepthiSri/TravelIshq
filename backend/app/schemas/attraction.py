
from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import time


class AttractionCreate(BaseModel):
    destination_id: int
    name: str
    category: Optional[str] = None
    description: Optional[str] = None
    entry_fee: float = 0
    opening_time: Optional[time] = None
    closing_time: Optional[time] = None
    estimated_visit_hours: Optional[float] = None
    address: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    image_url: Optional[str] = None


class AttractionUpdate(BaseModel):
    destination_id: Optional[int] = None
    name: Optional[str] = None
    category: Optional[str] = None
    description: Optional[str] = None
    entry_fee: Optional[float] = None
    opening_time: Optional[time] = None
    closing_time: Optional[time] = None
    estimated_visit_hours: Optional[float] = None
    address: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    image_url: Optional[str] = None


class AttractionResponse(BaseModel):
    id: int
    destination_id: int
    name: str
    category: Optional[str] = None
    description: Optional[str] = None
    entry_fee: Optional[float] = None
    opening_time: Optional[time] = None
    closing_time: Optional[time] = None
    estimated_visit_hours: Optional[float] = None
    address: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    image_url: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)
