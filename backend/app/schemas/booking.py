from pydantic import BaseModel, ConfigDict, Field
from typing import Literal, Optional
from datetime import date, datetime


class BookingCreate(BaseModel):
    trip_id: int = Field(ge=1)
    booking_type: Literal["hotel", "transport", "attraction"]
    item_id: int = Field(ge=1)
    booking_date: date
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    number_of_people: int = Field(default=1, ge=1)
    total_amount: float = Field(gt=0)


class BookingUpdate(BaseModel):
    booking_date: Optional[date] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    number_of_people: Optional[int] = Field(default=None, ge=1)
    total_amount: Optional[float] = Field(default=None, gt=0)
    status: Optional[Literal["pending", "confirmed", "cancelled"]] = None


class BookingResponse(BaseModel):
    id: int
    trip_id: int
    booking_type: str
    item_id: int
    booking_reference: str
    booking_date: date
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    number_of_people: int
    total_amount: float
    status: str
    created_at: Optional[datetime] = None
    model_config = ConfigDict(from_attributes=True)