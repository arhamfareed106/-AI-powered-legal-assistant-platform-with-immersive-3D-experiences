"""
Seed script to create demo users in the database
Run this to add test users for development
"""

import sys
import os

# Add the backend directory to Python path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '.'))

from sqlalchemy.orm import Session
import bcrypt
from app.db.session import SessionLocal, engine
from app.db.base import User, UserRole, SubscriptionTier


def get_password_hash(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')


def create_demo_users():
    """Create demo users for testing"""
    db = SessionLocal()
    
    try:
        # Demo Client User
        client_email = 'demo@example.com'
        client = db.query(User).filter(User.email == client_email).first()
        
        if not client:
            client = User(
                email=client_email,
                password_hash=get_password_hash('demo123456'),
                full_name='Demo Client',
                role=UserRole.client,
                subscription_tier=SubscriptionTier.premium,
                email_verified=True
            )
            db.add(client)
            print(f"✓ Created demo client user: {client_email} (password: demo123456)")
        else:
            print(f"ℹ Demo client user already exists: {client_email}")
        
        # Demo Lawyer User
        lawyer_email = 'lawyer@example.com'
        lawyer = db.query(User).filter(User.email == lawyer_email).first()
        
        if not lawyer:
            lawyer = User(
                email=lawyer_email,
                password_hash=get_password_hash('lawyer123456'),
                full_name='Demo Lawyer',
                role=UserRole.lawyer,
                subscription_tier=SubscriptionTier.enterprise,
                email_verified=True
            )
            db.add(lawyer)
            print(f"✓ Created demo lawyer user: {lawyer_email} (password: lawyer123456)")
        else:
            print(f"ℹ Demo lawyer user already exists: {lawyer_email}")
        
        # Demo Admin User
        admin_email = 'admin@example.com'
        admin = db.query(User).filter(User.email == admin_email).first()
        
        if not admin:
            admin = User(
                email=admin_email,
                password_hash=get_password_hash('admin123456'),
                full_name='Demo Admin',
                role=UserRole.admin,
                subscription_tier=SubscriptionTier.enterprise,
                email_verified=True
            )
            db.add(admin)
            print(f"✓ Created demo admin user: {admin_email} (password: admin123456)")
        else:
            print(f"ℹ Demo admin user already exists: {admin_email}")
        
        db.commit()
        print("\n✅ Demo users created successfully!")
        print("\nYou can now login with:")
        print("  Client:  demo@example.com / demo123456")
        print("  Lawyer:  lawyer@example.com / lawyer123456")
        print("  Admin:   admin@example.com / admin123456")
        
    except Exception as e:
        db.rollback()
        print(f"❌ Error creating demo users: {e}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    create_demo_users()
