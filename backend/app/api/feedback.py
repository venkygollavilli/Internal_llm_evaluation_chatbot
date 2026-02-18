"""
Feedback Endpoints
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_db, get_current_user
from app.schemas.feedback import FeedbackCreate, FeedbackUpdate, FeedbackResponse
from app.models.message import Message
from app.models.feedback import MessageFeedback
from app.models.session import Session as SessionModel
from app.models.user import User

router = APIRouter()


@router.post("/messages/{message_id}/feedback", response_model=FeedbackResponse)
def create_feedback(
    message_id: int,
    feedback_data: FeedbackCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Submit feedback for a message
    Only allows feedback on assistant messages
    """
    # Get message
    message = db.query(Message).filter(Message.id == message_id).first()

    if not message:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Message not found"
        )

    # Only allow feedback on assistant messages
    if message.role != "assistant":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Feedback can only be provided for assistant messages"
        )

    # Verify session belongs to user (ownership check)
    session = db.query(SessionModel).filter(
        SessionModel.id == message.session_id,
        SessionModel.user_id == current_user.id
    ).first()

    if not session:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to provide feedback for this message"
        )

    # Check if feedback already exists for this user and message
    existing = db.query(MessageFeedback).filter(
        MessageFeedback.message_id == message_id,
        MessageFeedback.user_id == current_user.id
    ).first()

    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Feedback already exists for this message. Use update endpoint to modify."
        )

    # Create feedback
    feedback = MessageFeedback(
        message_id=message_id,
        user_id=current_user.id,
        rating=feedback_data.rating,
        comment=feedback_data.comment
    )

    db.add(feedback)
    db.commit()
    db.refresh(feedback)

    return feedback


@router.put("/messages/{message_id}/feedback", response_model=FeedbackResponse)
def update_feedback(
    message_id: int,
    feedback_data: FeedbackUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Update feedback for a message
    """
    # Get existing feedback with ownership check
    feedback = db.query(MessageFeedback).filter(
        MessageFeedback.message_id == message_id,
        MessageFeedback.user_id == current_user.id
    ).first()

    if not feedback:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Feedback not found"
        )

    # Update fields
    if feedback_data.rating is not None:
        feedback.rating = feedback_data.rating
    if feedback_data.comment is not None:
        feedback.comment = feedback_data.comment

    db.commit()
    db.refresh(feedback)

    return feedback


@router.delete("/messages/{message_id}/feedback", status_code=status.HTTP_204_NO_CONTENT)
def delete_feedback(
    message_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Delete feedback for a message
    """
    feedback = db.query(MessageFeedback).filter(
        MessageFeedback.message_id == message_id,
        MessageFeedback.user_id == current_user.id
    ).first()

    if not feedback:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Feedback not found"
        )

    db.delete(feedback)
    db.commit()

    return None
