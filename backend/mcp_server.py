"""
MCP (Model Context Protocol) Server for Todo Operations

This module implements MCP tools that allow the AI agent to interact with 
the todo application's backend functionality in a safe and controlled manner.

The tools implemented here include:
- add_task: Create new tasks
- list_tasks: Retrieve user's tasks
- complete_task: Mark tasks as completed
- delete_task: Remove tasks
- update_task: Modify existing tasks

These tools are registered with the AI agent to enable natural language
interaction with the todo system.
"""

# Section: Imports
# =================
from sqlmodel import SQLModel, Field, create_engine, Session, select
from typing import Dict, Any, List, Optional
from datetime import datetime
from contextlib import contextmanager
import asyncio
import os
from uuid import UUID
from models import Todo, Conversation, Message  # Import models from models.py
# Import User from main.py to avoid duplicate table definition
from main import User
from database import get_session, engine  # Import database components
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import sessionmaker
from typing import cast


# Section: MCP Tools Implementation
# =================================

async def add_task(user_id: str, title: str, description: Optional[str] = None) -> Dict[str, Any]:
    """
    Create a new task for the specified user.

    Args:
        user_id: The ID of the user creating the task
        title: The title of the task
        description: Optional description of the task

    Returns:
        Dictionary containing task_id, status, and title of the created task
    """
    # Validate inputs
    if not user_id:
        raise ValueError("user_id is required")
    if not title or len(title.strip()) == 0:
        raise ValueError("title is required and cannot be empty")

    # Convert string user_id to UUID
    try:
        user_uuid = UUID(user_id)
    except ValueError:
        raise ValueError(f"Invalid user_id format: {user_id}. Expected UUID.")

    # Create async session
    async_session = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

    async with async_session() as session:
        # Create new task
        task = Todo(
            user_id=user_uuid,
            title=title.strip()[:100],  # Limit title length as per data model
            description=description[:500] if description else None,  # Limit description length
            completed=False
        )
        
        # Add to session and commit
        session.add(task)
        await session.commit()
        await session.refresh(task)  # Refresh to get the generated ID
        
        # Return success response
        return {
            "task_id": task.id,
            "status": "created",
            "title": task.title
        }


async def list_tasks(user_id: str, status: Optional[str] = None) -> List[Dict[str, Any]]:
    """
    Retrieve tasks for the specified user, optionally filtered by completion status.

    Args:
        user_id: The ID of the user whose tasks to retrieve
        status: Optional status filter ('completed', 'pending', or None for all)

    Returns:
        List of task dictionaries containing id, title, description, and completion status
    """
    # Validate inputs
    if not user_id:
        raise ValueError("user_id is required")

    # Convert string user_id to UUID
    try:
        user_uuid = UUID(user_id)
    except ValueError:
        raise ValueError(f"Invalid user_id format: {user_id}. Expected UUID.")

    # Validate status parameter
    if status and status not in ["completed", "pending"]:
        raise ValueError("status must be 'completed', 'pending', or None")

    # Create async session
    async_session = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

    async with async_session() as session:
        # Build query based on status filter
        query = select(Todo).where(Todo.user_id == user_uuid)

        if status == "completed":
            query = query.where(Todo.completed == True)
        elif status == "pending":
            query = query.where(Todo.completed == False)
        
        # Execute query
        result = await session.execute(query)
        tasks = result.scalars().all()
        
        # Convert tasks to dictionary format
        task_list = []
        for task in tasks:
            task_dict = {
                "id": task.id,
                "title": task.title,
                "description": task.description,
                "completed": task.completed,
                "created_at": task.created_at.isoformat() if task.created_at else None,
                "updated_at": task.updated_at.isoformat() if task.updated_at else None
            }
            task_list.append(task_dict)
        
        return task_list


async def complete_task(user_id: str, task_id: int) -> Dict[str, Any]:
    """
    Mark a task as completed for the specified user.

    Args:
        user_id: The ID of the user who owns the task
        task_id: The ID of the task to mark as completed

    Returns:
        Dictionary containing task_id, status, and title of the completed task
    """
    # Convert string user_id to UUID
    try:
        user_uuid = UUID(user_id)
    except ValueError:
        raise ValueError(f"Invalid user_id format: {user_id}. Expected UUID.")

    # Create async session
    async_session = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

    async with async_session() as session:
        # Find the task
        result = await session.execute(
            select(Todo).where(Todo.id == task_id, Todo.user_id == user_uuid)
        )
        task = result.scalar_one_or_none()

        if not task:
            raise ValueError(f"Task with ID {task_id} not found for user {user_id}")

        # Update task completion status
        task.completed = True
        task.updated_at = datetime.now()

        # Commit changes
        await session.commit()
        await session.refresh(task)

        # Return success response
        return {
            "task_id": task.id,
            "status": "completed",
            "title": task.title
        }


async def delete_task(user_id: str, task_id: int) -> Dict[str, Any]:
    """
    Delete a task for the specified user.

    Args:
        user_id: The ID of the user who owns the task
        task_id: The ID of the task to delete

    Returns:
        Dictionary containing task_id, status, and title of the deleted task
    """
    # Convert string user_id to UUID
    try:
        user_uuid = UUID(user_id)
    except ValueError:
        raise ValueError(f"Invalid user_id format: {user_id}. Expected UUID.")

    # Create async session
    async_session = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

    async with async_session() as session:
        # Find the task
        result = await session.execute(
            select(Todo).where(Todo.id == task_id, Todo.user_id == user_uuid)
        )
        task = result.scalar_one_or_none()

        if not task:
            raise ValueError(f"Task with ID {task_id} not found for user {user_id}")

        # Store task info before deletion
        task_title = task.title

        # Delete the task
        await session.delete(task)
        await session.commit()

        # Return success response
        return {
            "task_id": task_id,
            "status": "deleted",
            "title": task_title
        }


