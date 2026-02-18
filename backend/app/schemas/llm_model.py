"""
LLM Model Schemas
"""
from pydantic import BaseModel, Field, field_validator, model_validator
from typing import Optional, Literal
from datetime import datetime


class LLMModelCreate(BaseModel):
    """Schema for creating a new LLM model (admin only)"""
    name: str = Field(..., min_length=1, max_length=100, description="Model name (1-100 characters)")
    model_identifier: str = Field(..., min_length=1, max_length=200, description="Model identifier (1-200 characters)")
    base_url: str = Field(..., min_length=1, description="Base URL for the model endpoint")
    description: Optional[str] = Field(None, max_length=1000, description="Model description (max 1000 characters)")
    status: Literal["active", "taken_down"] = "active"
    provider: Literal["groq", "azure", "mock"] = "azure"
    max_tokens_limit: int = Field(4096, ge=1, le=100000, description="Max tokens limit (1-100000)")

    @field_validator('name', 'model_identifier')
    @classmethod
    def validate_string_fields(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError('Field cannot be empty')
        return v.strip()

    @field_validator('base_url')
    @classmethod
    def validate_base_url(cls, v: str) -> str:
        if not v or not v.strip():
            # Will be validated in model_validator based on provider
            return v
        v = v.strip()
        # Basic URL validation
        if not v.startswith(('http://', 'https://', 'groq://')):
            raise ValueError('Base URL must start with http://, https://, or groq://')
        return v

    @model_validator(mode='after')
    def validate_base_url_for_provider(self):
        """Validate base_url based on provider"""
        if not self.base_url or not self.base_url.strip():
            if self.provider == 'groq':
                # Groq doesn't need base_url, set placeholder
                self.base_url = 'groq://api.groq.com'
            else:
                raise ValueError('Base URL is required for non-Groq providers')
        return self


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
