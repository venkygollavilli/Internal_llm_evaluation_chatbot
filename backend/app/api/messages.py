"""
Messages Endpoints
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload
from typing import List
import logging

from app.models.feedback import MessageFeedback
from app.api.deps import get_db, get_current_user
from app.schemas.message import MessageCreate, MessageResponse
from app.models.session import Session as SessionModel
from app.models.message import Message
from app.models.user import User
from app.services.llm_service import LLMService
from app.utils.logger import get_logger
from app.utils.constants import MESSAGE_ROLE_USER, MESSAGE_ROLE_ASSISTANT, MESSAGE_ROLE_SYSTEM
from app.config import settings

logger = get_logger(__name__)
router = APIRouter()


@router.post("/sessions/{session_id}/messages", response_model=MessageResponse)
async def send_message(
    session_id: int,
    message_data: MessageCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Send a message in a session and get LLM response.
    Uses database transactions to ensure atomicity.
    """
    logger.info(
        f"Processing message for session {session_id}",
        extra={"user_id": current_user.id, "session_id": session_id}
    )
    
    # Ownership check
    session = db.query(SessionModel).filter(
        SessionModel.id == session_id,
        SessionModel.user_id == current_user.id,
        SessionModel.is_active == True
    ).first()

    if not session:
        logger.warning(
            f"Session {session_id} not found or access denied",
            extra={"user_id": current_user.id, "session_id": session_id}
        )
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Session not found"
        )

    current_count = session.message_count or 0

    # Start transaction - use flush to get sequence_number without committing
    try:
        # Create user message
        user_message = Message(
            session_id=session_id,
            role=MESSAGE_ROLE_USER,
            content=message_data.content,
            sequence_number=current_count + 1
        )
        db.add(user_message)
        db.flush()  # Get sequence_number without committing

        # Build conversation history
        messages = (
            db.query(Message)
            .filter(Message.session_id == session_id)
            .order_by(Message.sequence_number.asc())
            .all()
        )

        conversation = []

        system_prompt = session.configuration.get("system_prompt", "")
        if system_prompt:
            conversation.append({"role": MESSAGE_ROLE_SYSTEM, "content": system_prompt})

        for msg in messages:
            conversation.append({"role": msg.role, "content": msg.content})

        conversation.append({"role": MESSAGE_ROLE_USER, "content": message_data.content})

        # Call LLM service
        llm_service = LLMService(db)
        try:
            response = await llm_service.send_message(
                model_id=session.model_id,
                messages=conversation,
                config=session.configuration
            )
        except ValueError as e:
            db.rollback()
            logger.error(
                f"LLM validation error for session {session_id}: {str(e)}",
                extra={"user_id": current_user.id, "session_id": session_id}
            )
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=str(e) if settings.ENVIRONMENT != "production" else "Invalid request to LLM service"
            )
        except Exception as e:
            db.rollback()
            logger.error(
                f"LLM service error for session {session_id}: {str(e)}",
                extra={"user_id": current_user.id, "session_id": session_id},
                exc_info=True
            )
            error_detail = str(e) if settings.ENVIRONMENT != "production" else "LLM service temporarily unavailable"
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=error_detail
            )

        # Create assistant message
        assistant_message = Message(
            session_id=session_id,
            role=MESSAGE_ROLE_ASSISTANT,
            content=response["content"],
            sequence_number=current_count + 2,
            response_metadata=response.get("metadata"),
            latency_ms=response.get("latency_ms")
        )
        db.add(assistant_message)

        session.message_count = current_count + 2
        db.commit()
        db.refresh(assistant_message)

        logger.info(
            f"Message processed successfully for session {session_id}",
            extra={"user_id": current_user.id, "session_id": session_id, "latency_ms": response.get("latency_ms")}
        )

        # ✅ IMPORTANT: feedback is always None on creation
        return MessageResponse(
            id=assistant_message.id,
            session_id=assistant_message.session_id,
            role=assistant_message.role,
            content=assistant_message.content,
            sequence_number=assistant_message.sequence_number,
            metadata=assistant_message.response_metadata,
            latency_ms=assistant_message.latency_ms,
            created_at=assistant_message.created_at,
            feedback=None,
            has_feedback=False
        )
    except HTTPException:
        # Re-raise HTTP exceptions
        raise
    except Exception as e:
        db.rollback()
        logger.error(
            f"Unexpected error processing message for session {session_id}: {str(e)}",
            extra={"user_id": current_user.id, "session_id": session_id},
            exc_info=True
        )
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An unexpected error occurred" if settings.ENVIRONMENT == "production" else str(e)
        )



@router.get("/sessions/{session_id}/messages", response_model=List[MessageResponse])
async def get_messages(
    session_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Get all messages for a session.
    Uses eager loading to fix N+1 query problem.
    """
    logger.debug(
        f"Fetching messages for session {session_id}",
        extra={"user_id": current_user.id, "session_id": session_id}
    )
    
    # Security: Verify session ownership and active status
    session = db.query(SessionModel).filter(
        SessionModel.id == session_id,
        SessionModel.user_id == current_user.id,
        SessionModel.is_active == True
    ).first()

    if not session:
        logger.warning(
            f"Session {session_id} not found or access denied",
            extra={"user_id": current_user.id, "session_id": session_id}
        )
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Session not found or access denied"
        )

    # Fix N+1 query: Load messages with feedback in a single query
    messages = (
        db.query(Message)
        .filter(Message.session_id == session_id)
        .order_by(Message.sequence_number.asc())
        .all()
    )

    # Get all feedback for this user in one query
    message_ids = [msg.id for msg in messages]
    feedback_map = {}
    if message_ids:
        feedbacks = (
            db.query(MessageFeedback)
            .filter(
                MessageFeedback.message_id.in_(message_ids),
                MessageFeedback.user_id == current_user.id
            )
            .all()
        )
        feedback_map = {fb.message_id: fb for fb in feedbacks}

    # Build response
    response = []
    for msg in messages:
        feedback = feedback_map.get(msg.id)
        feedback_data = None
        if feedback:
            feedback_data = {
                "id": feedback.id,
                "rating": feedback.rating,
                "comment": feedback.comment
            }
        
        response.append({
            "id": msg.id,
            "session_id": msg.session_id,
            "role": msg.role,
            "content": msg.content,
            "sequence_number": msg.sequence_number,
            "metadata": msg.response_metadata,
            "latency_ms": msg.latency_ms,
            "created_at": msg.created_at,
            "feedback": feedback_data,
            "has_feedback": feedback is not None
        })

    logger.debug(
        f"Retrieved {len(response)} messages for session {session_id}",
        extra={"user_id": current_user.id, "session_id": session_id, "message_count": len(response)}
    )
    
    return response
