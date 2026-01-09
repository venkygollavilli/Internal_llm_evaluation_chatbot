"""
LLM Model Configuration
Stores available LLM models with their vLLM endpoint configurations.
"""
from sqlalchemy import Column, Integer, String, Text, DateTime
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship

from app.database import Base


class LLMModel(Base):
    """LLM model configuration with vLLM endpoint details"""

    __tablename__ = "llm_models"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False, index=True)
    model_identifier = Column(String(200), nullable=False)
    base_url = Column(Text, nullable=False)
    description = Column(Text, nullable=True)
    status = Column(String(20), nullable=False, default="active")  # 'active' or 'taken_down'
    max_tokens_limit = Column(Integer, nullable=False, default=4096)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )
    provider = Column(String(50), nullable=False, default="azure")

    # Relationships
    sessions = relationship("Session", back_populates="model")
