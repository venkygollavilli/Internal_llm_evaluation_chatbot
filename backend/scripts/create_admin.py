"""
Create Initial Admin User Script
Run this script to create the first admin user
"""
import sys
from pathlib import Path

# Add parent directory to path
sys.path.insert(0, str(Path(__file__).parent.parent))

from app.database import SessionLocal
from app.models.user import User
from app.core.security import hash_password


def create_admin(
    username: str = "admin",
    email: str = "admin@company.com",
    password: str = "change_this_password"
):
    """Create the initial admin user"""
    db = SessionLocal()

    try:
        # Check if admin user already exists
        existing_admin = db.query(User).filter(User.role == "admin").first()
        if existing_admin:
            print(f"Admin user already exists: {existing_admin.username}")
            return

        # Check if username already exists
        if db.query(User).filter(User.username == username).first():
            print(f"Username '{username}' already exists")
            return

        # Check if email already exists
        if db.query(User).filter(User.email == email).first():
            print(f"Email '{email}' already exists")
            return

        # Create admin user
        admin = User(
            username=username,
            email=email,
            password_hash=hash_password(password),
            role="admin"
        )

        db.add(admin)
        db.commit()

        print("=" * 50)
        print("Admin user created successfully!")
        print("=" * 50)
        print(f"  Username: {username}")
        print(f"  Email: {email}")
        print(f"  Password: {password}")
        print("")
        print("⚠️  IMPORTANT: Change the password after first login!")
        print("=" * 50)

    except Exception as e:
        db.rollback()
        print(f"❌ Error creating admin: {e}")
    finally:
        db.close()


if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser(description="Create admin user")
    parser.add_argument("--username", default="admin", help="Admin username")
    parser.add_argument("--email", default="admin@company.com", help="Admin email")
    parser.add_argument("--password", default="change_this_password", help="Admin password")

    args = parser.parse_args()

    create_admin(
        username=args.username,
        email=args.email,
        password=args.password
    )
