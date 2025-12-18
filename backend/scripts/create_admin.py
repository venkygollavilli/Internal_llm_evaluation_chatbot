import sys
from pathlib import Path
from getpass import getpass

# Add backend root to PYTHONPATH
BASE_DIR = Path(__file__).resolve().parent.parent
sys.path.append(str(BASE_DIR))

from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.models.user import User
from app.core.security import get_password_hash


def create_admin():
    db: Session = SessionLocal()

    try:
        print("=== Create Admin User ===")

        username = input("Username: ").strip()
        email = input("Email: ").strip()
        password = getpass("Password: ").strip()

        if not username or not email or not password:
            print("❌ All fields are required")
            sys.exit(1)

        # Check if admin already exists
        existing_user = (
            db.query(User)
            .filter((User.username == username) | (User.email == email))
            .first()
        )

        if existing_user:
            print("❌ User with this username or email already exists")
            sys.exit(1)

        admin_user = User(
            username=username,
            email=email,
            password_hash=get_password_hash(password),
            role="admin",
        )

        db.add(admin_user)
        db.commit()

        print("✅ Admin user created successfully")

    except Exception as e:
        db.rollback()
        print(f"❌ Error creating admin: {e}")
    finally:
        db.close()


if __name__ == "__main__":
    create_admin()
