"""
Message Schemas
"""
from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class FeedbackOut(BaseModel):
    id: int
    rating: str
    comment: Optional[str] = None


class MessageCreate(BaseModel):
    content: str


class MessageResponse(BaseModel):
    id: int
    session_id: int
    role: str
    content: str
    sequence_number: int
    metadata: Optional[dict] = None
    latency_ms: Optional[int] = None
    created_at: datetime

    feedback: Optional[FeedbackOut] = None
    has_feedback: bool = False

    class Config:
        from_attributes = True

