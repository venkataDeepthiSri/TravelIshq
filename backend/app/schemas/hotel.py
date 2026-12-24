from pydantic import BaseModel, ConfigDict, Field
from typing import Optional


class HotelCreate(BaseModel):
    destination_id: int = Field(ge=1)
    name: str = Field(min_length=1)
    category: Optional[str] = None
    price_per_night: Optional[float] = Field(default=None, ge=0)
    rating: Optional[float] = Field(default=None, ge=0, le=5)
    address: Optional[str] = None
    amenities: Optional[str] = None
    booking_url: Optional[str] = None
    image_url: Optional[str] = None


class HotelUpdate(BaseModel):
    destination_id: Optional[int] = Field(default=None, ge=1)
    name: Optional[str] = Field(default=None, min_length=1)
    category: Optional[str] = None
    price_per_night: Optional[float] = Field(default=None, ge=0)
    rating: Optional[float] = Field(default=None, ge=0, le=5)
    address: Optional[str] = None
    amenities: Optional[str] = None
    booking_url: Optional[str] = None
    image_url: Optional[str] = None


class HotelResponse(BaseModel):
    id: int
    destination_id: int
    name: str
    category: Optional[str] = None
    price_per_night: Optional[float] = None
    rating: Optional[float] = None
    address: Optional[str] = None
    amenities: Optional[str] = None
    booking_url: Optional[str] = None
    image_url: Optional[str] = None
    model_config = ConfigDict(from_attributes=True)