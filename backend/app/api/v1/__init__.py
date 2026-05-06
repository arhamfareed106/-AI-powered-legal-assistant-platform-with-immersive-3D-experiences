from fastapi import APIRouter
from app.api.v1.endpoints import (
    auth,
    users,
    chat,
    documents,
    cases,
    payments,
    consultations,
    analytics,
)

api_router = APIRouter()

# Authentication endpoints
api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])

# User endpoints
api_router.include_router(users.router, prefix="/users", tags=["Users"])

# Chat endpoints
api_router.include_router(chat.router, prefix="/chat", tags=["Chat"])

# Document endpoints
api_router.include_router(documents.router, prefix="/documents", tags=["Documents"])

# Case endpoints
api_router.include_router(cases.router, prefix="/cases", tags=["Cases"])

# Payment endpoints
api_router.include_router(payments.router, prefix="/payments", tags=["Payments"])

# Consultation endpoints
api_router.include_router(consultations.router, prefix="/consultations", tags=["Consultations"])

# Analytics endpoints
api_router.include_router(analytics.router, prefix="/analytics", tags=["Analytics"])
