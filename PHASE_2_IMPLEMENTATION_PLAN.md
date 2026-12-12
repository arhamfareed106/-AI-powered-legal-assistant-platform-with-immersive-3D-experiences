# PHASE_2_IMPLEMENTATION_PLAN.md

## Objective
Establish technical foundation by fixing critical blockers in correct priority order.

## Critical Blockers (P0 - MUST FIX FIRST)

### 1. Database Migration System
**Status:** Alembic initialized but no migrations created  
**Location:** `/backend/alembic/`  
**What's Needed:**
- Update `/backend/alembic/env.py` to import Base and models
- Run `alembic revision --autogenerate -m "initial schema"`
- Run `alembic upgrade head` to create tables
- Verify tables in SQLite database

**Files to Modify:**
- `/backend/alembic/env.py` - Add Base import, set target_metadata
- Create first migration in `/backend/alembic/versions/`

**How to Execute:**
```bash
cd backend

# 1. Update env.py to include model imports and target_metadata
# 2. Create migration
alembic revision --autogenerate -m "Initial schema creation"

# 3. Apply migration
alembic upgrade head

# 4. Verify
sqlite3 ailawyer.db ".tables"
```

### 2. Environment Configuration
**Status:** Placeholder values, missing .env.example  
**Location:** `/backend/.env`  
**Issues:**
- SECRET_KEY has placeholder "your-super-secret-key-change-in-production"
- Config.py requires non-placeholder SECRET_KEY
- OPENAI_API_KEY, STRIPE keys are placeholders
- No `.env.example` for reference

**What's Needed:**
- Create `.env.example` with all required keys documented
- Update SECRET_KEY in `.env` to valid value for development
- Create separate instructions for production setup

**Files to Create/Modify:**
- `/backend/.env.example` - Template with all env vars
- `/backend/.env` - Add valid placeholder SECRET_KEY
- `/frontend/.env` - Review and create template if needed

**Example Values for Development:**
```bash
SECRET_KEY=development-secret-key-change-in-production-$(openssl rand -base64 32)
ALGORITHM=HS256
DATABASE_URL=sqlite:///./ailawyer.db
# For testing: generate with: python -c "import secrets; print(secrets.token_urlsafe(32))"
```

### 3. Backend Startup Verification
**Status:** Unknown if backend starts without all keys set  
**Location:** `/backend/app/main.py`  
**Current Setup:**
- main.py runs `Base.metadata.create_all(bind=engine)` on startup
- This creates SQLite tables immediately (not production-safe)
- Requires SECRET_KEY validation

**What's Needed:**
- Fix config.py to allow development without all API keys set
- Test backend starts successfully
- Verify database tables created

**Files to Modify:**
- `/backend/app/config.py` - Make OpenAI/Stripe keys optional for dev
- Possibly `/backend/app/main.py` - Add conditional table creation

**How to Execute:**
```bash
cd backend
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
# Should see: Uvicorn running on http://0.0.0.0:8000
```

## Implementation Sequence

### Phase 2A: Database (1-2 hours)
1. Update `/backend/alembic/env.py`
   - Add imports for Base, models, settings
   - Set target_metadata = Base.metadata
   - Configure database URL from environment

2. Create initial migration
   - Run alembic revision --autogenerate
   - Review generated migration
   - Fix any issues

3. Apply migration
   - Run alembic upgrade head
   - Verify tables created
   - Inspect schema with sqlite3

4. Update DEVELOPMENT_PROGRESS.md

### Phase 2B: Environment (30 minutes)
1. Create `/backend/.env.example`
   - Copy from `.env`
   - Replace secret values with descriptions
   - Add comments explaining each variable

2. Update `/backend/.env`
   - Generate valid SECRET_KEY for development
   - Ensure DATABASE_URL is set
   - Keep placeholder but documented API keys

3. Create environment setup instructions

4. Test backend can import config without errors

### Phase 2C: Backend Startup (30 minutes)
1. Modify config.py if needed
   - Make non-critical API keys optional (openai, stripe)
   - Keep critical keys required (SECRET_KEY, DATABASE_URL)

2. Start backend
   - Run uvicorn command
   - Verify it starts without errors
   - Check /health endpoint returns 200

3. Verify database
   - Check tables exist
   - Verify schema matches models

4. Create BACKEND_STARTUP_GUIDE.md

## Success Criteria

✅ Alembic migration system working
- env.py imports models correctly
- Migration files created
- Tables exist in database

✅ Configuration system working
- .env.example created with all variables
- .env has valid development values
- No hardcoded secrets in code

✅ Backend starts successfully
- uvicorn starts without errors
- Health endpoint responds
- Database accessible
- All models loaded

## Blockers to Remove

**Before Starting:**
1. ✅ Identify what tools/commands are available
2. ✅ Confirm Python version and packages installed
3. ✅ Confirm backend directory structure

**During Execution:**
- If Alembic fails: Review alembic/ directory structure
- If config fails: Check .env syntax
- If backend fails: Review error logs carefully

## Tools/Commands Needed

```bash
# Python environment
python --version
pip list | grep -E "alembic|SQLAlchemy|fastapi"

# Database
sqlite3 ailawyer.db ".tables"
sqlite3 ailawyer.db ".schema"

# Alembic
alembic revision --autogenerate -m "message"
alembic upgrade head
alembic downgrade -1

# Backend
python -m uvicorn app.main:app --reload
curl http://localhost:8000/health
```

## Documentation to Create

After completing Phase 2:
- `/backend/DATABASE_SETUP.md` - How migrations work
- `/backend/ENVIRONMENT_SETUP.md` - How to configure .env
- `/backend/STARTUP_GUIDE.md` - How to start backend
- Update `/DEVELOPMENT_PROGRESS.md` with completion

---

**Next Step:** Update alembic/env.py with proper imports and target_metadata
