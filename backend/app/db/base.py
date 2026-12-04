from sqlalchemy import Column, String, DateTime, Boolean, Enum as SQLEnum, Integer, Text, ForeignKey, JSON, Numeric, Date
from sqlalchemy.dialects.postgresql import UUID, TIMESTAMP
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
import uuid
import enum
from datetime import datetime

from app.db.session import Base


# Enum types
class UserRole(str, enum.Enum):
    client = "client"
    lawyer = "lawyer"
    admin = "admin"


class SubscriptionTier(str, enum.Enum):
    free = "free"
    basic = "basic"
    premium = "premium"
    enterprise = "enterprise"


class ConversationStatus(str, enum.Enum):
    active = "active"
    archived = "archived"
    deleted = "deleted"


class MessageRole(str, enum.Enum):
    user = "user"
    assistant = "assistant"
    system = "system"


class DocumentType(str, enum.Enum):
    contract = "contract"
    pleading = "pleading"
    brief = "brief"
    evidence = "evidence"


class CaseStatus(str, enum.Enum):
    active = "active"
    pending = "pending"
    closed = "closed"
    appeal = "appeal"


class ConsultationStatus(str, enum.Enum):
    scheduled = "scheduled"
    completed = "completed"
    cancelled = "cancelled"
    rescheduled = "rescheduled"


# User Model
class User(Base):
    __tablename__ = "users"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    full_name = Column(String)
    role = Column(SQLEnum(UserRole), default=UserRole.client)
    subscription_tier = Column(SQLEnum(SubscriptionTier), default=SubscriptionTier.free)
    email_verified = Column(Boolean, default=False)
    two_factor_enabled = Column(Boolean, default=False)
    two_factor_secret = Column(String, nullable=True)
    created_at = Column(TIMESTAMP(timezone=True), server_default=func.now())
    updated_at = Column(TIMESTAMP(timezone=True), onupdate=func.now())
    last_login = Column(TIMESTAMP(timezone=True))
    metadata_ = Column(JSON, default=dict)

    # Relationships
    conversations = relationship("Conversation", back_populates="user", cascade="all, delete-orphan")
    documents = relationship("Document", back_populates="user", cascade="all, delete-orphan")
    cases = relationship("Case", back_populates="user", cascade="all, delete-orphan")
    consultations = relationship("Consultation", foreign_keys="Consultation.user_id", back_populates="user", cascade="all, delete-orphan")
    payments = relationship("Payment", back_populates="user", cascade="all, delete-orphan")


# Conversation Model
class Conversation(Base):
    __tablename__ = "conversations"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    title = Column(String)
    status = Column(SQLEnum(ConversationStatus), default=ConversationStatus.active)
    context = Column(JSON, default=dict)
    created_at = Column(TIMESTAMP(timezone=True), server_default=func.now())
    updated_at = Column(TIMESTAMP(timezone=True), onupdate=func.now())

    # Relationships
    user = relationship("User", back_populates="conversations")
    messages = relationship("Message", back_populates="conversation", cascade="all, delete-orphan")


# Message Model
class Message(Base):
    __tablename__ = "messages"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    conversation_id = Column(UUID(as_uuid=True), ForeignKey("conversations.id"), nullable=False)
    role = Column(SQLEnum(MessageRole), nullable=False)
    content = Column(Text, nullable=False)
    created_at = Column(TIMESTAMP(timezone=True), server_default=func.now())

    # Relationships
    conversation = relationship("Conversation", back_populates="messages")


# Document Model
class Document(Base):
    __tablename__ = "documents"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    title = Column(String, nullable=False)
    type = Column(SQLEnum(DocumentType), nullable=False)
    file_path = Column(String, nullable=False)
    file_size = Column(Integer, nullable=False)  # in bytes
    content = Column(Text, nullable=True)  # Extracted text content
    metadata_ = Column(JSON, default=dict)
    signature = Column(JSON, nullable=True)  # Digital signature data
    created_at = Column(TIMESTAMP(timezone=True), server_default=func.now())
    updated_at = Column(TIMESTAMP(timezone=True), onupdate=func.now())

    # Relationships
    user = relationship("User", back_populates="documents")


# Case Model
class Case(Base):
    __tablename__ = "cases"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    title = Column(String, nullable=False)
    case_number = Column(String, unique=True, index=True, nullable=False)
    court = Column(String, nullable=True)
    judge = Column(String, nullable=True)
    status = Column(SQLEnum(CaseStatus), nullable=False, default=CaseStatus.pending)
    filing_date = Column(Date, nullable=True)
    next_hearing = Column(Date, nullable=True)
    jurisdiction = Column(String, nullable=True)
    practice_area = Column(String, nullable=True)
    metadata_ = Column(JSON, default=dict)
    created_at = Column(TIMESTAMP(timezone=True), server_default=func.now())
    updated_at = Column(TIMESTAMP(timezone=True), onupdate=func.now())

    # Relationships
    user = relationship("User", back_populates="cases")


# Consultation Model
class Consultation(Base):
    __tablename__ = "consultations"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False, index=True)
    lawyer_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True, index=True)
    
    scheduled_at = Column(DateTime, nullable=False, index=True)
    duration_minutes = Column(Integer, nullable=False)  # in minutes
    consultation_type = Column(String(100), nullable=False)  # video, phone, chat
    notes = Column(Text, nullable=True)
    
    status = Column(SQLEnum(ConsultationStatus), nullable=False, default=ConsultationStatus.scheduled, index=True)
    meeting_url = Column(String(255), nullable=True)
    
    created_at = Column(TIMESTAMP(timezone=True), server_default=func.now())
    updated_at = Column(TIMESTAMP(timezone=True), onupdate=func.now())
    completed_at = Column(TIMESTAMP(timezone=True), nullable=True)
    
    # Relationships
    user = relationship("User", foreign_keys=[user_id], back_populates="consultations")
    lawyer = relationship("User", foreign_keys=[lawyer_id], backref="lawyer_consultations")


# Payment Model
class Payment(Base):
    __tablename__ = "payments"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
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