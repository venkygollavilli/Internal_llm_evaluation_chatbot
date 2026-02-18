"""
Admin Endpoints - User Registration + Model Management Only
"""
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import delete
from typing import List, Optional

from app.api.deps import get_db, require_admin
from app.schemas.user import UserCreate, UserResponse
from app.schemas.llm_model import LLMModelCreate, LLMModelAdminResponse
from app.models.user import User
from app.models.llm_model import LLMModel
from app.models.session import Session as SessionModel
from app.models.feedback import MessageFeedback
from app.core.security import hash_password
from app.utils.logger import get_logger
from app.utils.constants import DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE
from app.config import settings

logger = get_logger(__name__)
router = APIRouter()


@router.get("/users", response_model=List[UserResponse])
async def list_users(
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(DEFAULT_PAGE_SIZE, ge=1, le=MAX_PAGE_SIZE, description="Number of records to return"),
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    """
    List all users with pagination (admin only)
    """
    logger.info(
        f"Admin {admin.username} listing users",
        extra={"admin_id": admin.id, "skip": skip, "limit": limit}
    )
    
    users = (
        db.query(User)
        .order_by(User.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )
    
    logger.debug(
        f"Retrieved {len(users)} users",
        extra={"admin_id": admin.id, "count": len(users)}
    )
    
    return users


@router.post("/users", response_model=UserResponse)
async def create_user(
    user_data: UserCreate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    """
    Create a new user account (admin only)
    """
    logger.info(
        f"Admin {admin.username} creating user: {user_data.username}",
        extra={"admin_id": admin.id, "username": user_data.username, "role": user_data.role}
    )
    
    try:
        # Check if username exists
        if db.query(User).filter(User.username == user_data.username).first():
            logger.warning(
                f"Username already exists: {user_data.username}",
                extra={"admin_id": admin.id, "username": user_data.username}
            )
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Username already exists"
            )

        # Check if email exists
        if db.query(User).filter(User.email == user_data.email).first():
            logger.warning(
                f"Email already exists: {user_data.email}",
                extra={"admin_id": admin.id, "email": user_data.email}
            )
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

        logger.info(
            f"User created successfully: {user.username} (ID: {user.id})",
            extra={"admin_id": admin.id, "user_id": user.id, "username": user.username}
        )

        return user
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        logger.error(
            f"Error creating user: {str(e)}",
            extra={"admin_id": admin.id, "username": user_data.username},
            exc_info=True
        )
        error_detail = str(e) if settings.ENVIRONMENT != "production" else "Failed to create user"
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=error_detail
        )


@router.delete("/users/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_user(
    user_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    """
    Delete a user account (admin only)
    Prevents admin from deleting their own account
    Safely deletes all associated sessions, messages, and feedback
    Uses transaction to ensure atomicity
    """
    logger.info(
        f"Admin {admin.username} attempting to delete user {user_id}",
        extra={"admin_id": admin.id, "target_user_id": user_id}
    )
    
    # Prevent admin from deleting themselves
    if admin.id == user_id:
        logger.warning(
            f"Admin {admin.username} attempted to delete own account",
            extra={"admin_id": admin.id}
        )
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You cannot delete your own account"
        )

    # Find the user to delete
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        logger.warning(
            f"User {user_id} not found for deletion",
            extra={"admin_id": admin.id, "target_user_id": user_id}
        )
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )

    try:
        # Start transaction - all deletions must succeed or rollback
        # Delete all feedback entries for this user
        feedback_count = db.execute(
            delete(MessageFeedback).where(MessageFeedback.user_id == user_id)
        ).rowcount

        # Delete all sessions for this user (cascade will delete messages)
        session_count = db.execute(
            delete(SessionModel).where(SessionModel.user_id == user_id)
        ).rowcount

        # Delete the user
        db.delete(user)
        db.commit()

        logger.info(
            f"User {user_id} ({user.username}) deleted successfully. "
            f"Removed {session_count} sessions and {feedback_count} feedback entries",
            extra={"admin_id": admin.id, "target_user_id": user_id, "username": user.username}
        )

        return None
    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        db.rollback()
        logger.error(
            f"Error deleting user {user_id}: {str(e)}",
            extra={"admin_id": admin.id, "target_user_id": user_id},
            exc_info=True
        )
        error_detail = str(e) if settings.ENVIRONMENT != "production" else "Failed to delete user"
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=error_detail
        )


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
