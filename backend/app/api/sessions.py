"""
Sessions Endpoints
"""
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List

from app.api.deps import get_db, get_current_user
from app.schemas.session import (
    SessionCreate,
    SessionUpdate,
    SessionResponse,
    SessionListResponse
)
from app.models.session import Session as SessionModel
from app.models.llm_model import LLMModel
from app.models.user import User
from app.utils.logger import get_logger
from app.utils.constants import DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE, MODEL_STATUS_ACTIVE

logger = get_logger(__name__)
router = APIRouter()


@router.post("/sessions", response_model=SessionResponse, status_code=status.HTTP_201_CREATED)
async def create_session(
    session_data: SessionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Create a new chat session
    Fixes model + config at creation time for evaluation integrity
    """
    logger.info(
        f"User {current_user.username} creating session with model {session_data.model_id}",
        extra={"user_id": current_user.id, "model_id": session_data.model_id}
    )
    
    # Verify model exists and is active
    model = db.query(LLMModel).filter(
        LLMModel.id == session_data.model_id,
        LLMModel.status == MODEL_STATUS_ACTIVE
    ).first()

    if not model:
        logger.warning(
            f"Model {session_data.model_id} not found or not active",
            extra={"user_id": current_user.id, "model_id": session_data.model_id}
        )
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Model not found or not active"
        )

    # Validate max_tokens doesn't exceed model limit
    config_dict = session_data.configuration.model_dump()
    max_tokens = config_dict.get("max_tokens", 2048)
    if max_tokens > model.max_tokens_limit:
        logger.warning(
            f"max_tokens {max_tokens} exceeds model limit {model.max_tokens_limit}",
            extra={"user_id": current_user.id, "model_id": session_data.model_id, "max_tokens": max_tokens}
        )
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"max_tokens ({max_tokens}) exceeds model limit ({model.max_tokens_limit})"
        )
    # Enforce model limit
    config_dict["max_tokens"] = min(max_tokens, model.max_tokens_limit)

    try:
        # Create session with configuration as dict
        session = SessionModel(
            user_id=current_user.id,
            model_id=session_data.model_id,
            title=session_data.title,
            configuration=config_dict
        )

        db.add(session)
        db.commit()
        db.refresh(session)

        logger.info(
            f"Session {session.id} created successfully",
            extra={"user_id": current_user.id, "session_id": session.id, "model_id": session_data.model_id}
        )

        return session
    except Exception as e:
        db.rollback()
        logger.error(
            f"Error creating session: {str(e)}",
            extra={"user_id": current_user.id, "model_id": session_data.model_id},
            exc_info=True
        )
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create session"
        )


@router.get("/sessions", response_model=List[SessionListResponse])
async def list_sessions(
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(DEFAULT_PAGE_SIZE, ge=1, le=MAX_PAGE_SIZE, description="Number of records to return"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    List all sessions for the current user with pagination
    Returns only active sessions, ordered by most recent
    """
    logger.debug(
        f"User {current_user.username} listing sessions",
        extra={"user_id": current_user.id, "skip": skip, "limit": limit}
    )
    
    sessions = (
        db.query(SessionModel)
        .filter(
            SessionModel.user_id == current_user.id,
            SessionModel.is_active == True
        )
        .order_by(SessionModel.updated_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )

    logger.debug(
        f"Retrieved {len(sessions)} sessions for user {current_user.username}",
        extra={"user_id": current_user.id, "count": len(sessions)}
    )
    
    return sessions


@router.get("/sessions/{session_id}", response_model=SessionResponse)
def get_session(
    session_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Get session details
    Ensures ownership check for security
    """
    session = db.query(SessionModel).filter(
        SessionModel.id == session_id,
        SessionModel.user_id == current_user.id
    ).first()

    if not session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Session not found"
        )

    return session


@router.put("/sessions/{session_id}", response_model=SessionResponse)
def update_session(
    session_id: int,
    session_data: SessionUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Update session title
    Only title is editable - model & configuration are immutable
    """
    session = db.query(SessionModel).filter(
        SessionModel.id == session_id,
        SessionModel.user_id == current_user.id
    ).first()

    if not session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Session not found"
        )

    if session_data.title is not None:
        session.title = session_data.title

    db.commit()
    db.refresh(session)

    return session


@router.delete("/sessions/{session_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_session(
    session_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Soft delete a session
    Preserves messages & feedback for evaluation data
    """
    session = db.query(SessionModel).filter(
        SessionModel.id == session_id,
        SessionModel.user_id == current_user.id
    ).first()

    if not session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Session not found"
        )

    session.is_active = False
    db.commit()

    return None
