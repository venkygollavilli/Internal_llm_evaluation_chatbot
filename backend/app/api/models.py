"""
Models Endpoints (Public - Active Models Only)
"""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List

from app.api.deps import get_db, get_current_user
from app.schemas.llm_model import LLMModelResponse
from app.models.llm_model import LLMModel
from app.models.user import User

router = APIRouter()


@router.get("/models", response_model=List[LLMModelResponse])
def list_models(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    List all active LLM models (for dropdown selection)
    Note: Returns limited fields for security (no base_url or model_identifier)
    """
    models = db.query(LLMModel).filter(
        LLMModel.status == "active"
    ).all()

    return models
