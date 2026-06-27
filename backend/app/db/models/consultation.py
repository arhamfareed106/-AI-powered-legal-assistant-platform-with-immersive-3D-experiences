from sqlalchemy import Column, String, DateTime, ForeignKey, Integer, Text, Boolean
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
import uuid
from datetime import datetime

from app.db.base import Base

class Consultation(Base):
    __tablename__ = "consultations"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False, index=True)
    lawyer_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True, index=True)
    
    scheduled_at = Column(DateTime, nullable=False, index=True)
    duration_minutes = Column(Integer, nullable=False)  # in minutes
    consultation_type = Column(String(100), nullable=False)  # video, phone, chat
    notes = Column(Text, nullable=True)
    
    status = Column(String(20), nullable=False, default="scheduled", index=True)
    meeting_url = Column(String(255), nullable=True)
    
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
    completed_at = Column(DateTime, nullable=True)
    
    # Relationships
    user = relationship("User", foreign_keys=[user_id], back_populates="consultations")
    lawyer = relationship("User", foreign_keys=[lawyer_id], back_populates="consultations_as_lawyer")