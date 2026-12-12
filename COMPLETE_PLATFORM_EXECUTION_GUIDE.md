# COMPLETE_PLATFORM_EXECUTION_GUIDE.md

## 🎯 IMMEDIATE EXECUTION STEPS

Execute these commands in order. Each section must complete before the next.

---

## PHASE 1: Database Initialization (5 minutes)

### Step 1.1: Navigate to backend
```bash
cd "e:\coding\company project\AI Lawyer Platform\backend"
```

### Step 1.2: Apply database migration
```bash
alembic upgrade head
```

**Expected Output:**
```
INFO  [alembic.runtime.migration] Running upgrade  -> 001_initial_schema, Initial schema creation
```

**Verification:**
```bash
# Check migration status
alembic current

# Should show: 001_initial_schema (head)
```

**Troubleshooting:**
- If error "SECRET_KEY": The updated config.py now auto-generates one
- If error "can't find module app": Make sure you're in backend/ directory
- If error "can't connect to database": Check DATABASE_URL in .env

---

## PHASE 2: Backend Startup (ongoing)

### Step 2.1: Start backend server
```bash
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**Expected Output:**
```
🚀 AI Lawyer Platform v1.0.0
📊 Database: sqlite:///./ailawyer.db
🌐 CORS Origins: ['http://localhost:3000', 'http://localhost:8000']
🤖 OpenAI: ❌ Not configured
💳 Stripe: ❌ Not configured
INFO:     Uvicorn running on http://0.0.0.0:8000
INFO:     Application startup complete
```

**Leave this terminal running.** Open a new terminal for next steps.

---

## PHASE 3: Backend Verification (10 minutes)

### Step 3.1: Health Check (new terminal)
```bash
curl http://localhost:8000/health
```

**Expected:** `{"status":"healthy","version":"1.0.0"}`

### Step 3.2: API Documentation
Open in browser: http://localhost:8000/docs

You should see interactive Swagger UI with all API endpoints.

### Step 3.3: Register Test User
```bash
curl -X POST http://localhost:8000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"test@example.com\",\"password\":\"TestPass123!\",\"full_name\":\"Test User\",\"role\":\"client\"}"
```

**Expected:** JSON response with user details (id, email, full_name, etc.)

### Step 3.4: Login
```bash
curl -X POST http://localhost:8000/api/v1/auth/login \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "username=test@example.com&password=TestPass123!"
```

**Expected:** JSON with `access_token`, `refresh_token`, and `user` object

**SAVE THE ACCESS_TOKEN** - you'll need it for authenticated requests.

### Step 3.5: Test Protected Endpoint
```bash
# Replace YOUR_TOKEN_HERE with the access_token from login
curl http://localhost:8000/api/v1/cases \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

**Expected:** Empty array `[]` (no cases yet)

### Step 3.6: Create a Test Case
```bash
curl -X POST http://localhost:8000/api/v1/cases \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d "{\"title\":\"Test Case\",\"status\":\"pending\",\"jurisdiction\":\"California\",\"practice_area\":\"Contract Law\"}"
```

**Expected:** JSON with created case details

### Step 3.7: List Cases Again
```bash
curl http://localhost:8000/api/v1/cases \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

**Expected:** Array with one case (the one you just created)

**✅ PHASE 3 COMPLETE** - Backend is fully functional!

---

## PHASE 4: Frontend Setup (5 minutes)

### Step 4.1: Install Frontend Dependencies (if not done)
```bash
cd "e:\coding\company project\AI Lawyer Platform\frontend"
npm install
```

### Step 4.2: Check Frontend Environment
```bash
# Check if .env exists
cat .env

# If it doesn't exist, create it:
echo "REACT_APP_API_URL=http://localhost:8000" > .env
echo "REACT_APP_API_BASE_URL=http://localhost:8000/api/v1" >> .env
```

### Step 4.3: Start Frontend (new terminal)
```bash
npm start
```

**Expected:** Opens browser at http://localhost:3000

**Leave this terminal running.**

---

## PHASE 5: Frontend-Backend Integration (30 minutes)

This phase requires code changes. See FRONTEND_INTEGRATION_TASKS.md

**Key Changes Needed:**
1. Update API service to use real backend URL
2. Replace mock service calls with real API calls
3. Test authentication flow in browser
4. Verify dashboard loads real data

---

## PHASE 6: AI Integration (2 hours)

### Step 6.1: Get OpenAI API Key
1. Go to https://platform.openai.com/api-keys
2. Create new API key
3. Add to backend/.env:
   ```
   OPENAI_API_KEY=sk-...your-key...
   ```

### Step 6.2: Restart Backend
Restart the backend server (Ctrl+C, then `python -m uvicorn...`)

**Expected startup log:**
```
🤖 OpenAI: ✅ Configured
```

### Step 6.3: Test AI Chat
```bash
curl -X POST http://localhost:8000/api/v1/chat/conversations \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d "{\"title\":\"Test Conversation\"}"
```

Save conversation ID, then:

```bash
curl -X POST http://localhost:8000/api/v1/chat/conversations/{conversation_id}/messages \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d "{\"content\":\"What is a contract?\"}"
```

**Expected:** Real AI response from OpenAI (not mock keyword response)

---

## PHASE 7: Document Upload (1 hour)

### Step 7.1: Test Document Upload
```bash
curl -X POST http://localhost:8000/api/v1/documents \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -F "file=@/path/to/test.pdf" \
  -F "title=Test Document" \
  -F "type=contract"
