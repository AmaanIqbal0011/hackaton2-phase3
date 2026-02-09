# AI-Powered Todo Chatbot

This is a [Next.js](https://nextjs.org/) project with an integrated AI-powered chatbot for managing todos, bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Features

- **AI-Powered Todo Management**: Use natural language to create, update, and manage your tasks
- **Secure Authentication**: User authentication with JWT tokens
- **Persistent Conversations**: Chat history persists across sessions
- **Real-time Updates**: Instant feedback on task operations
- **Responsive UI**: Works on desktop and mobile devices

## Getting Started

### Backend Setup

First, navigate to the backend directory and install dependencies:

```bash
cd ../backend
uv pip install openai python-dotenv
```

Set up environment variables by creating a `.env` file in the `backend` directory:

```env
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-2.0-flash-exp
DATABASE_URL=your_postgres_connection_string
BETTER_AUTH_SECRET=your_auth_secret
```

Run the backend server:

```bash
cd ../backend
uv run uvicorn main:app --reload --port 8000
```

### Frontend Setup

In a new terminal, run the development server from the project root:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Using the AI Chatbot

1. Sign up or log in to your account
2. The floating chat widget will appear in the bottom-right corner
3. Click the chat button to open the chat panel
4. Type natural language commands like:
   - "Add buy groceries to my list"
   - "Show my pending tasks"
   - "Mark task 3 as done"
   - "Delete the meeting task"

## Architecture

The application consists of:

- **Frontend**: Next.js 14+ with React and TypeScript
- **Backend**: FastAPI with Python 3.11
- **Database**: PostgreSQL (Neon)
- **AI Integration**: OpenAI SDK with Gemini API backend
- **Authentication**: JWT tokens

## Learn More

To learn more about the technologies used in this project:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [FastAPI Documentation](https://fastapi.tiangolo.com/) - modern, fast web framework for building APIs with Python.
- [SQLModel Documentation](https://sqlmodel.tiangolo.com/) - SQL databases in Python, with Python types.

## Deployment

For production deployment:

1. Set up environment variables on your hosting platform
2. Build the Next.js application: `npm run build`
3. Deploy the backend API separately
4. Configure CORS settings to allow communication between frontend and backend

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
