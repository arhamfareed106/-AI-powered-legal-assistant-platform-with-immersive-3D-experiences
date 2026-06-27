from pydantic import BaseModel, Field
from typing import Optional
import uuid
from datetime import datetime

class PaymentBase(BaseModel):
    amount: float = Field(..., gt=0)
    currency: str = Field(default="usd", min_length=3, max_length=3)
    description: Optional[str] = None

class PaymentCreate(PaymentBase):
    pass

class PaymentResponse(PaymentBase):
    id: uuid.UUID
    user_id: uuid.UUID
    status: str
    payment_method: str
    stripe_payment_id: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

class PaymentIntentResponse(BaseModel):
    client_secret: str
    payment_id: uuid.UUID