from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List

from app.db.session import get_db
from app.db.base import User, Consultation
from app.api.v1.dependencies.auth import get_current_user

router = APIRouter()


@router.post("/schedule")
async def schedule_consultation(
    consultation_data: dict,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Schedule a consultation"""
    return {"message": "Consultation scheduled"}


@router.get("/")
async def get_consultations(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get all consultations"""
    return {"consultations": []}


@router.get("/{consultation_id}")
async def get_consultation(
    consultation_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get a specific consultation"""
    return {"consultation_id": consultation_id}


@router.post("/{consultation_id}/cancel")
async def cancel_consultation(
    consultation_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Cancel a consultation"""
    return {"message": "Consultation cancelled"}
