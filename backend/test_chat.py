"""
Comprehensive test script to verify the chat functionality works end-to-end.
This tests the query and management commands via chat API.
"""

import asyncio
import uuid
from agent import process_chat

async def test_query_and_management_commands():
    """
    Test that query and management commands work via chat API.
    """
    print("Testing query and management commands...")
    
    # Generate a unique user ID for testing
    user_id = str(uuid.uuid4())
    
    # Test creating multiple tasks with natural language
    messages = [
        "Add buy groceries to my list",
        "Add finish report to my tasks",
        "Add schedule meeting with team"
    ]
    
    conversation_id = None
    
    for i, message in enumerate(messages):
        result = await process_chat(user_id, message, conversation_id)
        print(f"\nTest {i+1} - User: {message}")
        print(f"AI Response: {result['response']}")
        print(f"Tool Calls: {result['tool_calls']}")
        
        # Update conversation ID for continuation
        conversation_id = result['conversation_id']
    
    # Test querying all tasks
    print(f"\n--- Querying all tasks ---")
    message = "What's on my todo list?"
    result = await process_chat(user_id, message, conversation_id)
    print(f"User: {message}")
    print(f"AI Response: {result['response']}")
    print(f"Tool Calls: {result['tool_calls']}")
    conversation_id = result['conversation_id']
    
    # Test querying completed tasks (should be none initially)
    print(f"\n--- Querying completed tasks ---")
    message = "Show me my completed tasks"
    result = await process_chat(user_id, message, conversation_id)
    print(f"User: {message}")
    print(f"AI Response: {result['response']}")
    print(f"Tool Calls: {result['tool_calls']}")
    conversation_id = result['conversation_id']
    
    # Test completing a task
    print(f"\n--- Completing a task ---")
    message = "Mark task 1 as done"
    result = await process_chat(user_id, message, conversation_id)
    print(f"User: {message}")
    print(f"AI Response: {result['response']}")
    print(f"Tool Calls: {result['tool_calls']}")
    conversation_id = result['conversation_id']
    
    # Test querying completed tasks again
    print(f"\n--- Querying completed tasks again ---")
    message = "Show me my completed tasks"
    result = await process_chat(user_id, message, conversation_id)
    print(f"User: {message}")
    print(f"AI Response: {result['response']}")
    print(f"Tool Calls: {result['tool_calls']}")
    conversation_id = result['conversation_id']
    
    # Test deleting a task
    print(f"\n--- Deleting a task ---")
    message = "Delete the 'finish report' task"
    result = await process_chat(user_id, message, conversation_id)
    print(f"User: {message}")
    print(f"AI Response: {result['response']}")
    print(f"Tool Calls: {result['tool_calls']}")
    
    # Test updating a task
    print(f"\n--- Updating a task ---")
    message = "Change the 'schedule meeting with team' task to 'schedule client meeting'"
    result = await process_chat(user_id, message, conversation_id)
    print(f"User: {message}")
    print(f"AI Response: {result['response']}")
    print(f"Tool Calls: {result['tool_calls']}")
    
    # Test querying all tasks again to see the changes
    print(f"\n--- Final query of all tasks ---")
    message = "What's on my todo list now?"
    result = await process_chat(user_id, message, conversation_id)
    print(f"User: {message}")
    print(f"AI Response: {result['response']}")
    print(f"Tool Calls: {result['tool_calls']}")
    
    print("\n✓ All task operations test completed!")

if __name__ == "__main__":
    asyncio.run(test_query_and_management_commands())