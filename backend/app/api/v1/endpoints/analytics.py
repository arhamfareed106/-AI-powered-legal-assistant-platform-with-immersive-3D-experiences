from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.db.base import User
from app.api.v1.dependencies.auth import get_current_user

router = APIRouter()


@router.get("/overview")
async def get_analytics_overview(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get analytics overview"""
    return {
        "totalUsers": 1000,
        "activeConversations": 250,
        "documentsProcessed": 5000,
        "successRate": 0.95
    }


@router.get("/usage")
async def get_usage_analytics(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get usage analytics"""
    return {"usage": []}


@router.get("/performance")
async def get_performance_analytics(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get performance analytics"""
    return {"performance": {}}
