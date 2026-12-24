from pydantic import BaseModel, ConfigDict, Field
from typing import Optional


class RestaurantCreate(BaseModel):
    destination_id: int = Field(ge=1)
    name: str = Field(min_length=1)
    cuisine: Optional[str] = None
    average_cost: Optional[float] = Field(default=None, ge=0)
    rating: Optional[float] = Field(default=None, ge=0, le=5)
    is_vegetarian_friendly: bool = False
    address: Optional[str] = None
    opening_hours: Optional[str] = None
    image_url: Optional[str] = None


class RestaurantUpdate(BaseModel):
    destination_id: Optional[int] = Field(default=None, ge=1)
    name: Optional[str] = Field(default=None, min_length=1)
    cuisine: Optional[str] = None
    average_cost: Optional[float] = Field(default=None, ge=0)
    rating: Optional[float] = Field(default=None, ge=0, le=5)
    is_vegetarian_friendly: Optional[bool] = None
    address: Optional[str] = None
    opening_hours: Optional[str] = None
    image_url: Optional[str] = None


class RestaurantResponse(BaseModel):
    id: int
    destination_id: int
    name: str
    cuisine: Optional[str] = None
    average_cost: Optional[float] = None
    rating: Optional[float] = None
    is_vegetarian_friendly: bool
    address: Optional[str] = None
    opening_hours: Optional[str] = None
    image_url: Optional[str] = None
    model_config = ConfigDict(from_attributes=True)
