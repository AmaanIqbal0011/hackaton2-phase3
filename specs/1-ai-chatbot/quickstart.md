# Quickstart Guide: AI-Powered Todo Chatbot

## Overview
Quick guide to set up and run the AI-powered todo chatbot feature locally.

## Prerequisites
- Python 3.11+
- Node.js 18+
- uv package manager
- Next.js 14+
- PostgreSQL database (Neon recommended)
- Gemini API key

## Setup Instructions

### 1. Backend Setup
```bash
# Navigate to backend directory
cd backend/

# Install dependencies
uv pip install openai python-dotenv

# Add required dependencies to pyproject.toml if not already present
# Dependencies: openai, python-dotenv

# Set up environment variables
cp .env.example .env
# Add your GEMINI_API_KEY and GEMINI_MODEL in .env file
```

### 2. Frontend Setup
```bash
# Navigate to frontend directory
cd frontend/

# No additional dependencies required for chat functionality
# The chat widget is implemented with existing Next.js/React components
```

### 3. Environment Configuration
Create/update backend/.env with:
```
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-2.0-flash-exp
DATABASE_URL=your_postgres_connection_string
BETTER_AUTH_SECRET=your_auth_secret
```

## Running Locally

### Backend (API Server)
```bash
cd backend/
uv run uvicorn main:app --reload --port 8000
```

### Frontend
```bash
cd frontend/
npm run dev
```

## Usage
1. Log in to the application
2. The floating chat widget will appear in the bottom-right corner
3. Click the chat button to open the chat panel
4. Type natural language commands like:
   - "Add buy groceries to my list"
   - "Show my pending tasks"
   - "Mark task 3 as done"
   - "Delete the meeting task"

## Testing the Feature
1. Open the chat widget after logging in
2. Send a task creation command: "Add test task"
3. Verify the task appears in your task list
4. Try other commands to verify full functionality
5. Refresh the page to confirm conversation history persists

## Troubleshooting
- If chat doesn't appear: Ensure you're logged in and JWT token is valid
- If AI responses are delayed: Check Gemini API key and network connectivity
- If tasks aren't created: Verify database connection and permissions
- If conversation history doesn't persist: Check conversation/message table schema