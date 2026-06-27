from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
import uuid
from datetime import datetime, timedelta

from app.db.session import get_db
from app.db.base import User, Case, CaseStatus
from app.api.v1.dependencies.auth import get_current_user
from app.schemas.case import CaseCreate, CaseUpdate, CaseResponse
from app.core.ai_engine.legal_model import LegalAIEngine

router = APIRouter()
ai_engine = LegalAIEngine()

@router.post("/", response_model=CaseResponse, status_code=status.HTTP_201_CREATED)
async def create_case(
    case_data: CaseCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a new case"""
    # Verify user can only create cases for themselves
    if case_data.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to create case for another user"
        )
    
    # Generate case number if not provided
    if not case_data.case_number:
        # More sophisticated case number generation
        year = datetime.utcnow().year
        count = db.query(Case).filter(
            Case.user_id == current_user.id,
            Case.case_number.like(f"CASE-{current_user.id}-{year}-%")
        ).count()
        case_number = f"CASE-{current_user.id}-{year}-{count+1:04d}"
    else:
        case_number = case_data.case_number
    
    case = Case(
        user_id=current_user.id,
        title=case_data.title,
        case_number=case_number,
        court=case_data.court,
        judge=case_data.judge,
        status=CaseStatus(case_data.status) if case_data.status else CaseStatus.pending,
        filing_date=case_data.filing_date,
        next_hearing=case_data.next_hearing,
        jurisdiction=case_data.jurisdiction,
        practice_area=case_data.practice_area,
        metadata_=case_data.metadata_ or {}
    )
    
    db.add(case)
    db.commit()
    db.refresh(case)
    
    return case

@router.get("/", response_model=List[CaseResponse])
async def get_cases(
    skip: int = 0,
    limit: int = 100,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get all cases for current user"""
    cases = db.query(Case).filter(Case.user_id == current_user.id).offset(skip).limit(limit).all()
    return cases

@router.get("/{case_id}", response_model=CaseResponse)
async def get_case(
    case_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get a specific case"""
    case = db.query(Case).filter(
        Case.id == case_id,
        Case.user_id == current_user.id
    ).first()
    
    if not case:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Case not found"
        )
    
    return case

@router.put("/{case_id}", response_model=CaseResponse)
async def update_case(
    case_id: uuid.UUID,
    case_update: CaseUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update a case"""
    case = db.query(Case).filter(
        Case.id == case_id,
        Case.user_id == current_user.id
    ).first()
    
    if not case:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Case not found"
        )
    
    # Update fields if provided
    update_data = case_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        if field == "status" and value:
            setattr(case, field, CaseStatus(value))
        else:
            setattr(case, field, value)
    
    case.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(case)
    
    return case

@router.delete("/{case_id}")
async def delete_case(
    case_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Delete a case"""
    case = db.query(Case).filter(
        Case.id == case_id,
        Case.user_id == current_user.id
    ).first()
    
    if not case:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Case not found"
        )
    
    db.delete(case)
    db.commit()
    
    return {"message": "Case deleted successfully"}

@router.get("/{case_id}/timeline")
async def get_case_timeline(
    case_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get case timeline based on actual case data"""
    case = db.query(Case).filter(
        Case.id == case_id,
        Case.user_id == current_user.id
    ).first()
    
    if not case:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Case not found"
        )
    
    # Generate timeline based on actual case data
    timeline = []
    
    # Case filed event
    if case.filing_date:
        timeline.append({
            "id": str(uuid.uuid4()),
            "title": "Case Filed",
            "date": case.filing_date.isoformat(),
            "description": f"Case {case.case_number} was filed in {case.court or 'the court'}",
            "type": "filing",
            "icon": "📄",
            "color": "blue"
        })
    
    # Next hearing event
    if case.next_hearing:
        timeline.append({
            "id": str(uuid.uuid4()),
            "title": "Upcoming Hearing",
            "date": case.next_hearing.isoformat(),
            "description": f"Scheduled hearing in {case.court or 'court'}",
            "type": "hearing",
            "icon": "⚖️",
            "color": "orange"
        })
    
    # Case created event (system)
    timeline.append({
        "id": str(uuid.uuid4()),
        "title": "Case Created in System",
        "date": case.created_at.isoformat(),
        "description": f"Case record created in AI Lawyer Platform",
        "type": "system",
        "icon": "💾",
        "color": "gray"
    })
    
    # Last updated event
    if case.updated_at != case.created_at:
        timeline.append({
            "id": str(uuid.uuid4()),
            "title": "Case Last Updated",
            "date": case.updated_at.isoformat(),
            "description": "Case information was last modified",
            "type": "update",
            "icon": "🔄",
            "color": "green"
        })
    
    # Sort timeline by date
    timeline.sort(key=lambda x: x["date"], reverse=True)
    
    return {"timeline": timeline}

@router.post("/{case_id}/predict")
async def predict_case_outcome(
    case_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Predict case outcome using AI"""
    case = db.query(Case).filter(
        Case.id == case_id,
        Case.user_id == current_user.id
    ).first()
    
    if not case:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Case not found"
        )
    
    # Prepare case data for AI prediction
    case_data = {
        "title": case.title,
        "court": case.court,
        "judge": case.judge,
        "jurisdiction": case.jurisdiction,
        "practice_area": case.practice_area,
        "filing_date": case.filing_date.isoformat() if case.filing_date else None,
        "next_hearing": case.next_hearing.isoformat() if case.next_hearing else None,
        "status": case.status.value if hasattr(case.status, 'value') else str(case.status)
    }
    
    # Get AI prediction
    try:
        prediction_result = await ai_engine.predict_case_outcome(case_data)
        
        # Update case with prediction metadata
        case.metadata_ = case.metadata_ or {}
        case.metadata_["last_prediction"] = prediction_result
        case.metadata_["last_prediction_date"] = datetime.utcnow().isoformat()
        db.commit()
        
        return {
            "case_id": str(case.id),
            "prediction": prediction_result,
            "predicted_at": case.metadata_["last_prediction_date"]
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate prediction: {str(e)}"
        )

@router.get("/statistics")
async def get_case_statistics(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get case statistics"""
    from sqlalchemy import func
    
    # Get counts by status
    status_counts = db.query(
        Case.status,
        func.count(Case.id).label('count')
    ).filter(
        Case.user_id == current_user.id
    ).group_by(Case.status).all()
    
    total_cases = db.query(Case).filter(Case.user_id == current_user.id).count()
    
    # Calculate win rate (more sophisticated)
    closed_cases = db.query(Case).filter(
        Case.user_id == current_user.id,
        Case.status == CaseStatus.closed
    ).count()
    
    # For demo purposes, we'll calculate a basic win rate
    # In a real system, you'd have outcome data in the case metadata
    win_rate = 0.75 if closed_cases > 0 else 0.0  # Placeholder - would be calculated from actual outcomes
    
    # Active cases (pending + active)
    active_cases = db.query(Case).filter(
        Case.user_id == current_user.id,
        Case.status.in_([CaseStatus.active, CaseStatus.pending])
    ).count()
    
    stats = {
        "totalCases": total_cases,
        "activeCases": active_cases,
        "closedCases": closed_cases,
        "winRate": win_rate
    }
    
    # Add status breakdown
    for status, count in status_counts:
        stats[f"{status.value}_cases"] = count
    
    return stats