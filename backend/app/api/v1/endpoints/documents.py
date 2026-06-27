import os
import uuid
import aiofiles
from pathlib import Path
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.db.base import User, Document, DocumentType
from app.api.v1.dependencies.auth import get_current_user
from app.core.config import settings
from app.core.ai_engine import LegalAIEngine

router = APIRouter()
ai_engine = LegalAIEngine()

# File validation constants
ALLOWED_EXTENSIONS = {'.pdf', '.doc', '.docx', '.txt', '.jpg', '.jpeg', '.png'}
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB

class FileValidator:
    """Handles file validation for uploads"""
    
    @staticmethod
    def validate_file_size(file: UploadFile) -> bool:
        """Validate file size"""
        return file.size <= MAX_FILE_SIZE if hasattr(file, 'size') else True
    
    @staticmethod
    def validate_file_extension(filename: str) -> bool:
        """Validate file extension"""
        if not filename:
            return False
        ext = Path(filename).suffix.lower()
        return ext in ALLOWED_EXTENSIONS
    
    @staticmethod
    def validate_file_type(file: UploadFile) -> bool:
        """Validate file MIME type"""
        allowed_mimes = {
            'application/pdf',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'text/plain',
            'image/jpeg',
            'image/png'
        }
        return file.content_type in allowed_mimes
    
    @classmethod
    def validate_file(cls, file: UploadFile) -> tuple[bool, Optional[str]]:
        """Complete file validation"""
        if not cls.validate_file_extension(file.filename):
            return False, f"File extension not allowed. Allowed: {', '.join(ALLOWED_EXTENSIONS)}"
        
        if not cls.validate_file_type(file):
            return False, "File type not allowed"
            
        if not cls.validate_file_size(file):
            return False, f"File size exceeds {MAX_FILE_SIZE // (1024*1024)}MB limit"
            
        return True, None

class FileStorage:
    """Handles secure file storage operations"""
    
    def __init__(self, upload_dir: str = "uploads"):
        self.upload_dir = Path(upload_dir)
        self.upload_dir.mkdir(exist_ok=True)
    
    async def save_file(self, file: UploadFile, user_id: uuid.UUID) -> tuple[str, str, int]:
        """Save uploaded file and return file path, filename, and size"""
        # Generate unique filename
        file_extension = Path(file.filename).suffix
        unique_filename = f"{user_id}_{uuid.uuid4()}{file_extension}"
        file_path = self.upload_dir / unique_filename
        
        # Save file
        size = 0
        async with aiofiles.open(file_path, 'wb') as f:
            while chunk := await file.read(8192):  # Read in 8KB chunks
                await f.write(chunk)
                size += len(chunk)
        
        # Reset file position for potential reuse
        await file.seek(0)
        
        return str(file_path), unique_filename, size
    
    def delete_file(self, file_path: str) -> bool:
        """Delete file from storage"""
        try:
            os.remove(file_path)
            return True
        except OSError:
            return False
    
    def get_file_path(self, filename: str) -> Path:
        """Get full file path"""
        return self.upload_dir / filename

# Initialize storage
file_storage = FileStorage(settings.UPLOAD_DIR if hasattr(settings, 'UPLOAD_DIR') else "uploads")

