import os
from dotenv import load_dotenv
from typing import Optional, List
import secrets

load_dotenv()

class Settings:
    # Application
    APP_NAME: str = os.getenv("APP_NAME", "AI Lawyer Platform")
    APP_VERSION: str = os.getenv("APP_VERSION", "1.0.0")
    API_PREFIX: str = os.getenv("API_PREFIX", "/api/v1")
    DEBUG: bool = os.getenv("DEBUG", "true").lower() == "true"
    
    # Security
    SECRET_KEY: str = os.getenv("SECRET_KEY", "")
    if not SECRET_KEY:
        if DEBUG:
            # Generate a temporary key for development
            SECRET_KEY = secrets.token_urlsafe(32)
            print(f"⚠️  WARNING: Using auto-generated SECRET_KEY for development. Set SECRET_KEY in .env for production.")
        else:
            raise ValueError("SECRET_KEY must be set in production environment")
    
    ALGORITHM: str = os.getenv("ALGORITHM", "HS256")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "30"))
    REFRESH_TOKEN_EXPIRE_DAYS: int = int(os.getenv("REFRESH_TOKEN_EXPIRE_DAYS", "7"))
    
    # Database
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./ailawyer.db")
    
    # CORS
    CORS_ORIGINS_STR: str = os.getenv("CORS_ORIGINS", '["http://localhost:3000","http://localhost:8000"]')
    try:
        import json
        CORS_ORIGINS: List[str] = json.loads(CORS_ORIGINS_STR)
    except:
        CORS_ORIGINS: List[str] = ["http://localhost:3000", "http://localhost:8000", "http://127.0.0.1:3000", "http://127.0.0.1:8000"]
    
    # Frontend
    FRONTEND_URL: str = os.getenv("FRONTEND_URL", "http://localhost:3000")
    
    # Email Configuration (Optional)
    SMTP_HOST: Optional[str] = os.getenv("SMTP_HOST")
    SMTP_PORT: int = int(os.getenv("SMTP_PORT", "587"))
    SMTP_USER: Optional[str] = os.getenv("SMTP_USER")
    SMTP_PASSWORD: Optional[str] = os.getenv("SMTP_PASSWORD")
    SMTP_TLS: bool = os.getenv("SMTP_TLS", "true").lower() == "true"
    SMTP_SSL: bool = os.getenv("SMTP_SSL", "false").lower() == "true"
    EMAILS_FROM_EMAIL: str = os.getenv("EMAILS_FROM_EMAIL", "noreply@ailawyer.com")
    EMAILS_FROM_NAME: str = os.getenv("EMAILS_FROM_NAME", "AI Lawyer Platform")
    
    # AI Services (Optional - can be None)
    OPENAI_API_KEY: Optional[str] = os.getenv("OPENAI_API_KEY")
    ANTHROPIC_API_KEY: Optional[str] = os.getenv("ANTHROPIC_API_KEY")
    
    # Vector Database (Optional)
    PINECONE_API_KEY: Optional[str] = os.getenv("PINECONE_API_KEY")
    PINECONE_ENVIRONMENT: Optional[str] = os.getenv("PINECONE_ENVIRONMENT")
    PINECONE_INDEX_NAME: str = os.getenv("PINECONE_INDEX_NAME", "legal-documents")
    
    # Payment Processing (Optional)
    STRIPE_SECRET_KEY: Optional[str] = os.getenv("STRIPE_SECRET_KEY")
    STRIPE_WEBHOOK_SECRET: Optional[str] = os.getenv("STRIPE_WEBHOOK_SECRET")
    STRIPE_PUBLISHABLE_KEY: Optional[str] = os.getenv("STRIPE_PUBLISHABLE_KEY")
    
    # File Upload
    MAX_UPLOAD_SIZE: int = int(os.getenv("MAX_UPLOAD_SIZE", "10485760"))  # 10MB
    UPLOAD_DIR: str = os.getenv("UPLOAD_DIR", "uploads")
    
    # Rate Limiting
    RATE_LIMIT_PER_MINUTE: int = int(os.getenv("RATE_LIMIT_PER_MINUTE", "60"))

settings = Settings()

# Log configuration status
if settings.DEBUG:
    print(f"🚀 {settings.APP_NAME} v{settings.APP_VERSION}")
    print(f"📊 Database: {settings.DATABASE_URL}")
    print(f"🌐 CORS Origins: {settings.CORS_ORIGINS}")
    print(f"🤖 OpenAI: {'✅ Configured' if settings.OPENAI_API_KEY else '❌ Not configured'}")
    print(f"💳 Stripe: {'✅ Configured' if settings.STRIPE_SECRET_KEY else '❌ Not configured'}")
