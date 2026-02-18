"""
Message Schemas
"""
from pydantic import BaseModel, Field, field_validator
from typing import Optional
from datetime import datetime


class FeedbackOut(BaseModel):
    id: int
    rating: str
    comment: Optional[str] = None


class MessageCreate(BaseModel):
    content: str = Field(
        ...,
        min_length=1,
        max_length=10000,
        description="Message content (1-10000 characters)"
    )

    @field_validator('content')
    @classmethod
    def validate_content(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError('Message content cannot be empty')
        return v.strip()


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

