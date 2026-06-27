from sqlalchemy import Column, String, DateTime, ForeignKey, Integer, Numeric, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
import uuid
from datetime import datetime

from app.db.base import Base

class Payment(Base):
    __tablename__ = "payments"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False, index=True)
    
    amount = Column(Numeric(10, 2), nullable=False)  # Amount in dollars
    currency = Column(String(3), nullable=False, default="usd")  # USD, EUR, etc.
    status = Column(String(20), nullable=False, default="pending")  # pending, succeeded, failed, refunded
    payment_method = Column(String(50), nullable=False)  # card, bank_transfer, etc.
    
    # Stripe fields
    stripe_payment_id = Column(String(50), nullable=True, unique=True)  # PaymentIntent ID
    refund_amount = Column(Numeric(10, 2), nullable=True)  # Amount refunded
    
    description = Column(Text, nullable=True)
    
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
    
    # Relationships
    user = relationship("User", back_populates="payments")