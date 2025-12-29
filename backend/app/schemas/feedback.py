"""
Feedback Schemas
"""
from pydantic import BaseModel
from typing import Optional, Literal
from datetime import datetime


class FeedbackCreate(BaseModel):
    """Schema for creating feedback"""
    rating: Literal["like", "dislike"]
    comment: Optional[str] = None


class FeedbackUpdate(BaseModel):
    """Schema for updating feedback"""
    rating: Optional[Literal["like", "dislike"]] = None
    comment: Optional[str] = None


class FeedbackResponse(BaseModel):
    """Schema for feedback response"""
    id: int
    message_id: int
    user_id: int
    rating: str
    comment: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True
