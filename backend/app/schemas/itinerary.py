
from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import time


class ItineraryCreate(BaseModel):
    trip_id: int
    day_number: int
    activity_name: str
    activity_type: Optional[str] = None
    description: Optional[str] = None
    scheduled_time: Optional[time] = None
    estimated_cost: float = 0
    address: Optional[str] = None
    sequence_number: int = 1


class ItineraryUpdate(BaseModel):
    trip_id: Optional[int] = None
    day_number: Optional[int] = None
    activity_name: Optional[str] = None
    activity_type: Optional[str] = None
    description: Optional[str] = None
    scheduled_time: Optional[time] = None
    estimated_cost: Optional[float] = None
    address: Optional[str] = None
    sequence_number: Optional[int] = None


class ItineraryResponse(BaseModel):
    id: int
    trip_id: int
    day_number: int
    activity_name: str
    activity_type: Optional[str] = None
    description: Optional[str] = None
    scheduled_time: Optional[time] = None
    estimated_cost: Optional[float] = None
    address: Optional[str] = None
    sequence_number: int

    model_config = ConfigDict(from_attributes=True)
