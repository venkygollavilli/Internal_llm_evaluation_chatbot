"""
Message Schemas
"""
from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class MessageCreate(BaseModel):
    """Schema for sending a new message"""
    content: str


class MessageResponse(BaseModel):
    """Schema for message response"""
    id: int
    session_id: int
    role: str
    content: str
    sequence_number: int
    metadata: Optional[dict] = None
    latency_ms: Optional[int] = None
    created_at: datetime
    has_feedback: bool = False

    class Config:
        from_attributes = True
