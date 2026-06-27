import os
from dotenv import load_dotenv
from typing import Optional

load_dotenv()  # Load environment variables from .env file

class Settings:
    # Security
    SECRET_KEY: str = os.getenv("SECRET_KEY")
    if not SECRET_KEY or SECRET_KEY == "your-secret-key-here":
        raise ValueError("SECRET_KEY must be set in environment variables and not be the default placeholder")
    
    # Algorithm for JWT
    ALGORITHM: str = os.getenv("ALGORITHM", "HS256")
    
    # Access token expiration minutes
    ACCESS_TOKEN_EXPIRE_MINUTES: int = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "30"))
    
    # Refresh token expiration days
    REFRESH_TOKEN_EXPIRE_DAYS: int = int(os.getenv("REFRESH_TOKEN_EXPIRE_DAYS", "7"))
    
    # Database
    DATABASE_URL: Optional[str] = os.getenv("DATABASE_URL")
    
    # Project name
    PROJECT_NAME: str = os.getenv("PROJECT_NAME", "AI Lawyer Platform")
    
    # Version
    VERSION: str = os.getenv("VERSION", "1.0.0")
    
    # API prefix
    API_V1_STR: str = "/api/v1"

settings = Settings()