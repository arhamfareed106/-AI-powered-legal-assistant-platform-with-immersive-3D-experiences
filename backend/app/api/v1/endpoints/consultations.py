from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from sqlalchemy.orm import Session
from typing import List, Optional
import uuid
from datetime import datetime

from app.db.session import get_db
from app.db.models import Consultation, User, ConsultationStatus
from app.api.v1.dependencies.auth import get_current_user
from app.schemas.consultation import ConsultationCreate, ConsultationUpdate, ConsultationResponse
from app.core.email import send_email
from app.core.config import settings