@router.post("/upload", status_code=status.HTTP_201_CREATED)
async def upload_document(
    file: UploadFile = File(...),
    title: str = None,
    doc_type: DocumentType = DocumentType.contract,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Upload a new document"""
    # Validate file
    is_valid, error_message = FileValidator.validate_file(file)
    if not is_valid:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=error_message
        )
    
    # Use original filename if title not provided
    if not title:
        title = file.filename
    
    # Save file
    try:
        file_path, stored_filename, file_size = await file_storage.save_file(file, current_user.id)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to save file: {str(e)}"
        )
    
    # Create document record
    document = Document(
        user_id=current_user.id,
        title=title,
        type=doc_type,
        file_path=file_path,
        file_size=file_size,
        content="",  # Content can be extracted later if needed
        metadata_={
            "original_filename": file.filename,
            "stored_filename": stored_filename,
            "content_type": file.content_type
        }
    )
    
    db.add(document)
    db.commit()
    db.refresh(document)
    
    return {
        "id": str(document.id),
        "title": document.title,
        "type": document.type,
        "filename": file.filename,
        "size": document.file_size,
        "created_at": document.created_at
    }

@router.get("/", response_model=List[dict])
async def get_documents(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get all documents for current user"""
    documents = db.query(Document).filter(Document.user_id == current_user.id).all()
    return [
        {
            "id": str(doc.id),
            "title": doc.title,
            "type": doc.type,
            "size": doc.file_size,
            "created_at": doc.created_at,
            "updated_at": doc.updated_at
        }
        for doc in documents
    ]

@router.get("/{document_id}")
async def get_document(
    document_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get a specific document"""
    document = db.query(Document).filter(
        Document.id == document_id,
        Document.user_id == current_user.id
    ).first()
    
    if not document:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found"
        )
    
    return {
        "id": str(document.id),
        "title": document.title,
        "type": document.type,
        "size": document.file_size,
        "content": document.content,
        "created_at": document.created_at,
        "updated_at": document.updated_at,
        "metadata": document.metadata_
    }

@router.put("/{document_id}")
async def update_document(
    document_id: uuid.UUID,
    title: str = None,
    doc_type: DocumentType = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update a document"""
    document = db.query(Document).filter(
        Document.id == document_id,
        Document.user_id == current_user.id
    ).first()
    
    if not document:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found"
        )
    
    # Update fields if provided
    if title is not None:
        document.title = title
    if doc_type is not None:
        document.type = doc_type
    
    document.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(document)
    
    return {
        "id": str(document.id),
        "title": document.title,
        "type": document.type,
        "message": "Document updated successfully"
    }

@router.delete("/{document_id}")
async def delete_document(
    document_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Delete a document"""
    document = db.query(Document).filter(
        Document.id == document_id,
        Document.user_id == current_user.id
    ).first()
    
    if not document:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found"
        )
    
    # Delete file from storage
    if document.file_path:
        file_storage.delete_file(document.file_path)
    
    # Delete document record
    db.delete(document)
    db.commit()
    
    return {"message": "Document deleted successfully"}

@router.post("/{document_id}/analyze")
async def analyze_document(
    document_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Analyze a document with AI"""
    document = db.query(Document).filter(
        Document.id == document_id,
        Document.user_id == current_user.id
    ).first()
    
    if not document:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found"
        )
    
    # Extract text from document if not already done
    # For simplicity, we'll use the file content or placeholder text
    # In production, you'd use libraries like PyPDF2, python-docx, etc.
    text_to_analyze = document.content
    
    # If no content extracted yet, use filename as placeholder or extract based on file type
    if not text_to_analyze:
        # This is a simplified version - in production you'd extract text based on file type
        text_to_analyze = f"Document: {document.filename}\nType: {document.type}\nSize: {document.file_size} bytes"
        
        # Try to extract text based on file extension for demo purposes
        file_ext = Path(document.filename or "").suffix.lower()
        if file_ext == '.txt' and document.file_path and os.path.exists(document.file_path):
            try:
                async with aiofiles.open(document.file_path, 'r', encoding='utf-8') as f:
                    text_to_analyze = await f.read()
            except:
                text_to_analyze = "Unable to extract text content"
    
    # Perform AI analysis
    try:
        analysis_result = await ai_engine.analyze_legal_text(
            text=text_to_analyze,
            text_type=document.type.value if hasattr(document.type, 'value') else str(document.type),
            max_tokens=1500
        )
        
        # Update document with analysis results
        document.content = text_to_analyze[:5000]  # Store first 5000 chars as preview
        document.metadata_ = {
            **document.metadata_,
            "analysis": analysis_result,
            "analyzed_at": datetime.utcnow().isoformat()
        }
        
        db.commit()
        db.refresh(document)
        
        return {
            "document_id": str(document.id),
            "analysis": analysis_result,
            "analyzed_at": document.metadata_.get("analyzed_at")
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Analysis failed: {str(e)}"
        )

@router.post("/{document_id}/sign")
async def sign_document(
    document_id: uuid.UUID,
    signature_data: dict,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Sign a document electronically"""
    document = db.query(Document).filter(
        Document.id == document_id,
        Document.user_id == current_user.id
    ).first()
    
    if not document:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found"
        )
    
    # Initialize signature if not exists
    if not document.signature:
        document.signature = {}
    
    # Update document with signature
    document.signature.update({
        "signed_by": str(current_user.id),
        "signed_at": signature_data.get("timestamp", datetime.utcnow().isoformat()),
        "signature_type": signature_data.get("type", "electronic"),
        "signature_data": signature_data.get("data", {})
    })
    
    document.updated_at = datetime.utcnow()
    db.commit()
    
    return {
        "message": "Document signed successfully",
        "signature": document.signature
    }

@router.post("/{document_id}/share")
async def share_document(
    document_id: uuid.UUID,
    email: str,
    permissions: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Share a document with another user"""
    document = db.query(Document).filter(
        Document.id == document_id,
        Document.user_id == current_user.id
    ).first()
    
    if not document:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found"
        )
    
    # TODO: Implement actual sharing logic with permissions
    # For now, just update metadata
    if "shared_with" not in document.metadata_:
        document.metadata_["shared_with"] = []
    
    document.metadata_["shared_with"].append({
        "email": email,
        "permissions": permissions,
        "shared_at": datetime.utcnow().isoformat()
    })
    
    document.updated_at = datetime.utcnow()
    db.commit()
    
    return {
        "message": f"Document shared with {email}",
        "permissions": permissions,
        "shared_at": document.metadata_["shared_with"][-1]["shared_at"]
    }

@router.get("/{document_id}/download")
async def download_document(
    document_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Download a document"""
    document = db.query(Document).filter(
        Document.id == document_id,
        Document.user_id == current_user.id
    ).first()
    
    if not document:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found"
        )
    
    if not document.file_path or not os.path.exists(document.file_path):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="File not found on server"
        )
    
    # Return file for download
    from fastapi.responses import FileResponse
    
    return FileResponse(
        path=document.file_path,
        filename=document.metadata_.get("original_filename", "document"),
        media_type=document.metadata_.get("content_type", "application/octet-stream")
    )