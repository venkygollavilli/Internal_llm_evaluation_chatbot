#!/usr/bin/env python3
"""
Fix alembic version table by updating stale revision reference
"""
import sys
from pathlib import Path

# Add parent directory to path
sys.path.insert(0, str(Path(__file__).parent.parent))

from sqlalchemy import create_engine, text
from app.config import settings

def fix_alembic_version():
    """Update alembic_version table to point to correct revision"""
    engine = create_engine(settings.DATABASE_URL)
    
    with engine.connect() as conn:
        # Check current version
        result = conn.execute(text("SELECT version_num FROM alembic_version"))
        current_version = result.scalar()
        print(f"Current alembic version in DB: {current_version}")
        
        # Update to fix_feedback_constraint (the latest valid revision before our new one)
        conn.execute(text("UPDATE alembic_version SET version_num = 'fix_feedback_constraint'"))
        conn.commit()
        print("Updated alembic_version to 'fix_feedback_constraint'")
        
        # Verify
        result = conn.execute(text("SELECT version_num FROM alembic_version"))
        new_version = result.scalar()
        print(f"New alembic version in DB: {new_version}")

if __name__ == "__main__":
    fix_alembic_version()
