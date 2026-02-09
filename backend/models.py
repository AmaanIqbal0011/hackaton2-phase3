"""
Database models for the AI-Powered Todo Chatbot feature.

This module defines the SQLModel entities for:
- Todo: User's todo items
- Conversation: Chat conversations between users and AI
- Message: Individual messages within conversations
"""

from typing import Optional
from datetime import datetime
from uuid import UUID
from sqlmodel import SQLModel, Field


class Todo(SQLModel, table=True):
    """Represents a user's todo item"""
    __tablename__ = "todos"  # Using 'todos' as per existing main.py

    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: UUID = Field(foreign_key="users.id", index=True)
    title: str = Field(max_length=100)  # Same as in main.py
    description: Optional[str] = Field(default=None, max_length=500)  # Same as in main.py
    completed: bool = Field(default=False)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)


class Conversation(SQLModel, table=True):
    """Represents a conversation thread between a user and the AI assistant"""
    __tablename__ = "conversations"

    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: UUID = Field(foreign_key="users.id", index=True)
    created_at: datetime = Field(default_factory=datetime.utcnow)


class Message(SQLModel, table=True):
    """Represents an individual message within a conversation"""
    __tablename__ = "messages"

    id: Optional[int] = Field(default=None, primary_key=True)
    conversation_id: int = Field(foreign_key="conversations.id", index=True)
    role: str  # Values: "user" or "assistant" - validation will be done in application logic
    content: str
    created_at: datetime = Field(default_factory=datetime.utcnow)