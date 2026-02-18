"""
Session Schemas
"""
from pydantic import BaseModel, Field, field_validator
from typing import Optional
from datetime import datetime


class SessionConfiguration(BaseModel):
    """Schema for session LLM configuration"""
    temperature: float = Field(0.7, ge=0.0, le=2.0, description="Temperature (0.0-2.0)")
    top_p: float = Field(0.9, ge=0.0, le=1.0, description="Top-p (0.0-1.0)")
    max_tokens: int = Field(2048, ge=1, le=100000, description="Max tokens (1-100000)")
    frequency_penalty: float = Field(0.0, ge=-2.0, le=2.0, description="Frequency penalty (-2.0 to 2.0)")
    presence_penalty: float = Field(0.0, ge=-2.0, le=2.0, description="Presence penalty (-2.0 to 2.0)")
    system_prompt: str = Field("", max_length=5000, description="System prompt (max 5000 characters)")

    @field_validator('system_prompt')
    @classmethod
    def validate_system_prompt(cls, v: str) -> str:
        return v.strip() if v else ""


class SessionCreate(BaseModel):
    """Schema for creating a new session"""
    model_id: int = Field(..., gt=0, description="Model ID (must be positive)")
    title: Optional[str] = Field(None, max_length=255, description="Session title (max 255 characters)")
    configuration: SessionConfiguration

    @field_validator('title')
    @classmethod
    def validate_title(cls, v: Optional[str]) -> Optional[str]:
        if v is not None:
            v = v.strip()
            if len(v) > 255:
                raise ValueError('Title must be less than 255 characters')
            return v if v else None
        return None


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
