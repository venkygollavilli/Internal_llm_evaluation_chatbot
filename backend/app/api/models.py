from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.api.deps import get_current_user,require_admin
from app.models.llm_model import LLMModel

router = APIRouter(prefix="/models", tags=["Models"])


@router.get("/")
def list_models(
    db: Session = Depends(get_db),
    user = Depends(get_current_user),
):
    return db.query(LLMModel).all()

@router.post("/")
def create_model(
    model_data: dict,
    db: Session = Depends(get_db),
    admin = Depends(require_admin),
):
    model = LLMModel(**model_data)
    db.add(model)
    db.commit()
    db.refresh(model)
    return model