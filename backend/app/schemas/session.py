from pydantic import BaseModel
from typing import Optional, Dict
from datetime import datetime


class SessionCreate(BaseModel):
    model_id: int
    title: Optional[str]
    configuration: Dict


class SessionUpdate(BaseModel):
    title: str


class SessionResponse(BaseModel):
    id: int
    user_id: int
    model_id: int
    title: Optional[str]
    configuration: Dict
    message_count: int
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True
