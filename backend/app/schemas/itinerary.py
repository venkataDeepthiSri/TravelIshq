from pydantic import BaseModel, ConfigDict, Field
from typing import Optional
from datetime import time


class ItineraryCreate(BaseModel):
    trip_id: int = Field(ge=1)
    day_number: int = Field(ge=1)
    activity_name: str = Field(min_length=1)
    activity_type: Optional[str] = None
    description: Optional[str] = None
    scheduled_time: Optional[time] = None
    estimated_cost: float = Field(default=0, ge=0)
    address: Optional[str] = None
    sequence_number: int = Field(default=1, ge=1)


class ItineraryUpdate(BaseModel):
    trip_id: Optional[int] = Field(default=None, ge=1)
    day_number: Optional[int] = Field(default=None, ge=1)
    activity_name: Optional[str] = Field(default=None, min_length=1)
    activity_type: Optional[str] = None
    description: Optional[str] = None
    scheduled_time: Optional[time] = None
    estimated_cost: Optional[float] = Field(default=None, ge=0)
    address: Optional[str] = None
    sequence_number: Optional[int] = Field(default=None, ge=1)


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