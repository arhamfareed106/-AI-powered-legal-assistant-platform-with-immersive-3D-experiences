"""Initial schema creation

Revision ID: 001_initial_schema
Revises: 
Create Date: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss.ffffff')

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql, sqlite
import uuid

# revision identifiers, used by Alembic.
revision = '001_initial_schema'
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    # Create UserRole enum
    op.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY,
            email TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            full_name TEXT,
            role TEXT DEFAULT 'client',
            subscription_tier TEXT DEFAULT 'free',
            email_verified BOOLEAN DEFAULT 0,
            two_factor_enabled BOOLEAN DEFAULT 0,
            two_factor_secret TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            last_login TIMESTAMP,
            metadata_ JSON DEFAULT '{}'
        )
    """)
    
    op.execute("""
        CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)
    """)
    
    op.execute("""
        CREATE TABLE IF NOT EXISTS conversations (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            title TEXT,
            status TEXT DEFAULT 'active',
            context JSON DEFAULT '{}',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
    """)
    
    op.execute("""
        CREATE INDEX IF NOT EXISTS idx_conversations_user_id ON conversations(user_id)
    """)
    
    op.execute("""
        CREATE TABLE IF NOT EXISTS messages (
            id TEXT PRIMARY KEY,
            conversation_id TEXT NOT NULL,
            role TEXT NOT NULL,
            content TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE
        )
    """)
    
    op.execute("""
        CREATE INDEX IF NOT EXISTS idx_messages_conversation_id ON messages(conversation_id)
    """)
    
    op.execute("""
        CREATE TABLE IF NOT EXISTS documents (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            title TEXT NOT NULL,
            type TEXT NOT NULL,
            file_path TEXT NOT NULL,
            file_size INTEGER NOT NULL,
            content TEXT,
            metadata_ JSON DEFAULT '{}',
            signature JSON,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
    """)
    
    op.execute("""
        CREATE INDEX IF NOT EXISTS idx_documents_user_id ON documents(user_id)
    """)
    
    op.execute("""
        CREATE TABLE IF NOT EXISTS cases (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            title TEXT NOT NULL,
            case_number TEXT UNIQUE NOT NULL,
            court TEXT,
            judge TEXT,
            status TEXT DEFAULT 'pending',
            filing_date DATE,
            next_hearing DATE,
            jurisdiction TEXT,
            practice_area TEXT,
            metadata_ JSON DEFAULT '{}',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
    """)
    
    op.execute("""
        CREATE INDEX IF NOT EXISTS idx_cases_user_id ON cases(user_id)
    """)
    
    op.execute("""
        CREATE INDEX IF NOT EXISTS idx_cases_case_number ON cases(case_number)
    """)
    
    op.execute("""
        CREATE TABLE IF NOT EXISTS consultations (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            lawyer_id TEXT,
            scheduled_at TIMESTAMP NOT NULL,
            duration_minutes INTEGER NOT NULL,
            consultation_type TEXT NOT NULL,
            notes TEXT,
            status TEXT DEFAULT 'scheduled',
            meeting_url TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            completed_at TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
            FOREIGN KEY (lawyer_id) REFERENCES users(id) ON DELETE SET NULL
        )
    """)
    
    op.execute("""
        CREATE INDEX IF NOT EXISTS idx_consultations_user_id ON consultations(user_id)
    """)
    
    op.execute("""
        CREATE INDEX IF NOT EXISTS idx_consultations_scheduled_at ON consultations(scheduled_at)
    """)
    
    op.execute("""
        CREATE TABLE IF NOT EXISTS payments (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            amount DECIMAL(10, 2) NOT NULL,
            currency TEXT DEFAULT 'usd',
            status TEXT DEFAULT 'pending',
            payment_method TEXT NOT NULL,
            stripe_payment_id TEXT UNIQUE,
            refund_amount DECIMAL(10, 2),
            description TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
    """)
    
    op.execute("""
        CREATE INDEX IF NOT EXISTS idx_payments_user_id ON payments(user_id)
    """)


def downgrade() -> None:
    op.execute("DROP TABLE IF EXISTS payments")
    op.execute("DROP TABLE IF EXISTS consultations")
    op.execute("DROP TABLE IF EXISTS cases")
    op.execute("DROP TABLE IF EXISTS documents")
    op.execute("DROP TABLE IF EXISTS messages")
    op.execute("DROP TABLE IF EXISTS conversations")
    op.execute("DROP TABLE IF EXISTS users")
