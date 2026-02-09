"""
AI Agent for the Todo Chatbot

This module implements the AI agent that processes natural language
and interacts with the todo system through MCP tools.
"""

# Section: Imports
# ================
import os
import json
from typing import Dict, Any, Optional
from dotenv import load_dotenv
import asyncio
from agents import AsyncOpenAI,OpenAIChatCompletionsModel

# Load environment variables
load_dotenv()

# Get configuration from environment
GROQ_API_KEY = os.getenv("GROQ_API_KEY")
GROQ_MODEL = os.getenv("GROQ_MODEL", "llama3-8b-8192")  # Using a common Groq model

if not GROQ_API_KEY:
    raise ValueError("GROQ_API_KEY environment variable is required")

SYSTEM_PROMPT = """
You are an AI assistant that helps users manage their todo list. 
You can add, list, complete, delete, and update tasks using the provided tools.
Always respond in a friendly, helpful manner.
"""

# Section: Configuration
# ======================
# Configuration for the AI agent
CONFIG = {
    "model": GROQ_MODEL,
    "api_key": GROQ_API_KEY,
    "system_prompt": SYSTEM_PROMPT,
    "temperature": 0.7,
    "max_tokens": 1000
}

# Section: OpenAI Client Setup
# ============================
# Initialize OpenAI client with Groq backend
client = AsyncOpenAI(
    api_key=GROQ_API_KEY,
    base_url="https://api.groq.com/openai/v1"
)

model = OpenAIChatCompletionsModel(
    model=GROQ_MODEL,
    openai_client=client
    )

# Section: Agent Setup
# ====================
# Create an agent instance with the necessary configuration
AGENT_NAME = "Todo Assistant"
AGENT_INSTRUCTIONS = SYSTEM_PROMPT


# Section: Conversation Management
# ================================
from sqlmodel import select
from models import Conversation, Message
from main import User  # Import User from main.py
from database import get_session, engine
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import sessionmaker
from datetime import datetime
from typing import List


async def get_or_create_conversation(user_id: str, conversation_id: Optional[int] = None) -> int:
    """
    Get an existing conversation by ID or create a new one for the user.
    
    Args:
        user_id: The ID of the user
        conversation_id: Optional existing conversation ID
        
    Returns:
        The conversation ID (either existing or newly created)
    """
    async_session = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
    
    async with async_session() as session:
        if conversation_id is not None:
            # Try to get existing conversation
            result = await session.execute(
                select(Conversation).where(
                    Conversation.id == conversation_id,
                    Conversation.user_id == user_id
                )
            )
            conversation = result.scalar_one_or_none()
            
            if conversation:
                return conversation.id
        
        # Create new conversation
        conversation = Conversation(
            user_id=user_id
        )
        session.add(conversation)
        await session.commit()
        await session.refresh(conversation)
        
        return conversation.id


async def fetch_conversation_history(conversation_id: int) -> List[Dict[str, Any]]:
    """
    Fetch the conversation history for a given conversation ID.
    
    Args:
        conversation_id: The ID of the conversation to fetch
        
    Returns:
        List of message dictionaries sorted by creation time
    """
    async_session = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
    
    async with async_session() as session:
        # Get the 50 most recent messages for this conversation
        result = await session.execute(
            select(Message)
            .where(Message.conversation_id == conversation_id)
            .order_by(Message.created_at.desc())  # Order by descending to get most recent first
            .limit(50)  # Limit to last 50 messages to prevent token overflow
        )
        messages = result.scalars().all()
        
        # Reverse the list to return messages in chronological order (oldest first)
        messages.reverse()
        
        # Convert to dictionary format
        message_list = []
        for msg in messages:
            message_dict = {
                "role": msg.role,
                "content": msg.content,
                "timestamp": msg.created_at.isoformat() if msg.created_at else None
            }
            message_list.append(message_dict)
        
        return message_list


