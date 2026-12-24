from pydantic import BaseModel, ConfigDict, Field, model_validator
from typing import Optional
from datetime import time


class AttractionCreate(BaseModel):
    destination_id: int = Field(ge=1)
    name: str = Field(min_length=1)
    category: Optional[str] = None
    description: Optional[str] = None
    entry_fee: float = Field(default=0, ge=0)
    opening_time: Optional[time] = None
    closing_time: Optional[time] = None
    estimated_visit_hours: Optional[float] = Field(default=None, gt=0)
    address: Optional[str] = None
    latitude: Optional[float] = Field(default=None, ge=-90, le=90)
    longitude: Optional[float] = Field(default=None, ge=-180, le=180)
    image_url: Optional[str] = None
    @model_validator(mode="after")
    def validate_hours(self):
        if (self.opening_time and self.closing_time and self.closing_time <= self.opening_time):
            raise ValueError("Closing time must be after opening time")
        return self


class AttractionUpdate(BaseModel):
    destination_id: Optional[int] = Field(default=None, ge=1)
    name: Optional[str] = Field(default=None, min_length=1)
    category: Optional[str] = None
    description: Optional[str] = None
    entry_fee: Optional[float] = Field(default=None, ge=0)
    opening_time: Optional[time] = None
    closing_time: Optional[time] = None
    estimated_visit_hours: Optional[float] = Field(default=None, gt=0)
    address: Optional[str] = None
    latitude: Optional[float] = Field(default=None, ge=-90, le=90)
    longitude: Optional[float] = Field(default=None, ge=-180, le=180)
    image_url: Optional[str] = None
    @model_validator(mode="after")
    def validate_hours(self):
        if (self.opening_time and self.closing_time and self.closing_time <= self.opening_time):
            raise ValueError("Closing time must be after opening time")
        return self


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