from pydantic import BaseModel
from typing import Optional
from datetime import datetime, date
from uuid import UUID
from app.db.base import CaseStatus

class CaseBase(BaseModel):
    title: str
    description: Optional[str] = None
    case_number: Optional[str] = None
    court: Optional[str] = None
    judge: Optional[str] = None
    status: Optional[CaseStatus] = None
    filing_date: Optional[date] = None
    next_hearing: Optional[date] = None
    jurisdiction: Optional[str] = None
    practice_area: Optional[str] = None

class CaseCreate(CaseBase):
    user_id: UUID

class CaseUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    case_number: Optional[str] = None
    court: Optional[str] = None
    judge: Optional[str] = None
    status: Optional[CaseStatus] = None
    filing_date: Optional[date] = None
    next_hearing: Optional[date] = None
    jurisdiction: Optional[str] = None
    practice_area: Optional[str] = None

class CaseResponse(CaseBase):
    id: UUID
    user_id: UUID
    created_at: datetime
    updated_at: datetime

    class Config:
        orm_mode = True