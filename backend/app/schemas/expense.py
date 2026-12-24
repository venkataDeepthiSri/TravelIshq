from pydantic import BaseModel, ConfigDict, Field
from typing import Optional
from datetime import date, datetime


class ExpenseCreate(BaseModel):
    trip_id: int = Field(ge=1)
    category: str = Field(min_length=1)
    description: Optional[str] = None
    amount: float = Field(gt=0)
    expense_date: Optional[date] = None


class ExpenseUpdate(BaseModel):
    trip_id: Optional[int] = Field(default=None, ge=1)
    category: Optional[str] = Field(default=None, min_length=1)
    description: Optional[str] = None
    amount: Optional[float] = Field(default=None, gt=0)
    expense_date: Optional[date] = None


class ExpenseResponse(BaseModel):
    id: int
    trip_id: int
    category: str
    description: Optional[str] = None
    amount: float
    expense_date: Optional[date] = None
    created_at: Optional[datetime] = None
    model_config = ConfigDict(from_attributes=True)