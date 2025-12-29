"""
Database Initialization Script
Creates all tables in the database
"""
import sys
from pathlib import Path

# Add parent directory to path
sys.path.insert(0, str(Path(__file__).parent.parent))

from app.database import engine, Base
from app.models import User, LLMModel, Session, Message, MessageFeedback


def init_db():
    """Initialize database by creating all tables"""
    print("=" * 50)
    print("Creating database tables...")
    print("=" * 50)

    Base.metadata.create_all(bind=engine)

    print("✅ Database tables created successfully!")
    print("")
    print("Tables created:")
    print("  - users")
    print("  - llm_models")
    print("  - sessions")
    print("  - messages")
    print("  - message_feedback")
    print("=" * 50)


if __name__ == "__main__":
    init_db()

