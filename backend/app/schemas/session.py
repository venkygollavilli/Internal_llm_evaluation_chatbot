"""
Session Schemas
"""
from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class SessionConfiguration(BaseModel):
    """Schema for session LLM configuration"""
    temperature: float = 0.7
    top_p: float = 0.9
    max_tokens: int = 2048
    frequency_penalty: float = 0.0
    presence_penalty: float = 0.0
    system_prompt: str = ""


class SessionCreate(BaseModel):
    """Schema for creating a new session"""
    model_id: int
    title: Optional[str] = None
    configuration: SessionConfiguration


class SessionUpdate(BaseModel):
    """Schema for updating a session"""
    title: Optional[str] = None


class SessionResponse(BaseModel):
    """Schema for session response"""
    id: int
    user_id: int
    model_id: int
    title: Optional[str] = None
    configuration: dict
    message_count: int
    is_active: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class SessionListResponse(BaseModel):
    """Schema for session list item (lighter response)"""
    id: int
    title: Optional[str] = None
    model_id: int
    message_count: int
    is_active: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