# Enhanced conversation history retrieval with user filtering
async def fetch_user_conversations(user_id: str, limit: int = 10) -> List[Dict[str, Any]]:
    """
    Fetch recent conversations for a specific user.
    
    Args:
        user_id: The ID of the user whose conversations to fetch
        limit: Maximum number of conversations to return (default 10)
        
    Returns:
        List of conversation dictionaries with metadata
    """
    async_session = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
    
    async with async_session() as session:
        # Get the most recent conversations for this user
        result = await session.execute(
            select(Conversation)
            .where(Conversation.user_id == user_id)
            .order_by(Conversation.created_at.desc())
            .limit(limit)
        )
        conversations = result.scalars().all()
        
        # Convert to dictionary format
        conversation_list = []
        for conv in conversations:
            # Get the last message in the conversation for preview
            last_message_result = await session.execute(
                select(Message)
                .where(Message.conversation_id == conv.id)
                .order_by(Message.created_at.desc())
                .limit(1)
            )
            last_message = last_message_result.scalars().first()
            
            conversation_dict = {
                "id": conv.id,
                "user_id": str(conv.user_id),
                "created_at": conv.created_at.isoformat() if conv.created_at else None,
                "last_message": last_message.content if last_message else None,
                "last_message_at": last_message.created_at.isoformat() if last_message and last_message.created_at else None
            }
            conversation_list.append(conversation_dict)
        
        return conversation_list


async def store_message(conversation_id: int, role: str, content: str) -> Dict[str, Any]:
    """
    Store a message in the conversation history.
    
    Args:
        conversation_id: The ID of the conversation
        role: The role of the message sender ('user' or 'assistant')
        content: The content of the message
        
    Returns:
        Dictionary with message details
    """
    async_session = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
    
    async with async_session() as session:
        message = Message(
            conversation_id=conversation_id,
            role=role,
            content=content
        )
        session.add(message)
        await session.commit()
        await session.refresh(message)
        
        return {
            "message_id": message.id,
            "conversation_id": conversation_id,
            "role": message.role,
            "content": message.content,
            "timestamp": message.created_at.isoformat() if message.created_at else None
        }


# Section: Enhanced Chat Processing with Agents SDK
# ================================================

# Section: MCP Tools Integration
# =============================
# Import the tools from the MCP server
from mcp_server import get_mcp_tools, execute_tool

# async def process_chat(user_id: str, message: str, conversation_id: Optional[int] = None) -> Dict[str, Any]:
#     """
#     Process a chat message from the user and return an AI-generated response.
#     Enhanced to use the Agents SDK with tool calling capabilities.
    
#     Args:
#         user_id: The ID of the user sending the message
#         message: The user's message to process
#         conversation_id: Optional conversation ID to continue existing conversation
        
#     Returns:
#         Dictionary containing conversation_id, response, and any tool calls
#     """
#     # Get or create conversation
#     conv_id = await get_or_create_conversation(user_id, conversation_id)
    
#     # Store user's message
#     await store_message(conv_id, "user", message)
    
#     # Fetch conversation history
#     history = await fetch_conversation_history(conv_id)
    
#     # Prepare messages for the API call
#     api_messages = [{"role": "system", "content": SYSTEM_PROMPT}]
#     api_messages.extend([
#         {"role": msg["role"], "content": msg["content"]}
#         for msg in history
#     ])
    
#     # Add the current user message
#     api_messages.append({"role": "user", "content": message})
    
#     try:
#         # Call the AI API with tools
#         response = client.chat.completions.create(
#             model=GEMINI_MODEL,
#             messages=api_messages,
#             tools=get_mcp_tools(),  # Pass the available tools
#             tool_choice="auto",  # Allow the model to decide when to use tools
#             temperature=CONFIG["temperature"],
#             max_tokens=CONFIG["max_tokens"]
#         )
        
#         # Process the response
#         response_message = response.choices[0].message
#         tool_calls = response_message.tool_calls
        
#         # If there are tool calls, execute them
#         tool_results = []
#         if tool_calls:
#             for tool_call in tool_calls:
#                 function_name = tool_call.function.name
#                 function_args = json.loads(tool_call.function.arguments)
                
#                 # Inject user_id into all tool arguments for security
#                 function_args["user_id"] = user_id
                
