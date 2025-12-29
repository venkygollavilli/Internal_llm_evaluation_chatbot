"""
Authentication Service
Business logic for authentication operations
"""
from sqlalchemy.orm import Session
from datetime import datetime

from app.models.user import User
from app.core.security import verify_password, create_access_token


class AuthService:
    """Service for authentication operations"""

    def __init__(self, db: Session):
        self.db = db

    def authenticate_user(self, username: str, password: str) -> User | None:
        """
        Authenticate a user by username and password

        Args:
            username: The username to authenticate
            password: The plain text password

        Returns:
            User object if authentication successful, None otherwise
        """
        user = self.db.query(User).filter(User.username == username).first()

        if not user:
            return None

        if not verify_password(password, user.password_hash):
            return None

        return user

    def update_last_login(self, user: User) -> None:
        """Update the user's last login timestamp"""
        user.last_login = datetime.utcnow()
        self.db.commit()

    def create_token_for_user(self, user: User) -> str:
        """Create a JWT token for the user"""
        return create_access_token(data={"sub": user.id})
