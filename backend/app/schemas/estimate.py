from pydantic import BaseModel, Field, model_validator
from datetime import date
from typing import Annotated, Optional


class TripEstimateRequest(BaseModel):
    destination_id: int = Field(ge=1)
    hotel_id: int = Field(ge=1)
    transport_id: int = Field(ge=1)
    start_date: date
    end_date: date
    number_of_travellers: int = Field(default=1, ge=1)
    total_budget: Optional[float] = Field(default=None, gt=0)
    restaurant_id: Optional[int] = None
    attraction_ids: list[Annotated[int, Field(ge=1)]] = Field(default_factory=list)
    meals_per_day: int = Field(default=2, ge=1, le=5)
    @model_validator(mode="after")
    def validate_dates(self):
        if self.end_date <= self.start_date:
            raise ValueError("End date must be after start date")
        return self


class TravelDates(BaseModel):
    start_date: date
    end_date: date
    number_of_nights: int
    number_of_travellers: int


class SelectedHotel(BaseModel):
    hotel_id: int
    hotel_name: str
    price_per_night: float
    number_of_rooms: int
    accommodation_cost: float


class SelectedTransport(BaseModel):
    transport_id: int
    provider: Optional[str] = None
    transport_type: str
    estimated_cost: float


class SelectedRestaurant(BaseModel):
    restaurant_id: int
    restaurant_name: str
    average_cost_per_person: float
    meals_per_day: int
    food_cost: float


class SelectedAttraction(BaseModel):
    attraction_id: int
    attraction_name: str
    entry_fee_per_person: float


class CostSummary(BaseModel):
    accommodation_cost: float
    transport_cost: float
    total_estimated_cost: float
    food_cost: float
    sightseeing_cost: float
    planned_budget: Optional[float] = None
    remaining_budget: Optional[float] = None
    within_budget: Optional[bool] = None


class TripEstimateResponse(BaseModel):
    destination: str
    travel_dates: TravelDates
    selected_hotel: SelectedHotel
    selected_transport: SelectedTransport
    selected_restaurant: Optional[SelectedRestaurant] = None
    selected_attractions: list[SelectedAttraction]
    cost_summary: CostSummary