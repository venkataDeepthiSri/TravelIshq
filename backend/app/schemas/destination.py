
from pydantic import BaseModel, ConfigDict
from typing import Optional


class DestinationCreate(BaseModel):
    name: str
    city: str
    state: Optional[str] = None
    country: str = "India"
    description: Optional[str] = None
    image_url: Optional[str] = None
    best_time_to_visit: Optional[str] = None
    average_budget: Optional[float] = None


class DestinationUpdate(BaseModel):
    name: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    country: Optional[str] = None
    description: Optional[str] = None
    image_url: Optional[str] = None
    best_time_to_visit: Optional[str] = None
    average_budget: Optional[float] = None


class DestinationResponse(BaseModel):
    id: int
    name: str
    city: str
    state: Optional[str] = None
    country: str
    description: Optional[str] = None
    image_url: Optional[str] = None
    best_time_to_visit: Optional[str] = None
    average_budget: Optional[float] = None

    model_config = ConfigDict(from_attributes=True)
