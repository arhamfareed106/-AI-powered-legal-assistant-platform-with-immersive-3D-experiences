# BACKEND_SETUP_GUIDE.md

## Quick Start - Development Environment

### 1. Prerequisites
- Python 3.10+ (tested with 3.13)
- pip package manager
- SQLite3 (usually included)
- Virtual environment (recommended)

### 2. Installation

```bash
# Navigate to backend directory
cd backend

# Create virtual environment (optional but recommended)
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt
```

### 3. Environment Configuration

```bash
# Copy .env.example to .env
cp .env.example .env

# Edit .env with your values:
# - For development, most defaults are acceptable
# - Only REQUIRED: SECRET_KEY (must be valid), DATABASE_URL
# - API keys can be placeholders initially (OpenAI, Stripe, etc.)
```

### 4. Database Setup

```bash
# Apply migrations to create database schema
alembic upgrade head

# Verify tables were created
sqlite3 ailawyer.db ".tables"
# Should show: users conversations messages documents cases consultations payments

# (Optional) Check schema
sqlite3 ailawyer.db ".schema users"
```

### 5. Start Backend Server

```bash
# Start with auto-reload for development
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# Should see output like:
# INFO:     Uvicorn running on http://0.0.0.0:8000
# INFO:     Application startup complete
```

### 6. Verify Backend is Running

```bash
# In another terminal, test the health endpoint
curl http://localhost:8000/health

# Should return: {"status":"healthy","version":"1.0.0"}

# Test API documentation
# Open in browser: http://localhost:8000/docs
```

## Database Migrations

### Creating New Migrations

When you modify models in `app/db/base.py`, create a new migration:

```bash
# Auto-generate migration based on model changes
alembic revision --autogenerate -m "Description of changes"

# This creates a new file in alembic/versions/
# Review the generated migration before applying
```

### Applying Migrations

```bash
# Apply all pending migrations
alembic upgrade head

# Apply specific migration
alembic upgrade <revision_id>

# Rollback one migration
alembic downgrade -1

# Rollback to specific migration
alembic downgrade <revision_id>
```

## Troubleshooting

### "SECRET_KEY must be set in environment variables"
**Solution:** Edit `.env` and ensure `SECRET_KEY` has a valid non-placeholder value
```bash
# Generate a new secret key
python -c "import secrets; print(secrets.token_urlsafe(32))"
# Then add to .env: SECRET_KEY=<generated_value>
```

### "sqlite3.OperationalError: no such table"
**Solution:** Run migrations to create tables
```bash
alembic upgrade head
```

### "ModuleNotFoundError: No module named 'app'"
**Solution:** Make sure you're in the `backend` directory when running uvicorn
```bash
cd backend
python -m uvicorn app.main:app --reload
```

### "CORS issues" when calling from frontend
**Solution:** Verify frontend origin is in CORS_ORIGINS in `.env`
```bash
# In .env, CORS_ORIGINS should include your frontend URL:
CORS_ORIGINS=["http://localhost:3000","http://localhost:8000"]
```

## Configuration

### Required Environment Variables
- `DATABASE_URL` - Database connection string
- `SECRET_KEY` - Used for JWT token signing (must be valid, non-placeholder)
- `ALGORITHM` - JWT algorithm (default: HS256)

### Optional Environment Variables (for features)
- `OPENAI_API_KEY` - OpenAI API key for AI features
- `STRIPE_SECRET_KEY` - Stripe secret key for payment processing
- `SENDGRID_API_KEY` - SendGrid API key for email
- `PINECONE_API_KEY` - Pinecone API key for vector search

### Development vs Production
- **Development**: SQLite database, DEBUG=true, local URLs
- **Production**: PostgreSQL, DEBUG=false, production URLs, real API keys

## Testing

### Running Tests

```bash
# Run all tests
pytest

# Run with verbose output
pytest -v

# Run specific test file
pytest tests/test_auth.py

# Run with coverage
pytest --cov=app tests/
```

### Test Database

Tests use a separate `test.db` database to avoid affecting development data.

## API Documentation

Once the backend is running:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

## Common Tasks

### Add a New Endpoint

1. Create endpoint function in `app/api/v1/endpoints/`
2. Add path parameters and dependencies
3. Import into `app/api/v1/__init__.py`
4. Test with curl or Swagger UI

### Add a New Database Model

1. Add model class to `app/db/base.py`
2. Create migration: `alembic revision --autogenerate -m "Add new model"`
3. Apply migration: `alembic upgrade head`
4. Create Pydantic schema in `app/schemas/`
5. Create endpoints to interact with the model

### Reset Database

```bash
# Delete all data and recreate schema
rm ailawyer.db
alembic upgrade head
```

## Useful Commands Reference

```bash
# Database
sqlite3 ailawyer.db ".tables"              # List tables
sqlite3 ailawyer.db ".schema users"        # Show table schema
sqlite3 ailawyer.db "SELECT * FROM users"  # Query data

# Alembic
alembic current                            # Show current revision
alembic history                            # Show migration history
alembic branches                           # Show branches

# Backend
python -m uvicorn app.main:app --reload    # Start dev server
python -c "from app.db.base import Base; print('OK')"  # Test imports

# Testing
pytest --collect-only                      # List all tests
pytest -k "auth"                           # Run only auth tests
pytest --pdb                               # Drop into debugger on failure
```

## Next Steps

1. ✅ Install dependencies
2. ✅ Configure `.env`
3. ✅ Run migrations
4. ✅ Start backend
5. ⏳ Create test user: Use `/api/v1/auth/register` endpoint
6. ⏳ Test login: Use `/api/v1/auth/login` endpoint
7. ⏳ Connect frontend

---

For more detailed API documentation, see `API_DOCUMENTATION.md` (to be created).
