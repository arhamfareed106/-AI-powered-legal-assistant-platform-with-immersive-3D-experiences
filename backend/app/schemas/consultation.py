from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class ConsultationBase(BaseModel):
    title: str = Field(..., max_length=200)
    description: str
    status: str = Field(default="pending", max_length=50)

class ConsultationCreate(ConsultationBase):
    user_id: int

class ConsultationResponse(ConsultationBase):
    id: int
    user_id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        orm_mode = True