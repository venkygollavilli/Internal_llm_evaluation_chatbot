"""
Admin Endpoints - User Registration + Model Management Only
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_db, require_admin
from app.schemas.user import UserCreate, UserResponse
from app.schemas.llm_model import LLMModelCreate, LLMModelAdminResponse
from app.models.user import User
from app.models.llm_model import LLMModel
from app.core.security import hash_password

router = APIRouter()


@router.post("/users", response_model=UserResponse)
def create_user(
    user_data: UserCreate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    """
    Create a new user account (admin only)
    """
    # Check if username exists
    if db.query(User).filter(User.username == user_data.username).first():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username already exists"
        )

    # Check if email exists
    if db.query(User).filter(User.email == user_data.email).first():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already exists"
        )

    # Create user
    user = User(
        username=user_data.username,
        email=user_data.email,
        password_hash=hash_password(user_data.password),
        role=user_data.role
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    return user


@router.post("/models", response_model=LLMModelAdminResponse)
def create_model(
    model_data: LLMModelCreate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    """
    Add a new LLM model configuration (admin only)
    """
    # Check if model name exists
    if db.query(LLMModel).filter(LLMModel.name == model_data.name).first():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Model name already exists"
        )

    # Create model
    model = LLMModel(
        name=model_data.name,
        model_identifier=model_data.model_identifier,
        base_url=model_data.base_url,
        description=model_data.description,
        status=model_data.status,
        provider=model_data.provider,
        max_tokens_limit=model_data.max_tokens_limit
    )

    db.add(model)
    db.commit()
    db.refresh(model)

    return model
