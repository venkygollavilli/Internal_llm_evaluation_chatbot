"""
User Schemas
"""
from pydantic import BaseModel, EmailStr
from typing import Optional, Literal
from datetime import datetime


class UserCreate(BaseModel):
    """Schema for creating a new user (admin only)"""
    username: str
    email: EmailStr
    password: str
    role: Literal["admin", "user"] = "user"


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
