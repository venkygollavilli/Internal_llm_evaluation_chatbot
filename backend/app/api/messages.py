from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.api.deps import get_current_user
from app.models.session import Session as ChatSession
from app.models.message import Message
from app.schemas.message import MessageCreate, MessageResponse
from app.models.user import User

router = APIRouter(
    prefix="/api/sessions",
    tags=["Messages"]
)

# POST /api/sessions/{session_id}/messages
@router.post("/{session_id}/messages", response_model=MessageResponse)
def send_message(
    session_id: int,
    payload: MessageCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    session = (
        db.query(ChatSession)
        .filter(
            ChatSession.id == session_id,
            ChatSession.user_id == current_user.id,
            ChatSession.is_active == True
        )
        .first()
    )

    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    # 🔢 Get current max sequence number
    last_seq = (
        db.query(Message.sequence_number)
        .filter(Message.session_id == session.id)
        .order_by(Message.sequence_number.desc())
        .first()
    )

    next_seq = (last_seq[0] if last_seq else 0) + 1

    # 1️⃣ Save user message
    user_msg = Message(
        session_id=session.id,
        role="user",
        content=payload.content,
        sequence_number=next_seq
    )
    db.add(user_msg)
    db.commit()
    db.refresh(user_msg)

    # 2️⃣ Mock LLM response
    llm_reply = (
        "🤖 Mock AI Response:\n\n"
        f"You asked: '{payload.content}'.\n\n"
        "This is a temporary mocked response used for backend testing."
    )

    # 3️⃣ Save assistant message
    assistant_msg = Message(
        session_id=session.id,
        role="assistant",
        content=llm_reply,
        sequence_number=next_seq + 1
    )
    db.add(assistant_msg)

    # 4️⃣ Update session message count
    session.message_count = (session.message_count or 0) + 2

    db.commit()
    db.refresh(assistant_msg)

    return assistant_msg



# GET /api/sessions/{session_id}/messages
@router.get("/{session_id}/messages", response_model=list[MessageResponse])
def get_messages(
    session_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    session = (
        db.query(ChatSession)
        .filter(
            ChatSession.id == session_id,
            ChatSession.user_id == current_user.id
        )
        .first()
    )

    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    messages = (
        db.query(Message)
        .filter(Message.session_id == session.id)
        .order_by(Message.sequence_number.asc())
        .all()
    )

    return messages
