
from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import date, datetime


class TripCreate(BaseModel):
    destination_id: int
    trip_name: Optional[str] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    number_of_travellers: int = 1
    total_budget: Optional[float] = None
    interests: Optional[str] = None


class TripUpdate(BaseModel):
    destination_id: Optional[int] = None
    trip_name: Optional[str] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    number_of_travellers: Optional[int] = None
    total_budget: Optional[float] = None
    interests: Optional[str] = None


class TripResponse(BaseModel):
    id: int
    user_id: int
    destination_id: int
    trip_name: Optional[str] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    number_of_travellers: int
    total_budget: Optional[float] = None
    interests: Optional[str] = None
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)
