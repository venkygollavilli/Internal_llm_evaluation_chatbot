"""
Messages Endpoints
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.api.deps import get_db, get_current_user
from app.schemas.message import MessageCreate, MessageResponse
from app.models.session import Session as SessionModel
from app.models.message import Message
from app.models.user import User
from app.services.llm_service import LLMService

router = APIRouter()


@router.post("/sessions/{session_id}/messages", response_model=MessageResponse)
async def send_message(
    session_id: int,
    message_data: MessageCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Send a message and get LLM response
    """
    # Get session with ownership check
    session = db.query(SessionModel).filter(
        SessionModel.id == session_id,
        SessionModel.user_id == current_user.id,
        SessionModel.is_active == True
    ).first()

    if not session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Session not found"
        )

    # Get current message count for sequence number
    current_count = session.message_count or 0

    # Create user message
    user_message = Message(
        session_id=session_id,
        role="user",
        content=message_data.content,
        sequence_number=current_count + 1
    )
    db.add(user_message)

    # Build conversation history
    messages = db.query(Message).filter(
        Message.session_id == session_id
    ).order_by(Message.sequence_number).all()

    conversation = []

    # Add system prompt if configured
    system_prompt = session.configuration.get("system_prompt", "")
    if system_prompt:
        conversation.append({"role": "system", "content": system_prompt})

    # Add existing messages
    for msg in messages:
        conversation.append({"role": msg.role, "content": msg.content})

    # Add current user message
    conversation.append({"role": "user", "content": message_data.content})

    # Call LLM service with error handling
    llm_service = LLMService(db)
    try:
        response = await llm_service.send_message(
            model_id=session.model_id,
            messages=conversation,
            config=session.configuration
        )
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"LLM service error: {str(e)}"
        )

    # Create assistant message
    assistant_message = Message(
        session_id=session_id,
        role="assistant",
        content=response["content"],
        sequence_number=current_count + 2,
        response_metadata=response.get("metadata"),
        latency_ms=response.get("latency_ms")
    )
    db.add(assistant_message)

    # Update session message count
    session.message_count = current_count + 2
    db.commit()
    db.refresh(assistant_message)

    # Build response with has_feedback flag
    return MessageResponse(
        id=assistant_message.id,
        session_id=assistant_message.session_id,
        role=assistant_message.role,
        content=assistant_message.content,
        sequence_number=assistant_message.sequence_number,
        metadata=assistant_message.response_metadata,
        latency_ms=assistant_message.latency_ms,
        created_at=assistant_message.created_at,
        has_feedback=False
    )


@router.get("/sessions/{session_id}/messages", response_model=List[MessageResponse])
def get_messages(
    session_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Get conversation history for a session
    """
    # Verify session belongs to user
    session = db.query(SessionModel).filter(
        SessionModel.id == session_id,
        SessionModel.user_id == current_user.id
    ).first()

    if not session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Session not found"
        )

    messages = db.query(Message).filter(
        Message.session_id == session_id
    ).order_by(Message.sequence_number).all()

    # Build response with has_feedback flag
    result = []
    for msg in messages:
        result.append(MessageResponse(
            id=msg.id,
            session_id=msg.session_id,
            role=msg.role,
            content=msg.content,
            sequence_number=msg.sequence_number,
            metadata=msg.response_metadata,
            latency_ms=msg.latency_ms,
            created_at=msg.created_at,
            has_feedback=msg.feedback is not None
        ))

    return result
