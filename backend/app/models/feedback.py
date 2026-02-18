"""
Message Feedback Model
Stores user feedback for individual messages.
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
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship

from app.database import Base


class MessageFeedback(Base):
    """User feedback for individual messages"""

    __tablename__ = "message_feedback"

    id = Column(Integer, primary_key=True, index=True)
    message_id = Column(
        Integer,
        ForeignKey("messages.id"),
        nullable=False,
        index=True
    )
    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        index=True
    )
    rating = Column(String(20), nullable=False)  # 'like' or 'dislike'
    comment = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Composite unique constraint: one feedback per user per message
    __table_args__ = (
        UniqueConstraint('message_id', 'user_id', name='uq_message_user_feedback'),
    )

    # Relationships
    message = relationship("Message", back_populates="feedback")
    user = relationship("User", back_populates="feedbacks")
