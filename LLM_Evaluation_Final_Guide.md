Internal LLM Evaluation Chatbot
Product Requirements & Implementation Guide
                Version 1.0 | December 16, 2025

         Python (FastAPI) + React Architecture
    Minimal Admin: User Registration + Model Management Only
1. Executive Summary
The Internal LLM Evaluation Chatbot is an application designed to evaluate various large
language models deployed on Azure infrastructure through vLLM. This tool enables data
collection on model behavior, performance characteristics, and user interactions.

Primary objectives:

   Provide a controlled environment for testing multiple LLM models
   Capture detailed interaction data including configurations, messages, and user feedback
   Enable easy access to evaluation data for analysis and model comparison
   Minimal admin interface: user registration and model management only


2. System Architecture Overview

2.1 Technology Stack
Backend: Python with FastAPI framework

Frontend: React.js with TypeScript

Database: PostgreSQL

Authentication: JWT (JSON Web Tokens)

LLM Integration: vLLM with OpenAI SDK compatibility

2.2 High-Level Architecture
       User Interface (React) ↔ REST API (FastAPI) ↔ PostgreSQL Database

                                             ↓

                            Azure vLLM (OpenAI SDK)

2.3 Model Configuration Architecture
LLM models are managed through admin API endpoints. Models have status flags
(active/taken_down) to control availability without deletion.

   Model Registry: All LLM models stored in llm_models table
   Dynamic Routing: Backend retrieves base_url from database and routes to correct vLLM
    endpoint
   Status Management: Models can be marked as active or taken_down
   Admin Management: Admin users can add new models via API
   Frontend Simplicity: Frontend fetches only active models via GET /api/models
3. Database Design

3.1 Database Schema

Table: users
Stores user account information for authentication.

        id: SERIAL PRIMARY KEY

        username: VARCHAR(100) NOT NULL UNIQUE

        email: VARCHAR(255) NOT NULL UNIQUE

        password_hash: VARCHAR(255) NOT NULL

        role: VARCHAR(20) NOT NULL DEFAULT 'user'          -- 'admin' or 'user'

        created_at: TIMESTAMP DEFAULT CURRENT_TIMESTAMP

        last_login: TIMESTAMP

Table: llm_models
Stores available LLM models with their vLLM endpoint configurations.

        id: SERIAL PRIMARY KEY

        name: VARCHAR(100) NOT NULL UNIQUE

        model_identifier: VARCHAR(200) NOT NULL

        base_url: TEXT NOT NULL

        description: TEXT

        status: VARCHAR(20) NOT NULL DEFAULT 'active'           -- 'active' or
        'taken_down'

        max_tokens_limit: INTEGER DEFAULT 4096

        created_at: TIMESTAMP DEFAULT CURRENT_TIMESTAMP

        updated_at: TIMESTAMP DEFAULT CURRENT_TIMESTAMP

Note: status field replaces is_active boolean for clearer status tracking

Table: sessions
Stores chat session information including LLM configuration.

        id: SERIAL PRIMARY KEY

        user_id: INTEGER NOT NULL REFERENCES users(id)

        model_id: INTEGER NOT NULL REFERENCES llm_models(id)

        title: VARCHAR(255)
       configuration: JSONB NOT NULL

       message_count: INTEGER DEFAULT 0

       is_active: BOOLEAN DEFAULT true

       created_at: TIMESTAMP DEFAULT CURRENT_TIMESTAMP

       updated_at: TIMESTAMP DEFAULT CURRENT_TIMESTAMP

Configuration JSONB structure:

       {

           "temperature": 0.7,

           "top_p": 0.9,

           "max_tokens": 2048,

           "frequency_penalty": 0.0,

           "presence_penalty": 0.0,

           "system_prompt": ""

       }

Table: messages
Stores individual messages within chat sessions.

       id: SERIAL PRIMARY KEY

       session_id: INTEGER NOT NULL REFERENCES sessions(id)

       role: VARCHAR(20) NOT NULL      -- 'user' or 'assistant'

       content: TEXT NOT NULL

       sequence_number: INTEGER NOT NULL

       metadata: JSONB

       latency_ms: INTEGER

       created_at: TIMESTAMP DEFAULT CURRENT_TIMESTAMP

       UNIQUE(session_id, sequence_number)

Table: message_feedback
Stores user feedback for individual messages.

       id: SERIAL PRIMARY KEY

       message_id: INTEGER NOT NULL REFERENCES messages(id) UNIQUE

       user_id: INTEGER NOT NULL REFERENCES users(id)
rating: VARCHAR(20) NOT NULL   -- 'like' or 'dislike'

