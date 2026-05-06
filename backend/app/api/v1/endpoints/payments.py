from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.db.base import User
from app.api.v1.dependencies.auth import get_current_user

router = APIRouter()


@router.post("/create-intent")
async def create_payment_intent(
    amount: float,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a payment intent"""
    return {"client_secret": "payment_secret"}


@router.post("/webhook")
async def payment_webhook():
    """Handle payment webhooks"""
    return {"status": "received"}


@router.get("/history")
async def get_payment_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get payment history"""
    return {"payments": []}
