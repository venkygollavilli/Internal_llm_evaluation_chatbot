from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.session import Session as SessionModel
from app.models.llm_model import LLMModel
from app.schemas.session import (
    SessionCreate,
    SessionUpdate,
    SessionResponse
)
from app.api.deps import get_current_user
from app.models.user import User

router = APIRouter(
    prefix="/api/sessions",
    tags=["Sessions"]
)

#POST /api/sessions – Create new session
# Creates a new evaluation session
# Fixes model + config at creation tim
@router.post("", response_model=SessionResponse, status_code=status.HTTP_201_CREATED)
def create_session(
    payload: SessionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Check model exists and is active
    model = db.query(LLMModel).filter(
        LLMModel.id == payload.model_id,
        LLMModel.status == "active"
    ).first()

    if not model:
        raise HTTPException(status_code=404, detail="Model not found or inactive")

    session = SessionModel(
        user_id=current_user.id,
        model_id=payload.model_id,
        title=payload.title,
        configuration=payload.configuration,
        message_count=0,
        is_active=True,
    )

    db.add(session)
    db.commit()
    db.refresh(session)

    return session


#GET /api/sessions – List user’s sessions
# Shows only the logged-in user’s sessions
#  Used for “Recent chats” UI
@router.get("", response_model=list[SessionResponse])
def list_sessions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    sessions = db.query(SessionModel).filter(
        SessionModel.user_id == current_user.id,
        SessionModel.is_active == True
    ).order_by(SessionModel.created_at.desc()).all()

    return sessions

#GET /api/sessions/{id} – Get session details
# Ensures ownership check
# Prevents data leakage
@router.get("/{session_id}", response_model=SessionResponse)
def get_session(
    session_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    session = db.query(SessionModel).filter(
        SessionModel.id == session_id,
        SessionModel.user_id == current_user.id
    ).first()

    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    return session

#PUT /api/sessions/{id} – Update session title
# Only title is editable
#  Model & configuration are immutable (important for evaluation integrity)
@router.put("/{session_id}", response_model=SessionResponse)
def update_session_title(
    session_id: int,
    payload: SessionUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    session = db.query(SessionModel).filter(
        SessionModel.id == session_id,
        SessionModel.user_id == current_user.id
    ).first()

    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    session.title = payload.title
    db.commit()
    db.refresh(session)

    return session

#DELETE /api/sessions/{id} – Soft delete session
#Keeps messages & feedback
#Preserves evaluation data
@router.delete("/{session_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_session(
    session_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    session = db.query(SessionModel).filter(
        SessionModel.id == session_id,
        SessionModel.user_id == current_user.id
    ).first()

    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    session.is_active = False
    db.commit()

    return None
