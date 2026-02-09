# Data Model: AI-Powered Todo Chatbot

## Overview
This document defines the data models required for the AI-powered todo chatbot feature, focusing on entities related to conversations and message exchanges.

## Existing Entities (From Phase II)

### Task
Represents a user's todo item
- `id`: Integer (Primary Key)
- `user_id`: String (Foreign Key to User)
- `title`: String (max 200 chars)
- `description`: String (optional, max 1000 chars)
- `completed`: Boolean (default: False)
- `created_at`: DateTime
- `updated_at`: DateTime

### User
Represents an authenticated user
- `id`: String (Primary Key)
- `email`: String (Unique)
- `name`: String (optional)
- `created_at`: DateTime

## New/Utilized Entities (For Phase III)

### Conversation
Represents a conversation thread between a user and the AI assistant
- `id`: Integer (Primary Key)
- `user_id`: String (Foreign Key to User)
- `created_at`: DateTime

### Message
Represents an individual message within a conversation
- `id`: Integer (Primary Key)
- `conversation_id`: Integer (Foreign Key to Conversation)
- `role`: String (Values: "user", "assistant")
- `content`: String (message text)
- `created_at`: DateTime

## Relationships
- User (1) → Conversation (*): One user can have multiple conversations
- Conversation (1) → Message (*): One conversation can have multiple messages
- User → Task (*): One user can have multiple tasks

## Validation Rules
- Conversation.user_id must reference a valid User
- Message.conversation_id must reference a valid Conversation
- Message.role must be either "user" or "assistant"
- Task.user_id must reference a valid User

## State Transitions (Tasks)
- Pending → Completed: When task is marked complete
- Completed → Pending: When task is marked incomplete (if applicable)

## API Access Patterns
- Retrieve conversation history: Sort messages by created_at (ascending)
- User isolation: All queries must filter by user_id
- Message limit: Limit conversation history to last 50 messages to prevent token overflow