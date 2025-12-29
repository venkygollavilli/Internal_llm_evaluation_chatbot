"""
Message Model
Stores individual messages within chat sessions.
"""
from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    DateTime,
    ForeignKey,
    UniqueConstraint
)
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship

from app.database import Base


class Message(Base):
    """Individual message within a chat session"""

    __tablename__ = "messages"

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(Integer, ForeignKey("sessions.id"), nullable=False)
    role = Column(String(20), nullable=False)  # 'user' or 'assistant'
    content = Column(Text, nullable=False)
    sequence_number = Column(Integer, nullable=False)
    response_metadata = Column("metadata", JSONB, nullable=True)
    latency_ms = Column(Integer, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Unique constraint for sequence within session
    __table_args__ = (
        UniqueConstraint(
            "session_id",
            "sequence_number",
            name="uq_session_sequence"
        ),
    )

    # Relationships
    session = relationship("Session", back_populates="messages")
    feedback = relationship(
        "MessageFeedback",
        back_populates="message",
        uselist=False
    )