```

**Expected:** JSON with document details

### Step 7.2: List Documents
```bash
curl http://localhost:8000/api/v1/documents \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

**Expected:** Array with uploaded document

---

## PHASE 8: Payment Integration (2 hours)

### Step 8.1: Get Stripe Test Keys
1. Go to https://dashboard.stripe.com/test/apikeys
2. Copy "Secret key" and "Publishable key"
3. Add to backend/.env:
   ```
   STRIPE_SECRET_KEY=sk_test_...
   STRIPE_PUBLISHABLE_KEY=pk_test_...
   ```

### Step 8.2: Restart Backend
Restart with new Stripe keys

**Expected:**
```
💳 Stripe: ✅ Configured
```

### Step 8.3: Test Payment Flow
Use frontend or Stripe CLI to test subscription flow

---

## PHASE 9: Testing & Quality (3 hours)

### Step 9.1: Run Backend Tests
```bash
cd backend
pytest tests/ -v
```

### Step 9.2: Run Frontend Tests
```bash
cd frontend
npm test
```

### Step 9.3: Create Missing Tests
See TESTING_GUIDE.md

---

## PHASE 10: Deployment (2 hours)

### Step 10.1: Build Production Docker Images
```bash
cd "e:\coding\company project\AI Lawyer Platform"
docker-compose build
```

### Step 10.2: Test Production Setup
```bash
docker-compose up
```

### Step 10.3: Create Deployment Documentation
See DEPLOYMENT_GUIDE.md

---

## SUCCESS VERIFICATION CHECKLIST

After completing all phases, verify:

- [ ] Backend starts without errors
- [ ] Health endpoint returns 200
- [ ] Can register new user
- [ ] Can login with credentials
- [ ] Token authentication works
- [ ] Can create/read/update/delete cases
- [ ] Can upload documents
- [ ] AI chat returns real responses (not mocked)
- [ ] Frontend loads at localhost:3000
- [ ] Frontend can login
- [ ] Dashboard shows real data
- [ ] No mock services in production code
- [ ] Payment flow works in test mode
- [ ] All tests pass
- [ ] Docker builds successfully

---

## TROUBLESHOOTING

### Backend won't start
- Check config.py was updated correctly
- Verify .env has valid values
- Check no other process using port 8000

### Migration fails
- Verify alembic/env.py imports Base correctly
- Check database file permissions
- Try: `rm ailawyer.db` then `alembic upgrade head`

### Authentication fails
- Verify token is included in Authorization header
- Check token hasn't expired (30 min default)
- Verify user exists in database

### Frontend can't connect to backend
- Verify CORS_ORIGINS includes frontend URL
- Check API_BASE_URL in frontend .env
- Verify backend is running

### AI responses still mocked
- Verify OPENAI_API_KEY is set in .env
- Check backend logs for OpenAI errors
- Verify mockService is not being called

---

## ESTIMATED COMPLETION TIME

- Phase 1: 5 minutes
- Phase 2: 2 minutes  
- Phase 3: 10 minutes
- Phase 4: 5 minutes
- Phase 5: 30 minutes (code changes)
- Phase 6: 2 hours (integration work)
- Phase 7: 1 hour
- Phase 8: 2 hours
- Phase 9: 3 hours
- Phase 10: 2 hours

**Total: ~11 hours of focused work**

---

## NEXT STEPS AFTER COMPLETION

1. Remove all mock data files
2. Update README with deployment instructions
3. Create API documentation
4. Set up monitoring and logging
5. Configure production database (PostgreSQL)
6. Set up CI/CD pipeline
7. Security audit
8. Performance optimization

---

**Last Updated:** $(Get-Date)
