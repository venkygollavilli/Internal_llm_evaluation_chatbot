"""
API Dependencies
Centralized dependency injection for API routes
"""
from app.database import get_db
from app.core.security import get_current_user, require_admin

__all__ = ["get_db", "get_current_user", "require_admin"]
