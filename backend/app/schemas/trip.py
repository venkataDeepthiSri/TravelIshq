from pydantic import BaseModel, ConfigDict, Field, model_validator
from typing import Optional
from datetime import date, datetime


class TripCreate(BaseModel):
    destination_id: int = Field(ge=1)
    trip_name: Optional[str] = Field(default=None, min_length=1)
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    number_of_travellers: int = Field(default=1, ge=1)
    total_budget: Optional[float] = Field(default=None, ge=0)
    interests: Optional[str] = None
    @model_validator(mode="after")
    def validate_dates(self):
        if (self.start_date and self.end_date and self.end_date < self.start_date):
            raise ValueError("End date cannot be before start date")
        return self


class TripUpdate(BaseModel):
    destination_id: Optional[int] = Field(default=None, ge=1)
    trip_name: Optional[str] = Field(default=None, min_length=1)
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    number_of_travellers: Optional[int] = Field(default=None, ge=1)
    total_budget: Optional[float] = Field(default=None, ge=0)
    interests: Optional[str] = None
    @model_validator(mode="after")
    def validate_dates(self):
        if (self.start_date and self.end_date and self.end_date < self.start_date):
            raise ValueError("End date cannot be before start date")
        return self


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