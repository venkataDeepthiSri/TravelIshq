
from pydantic import BaseModel, ConfigDict
from typing import Optional


class HotelCreate(BaseModel):
    destination_id: int
    name: str
    category: Optional[str] = None
    price_per_night: Optional[float] = None
    rating: Optional[float] = None
    address: Optional[str] = None
    amenities: Optional[str] = None
    booking_url: Optional[str] = None
    image_url: Optional[str] = None


class HotelUpdate(BaseModel):
    destination_id: Optional[int] = None
    name: Optional[str] = None
    category: Optional[str] = None
    price_per_night: Optional[float] = None
    rating: Optional[float] = None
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