comment: TEXT

created_at: TIMESTAMP DEFAULT CURRENT_TIMESTAMP
4. API Endpoints

4.1 Authentication
   POST /api/auth/login - User login with JWT token

4.2 Admin Endpoints (Admin Role Required)
These are the ONLY two admin endpoints in the system:

   POST /api/admin/users - Create new user account (admin only)
   POST /api/admin/models - Add new LLM model configuration (admin only)

4.3 Models
   GET /api/models - List all active models (for dropdown)

4.4 Sessions
   POST /api/sessions - Create new session
   GET /api/sessions - List user's sessions
   GET /api/sessions/:id - Get session details
   PUT /api/sessions/:id - Update session title
   DELETE /api/sessions/:id - Delete session (soft delete)

4.5 Messages
   POST /api/sessions/:id/messages - Send message and get response
   GET /api/sessions/:id/messages - Get conversation history

4.6 Feedback
   POST /api/messages/:id/feedback - Submit feedback
   PUT /api/messages/:id/feedback - Update feedback
   DELETE /api/messages/:id/feedback - Delete feedback
5. Backend Project Structure
      backend/

      ├── app/

      │   ├── main.py               # FastAPI app initialization

      │   ├── config.py             # Configuration

      │   ├── database.py           # Database connection

      │   │

      │   ├── models/               # SQLAlchemy models

      │   │      ├── __init__.py

      │   │      ├── user.py

      │   │      ├── llm_model.py

      │   │      ├── session.py

      │   │      ├── message.py

      │   │      └── feedback.py

      │   │

      │   ├── schemas/              # Pydantic schemas

      │   │      ├── __init__.py

      │   │      ├── user.py

      │   │      ├── llm_model.py

      │   │      ├── session.py

      │   │      ├── message.py

      │   │      └── auth.py

      │   │

      │   ├── api/                  # API routes

      │   │      ├── __init__.py

      │   │      ├── deps.py        # Dependencies (auth, db)

      │   │      ├── auth.py        # Auth endpoints

      │   │      ├── admin.py       # Admin endpoints (user + model)

      │   │      ├── models.py      # Model endpoints (public)

      │   │      ├── sessions.py    # Session endpoints
      │   │      ├── messages.py       # Message endpoints

      │   │      └── feedback.py       # Feedback endpoints

      │   │

      │   ├── services/                # Business logic

      │   │      ├── __init__.py

      │   │      ├── auth_service.py

      │   │      └── llm_service.py    # vLLM integration

      │   │

      │   └── core/                    # Core utilities

      │          ├── __init__.py

      │          └── security.py       # JWT utilities

      │

      ├── migrations/                   # Alembic migrations

      ├── tests/

      ├── scripts/

      │   ├── init_db.py               # Database initialization

      │   ├── seed_models.py           # Initial model seeding

      │   └── create_admin.py          # Create first admin user

      │

      ├── .env

      ├── requirements.txt

      └── README.md



6. Frontend Project Structure
      frontend/

      ├── src/

      │   ├── components/

      │   │      ├── common/

      │   │      │   ├── Button.tsx

      │   │      │   ├── Input.tsx
│   │   │   ├── Modal.tsx

│   │   │   └── Dropdown.tsx

│   │   │

│   │   ├── chat/

│   │   │   ├── ChatMessage.tsx

│   │   │   ├── MessageInput.tsx

│   │   │   └── FeedbackButtons.tsx

│   │   │

│   │   ├── session/

│   │   │   ├── SessionCard.tsx

│   │   │   ├── SessionList.tsx

│   │   │   └── ConfigurationModal.tsx

│   │   │

│   │   └── admin/                 # Minimal admin components

│   │       ├── CreateUser.tsx

│   │       └── AddModel.tsx

│   │

│   ├── pages/

│   │   ├── LoginPage.tsx

│   │   ├── DashboardPage.tsx

│   │   ├── ChatPage.tsx

│   │   └── AdminPage.tsx          # Simple admin page

│   │

│   ├── services/

│   │   ├── api.ts

│   │   ├── authService.ts

│   │   ├── modelService.ts

│   │   ├── sessionService.ts

│   │   ├── messageService.ts

│   │   └── adminService.ts        # Admin API calls
│   │

│   ├── hooks/

│   │      ├── useAuth.ts

│   │      ├── useModels.ts

│   │      └── useSessions.ts

│   │

│   ├── types/

│   │      ├── auth.ts

│   │      ├── model.ts

│   │      ├── session.ts

│   │      └── message.ts

│   │

│   └── App.tsx

│

