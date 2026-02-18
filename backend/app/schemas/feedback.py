"""
Feedback Schemas
"""
from pydantic import BaseModel, Field, field_validator
from typing import Optional, Literal
from datetime import datetime


class FeedbackCreate(BaseModel):
    """Schema for creating feedback"""
    rating: Literal["like", "dislike"] = Field(..., description="Feedback rating: like or dislike")
    comment: Optional[str] = Field(None, max_length=1000, description="Optional comment (max 1000 characters)")

    @field_validator('comment')
    @classmethod
    def validate_comment(cls, v: Optional[str]) -> Optional[str]:
        if v is not None:
            v = v.strip()
            if len(v) > 1000:
                raise ValueError('Comment must be less than 1000 characters')
            return v if v else None
        return None


class FeedbackUpdate(BaseModel):
    """Schema for updating feedback"""
    rating: Optional[Literal["like", "dislike"]] = Field(None, description="Feedback rating: like or dislike")
    comment: Optional[str] = Field(None, max_length=1000, description="Optional comment (max 1000 characters)")

    @field_validator('comment')
    @classmethod
    def validate_comment(cls, v: Optional[str]) -> Optional[str]:
        if v is not None:
            v = v.strip()
            if len(v) > 1000:
                raise ValueError('Comment must be less than 1000 characters')
            return v if v else None
        return None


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
