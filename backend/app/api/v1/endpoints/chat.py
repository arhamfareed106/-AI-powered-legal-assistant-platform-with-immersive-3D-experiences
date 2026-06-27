from fastapi import APIRouter, Depends, HTTPException, status, WebSocket, WebSocketDisconnect, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime
import json
import uuid

from app.db.session import get_db
from app.db.base import Conversation, Message, User, ConversationStatus, MessageRole
from app.api.v1.dependencies.auth import get_current_user
from app.core.ai_engine.legal_model import LegalAIEngine
from app.core.websocket.manager import ConnectionManager

router = APIRouter()
manager = ConnectionManager()
ai_engine = LegalAIEngine()


# Pydantic models
from pydantic import BaseModel

class MessageCreate(BaseModel):
    content: str
    attachments: Optional[List[str]] = []


class MessageResponse(BaseModel):
    id: uuid.UUID
    conversation_id: uuid.UUID
    role: MessageRole
    content: str
    created_at: datetime

    class Config:
        from_attributes = True


class ConversationCreate(BaseModel):
    title: Optional[str] = "New Conversation"


class ConversationResponse(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    title: Optional[str]
    status: ConversationStatus
    created_at: datetime

    class Config:
        from_attributes = True


@router.post("/conversations", response_model=ConversationResponse)
async def create_conversation(
    conversation_data: ConversationCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a new conversation"""
    conversation = Conversation(
        user_id=current_user.id,
        title=conversation_data.title,
    )
    
    db.add(conversation)
    db.commit()
    db.refresh(conversation)
    
    return conversation


@router.get("/conversations", response_model=List[ConversationResponse])
async def get_conversations(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get all conversations for current user"""
    conversations = (
        db.query(Conversation)
        .filter(Conversation.user_id == current_user.id)
        .filter(Conversation.status == ConversationStatus.active)
        .order_by(Conversation.created_at.desc())
        .all()
    )
    
    return conversations


@router.get("/conversations/{conversation_id}")
async def get_conversation(
    conversation_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get a specific conversation"""
    conversation = (
        db.query(Conversation)
        .filter(Conversation.id == conversation_id)
        .filter(Conversation.user_id == current_user.id)
        .first()
    )
    
    if not conversation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conversation not found"
        )
    
    return conversation


@router.get("/conversations/{conversation_id}/messages", response_model=List[MessageResponse])
async def get_messages(
    conversation_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get all messages in a conversation"""
    conversation = (
        db.query(Conversation)
        .filter(Conversation.id == conversation_id)
        .filter(Conversation.user_id == current_user.id)
        .first()
    )
    
    if not conversation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conversation not found"
        )
    
    messages = (
        db.query(Message)
        .filter(Message.conversation_id == conversation_id)
        .order_by(Message.created_at.asc())
        .all()
    )
    
    return messages


@router.post("/conversations/{conversation_id}/messages", response_model=MessageResponse)
async def send_message(
    conversation_id: uuid.UUID,
    message_data: MessageCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Send a message in a conversation"""
    # Verify conversation exists and belongs to user
    conversation = (
        db.query(Conversation)
        .filter(Conversation.id == conversation_id)
        .filter(Conversation.user_id == current_user.id)
        .first()
    )
    
    if not conversation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conversation not found"
        )
    
    # Create user message
    user_message = Message(
        conversation_id=conversation_id,
        role=MessageRole.user,
        content=message_data.content,
    )
    
    db.add(user_message)
    db.commit()
    
    # Generate AI response
    ai_response_content = await ai_engine.generate_response(
        message=message_data.content,
        conversation_history=[],  # TODO: Load conversation history
    )
    
    # Create AI message
    ai_message = Message(
        conversation_id=conversation_id,
        role=MessageRole.assistant,
        content=ai_response_content,
    )
    
    db.add(ai_message)
    db.commit()
    db.refresh(ai_message)
    
    # Send to WebSocket if connected
    await manager.send_personal_message(
        {
            "type": "message",
            "conversation_id": str(conversation_id),
            "message": {
                "id": str(ai_message.id),
                "role": ai_message.role.value,
                "content": ai_message.content,
                "created_at": ai_message.created_at.isoformat(),
            }
        },
        websocket_id=str(current_user.id)
    )
    
    return ai_message


@router.delete("/conversations/{conversation_id}")
async def delete_conversation(
    conversation_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Delete a conversation"""
    conversation = (
        db.query(Conversation)
        .filter(Conversation.id == conversation_id)
        .filter(Conversation.user_id == current_user.id)
        .first()
    )
    
    if not conversation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conversation not found"
        )
    
    conversation.status = ConversationStatus.deleted
    db.commit()
    
    return {"message": "Conversation deleted"}


@router.put("/conversations/{conversation_id}/archive")
async def archive_conversation(
    conversation_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Archive a conversation"""
    conversation = (
        db.query(Conversation)
        .filter(Conversation.id == conversation_id)
        .filter(Conversation.user_id == current_user.id)
        .first()
    )
    
    if not conversation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conversation not found"
        )
    
    conversation.status = ConversationStatus.archived
    db.commit()
    
    return {"message": "Conversation archived"}


# WebSocket endpoint
@router.websocket("/ws")
async def websocket_endpoint(
    websocket: WebSocket,
    token: Optional[str] = Query(None)
):
    """WebSocket endpoint for real-time chat"""
    # Authenticate WebSocket connection
    if not token:
        await websocket.accept()
        await websocket.close(code=status.WS_1008_POLICY_VIOLATION, reason="Authentication token required")
        return
    
    # Create database session manually
    from app.db.session import SessionLocal
    db = SessionLocal()
    
    try:
        # Validate JWT token
        from jose import jwt
        from app.config import settings
        
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        user_id: str = payload.get("sub")
        
        if user_id is None:
            await websocket.accept()
            await websocket.close(code=status.WS_1008_POLICY_VIOLATION, reason="Invalid token")
            return
            
        # Verify user exists in database
        from app.db.base import User
        import uuid
        user = db.query(User).filter(User.id == uuid.UUID(user_id)).first()
        if user is None:
            await websocket.accept()
            await websocket.close(code=status.WS_1008_POLICY_VIOLATION, reason="User not found")
            return
        
        # Accept connection with authenticated user
        await manager.connect(websocket, user_id)
        
        # Send connection confirmation
        await manager.send_personal_message(
            {"type": "connected", "user_id": user_id, "email": user.email},
            websocket_id=user_id
        )
        
        try:
            while True:
                # Receive message from client
                data = await websocket.receive_text()
                message_data = json.loads(data)
                
                # Handle different message types
                message_type = message_data.get("type")
                
                if message_type == "message":
                    # Broadcast to conversation participants
                    conversation_id = message_data.get("conversation_id")
                    content = message_data.get("content")
                    
                    # TODO: Process message and generate response
                    
                    await manager.send_personal_message(
                        {
                            "type": "message",
                            "conversation_id": conversation_id,
                            "content": content,
                        },
                        websocket_id=user_id
                    )
                
                elif message_type == "typing":
                    # Send typing indicator
                    await manager.send_personal_message(
                        {
                            "type": "typing",
                            "user_id": user_id,
                        },
                        websocket_id=user_id
                    )
                
        except WebSocketDisconnect:
            manager.disconnect(user_id)
        
    except Exception as e:
        await websocket.close()
        print(f"WebSocket error: {e}")
    finally:
        db.close()


@router.post("/analyze")
async def analyze_legal_text(
    text: str,
    type: str = "general",
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Analyze legal text"""
    analysis = await ai_engine.analyze_legal_text(text, type)
    
    return {
        "analysis": analysis,
        "type": type,
    }


@router.post("/generate")
async def generate_document(
    prompt: str,
    template: str,
    metadata: Optional[dict] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Generate a legal document"""
    document = await ai_engine.generate_document(prompt, template, metadata or {})
    
    return {
        "document": document,
        "template": template,
    }
