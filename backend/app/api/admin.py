from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.schemas.user import UserCreate, UserResponse
from app.api.deps import require_admin
from app.core.security import get_password_hash
from app.schemas.llm_model import LLMModelCreate, LLMModelResponse
from app.models.llm_model import LLMModel

router = APIRouter(prefix="/api/admin", tags=["Admin"])


@router.post("/users", response_model=UserResponse)
def create_user(
    user_in: UserCreate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(require_admin),
):
    # Check if username exists
    if db.query(User).filter(User.username == user_in.username).first():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username already exists",
        )

    # Check if email exists
    if db.query(User).filter(User.email == user_in.email).first():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already exists",
        )

    user = User(
        username=user_in.username,
        email=user_in.email,
        password_hash=get_password_hash(user_in.password),
        role=user_in.role,
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    return user

@router.post("/", dependencies=[Depends(require_admin)])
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