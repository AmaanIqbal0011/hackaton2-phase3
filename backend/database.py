"""
Database connection and session management for the AI-Powered Todo Chatbot.

This module provides database connection setup and session management
for the application, following the same patterns as in main.py.
"""

import os
import sys
import asyncio
from typing import AsyncGenerator
from contextlib import asynccontextmanager

from sqlmodel import SQLModel
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy import select, func

from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Get database URL from environment
DATABASE_URL = os.getenv("DATABASE_URL")

if not DATABASE_URL:
    raise RuntimeError("DATABASE_URL not set")

# Convert to async PostgreSQL if needed
if DATABASE_URL.startswith("postgresql://"):
    DATABASE_URL = DATABASE_URL.replace(
        "postgresql://",
        "postgresql+psycopg://"
    )

# Create the async engine
engine = create_async_engine(
    DATABASE_URL,
    echo=True,  # Set to False in production
    future=True
)

# Async session generator
async def get_session() -> AsyncGenerator[AsyncSession, None]:
    """
    Generator that yields database sessions.
    
    This function is meant to be used as a FastAPI dependency.
    """
    async_session = sessionmaker(
        engine,
        class_=AsyncSession,
        expire_on_commit=False
    )
    async with async_session() as session:
        yield session


# Function to create database tables
async def create_db_and_tables():
    """
    Create all database tables based on SQLModel definitions.
    
    This function creates all tables that inherit from SQLModel.
    """
    async with engine.begin() as conn:
        await conn.run_sync(SQLModel.metadata.create_all)


# Function to verify database connectivity
async def verify_db_connection():
    """
    Verify that the database connection is working properly.
    
    Returns:
        True if connection is successful, False otherwise
    """
    try:
        async with engine.begin() as conn:
            # Try to execute a simple query
            await conn.execute(select(sql.text('1')))
        return True
    except Exception:
        return False


# Function to get database statistics
async def get_db_stats():
    """
    Get basic statistics about the database.
    
    Returns:
        Dictionary with counts of various entities
    """
    from models import Task, Conversation, Message
    from main import User  # Import User from main.py
    from sqlalchemy import select
    
    async with AsyncSession(engine) as session:
        user_count = await session.scalar(select(func.count(User.id)))
        task_count = await session.scalar(select(func.count(Task.id)))
        conversation_count = await session.scalar(select(func.count(Conversation.id)))
        message_count = await session.scalar(select(func.count(Message.id)))
        
        return {
            "users": user_count,
            "tasks": task_count,
            "conversations": conversation_count,
            "messages": message_count
        }