#                 try:
#                     # Execute the tool
#                     result = await execute_tool(function_name, function_args)
                    
#                     # Store the tool call result
#                     tool_results.append({
#                         "tool": function_name,
#                         "arguments": function_args,
#                         "result": result
#                     })
                    
#                     # Add the tool call and result back to the conversation
#                     api_messages.append({
#                         "role": "assistant",
#                         "content": None,
#                         "tool_calls": [{
#                             "id": tool_call.id,
#                             "function": {
#                                 "name": tool_call.function.name,
#                                 "arguments": tool_call.function.arguments
#                             },
#                             "type": "function"
#                         }]
#                     })
                    
#                     api_messages.append({
#                         "role": "tool",
#                         "content": str(result),
#                         "tool_call_id": tool_call.id
#                     })
#                 except Exception as tool_error:
#                     # Handle tool execution errors gracefully
#                     error_result = {
#                         "error": True,
#                         "message": f"Error executing {function_name}: {str(tool_error)}"
#                     }
                    
#                     # Store the error result
#                     tool_results.append({
#                         "tool": function_name,
#                         "arguments": function_args,
#                         "result": error_result
#                     })
                    
#                     # Add the error to the conversation
#                     api_messages.append({
#                         "role": "tool",
#                         "content": str(error_result),
#                         "tool_call_id": tool_call.id
#                     })
        
#         # If there were tool calls, get the final response from the model
#         if tool_calls:
#             final_response = client.chat.completions.create(
#                 model=GEMINI_MODEL,
#                 messages=api_messages,
#                 temperature=CONFIG["temperature"],
#                 max_tokens=CONFIG["max_tokens"]
#             )
#             ai_response = final_response.choices[0].message.content
#         else:
#             # If no tool calls, use the initial response
#             ai_response = response_message.content
        
#         # Store AI's response
#         await store_message(conv_id, "assistant", ai_response)
        
#         # Return the response with tool call information
#         return {
#             "conversation_id": conv_id,
#             "response": ai_response,
#             "tool_calls": tool_results
#         }
    
#     except Exception as e:
#         # Handle API errors
#         error_msg = f"Sorry, I encountered an error processing your request: {str(e)}"
        
#         # Store error message
#         await store_message(conv_id, "assistant", error_msg)
        
#         return {
#             "conversation_id": conv_id,
#             "response": error_msg,
#             "tool_calls": []
#         }


