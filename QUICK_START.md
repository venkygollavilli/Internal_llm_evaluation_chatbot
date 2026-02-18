# Quick Start Guide

## Prerequisites

### Backend:
- Python 3.10 or higher
- PostgreSQL 13 or higher
- pip (Python package manager)

### Frontend:
- Node.js 16+ and npm

---

## 🚀 Starting the Backend

### Step 1: Navigate to Backend Directory
```bash
cd backend
```

### Step 2: Activate Virtual Environment (if using one)
```bash
# Create virtual environment if it doesn't exist
python3 -m venv venv

# Activate it
source venv/bin/activate  # On Linux/Mac
# OR
venv\Scripts\activate     # On Windows
```

### Step 3: Install Dependencies
```bash
pip install -r requirements.txt
```

### Step 4: Set Up Environment Variables
Create a `.env` file in the `backend` directory:

```env
# Database Configuration
DATABASE_URL=postgresql://user:password@localhost:5432/llm_eval

# JWT Configuration
JWT_SECRET=your-secret-key-change-in-production
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=1440

# vLLM Configuration (optional for testing)
VLLM_API_KEY=your-vllm-api-key
USE_MOCK_LLM=True

# Groq Configuration (for testing)
GROQ_API_KEY=your-groq-api-key

# Server Configuration
PORT=8001
CORS_ORIGINS=["http://localhost:3001"]

# Environment
ENVIRONMENT=development
```

### Step 5: Initialize Database
```bash
# Run migrations
alembic upgrade head

# Create admin user (optional)
python scripts/create_admin.py
```

### Step 6: Start the Backend Server
```bash
uvicorn app.main:app --reload --port 8001
```

**Backend will be available at:**
- API: http://localhost:8001
- API Docs: http://localhost:8001/docs
- Health Check: http://localhost:8001/health

---

## 🎨 Starting the Frontend

### Step 1: Navigate to Frontend Directory
```bash
cd frontend
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Set Up Environment Variables
Create a `.env` file in the `frontend` directory:

```env
REACT_APP_API_URL=http://localhost:8001/api
PORT=3001
```

### Step 4: Start the Frontend Development Server
```bash
PORT=3001 npm start
```

**OR** (if PORT is set in .env):
```bash
npm start
```

**Frontend will be available at:**
- http://localhost:3001

---

## 🔄 Starting Both (Terminal 1 & 2)

### Terminal 1 - Backend:
```bash
cd backend
source venv/bin/activate  # If using virtual environment
uvicorn app.main:app --reload --port 8001
```

### Terminal 2 - Frontend:
```bash
cd frontend
PORT=3001 npm start
```

---

## ✅ Verification

1. **Backend Health Check:**
   ```bash
   curl http://localhost:8001/health
   ```
   Should return: `{"status":"healthy"}`

2. **Frontend:**
   - Open browser: http://localhost:3001
   - You should see the login page

3. **API Documentation:**
   - Open: http://localhost:8001/docs
   - This shows the interactive API documentation

---

## 🐛 Troubleshooting

### Backend Issues:

**Port 8001 already in use:**
```bash
# Find and kill the process
lsof -ti:8001 | xargs kill -9  # Linux/Mac
# OR change PORT in .env file
```

**Database connection error:**
- Verify PostgreSQL is running
- Check DATABASE_URL in `.env` file
- Ensure database `llm_eval` exists

**Module not found errors:**
```bash
# Reinstall dependencies
pip install -r requirements.txt
```

### Frontend Issues:

**Port 3001 already in use:**
```bash
# Find and kill the process
lsof -ti:3001 | xargs kill -9  # Linux/Mac
# OR change PORT in .env file
```

**API connection errors:**
- Verify backend is running on port 8001
- Check `REACT_APP_API_URL` in frontend `.env` file
- Ensure CORS is configured correctly in backend

**npm install errors:**
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

---

## 📝 Default Credentials

After creating an admin user:
```bash
cd backend
python scripts/create_admin.py
```

Default credentials (if using default script):
- Username: `admin`
- Password: `admin123` (change this in production!)

---

## 🔧 Development Tips

1. **Backend auto-reload:** The `--reload` flag enables auto-reload on code changes
2. **Frontend hot-reload:** React automatically reloads on file changes
3. **API Testing:** Use http://localhost:8001/docs for interactive API testing
4. **Database Migrations:** Always run `alembic upgrade head` after pulling new changes

---

## 🚀 Production Deployment

For production:
1. Set `ENVIRONMENT=production` in backend `.env`
2. Generate a strong JWT_SECRET (min 32 characters)
3. Update CORS_ORIGINS with production frontend URL
4. Build frontend: `npm run build`
5. Serve frontend build folder with a web server (Nginx, Apache, etc.)

---

**Happy Coding! 🎉**
