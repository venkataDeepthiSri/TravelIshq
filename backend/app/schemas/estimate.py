
from pydantic import BaseModel, Field
from datetime import date
from typing import Optional


class TripEstimateRequest(BaseModel):
    destination_id: int
    hotel_id: int
    transport_id: int

    start_date: date
    end_date: date

    number_of_travellers: int = Field(default=1, ge=1)

    total_budget: Optional[float] = Field(
        default=None,
        gt=0
    )

    restaurant_id: Optional[int] = None

    attraction_ids: list[int] = Field(
        default_factory=list
    )

    meals_per_day: int = Field(
        default=2,
        ge=1,
        le=5
    )