├── package.json

└── .env
7. Key Implementation Examples

7.1 Backend: Admin Endpoints
      # app/api/admin.py

      from fastapi import APIRouter, Depends, HTTPException

      from sqlalchemy.orm import Session

      from app.schemas.user import UserCreate

      from app.schemas.llm_model import LLMModelCreate

      from app.models.user import User

      from app.models.llm_model import LLMModel

      from app.core.security import hash_password, get_current_user

      from app.api.deps import get_db




      router = APIRouter()




      def require_admin(current_user: User = Depends(get_current_user)):

           if current_user.role != 'admin':

              raise HTTPException(status_code=403, detail="Admin access
      required")

           return current_user




      @router.post("/users")

      def create_user(

           user_data: UserCreate,

           db: Session = Depends(get_db),

           admin: User = Depends(require_admin)

      ):

           # Check if username exists

          if db.query(User).filter(User.username ==
      user_data.username).first():

                 raise HTTPException(status_code=400, detail="Username already
      exists")
     # Create user

     user = User(

           username=user_data.username,

           email=user_data.email,

           password_hash=hash_password(user_data.password),

           role=user_data.role    # 'admin' or 'user'

     )

     db.add(user)

     db.commit()

     db.refresh(user)




     return {

           "id": user.id,

           "username": user.username,

           "email": user.email,

           "role": user.role

     }




@router.post("/models")

def create_model(

     model_data: LLMModelCreate,

     db: Session = Depends(get_db),

     admin: User = Depends(require_admin)

):

     # Check if model name exists

    if db.query(LLMModel).filter(LLMModel.name ==
model_data.name).first():

           raise HTTPException(status_code=400, detail="Model name already
exists")
          # Create model

          model = LLMModel(

              name=model_data.name,

              model_identifier=model_data.model_identifier,

              base_url=model_data.base_url,

              description=model_data.description,

              status=model_data.status or 'active',   # Default to 'active'

              max_tokens_limit=model_data.max_tokens_limit or 4096

          )

          db.add(model)

          db.commit()

          db.refresh(model)




          return {

              "id": model.id,

              "name": model.name,

              "model_identifier": model.model_identifier,

              "base_url": model.base_url,

              "description": model.description,

              "status": model.status,

              "max_tokens_limit": model.max_tokens_limit

          }

7.2 Backend: Models Endpoint (Public)
      # app/api/models.py

      from fastapi import APIRouter, Depends

      from sqlalchemy.orm import Session

      from app.models.llm_model import LLMModel

      from app.api.deps import get_db, get_current_user
      router = APIRouter()




      @router.get("/models")

      def list_models(

           db: Session = Depends(get_db),

           current_user = Depends(get_current_user)

      ):

           # Return only active models

           models = db.query(LLMModel).filter(

               LLMModel.status == 'active'

           ).all()




           return [

               {

                      "id": model.id,

                      "name": model.name,

                      "description": model.description,

                      "max_tokens_limit": model.max_tokens_limit

               }

               for model in models

           ]

7.3 Backend: LLM Service
      # app/services/llm_service.py

      from openai import OpenAI

      from sqlalchemy.orm import Session

      from app.models.llm_model import LLMModel

      from app.core.config import settings

      import time




      class LLMService:
    def __init__(self, db: Session):

        self.db = db




    async def send_message(self, model_id: int, messages: list, config:
dict):

        # Get model configuration

        model = self.db.query(LLMModel).filter(

            LLMModel.id == model_id,

            LLMModel.status == 'active'

        ).first()




        if not model:

            raise ValueError("Model not found or not active")




        # Initialize client with model-specific base_url

        client = OpenAI(

            base_url=model.base_url,

            api_key=settings.VLLM_API_KEY

        )




        start_time = time.time()




        # Make request

        response = client.chat.completions.create(

            model=model.model_identifier,

            messages=messages,

            temperature=config.get('temperature', 0.7),

            max_tokens=config.get('max_tokens', 2048),

        )
                 latency_ms = int((time.time() - start_time) * 1000)




                 return {

                     "content": response.choices[0].message.content,

                     "metadata": {

                            "finish_reason": response.choices[0].finish_reason,

                            "prompt_tokens": response.usage.prompt_tokens,

                            "completion_tokens": response.usage.completion_tokens,

                     },

                     "latency_ms": latency_ms

                 }

7.4 Frontend: Admin Service
      // services/adminService.ts

      import api from './api';




      export const createUser = async (userData: {

           username: string;

           email: string;

           password: string;

           role: 'admin' | 'user';

      }) => {

           const response = await api.post('/api/admin/users', userData);

           return response.data;

      };




      export const createModel = async (modelData: {

           name: string;

           model_identifier: string;
          base_url: string;

          description?: string;

          status?: 'active' | 'taken_down';

          max_tokens_limit?: number;

     }) => {

          const response = await api.post('/api/admin/models', modelData);

          return response.data;

     };

7.5 Frontend: Admin Components
     // components/admin/CreateUser.tsx

     import React, { useState } from 'react';

     import { createUser } from '../../services/adminService';




     const CreateUser = () => {

          const [username, setUsername] = useState('');

          const [email, setEmail] = useState('');

          const [password, setPassword] = useState('');

          const [role, setRole] = useState<'user' | 'admin'>('user');




          const handleSubmit = async (e: React.FormEvent) => {

            e.preventDefault();




            try {

              await createUser({ username, email, password, role });

              alert('User created successfully');

              // Reset form

              setUsername('');

              setEmail('');

              setPassword('');

              setRole('user');
       } catch (error) {

           alert('Failed to create user');

       }

  };




  return (

       <form onSubmit={handleSubmit}>

           <h3>Create New User</h3>

           <input

                placeholder="Username"

                value={username}

                onChange={e => setUsername(e.target.value)}

                required

           />

           <input

                type="email"

                placeholder="Email"

                value={email}

                onChange={e => setEmail(e.target.value)}

                required

           />

           <input

                type="password"

                placeholder="Password"

                value={password}

                onChange={e => setPassword(e.target.value)}

                required

           />

      <select value={role} onChange={e => setRole(e.target.value as
'user' | 'admin')}>
              <option value="user">User</option>

              <option value="admin">Admin</option>

            </select>

            <button type="submit">Create User</button>

          </form>

     );

};




// components/admin/AddModel.tsx

const AddModel = () => {

     const [name, setName] = useState('');

     const [identifier, setIdentifier] = useState('');

     const [baseUrl, setBaseUrl] = useState('');

     const [description, setDescription] = useState('');

  const [status, setStatus] = useState<'active' |
'taken_down'>('active');




     const handleSubmit = async (e: React.FormEvent) => {

          e.preventDefault();




          try {

            await createModel({

              name,

              model_identifier: identifier,

              base_url: baseUrl,

              description,

              status

            });

            alert('Model added successfully');

            // Reset form
     } catch (error) {

         alert('Failed to add model');

     }

};




return (

     <form onSubmit={handleSubmit}>

         <h3>Add New Model</h3>

         <input

              placeholder="Model Name (e.g., Llama 2 70B)"

              value={name}

              onChange={e => setName(e.target.value)}

              required

         />

         <input

              placeholder="Model Identifier (e.g., llama-2-70b)"

              value={identifier}

              onChange={e => setIdentifier(e.target.value)}

              required

         />

         <input

              placeholder="Base URL (e.g., https://vllm.azure.com/v1)"

              value={baseUrl}

              onChange={e => setBaseUrl(e.target.value)}

              required

         />

         <textarea

              placeholder="Description"

              value={description}

              onChange={e => setDescription(e.target.value)}
           />

           <select value={status} onChange={e => setStatus(e.target.value as
any)}>

                <option value="active">Active</option>

                <option value="taken_down">Taken Down</option>

           </select>

           <button type="submit">Add Model</button>

          </form>

     );

};
8. Database Initialization

8.1 Create Initial Admin User
Script to create the first admin user:

        # scripts/create_admin.py

        from app.models.user import User

        from app.database import SessionLocal

        from app.core.security import hash_password




        def create_admin():

             db = SessionLocal()




             # Check if admin exists

             admin = db.query(User).filter(User.role == 'admin').first()

             if admin:

                 print("Admin user already exists")

                 return




             # Create admin user

             admin = User(

                 username="admin",

                 email="admin@company.com",

                 password_hash=hash_password("change_this_password"),

                 role="admin"

             )

             db.add(admin)

             db.commit()




             print(f"Admin user created: {admin.username}")

             print("IMPORTANT: Change the password after first login!")
       if __name__ == "__main__":

            create_admin()

8.2 Seed Initial Models (Optional)
Optional script to seed some initial models:

       # scripts/seed_models.py

       from app.models.llm_model import LLMModel

       from app.database import SessionLocal




       def seed_models():

            db = SessionLocal()




            if db.query(LLMModel).count() > 0:

                 print("Models already exist")

                 return




            models = [

                 LLMModel(

                      name="Llama 2 70B",

                      model_identifier="llama-2-70b",

                      base_url="https://vllm-llama2-70b.azure.com/v1",

                      description="Meta Llama 2 70B parameter model",

                      status="active",

                      max_tokens_limit=4096

                 ),

                 LLMModel(

                      name="GPT-3.5 Turbo",

                      model_identifier="gpt-3.5-turbo",

                      base_url="https://vllm-gpt35.azure.com/v1",
                    description="OpenAI GPT-3.5 Turbo",

                    status="active",

                    max_tokens_limit=4096

              ),

          ]




          for model in models:

              db.add(model)




          db.commit()

          print(f"Seeded {len(models)} models")




      if __name__ == "__main__":

          seed_models()



9. Environment Variables

9.1 Backend .env
      DATABASE_URL=postgresql://user:password@localhost:5432/llm_eval

      JWT_SECRET=your-secret-key-change-in-production

      JWT_ALGORITHM=HS256

      ACCESS_TOKEN_EXPIRE_MINUTES=1440

      VLLM_API_KEY=your-vllm-api-key

      PORT=8000

      CORS_ORIGINS=http://localhost:3000

9.2 Frontend .env
      REACT_APP_API_URL=http://localhost:8000



10. Dependencies

10.1 Python (requirements.txt)
      fastapi==0.109.0
uvicorn[standard]==0.27.0

sqlalchemy==2.0.25

psycopg2-binary==2.9.9

pydantic==2.5.3

pydantic-settings==2.1.0

python-jose[cryptography]==3.3.0

passlib[bcrypt]==1.7.4

python-multipart==0.0.6

openai==1.10.0

python-dotenv==1.0.1

alembic==1.13.1

pytest==7.4.4
11. Implementation Steps

Phase 1: Backend Setup
1.  Create Python virtual environment
2.  Install dependencies: pip install -r requirements.txt
3.  Set up PostgreSQL database
4.  Create .env file with database URL and JWT secret
5.  Initialize Alembic: alembic init migrations
6.  Create database models (User with role, LLMModel with status, Session, Message,
    Feedback)
7. Create migration: alembic revision --autogenerate -m "initial"
8. Run migration: alembic upgrade head
9. Create first admin user: python scripts/create_admin.py
10. Optionally seed models: python scripts/seed_models.py
11. Implement JWT authentication with role checking
12. Implement admin endpoints (create user, add model)
13. Implement LLM service with status checking
14. Create all other API endpoints
15. Test endpoints: uvicorn app.main:app --reload

Phase 2: Frontend Setup
16. Create React app with TypeScript
17. Install dependencies
18. Set up folder structure
19. Configure axios with API base URL
20. Create TypeScript interfaces
21. Implement authentication context with role
22. Build login page
23. Create dashboard for regular users
24. Create admin page with user creation and model addition forms
25. Implement useModels hook
26. Build chat interface
27. Add feedback functionality
28. Test all flows

Phase 3: Testing & Deployment
29. Test admin login and user creation
30. Test admin adding new models with different statuses
31. Test regular user login
32. Verify only active models appear in dropdown
33. Test chat functionality with multiple models
34. Test feedback submission
35. Deploy to production
36. Create production admin user
37. Add production models via admin interface
12. Admin Functionality Summary
This system has exactly TWO admin functions:

38. Create User Accounts: Admin can create new user accounts with username, email,
    password, and role (admin or user)
39. Add LLM Models: Admin can add new LLM models with name, identifier, base URL,
    description, and status (active or taken_down)



Key Points:

   No user self-registration - all users created by admin
   Models can have status: active (visible to users) or taken_down (hidden)
   Status change requires direct database update or new API endpoint
   No delete functionality - use status to disable models
   No user management beyond creation - modifications need database access
   Admin role required for both endpoints - checked via JWT token


13. Quick Start Guide
       # Backend Setup

       cd backend

       python -m venv venv

       source venv/bin/activate     # or venv\Scripts\activate on Windows

       pip install -r requirements.txt

       cp .env.example .env    # Edit with your values

       alembic upgrade head

       python scripts/create_admin.py     # Creates admin user

       python scripts/seed_models.py      # Optional: seed some models

       uvicorn app.main:app --reload




       # Frontend Setup (in new terminal)

       cd frontend

       npm install

       cp .env.example .env    # Edit with your values

       npm start
# First Time Setup

1. Login as admin (username: admin, password: change_this_password)

2. CHANGE ADMIN PASSWORD (add endpoint or do it in database)

3. Go to Admin page

4. Create regular user accounts

5. Add LLM models with their vLLM endpoints

6. Logout and test as regular user




# Access

- App: http://localhost:3000

- API Docs: http://localhost:8000/docs
