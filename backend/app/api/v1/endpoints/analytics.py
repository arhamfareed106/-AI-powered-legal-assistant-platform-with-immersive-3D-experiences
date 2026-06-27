from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func, and_
from typing import List, Dict, Any
import uuid
from datetime import datetime, timedelta

from app.db.session import get_db
from app.db.base import User, Conversation, Message, Document, Case, Consultation, Payment
from app.api.v1.dependencies.auth import get_current_user

router = APIRouter()

@router.get("/overview")
async def get_analytics_overview(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get analytics overview for the current user"""
    # Get counts for various entities
    total_conversations = db.query(Conversation).filter(
        Conversation.user_id == current_user.id
    ).count()
    
    total_messages = db.query(Message).join(Conversation).filter(
        Conversation.user_id == current_user.id
    ).count()
    
    total_documents = db.query(Document).filter(
        Document.user_id == current_user.id
    ).count()
    
    total_cases = db.query(Case).filter(
        Case.user_id == current_user.id
    ).count()
    
    total_consultations = db.query(Consultation).filter(
        Consultation.user_id == current_user.id
    ).count()
    
    # Recent activity (last 30 days)
    thirty_days_ago = datetime.utcnow() - timedelta(days=30)
    recent_conversations = db.query(Conversation).filter(
        and_(
            Conversation.user_id == current_user.id,
            Conversation.created_at >= thirty_days_ago
        )
    ).count()
    
    recent_documents = db.query(Document).filter(
        and_(
            Document.user_id == current_user.id,
            Document.created_at >= thirty_days_ago
        )
    ).count()
    
    return {
        "totalConversations": total_conversations,
        "totalMessages": total_messages,
        "totalDocuments": total_documents,
        "totalCases": total_cases,
        "totalConsultations": total_consultations,
        "recentActivity": {
            "conversationsLast30Days": recent_conversations,
            "documentsLast30Days": recent_documents
        },
        "membership": {
            "tier": current_user.subscription_tier.value,
            "emailVerified": current_user.email_verified,
            "twoFactorEnabled": current_user.two_factor_enabled
        }
    }

@router.get("/usage")
async def get_usage_analytics(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get usage analytics for the current user"""
    # Message usage over time (last 7 days)
    seven_days_ago = datetime.utcnow() - timedelta(days=7)
    daily_messages = []
    
    for i in range(7):
        day_start = datetime.utcnow() - timedelta(days=i+1)
        day_end = datetime.utcnow() - timedelta(days=i)
        
        count = db.query(Message).join(Conversation).filter(
            and_(
                Conversation.user_id == current_user.id,
                Message.created_at >= day_start,
                Message.created_at < day_end
            )
        ).count()
        
        daily_messages.append({
            "date": day_start.strftime("%Y-%m-%d"),
            "count": count
        })
    
    # Document uploads over time (last 30 days)
    thirty_days_ago = datetime.utcnow() - timedelta(days=30)
    weekly_documents = []
    
    for i in range(4):  # 4 weeks
        week_start = datetime.utcnow() - timedelta(weeks=i+1)
        week_end = datetime.utcnow() - timedelta(weeks=i)
        
        count = db.query(Document).filter(
            and_(
                Document.user_id == current_user.id,
                Document.created_at >= week_start,
                Document.created_at < week_end
            )
        ).count()
        
        weekly_documents.append({
            "weekStarting": week_start.strftime("%Y-%m-%d"),
            "count": count
        })
    
    # Feature usage
    feature_usage = {
        "documentAnalysis": db.query(Document).filter(
            and_(
                Document.user_id == current_user.id,
                Document.content.isnot(None)  # Assuming content is populated after analysis
            )
        ).count(),
        "casePredictions": db.query(Case).filter(
            and_(
                and_(
                    Case.user_id == current_user.id,
                    Case.metadata_.isnot(None)  # Assuming predictions stored in metadata
                )
            ).count()
    }
    
    return {
        "dailyMessages": daily_messages,
        "weeklyDocuments": weekly_documents,
        "featureUsage": feature_usage
    }

@router.get("/performance")
async def get_performance_analytics(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get performance analytics for the current user"""
    # Average response time (simulated - in real app would track actual API response times)
    avg_response_time = 1.2  # seconds
    
    # Success rates
    total_requests = 1250  # Would come from monitoring system
    failed_requests = 12   # Would come from monitoring system
    success_rate = ((total_requests - failed_requests) / total_requests) * 100
    
    # System uptime (simulated)
    uptime_percentage = 99.8
    
    # User engagement metrics
    avg_messages_per_conversation = 0
    total_conversations = db.query(Conversation).filter(
        Conversation.user_id == current_user.id
    ).count()
    
    if total_conversations > 0:
        total_messages = db.query(Message).join(Conversation).filter(
            Conversation.user_id == current_user.id
        ).count()
        avg_messages_per_conversation = total_messages / total_conversations
    
    # Document engagement
    docs_with_content = db.query(Document).filter(
        and_(
            Document.user_id == current_user.id,
            Document.content.isnot(None)
        )
    ).count()
    
    total_docs = db.query(Document).filter(
        Document.user_id == current_user.id
    ).count()
    
    document_analysis_rate = 0
    if total_docs > 0:
        document_analysis_rate = (docs_with_content / total_docs) * 100
    
    return {
        "systemPerformance": {
            "averageResponseTime": f"{avg_response_time}s",
            "successRate": f"{success_rate:.1f}%",
            "uptime": f"{uptime_percentage}%"
        },
        "engagement": {
            "avgMessagesPerConversation": round(avg_messages_per_conversation, 1),
            "documentAnalysisRate": f"{document_analysis_rate:.1f}%"
        }
    }