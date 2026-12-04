from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime

class ConversationBase(BaseModel):
    title: str = Field(..., max_length=200)
    is_active: bool = True

class ConversationCreate(ConversationBase):
    user_id: int

class ConversationResponse(ConversationBase):
    id: int
    user_id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        orm_mode = True