from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.api.deps import get_current_user
from app.models.feedback import MessageFeedback
from app.models.message import Message
from app.models.user import User
from app.schemas.feedback import FeedbackCreate, FeedbackResponse

router = APIRouter(
    prefix="/api/messages",
    tags=["Feedback"]
)

#POST /api/messages/{message_id}/feedback – Submit feedback for a message
@router.post("/{message_id}/feedback", response_model=FeedbackResponse)
def create_feedback(
    message_id: int,
    payload: FeedbackCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    message = db.query(Message).filter(Message.id == message_id).first()

    if not message or message.role != "assistant":
        raise HTTPException(status_code=400, detail="Invalid message")

    existing = (
        db.query(MessageFeedback)
        .filter(
            MessageFeedback.message_id == message_id,
            MessageFeedback.user_id == current_user.id
        )
        .first()
    )

    if existing:
        raise HTTPException(status_code=409, detail="Feedback already exists")

    feedback = MessageFeedback(
        message_id=message_id,
        user_id=current_user.id,
        rating=payload.rating,
        comment=payload.comment
    )

    db.add(feedback)
    db.commit()
    db.refresh(feedback)

    return feedback

#POST /api/messages/{message_id}/feedback – Submit feedback for a message
@router.put("/{message_id}/feedback", response_model=FeedbackResponse)
def update_feedback(
    message_id: int,
    payload: FeedbackCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    feedback = (
        db.query(MessageFeedback)
        .filter(
            MessageFeedback.message_id == message_id,
            MessageFeedback.user_id == current_user.id
        )
        .first()
    )

    if not feedback:
        raise HTTPException(status_code=404, detail="Feedback not found")

    feedback.rating = payload.rating
    feedback.comment = payload.comment

    db.commit()
    db.refresh(feedback)

    return feedback

#DELETE /api/messages/{message_id}/feedback – Delete feedback for a message
@router.delete("/{message_id}/feedback", status_code=204)
def delete_feedback(
    message_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    feedback = (
        db.query(MessageFeedback)
        .filter(
            MessageFeedback.message_id == message_id,
            MessageFeedback.user_id == current_user.id
        )
        .first()
    )

    if not feedback:
        raise HTTPException(status_code=404, detail="Feedback not found")

    db.delete(feedback)
    db.commit()

    return None