async def process_chat(user_id: str, message: str, conversation_id: Optional[int] = None):
    """
    Process a chat message from the user and return an AI-generated response.
    Enhanced to use the Agents SDK with tool calling capabilities.

    Args:
        user_id: The ID of the user sending the message
        message: The user's message to process
        conversation_id: Optional conversation ID to continue existing conversation

    Returns:
        Dictionary containing conversation_id, response, and any tool calls
    """
    # Get or create conversation
    conv_id = await get_or_create_conversation(user_id, conversation_id)

    # Store user's message
    await store_message(conv_id, "user", message)

    # Fetch conversation history
    history = await fetch_conversation_history(conv_id)

    # Prepare messages for the API call
    api_messages = [{"role": "system", "content": SYSTEM_PROMPT}]
    api_messages.extend([
        {"role": msg["role"], "content": msg["content"]}
        for msg in history
    ])

    # Add the current user message
    api_messages.append({"role": "user", "content": message})

    try:
        response = await client.chat.completions.create(
            model=GROQ_MODEL,
            messages=api_messages,
            tools=get_mcp_tools(),  # Pass the available tools
            tool_choice="auto",  # Allow the model to decide when to use tools
            temperature=CONFIG["temperature"],
            max_tokens=CONFIG["max_tokens"]
        )

        # Process the response
        response_message = response.choices[0].message
        tool_calls = response_message.tool_calls

        # If there are tool calls, execute them
        tool_results = []
        if tool_calls:
            for tool_call in tool_calls:
                function_name = tool_call.function.name
                function_args = json.loads(tool_call.function.arguments)

                # Inject user_id into all tool arguments for security
                function_args["user_id"] = user_id

                try:
                    # Execute the tool
                    result = await execute_tool(function_name, function_args)

                    # Store the tool call result
                    tool_results.append({
                        "tool": function_name,
                        "arguments": function_args,
                        "result": result
                    })

                    # Add the tool call and result back to the conversation
                    api_messages.append({
                        "role": "assistant",
                        "content": None,
                        "tool_calls": [{
                            "id": tool_call.id,
                            "function": {
                                "name": tool_call.function.name,
                                "arguments": tool_call.function.arguments
                            },
                            "type": "function"
                        }]
                    })

                    api_messages.append({
                        "role": "tool",
                        "content": str(result),
                        "tool_call_id": tool_call.id
                    })
                except Exception as tool_error:
                    # Handle tool execution errors gracefully
                    error_result = {
                        "error": True,
                        "message": f"Error executing {function_name}: {str(tool_error)}"
                    }

                    # Store the error result
                    tool_results.append({
                        "tool": function_name,
                        "arguments": function_args,
                        "result": error_result
                    })

                    # Add the error to the conversation
                    api_messages.append({
                        "role": "tool",
                        "content": str(error_result),
                        "tool_call_id": tool_call.id
                    })

        # If there were tool calls, get the final response from the model
        if tool_calls:
            final_response = await client.chat.completions.create(
                model=GROQ_MODEL,
                messages=api_messages,
                temperature=CONFIG["temperature"],
                max_tokens=CONFIG["max_tokens"]
            )
            ai_response = final_response.choices[0].message.content
        else:
            # If no tool calls, use the initial response
            ai_response = response_message.content

        await store_message(conv_id, "assistant", ai_response)

        return {
            "conversation_id": conv_id,
            "response": ai_response,
            "tool_calls": []
        }

    except Exception as e:
        error_msg = f"Sorry, I encountered an error processing your request: {str(e)}"
        await store_message(conv_id, "assistant", error_msg)

        return {
            "conversation_id": conv_id,
            "response": error_msg,
            "tool_calls": []
        }


# Section: Comprehensive Error Handling
# =====================================

async def handle_api_errors(func):
    """
    Decorator to handle API errors in a consistent way.
    """
    async def wrapper(*args, **kwargs):
        try:
            return await func(*args, **kwargs)
        except Exception as e:
            # Log the error (in a real application, use proper logging)
            print(f"Error in {func.__name__}: {str(e)}")
            
            # Return a structured error response
            return {
                "error": True,
                "message": f"An error occurred: {str(e)}",
                "retry_possible": True
            }
    return wrapper


# Enhanced error handling for tool execution
async def safe_execute_tool(tool_name: str, arguments: Dict[str, Any]) -> Dict[str, Any]:
    """
    Safely execute a tool with comprehensive error handling.
    
    Args:
        tool_name: Name of the tool to execute
        arguments: Arguments to pass to the tool
        
    Returns:
        Result of the tool execution or error information
    """
    try:
        # Validate arguments before execution
        if "user_id" not in arguments:
            raise ValueError("user_id is required for all tool calls")
            
        # Execute the tool
        result = await execute_tool(tool_name, arguments)
        
        return {
            "success": True,
            "result": result,
            "tool_name": tool_name
        }
    except ValueError as ve:
        # Handle validation errors
        return {
            "success": False,
            "error_type": "validation_error",
            "message": str(ve),
            "tool_name": tool_name
        }
    except Exception as e:
        # Handle other execution errors
        return {
            "success": False,
            "error_type": "execution_error",
            "message": f"Tool execution failed: {str(e)}",
            "tool_name": tool_name
        }


# Additional validation for user_id format
def validate_user_id(user_id: str) -> bool:
    """
    Validate the format of a user ID.
    
    Args:
        user_id: The user ID to validate
        
    Returns:
        True if valid, False otherwise
    """
    import re
    # UUID format validation
    uuid_pattern = re.compile(
        r'^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$',
        re.IGNORECASE
    )
    return bool(uuid_pattern.match(user_id))