async def update_task(user_id: str, task_id: int, title: Optional[str] = None, description: Optional[str] = None) -> Dict[str, Any]:
    """
    Update a task for the specified user.

    Args:
        user_id: The ID of the user who owns the task
        task_id: The ID of the task to update
        title: Optional new title for the task
        description: Optional new description for the task

    Returns:
        Dictionary containing task_id, status, and updated title of the task
    """
    # Convert string user_id to UUID
    try:
        user_uuid = UUID(user_id)
    except ValueError:
        raise ValueError(f"Invalid user_id format: {user_id}. Expected UUID.")

    # Create async session
    async_session = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

    async with async_session() as session:
        # Find the task
        result = await session.execute(
            select(Todo).where(Todo.id == task_id, Todo.user_id == user_uuid)
        )
        task = result.scalar_one_or_none()

        if not task:
            raise ValueError(f"Task with ID {task_id} not found for user {user_id}")

        # Update task fields if provided
        if title is not None:
            task.title = title
        if description is not None:
            task.description = description

        task.updated_at = datetime.now()

        # Commit changes
        await session.commit()
        await session.refresh(task)

        # Return success response
        return {
            "task_id": task.id,
            "status": "updated",
            "title": task.title
        }


# Section: Tool Registry
# ======================

def get_mcp_tools():
    """
    Returns a list of available MCP tools in OpenAI format.
    
    This function returns the tool definitions that can be used by the AI agent
    to interact with the todo system.
    """
    return [
        {
            "type": "function",
            "function": {
                "name": "add_task",
                "description": "Create a new task for the user",
                "parameters": {
                    "type": "object",
                    "properties": {
                        "user_id": {"type": "string", "description": "The ID of the user creating the task"},
                        "title": {"type": "string", "description": "The title of the task"},
                        "description": {"type": "string", "description": "Optional description of the task"}
                    },
                    "required": ["user_id", "title"]
                }
            }
        },
        {
            "type": "function",
            "function": {
                "name": "list_tasks",
                "description": "Retrieve tasks for the user, optionally filtered by completion status",
                "parameters": {
                    "type": "object",
                    "properties": {
                        "user_id": {"type": "string", "description": "The ID of the user whose tasks to retrieve"},
                        "status": {"type": "string", "enum": ["completed", "pending"], "description": "Optional status filter"}
                    },
                    "required": ["user_id"]
                }
            }
        },
        {
            "type": "function",
            "function": {
                "name": "complete_task",
                "description": "Mark a task as completed",
                "parameters": {
                    "type": "object",
                    "properties": {
                        "user_id": {"type": "string", "description": "The ID of the user who owns the task"},
                        "task_id": {"type": "integer", "description": "The ID of the task to mark as completed"}
                    },
                    "required": ["user_id", "task_id"]
                }
            }
        },
        {
            "type": "function",
            "function": {
                "name": "delete_task",
                "description": "Delete a task",
                "parameters": {
                    "type": "object",
                    "properties": {
                        "user_id": {"type": "string", "description": "The ID of the user who owns the task"},
                        "task_id": {"type": "integer", "description": "The ID of the task to delete"}
                    },
                    "required": ["user_id", "task_id"]
                }
            }
        },
        {
            "type": "function",
            "function": {
                "name": "update_task",
                "description": "Update a task's title or description",
                "parameters": {
                    "type": "object",
                    "properties": {
                        "user_id": {"type": "string", "description": "The ID of the user who owns the task"},
                        "task_id": {"type": "integer", "description": "The ID of the task to update"},
                        "title": {"type": "string", "description": "Optional new title for the task"},
                        "description": {"type": "string", "description": "Optional new description for the task"}
                    },
                    "required": ["user_id", "task_id"]
                }
            }
        }
    ]


async def execute_tool(tool_name: str, arguments: Dict[str, Any]) -> Dict[str, Any]:
    """
    Execute the specified tool with the provided arguments.
    
    Args:
        tool_name: Name of the tool to execute
        arguments: Arguments to pass to the tool
        
    Returns:
        Result of the tool execution
    """
    if tool_name == "add_task":
        return await add_task(
            user_id=arguments["user_id"],
            title=arguments["title"],
            description=arguments.get("description")
        )
    elif tool_name == "list_tasks":
        return await list_tasks(
            user_id=arguments["user_id"],
            status=arguments.get("status")
        )
    elif tool_name == "complete_task":
        return await complete_task(
            user_id=arguments["user_id"],
            task_id=arguments["task_id"]
        )
    elif tool_name == "delete_task":
        return await delete_task(
            user_id=arguments["user_id"],
            task_id=arguments["task_id"]
        )
    elif tool_name == "update_task":
        return await update_task(
            user_id=arguments["user_id"],
            task_id=arguments["task_id"],
            title=arguments.get("title"),
            description=arguments.get("description")
        )
    else:
        raise ValueError(f"Unknown tool: {tool_name}")