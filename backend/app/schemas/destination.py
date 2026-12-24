from pydantic import BaseModel, ConfigDict, Field, field_validator
from typing import Optional


class DestinationCreate(BaseModel):
    slug: str = Field(min_length=1, max_length=150, pattern=r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
    name: str = Field(min_length=1, max_length=150)
    city: str = Field(min_length=1, max_length=100)
    district: Optional[str] = None
    state: Optional[str] = None
    country: str = "India"
    category: Optional[str] = None
    type: Optional[str] = None
    description: Optional[str] = None
    details: Optional[str] = None
    location: Optional[str] = None
    image_url: Optional[str] = None
    best_time_to_visit: Optional[str] = None
    best_season: Optional[str] = None
    average_budget: Optional[float] = Field(default=None, ge=0)
    specialties: list[str] = Field(default_factory=list)
    nearby: list[str] = Field(default_factory=list)


class DestinationUpdate(BaseModel):
    slug: Optional[str] = Field(default=None, min_length=1, max_length=150, pattern=r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
    name: Optional[str] = Field(default=None, min_length=1)
    city: Optional[str] = Field(default=None, min_length=1)
    district: Optional[str] = None
    state: Optional[str] = None
    country: Optional[str] = None
    category: Optional[str] = None
    type: Optional[str] = None
    description: Optional[str] = None
    details: Optional[str] = None
    location: Optional[str] = None
    image_url: Optional[str] = None
    best_time_to_visit: Optional[str] = None
    best_season: Optional[str] = None
    average_budget: Optional[float] = Field(default=None, ge=0)
    specialties: Optional[list[str]] = None
    nearby: Optional[list[str]] = None


class DestinationResponse(BaseModel):
    id: int
    slug: str
    name: str
    city: str
    district: Optional[str] = None
    state: Optional[str] = None
    country: str
    category: Optional[str] = None
    type: Optional[str] = None
    description: Optional[str] = None
    details: Optional[str] = None
    location: Optional[str] = None
    image_url: Optional[str] = None
    best_time_to_visit: Optional[str] = None
    best_season: Optional[str] = None
    average_budget: Optional[float] = None
    specialties: list[str] = Field(default_factory=list)
    nearby: list[str] = Field(default_factory=list)
    model_config = ConfigDict(from_attributes=True)
    @field_validator("specialties", "nearby", mode="before")
    @classmethod
    def normalize_list_fields(cls, value):
        return value or []