# Internal LLM Evaluation Chatbot - Frontend

A React-based frontend application for evaluating and interacting with multiple Large Language Models (LLMs) deployed on Azure vLLM infrastructure.

## Features

- **User Authentication**: Secure JWT-based authentication with role-based access control
- **Chat Interface**: Interactive chat interface for conversing with LLM models
- **Session Management**: Create, manage, and organize chat sessions
- **Model Selection**: Choose from available active LLM models
- **Configuration**: Customize model parameters (temperature, top_p, max_tokens, etc.)
- **Feedback System**: Provide feedback (like/dislike) on model responses
- **Admin Panel**: User and model management (admin only)

## Tech Stack

- **React 19** - UI library
- **TypeScript** - Type safety
- **React Router DOM** - Client-side routing
- **Axios** - HTTP client
- **React Context API** - State management

## Prerequisites

- Node.js 16+ and npm
- Backend API running (see backend README)
- Modern web browser (Chrome, Firefox, Safari, Edge)

## Installation

1. Clone the repository and navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

## Configuration

Create a `.env` file in the frontend root directory:

```env
REACT_APP_API_URL=http://localhost:8001/api
PORT=3001
```

**Note**: 
- Backend API URL changed to port 8001 (changed from 8000 to avoid conflict with sales demo portal)
- Frontend port changed to 3001 (changed from default 3000/5173 to avoid conflicts)
- The API URL should include `/api` suffix

## Available Scripts

### Development

```bash
npm start
```

Runs the app in development mode at [http://localhost:3001](http://localhost:3001) (port changed to avoid conflicts).  
The page reloads automatically when you make changes.

### Testing

```bash
npm test
```

Launches the test runner in interactive watch mode.

### Production Build

```bash
npm run build
```

Builds the app for production to the `build` folder.  
The build is optimized and minified for best performance.

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── admin/         # Admin-specific components
│   ├── chat/          # Chat interface components
│   ├── common/        # Shared UI components
│   └── session/       # Session management components
├── contexts/          # React Context providers
├── hooks/             # Custom React hooks
├── pages/             # Page components
├── services/          # API service layer
├── types/             # TypeScript type definitions
└── utils/             # Utility functions
```

## Development

### Starting the Development Server

1. Ensure the backend API is running (default: http://localhost:8001)
2. Start the frontend:
```bash
PORT=3001 npm start
```
3. Open [http://localhost:3001](http://localhost:3001) in your browser

### API Integration

The frontend communicates with the backend API through service modules:

- `api.ts` - Base API configuration and interceptors
- `authService.ts` - Authentication endpoints
- `sessionService.ts` - Session management
- `messageService.ts` - Message and feedback handling
- `modelService.ts` - Model information
- `adminService.ts` - Admin operations

## Building for Production

1. Update `.env` with production API URL
2. Build the application:
```bash
npm run build
```
3. The `build` folder contains the production-ready static files
4. Deploy the `build` folder to your web server (Nginx, Apache, etc.)

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `REACT_APP_API_URL` | Backend API base URL | `http://localhost:8000` |

## Authentication

The application uses JWT tokens stored in localStorage. Tokens are automatically included in API requests via Axios interceptors.

## User Roles

- **User**: Can create sessions, chat with models, and provide feedback
- **Admin**: All user permissions plus:
  - Create new user accounts
  - Add new LLM model configurations

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Troubleshooting

### CORS Issues
Ensure the backend CORS configuration includes your frontend URL.

### API Connection Errors
Verify:
- Backend server is running
- `REACT_APP_API_URL` in `.env` matches backend URL
- Network connectivity

### Build Errors
Clear cache and rebuild:
```bash
rm -rf node_modules package-lock.json
npm install
npm run build
```


Proprietary - Internal Use Only
