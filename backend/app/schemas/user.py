"""
User Schemas
"""
from pydantic import BaseModel, EmailStr, Field, field_validator
from typing import Optional, Literal
from datetime import datetime


class UserCreate(BaseModel):
    """Schema for creating a new user (admin only)"""
    username: str = Field(..., min_length=3, max_length=100, description="Username (3-100 characters)")
    email: EmailStr = Field(..., description="Valid email address")
    password: str = Field(..., min_length=5, max_length=255, description="Password (minimum 5 characters)")
    role: Literal["admin", "user"] = "user"

    @field_validator('username')
    @classmethod
    def validate_username(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError('Username cannot be empty')
        return v.strip()

    @field_validator('password')
    @classmethod
    def validate_password(cls, v: str) -> str:
        if not v or len(v) < 5:
            raise ValueError('Password must be at least 5 characters long')
        return v


class UserResponse(BaseModel):
    """Schema for user response"""
    id: int
    username: str
    email: str
    role: str
    created_at: datetime
    last_login: Optional[datetime] = None

    class Config:
        from_attributes = True
