"""
LLM Model Schemas
"""
from pydantic import BaseModel
from typing import Optional, Literal
from datetime import datetime


class LLMModelCreate(BaseModel):
    """Schema for creating a new LLM model (admin only)"""
    name: str
    model_identifier: str
    base_url: str
    description: Optional[str] = None
    status: Literal["active", "taken_down"] = "active"
    provider: Literal["groq", "azure", "mock"] = "azure"
    max_tokens_limit: int = 4096


class LLMModelResponse(BaseModel):
    """Schema for LLM model response (public - hides sensitive fields)"""
    id: int
    name: str
    description: Optional[str] = None
    max_tokens_limit: int
    provider: str = "azure"
    
    class Config:
        from_attributes = True


class LLMModelAdminResponse(BaseModel):
    """Schema for admin LLM model response (includes all fields)"""
    id: int
    name: str
    model_identifier: str
    base_url: str
    description: Optional[str] = None
    status: str
    provider: str
    max_tokens_limit: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
