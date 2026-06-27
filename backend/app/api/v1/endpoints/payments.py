from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.orm import Session
from typing import List, Optional
import uuid
import stripe
from datetime import datetime

from app.db.session import get_db
from app.db.models import Payment, User
from app.api.v1.dependencies.auth import get_current_user
from app.schemas.payment import PaymentResponse, PaymentCreate, PaymentIntentResponse
from app.core.config import settings