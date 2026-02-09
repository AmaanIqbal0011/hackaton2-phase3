# Environment Variables and Example Prompts

## Environment Variables

### Backend (backend/.env)

The backend requires the following environment variables to be set in a `.env` file:

```env
# Database configuration
DATABASE_URL=postgresql://username:password@hostname:port/database_name

# JWT authentication
SECRET_KEY=your-super-secret-key-here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# AI Service Configuration
GEMINI_API_KEY=your-gemini-api-key-here
GEMINI_MODEL=gemini-2.0-flash-exp

# Better Auth (if using)
BETTER_AUTH_SECRET=your-better-auth-secret
```

### Frontend (Environment Variables)

The frontend uses the following environment variables (set in a `.env.local` file):

```env
# API configuration
NEXT_PUBLIC_API_URL=http://localhost:8000

# Other frontend variables
NEXT_PUBLIC_APP_NAME=AI Todo Chatbot
```

## Example Prompts

Here are some example prompts you can use with the AI chatbot:

### Task Creation
- "Add buy groceries to my list"
- "Create a task to finish the report by Friday"
- "Add 'call mom' to my tasks"
- "Remind me to schedule dentist appointment"

### Task Management
- "What's on my todo list?"
- "Show me my pending tasks"
- "Show me my completed tasks"
- "List all tasks assigned for today"

### Task Modification
- "Mark task #3 as completed"
- "Complete the grocery task"
- "Delete the meeting note"
- "Remove the old task"
- "Update task #1 to 'buy groceries and pet food'"

### Complex Queries
- "What tasks do I have scheduled for tomorrow?"
- "Show me urgent tasks"
- "Find tasks related to work"
- "What did I accomplish yesterday?"

## Troubleshooting Common Issues

### API Connection Issues
- Verify that the backend server is running on the correct port
- Check that `NEXT_PUBLIC_API_URL` points to the correct backend address
- Ensure CORS settings allow communication between frontend and backend

### Authentication Issues
- Confirm that JWT tokens are being properly stored in localStorage
- Verify that the `Authorization: Bearer <token>` header is sent with requests
- Check that the `SECRET_KEY` matches between frontend and backend

### AI Service Issues
- Ensure `GEMINI_API_KEY` is valid and has sufficient quota
- Verify that the `GEMINI_MODEL` name is correct
- Check internet connectivity to the AI service provider

### Database Issues
- Confirm that the `DATABASE_URL` is correctly formatted
- Verify that the database server is accessible
- Check that the database has the required tables (users, todos, conversations, messages)

### Chat Widget Issues
- If the chat widget doesn't appear, verify the user is properly authenticated
- Check that the ChatWidget component is properly imported in the layout
- Ensure the API endpoint `/api/{user_id}/chat` is accessible

### Tool Execution Issues
- If AI tools aren't working, verify that the tool definitions are correctly formatted
- Check that the AI model supports function calling
- Verify that the tool execution functions are properly implemented

### Performance Issues
- If responses are slow, check your internet connection to the AI service
- Monitor the number of messages in conversations (very long conversations may impact performance)
- Verify that your database queries are optimized

## Security Best Practices

- Never commit `.env` files to version control
- Use strong, unique values for SECRET_KEY and API keys
- Rotate API keys periodically
- Validate user inputs before processing
- Sanitize data before displaying in the UI