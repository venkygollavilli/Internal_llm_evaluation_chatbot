from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class FeedbackCreate(BaseModel):
    rating: str  # "like" or "dislike"
    comment: Optional[str] = None


class FeedbackUpdate(BaseModel):
    rating: str
    comment: Optional[str] = None


class FeedbackResponse(BaseModel):
    id: int
    message_id: int
    user_id: int
    rating: str
    comment: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True