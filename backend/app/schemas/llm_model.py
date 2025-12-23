from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class LLMModelBase(BaseModel):
    name: str
    model_identifier: str
    base_url: str
    description: Optional[str] = None
    status: str
    max_tokens_limit: int


class LLMModelCreate(LLMModelBase):
    pass


class LLMModelResponse(LLMModelBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
