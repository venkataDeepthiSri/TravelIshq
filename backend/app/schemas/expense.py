
from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import date, datetime


class ExpenseCreate(BaseModel):
    trip_id: int
    category: str
    description: Optional[str] = None
    amount: float
    expense_date: Optional[date] = None


class ExpenseUpdate(BaseModel):
    trip_id: Optional[int] = None
    category: Optional[str] = None
    description: Optional[str] = None
    amount: Optional[float] = None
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
