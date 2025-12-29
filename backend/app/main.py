"""
FastAPI Application Entry Point
Internal LLM Evaluation Chatbot
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.api import auth, admin, models, sessions, messages, feedback

app = FastAPI(
    title="Internal LLM Evaluation Chatbot",
    description="API for evaluating LLM models deployed on Azure vLLM",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(admin.router, prefix="/api/admin", tags=["Admin"])
app.include_router(models.router, prefix="/api", tags=["Models"])
app.include_router(sessions.router, prefix="/api", tags=["Sessions"])
app.include_router(messages.router, prefix="/api", tags=["Messages"])
app.include_router(feedback.router, prefix="/api", tags=["Feedback"])


@app.get("/health")
def health_check():
    """Health check endpoint"""
    return {"status": "healthy"}
