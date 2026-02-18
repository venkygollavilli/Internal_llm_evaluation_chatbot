# Internal LLM Evaluation Chatbot - Backend API

[![FastAPI](https://img.shields.io/badge/FastAPI-0.109.0-009688?logo=fastapi)](https://fastapi.tiangolo.com/)
[![Python](https://img.shields.io/badge/Python-3.10+-3776AB?logo=python)](https://www.python.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-13+-336791?logo=postgresql)](https://www.postgresql.org/)
[![License](https://img.shields.io/badge/License-Proprietary-red)](LICENSE)

A production-ready FastAPI backend for evaluating multiple Large Language Models (LLMs) deployed on Azure infrastructure via vLLM. This system enables comprehensive data collection on model behavior, performance characteristics, and user interactions.

## 📋 Table of Contents

- [Features](#-features)
- [Architecture](#-architecture)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Installation](#-installation)
- [Configuration](#-configuration)
- [Database Schema](#-database-schema)
- [API Documentation](#-api-documentation)
- [Security Features](#-security-features)
- [Production-Ready Improvements](#-production-ready-improvements)
- [Usage Examples](#-usage-examples)
- [Testing](#-testing)
- [Development](#-development)

## ✨ Features

### Core Functionality
- **Multi-Model Support**: Evaluate multiple LLM models with dynamic routing to different vLLM endpoints
- **Session Management**: Create and manage chat sessions with immutable model configurations
- **Message History**: Complete conversation history with sequence tracking
- **User Feedback**: Like/dislike feedback system with optional comments
- **Admin Panel**: Minimal admin interface for user registration and model management

### Production Features
- **JWT Authentication**: Secure token-based authentication with role-based access control
- **Type Safety**: Strong type validation using Pydantic with Literal types
- **Error Handling**: Comprehensive error handling with proper HTTP status codes
- **Ownership Validation**: Security checks ensuring users can only access their own data
- **SQLAlchemy Relationships**: Optimized database queries with ORM relationships
- **CORS Support**: Configurable CORS middleware for frontend integration

## 🏗️ Architecture

```
┌─────────────────┐
│   React Frontend │
└────────┬────────┘
         │
         │ HTTP/REST
         │
┌────────▼────────┐
│  FastAPI Backend │
│  (This Project) │
└────────┬────────┘
         │
    ┌────┴────┐
    │         │
┌───▼───┐ ┌──▼────┐
│PostgreSQL│ │ Azure vLLM│
│ Database │ │  Endpoints│
└─────────┘ └──────────┘
```

### Request Flow
1. User authenticates via `/api/auth/login` → Receives JWT token
2. User creates session with model selection → Session stored with configuration
3. User sends messages → Backend routes to appropriate vLLM endpoint
4. Response stored with metadata (latency, tokens, etc.)
5. User can provide feedback on assistant responses

## 🛠️ Tech Stack

### Core Framework
- **FastAPI 0.109.0**: Modern, fast web framework for building APIs
- **Uvicorn**: ASGI server for running FastAPI applications
- **Python 3.10+**: Programming language

### Database & ORM
- **PostgreSQL**: Relational database
- **SQLAlchemy 2.0.25**: Python ORM with relationship support
- **Alembic 1.13.1**: Database migration tool
- **psycopg2-binary 2.9.9**: PostgreSQL adapter

### Authentication & Security
- **python-jose[cryptography] 3.3.0**: JWT token handling
- **passlib[bcrypt] 1.7.4**: Password hashing
- **HTTPBearer**: Token authentication scheme

### LLM Integration
- **OpenAI SDK 1.10.0**: Compatible with vLLM endpoints

### Validation & Configuration
- **Pydantic 2.5.3**: Data validation and settings management
- **pydantic-settings 2.1.0**: Settings management from environment

### Testing
- **pytest 7.4.4**: Testing framework
- **pytest-asyncio 0.23.3**: Async test support
- **httpx 0.26.0**: HTTP client for testing

## 📁 Project Structure

```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py                 # FastAPI application entry point
│   ├── config.py               # Application configuration
│   ├── database.py             # Database connection & session
│   │
│   ├── api/                    # API routes
│   │   ├── __init__.py
│   │   ├── deps.py             # Dependency injection
│   │   ├── auth.py             # Authentication endpoints
│   │   ├── admin.py            # Admin endpoints (users, models)
│   │   ├── models.py           # Model listing endpoint
│   │   ├── sessions.py         # Session CRUD endpoints
│   │   ├── messages.py         # Message endpoints
│   │   └── feedback.py         # Feedback endpoints
│   │
│   ├── models/                 # SQLAlchemy models
│   │   ├── __init__.py
│   │   ├── user.py            # User model with relationships
│   │   ├── llm_model.py        # LLM model configuration
│   │   ├── session.py          # Chat session model
│   │   ├── message.py          # Message model
│   │   └── feedback.py         # Feedback model
│   │
│   ├── schemas/                # Pydantic schemas
│   │   ├── __init__.py
│   │   ├── auth.py            # Auth request/response schemas
│   │   ├── user.py            # User schemas with Literal types
│   │   ├── llm_model.py        # Model schemas (public & admin)
│   │   ├── session.py          # Session schemas with typed config
│   │   ├── message.py          # Message schemas
│   │   └── feedback.py         # Feedback schemas
│   │
│   ├── services/               # Business logic
│   │   ├── __init__.py
│   │   ├── auth_service.py     # Authentication service
│   │   └── llm_service.py      # LLM integration service
│   │
│   └── core/                   # Core utilities
│       ├── __init__.py
│       └── security.py         # JWT & password utilities
│
├── migrations/                 # Alembic database migrations
│   ├── env.py
│   ├── script.py.mako
│   └── versions/
│       └── 4eb6e3df0953_initial_schema.py
│
├── scripts/                    # Utility scripts
│   ├── __init__.py
│   ├── init_db.py             # Initialize database tables
│   ├── create_admin.py        # Create admin user
│   └── seed_models.py         # Seed initial LLM models
│
├── tests/                      # Test suite
│   └── __init__.py
│
├── alembic.ini                 # Alembic configuration
├── requirements.txt            # Python dependencies
└── README.md                   # This file
```

## 🚀 Installation

### Prerequisites
- Python 3.10 or higher
- PostgreSQL 13 or higher
- pip (Python package manager)

### Step 1: Clone Repository
```bash
cd backend
```

### Step 2: Create Virtual Environment
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

### Step 3: Install Dependencies
```bash
pip install -r requirements.txt
```

### Step 4: Set Up Environment Variables
Create a `.env` file in the backend directory:

```env
# Database Configuration
DATABASE_URL=postgresql://user:password@localhost:5432/llm_eval

# JWT Configuration
JWT_SECRET=your-secret-key-change-in-production
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=1440

# vLLM Configuration
VLLM_API_KEY=your-vllm-api-key

# Server Configuration
PORT=8001
CORS_ORIGINS=["http://localhost:3001"]

# Database Connection Pooling (Optional - defaults provided)
DB_POOL_SIZE=5
DB_MAX_OVERFLOW=10
DB_POOL_TIMEOUT=30

# Environment (set to 'production' for production deployment)
ENVIRONMENT=development
```

### Step 5: Initialize Database
```bash
# Run migrations
alembic upgrade head

# Or create tables directly (alternative)
python scripts/init_db.py
```

### Step 6: Create Admin User
```bash
python scripts/create_admin.py

# Or with custom credentials
python scripts/create_admin.py --username admin --email admin@company.com --password your_password
```

### Step 7: Seed Initial Models (Optional)
```bash
python scripts/seed_models.py
```

### Step 8: Run the Server
```bash
uvicorn app.main:app --reload --port 8001
```

The API will be available at:
- **API**: http://localhost:8001
- **Interactive Docs**: http://localhost:8001/docs
- **Alternative Docs**: http://localhost:8001/redoc

## ⚙️ Configuration

### Environment Variables

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://localhost:5432/llm_eval` | Yes |
| `JWT_SECRET` | Secret key for JWT tokens | `your-secret-key-change-in-production` | Yes |
| `JWT_ALGORITHM` | JWT signing algorithm | `HS256` | No |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Token expiration time | `1440` (24 hours) | No |
| `VLLM_API_KEY` | API key for vLLM endpoints | `your-vllm-api-key` | Yes |
| `PORT` | Server port | `8000` | No |
| `CORS_ORIGINS` | Allowed CORS origins (JSON array) | `["http://localhost:3000"]` | No |

## 🗄️ Database Schema

### Users Table
Stores user account information for authentication.

| Column | Type | Description |
|--------|------|-------------|
| `id` | INTEGER | Primary key |
| `username` | VARCHAR(100) | Unique username |
| `email` | VARCHAR(255) | Unique email address |
| `password_hash` | VARCHAR(255) | Bcrypt hashed password |
| `role` | VARCHAR(20) | User role: 'admin' or 'user' |
| `created_at` | TIMESTAMP | Account creation timestamp |
| `last_login` | TIMESTAMP | Last login timestamp |

### LLM Models Table
Stores available LLM models with their vLLM endpoint configurations.

| Column | Type | Description |
|--------|------|-------------|
| `id` | INTEGER | Primary key |
| `name` | VARCHAR(100) | Model display name |
| `model_identifier` | VARCHAR(200) | Model identifier for vLLM |
| `base_url` | TEXT | vLLM endpoint base URL |
| `description` | TEXT | Model description |
| `status` | VARCHAR(20) | Status: 'active' or 'taken_down' |
| `max_tokens_limit` | INTEGER | Maximum tokens allowed |
| `created_at` | TIMESTAMP | Creation timestamp |
| `updated_at` | TIMESTAMP | Last update timestamp |

### Sessions Table
Stores chat session information with LLM configuration.

| Column | Type | Description |
|--------|------|-------------|
| `id` | INTEGER | Primary key |
| `user_id` | INTEGER | Foreign key to users |
| `model_id` | INTEGER | Foreign key to llm_models |
| `title` | VARCHAR(255) | Session title |
| `configuration` | JSONB | LLM configuration (temperature, max_tokens, etc.) |
| `message_count` | INTEGER | Number of messages in session |
| `is_active` | BOOLEAN | Soft delete flag |
| `created_at` | TIMESTAMP | Creation timestamp |
| `updated_at` | TIMESTAMP | Last update timestamp |

### Messages Table
Stores individual messages within chat sessions.

| Column | Type | Description |
|--------|------|-------------|
| `id` | INTEGER | Primary key |
| `session_id` | INTEGER | Foreign key to sessions |
| `role` | VARCHAR(20) | Message role: 'user' or 'assistant' |
| `content` | TEXT | Message content |
| `sequence_number` | INTEGER | Message sequence in session |
| `metadata` | JSONB | Response metadata (tokens, finish_reason, etc.) |
| `latency_ms` | INTEGER | Response latency in milliseconds |
| `created_at` | TIMESTAMP | Creation timestamp |

**Unique Constraint**: `(session_id, sequence_number)`

### Message Feedback Table
Stores user feedback for individual messages.

| Column | Type | Description |
|--------|------|-------------|
| `id` | INTEGER | Primary key |
| `message_id` | INTEGER | Foreign key to messages (unique) |
| `user_id` | INTEGER | Foreign key to users |
| `rating` | VARCHAR(20) | Rating: 'like' or 'dislike' |
| `comment` | TEXT | Optional feedback comment |
| `created_at` | TIMESTAMP | Creation timestamp |

## 📚 API Documentation

### Authentication

#### POST `/api/auth/login`
Authenticate user and receive JWT token.

**Request Body:**
```json
{
  "username": "user123",
  "password": "password123"
}
```

**Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "user_id": 1,
  "username": "user123",
  "role": "user"
}
```

### Admin Endpoints (Admin Role Required)

#### POST `/api/admin/users`
Create a new user account.

**Headers:** `Authorization: Bearer <admin_token>`

**Request Body:**
```json
{
  "username": "newuser",
  "email": "newuser@example.com",
  "password": "securepassword",
  "role": "user"
}
```

#### POST `/api/admin/models`
Add a new LLM model configuration.

**Headers:** `Authorization: Bearer <admin_token>`

**Request Body:**
```json
{
  "name": "GPT-4",
  "model_identifier": "gpt-4",
  "base_url": "https://vllm-gpt4.azure.com/v1",
  "description": "OpenAI GPT-4 model",
  "status": "active",
  "max_tokens_limit": 8192
}
```

### Models

#### GET `/api/models`
List all active LLM models (for dropdown selection).

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
[
  {
    "id": 1,
    "name": "Llama 2 70B",
    "description": "Meta Llama 2 70B parameter model",
    "max_tokens_limit": 4096
  }
]
```

### Sessions

#### POST `/api/sessions`
Create a new chat session.

**Request Body:**
```json
{
  "model_id": 1,
  "title": "My Evaluation Session",
  "configuration": {
    "temperature": 0.7,
    "top_p": 0.9,
    "max_tokens": 2048,
    "frequency_penalty": 0.0,
    "presence_penalty": 0.0,
    "system_prompt": "You are a helpful assistant."
  }
}
```

#### GET `/api/sessions`
List all sessions for the current user.

#### GET `/api/sessions/{session_id}`
Get session details.

#### PUT `/api/sessions/{session_id}`
Update session title.

#### DELETE `/api/sessions/{session_id}`
Soft delete a session.

### Messages

#### POST `/api/sessions/{session_id}/messages`
Send a message and get LLM response.

**Request Body:**
```json
{
  "content": "What is machine learning?"
}
```

**Response:**
```json
{
  "id": 123,
  "session_id": 1,
  "role": "assistant",
  "content": "Machine learning is...",
  "sequence_number": 2,
  "metadata": {
    "finish_reason": "stop",
    "prompt_tokens": 10,
    "completion_tokens": 50,
    "total_tokens": 60
  },
  "latency_ms": 1250,
  "created_at": "2025-12-17T10:30:00Z",
  "has_feedback": false
}
```

#### GET `/api/sessions/{session_id}/messages`
Get conversation history for a session.

### Feedback

#### POST `/api/messages/{message_id}/feedback`
Submit feedback for a message.

**Request Body:**
```json
{
  "rating": "like",
  "comment": "Very helpful response!"
}
```

#### PUT `/api/messages/{message_id}/feedback`
Update existing feedback.

#### DELETE `/api/messages/{message_id}/feedback`
Delete feedback.

## 🔒 Security Features

### Authentication & Authorization
- **JWT Tokens**: Secure token-based authentication with configurable expiration
- **Role-Based Access Control**: Admin and user roles with endpoint protection
- **Password Hashing**: Bcrypt password hashing with salt
- **HTTPBearer**: Secure token transmission via Authorization header

### Data Security
- **Ownership Validation**: Users can only access their own sessions and messages
- **Input Validation**: Pydantic schemas with Literal types prevent invalid data
- **SQL Injection Protection**: SQLAlchemy ORM with parameterized queries
- **CORS Configuration**: Configurable CORS middleware for frontend security

### Best Practices
- **Environment Variables**: Sensitive data stored in environment variables
- **Error Handling**: Proper error messages without exposing sensitive information
- **Soft Deletes**: Sessions use soft delete to preserve evaluation data

## 🎯 Production-Ready Improvements

This backend has been enhanced with production-grade features:

### 1. **Type Safety**
- ✅ `Literal` types for role, status, and rating fields
- ✅ Strong Pydantic validation on all inputs
- ✅ Type hints throughout the codebase

### 2. **Database Optimization**
- ✅ SQLAlchemy relationships for efficient queries
- ✅ Cascade deletes for data integrity
- ✅ Proper indexing on frequently queried fields

### 3. **Error Handling**
- ✅ Comprehensive try/catch blocks in LLM service
- ✅ Proper HTTP status codes (400, 401, 403, 404, 500)
- ✅ Meaningful error messages

### 4. **Security Enhancements**
- ✅ Ownership validation on all user data access
- ✅ HTTPBearer authentication (more secure than OAuth2PasswordBearer for APIs)
- ✅ Separate admin and public response schemas (hides sensitive fields)

### 5. **Code Quality**
- ✅ Comprehensive docstrings on all modules
- ✅ Consistent code structure and naming
- ✅ Separation of concerns (services, schemas, models)

### 6. **Configuration Management**
- ✅ Default values for development
- ✅ Environment-based configuration
- ✅ Type-safe settings with Pydantic

### 7. **Testing Infrastructure**
- ✅ pytest and pytest-asyncio for testing
- ✅ httpx for API testing
- ✅ Test directory structure ready

### 8. **Dependency Management**
- ✅ Pinned package versions for reproducibility
- ✅ All production dependencies included
- ✅ Testing dependencies included

## 💡 Usage Examples

### Example: Complete Evaluation Flow

```python
import requests

BASE_URL = "http://localhost:8000"

# 1. Login
response = requests.post(f"{BASE_URL}/api/auth/login", json={
    "username": "user123",
    "password": "password123"
})
token = response.json()["access_token"]
headers = {"Authorization": f"Bearer {token}"}

# 2. Get available models
models = requests.get(f"{BASE_URL}/api/models", headers=headers).json()
model_id = models[0]["id"]

# 3. Create session
session = requests.post(f"{BASE_URL}/api/sessions", headers=headers, json={
    "model_id": model_id,
    "title": "Evaluation Session",
    "configuration": {
        "temperature": 0.7,
        "max_tokens": 2048,
        "system_prompt": "You are a helpful assistant."
    }
}).json()
session_id = session["id"]

# 4. Send message
message = requests.post(
    f"{BASE_URL}/api/sessions/{session_id}/messages",
    headers=headers,
    json={"content": "What is AI?"}
).json()

# 5. Provide feedback
feedback = requests.post(
    f"{BASE_URL}/api/messages/{message['id']}/feedback",
    headers=headers,
    json={"rating": "like", "comment": "Great response!"}
).json()
```



## 🛠️ Development

### Database Migrations

```bash
# Create a new migration
alembic revision --autogenerate -m "description"

# Apply migrations
alembic upgrade head

# Rollback migration
alembic downgrade -1
```

### Code Formatting
```bash
# Install formatter (optional)
pip install black

# Format code
black app/
```


```

## 📝 Notes

- **Model Configuration**: Once a session is created, the model and configuration are immutable to preserve evaluation integrity
- **Soft Deletes**: Sessions use soft delete (`is_active=False`) to preserve evaluation data
- **Admin Access**: Only admin users can create new users and add LLM models
- **Token Expiration**: JWT tokens expire after 24 hours by default (configurable)



