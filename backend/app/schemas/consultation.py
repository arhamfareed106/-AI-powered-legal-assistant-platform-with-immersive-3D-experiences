from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
import uuid

from app.db.base import ConsultationStatus

class ConsultationBase(BaseModel):
    scheduled_at: datetime
    duration_minutes: int = Field(..., gt=0, le=480)  # Max 8 hours
    consultation_type: str = Field(..., pattern="^(video|phone|chat)$")
    lawyer_id: Optional[uuid.UUID] = None
    notes: Optional[str] = None

class ConsultationCreate(ConsultationBase):
    user_id: uuid.UUID

class ConsultationUpdate(BaseModel):
    scheduled_at: Optional[datetime] = None
    duration_minutes: Optional[int] = Field(None, gt=0, le=480)
    consultation_type: Optional[str] = None
    lawyer_id: Optional[uuid.UUID] = None
    notes: Optional[str] = None
    status: Optional[ConsultationStatus] = None

class ConsultationResponse(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    lawyer_id: Optional[uuid.UUID]
    scheduled_at: datetime
    duration_minutes: int
    consultation_type: str
    notes: Optional[str]
    status: ConsultationStatus
    meeting_url: Optional[str]
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True