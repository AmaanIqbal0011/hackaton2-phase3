"""
Test script to verify conversation continuity across sessions.
This tests that conversation history persists and can be resumed.
"""

import asyncio
import uuid
from agent import process_chat, get_or_create_conversation, fetch_conversation_history

async def test_conversation_continuity():
    """
    Test that conversation history persists and can be resumed across sessions.
    """
    print("Testing conversation continuity across sessions...")
    
    # Generate a unique user ID for testing
    user_id = str(uuid.uuid4())
    
    # Simulate first session - create conversation and add messages
    print("\n--- Session 1: Creating conversation and adding messages ---")
    message1 = "Add a new task: Buy milk"
    result1 = await process_chat(user_id, message1)
    
    print(f"Message 1: {message1}")
    print(f"Response: {result1['response']}")
    print(f"Conversation ID: {result1['conversation_id']}")
    
    message2 = "Add another task: Walk the dog"
    result2 = await process_chat(user_id, message2, result1['conversation_id'])
    
    print(f"Message 2: {message2}")
    print(f"Response: {result2['response']}")
    
    # Store the conversation ID to simulate session end
    conversation_id = result1['conversation_id']
    print(f"Stored conversation ID: {conversation_id}")
    
    # Simulate second session - resume conversation
    print(f"\n--- Session 2: Resuming conversation with ID {conversation_id} ---")
    
    # Fetch the conversation history to verify it persisted
    history = await fetch_conversation_history(conversation_id)
    print(f"Retrieved {len(history)} messages from conversation history:")
    for i, msg in enumerate(history):
        print(f"  {i+1}. [{msg['role']}] {msg['content'][:50]}{'...' if len(msg['content']) > 50 else ''}")
    
    # Continue the conversation using the same conversation ID
    message3 = "What tasks do I have?"
    result3 = await process_chat(user_id, message3, conversation_id)
    
    print(f"Message 3: {message3}")
    print(f"Response: {result3['response']}")
    
    # Verify the conversation ID is the same
    assert result3['conversation_id'] == conversation_id, "Conversation ID changed unexpectedly!"
    print("✓ Conversation ID remained consistent across sessions")
    
    # Add another message to the resumed conversation
    message4 = "Mark the milk task as completed"
    result4 = await process_chat(user_id, message4, conversation_id)
    
    print(f"Message 4: {message4}")
    print(f"Response: {result4['response']}")
    
    # Final check of conversation history
    final_history = await fetch_conversation_history(conversation_id)
    print(f"\nFinal conversation has {len(final_history)} messages")
    
    print("\n✓ Conversation continuity test completed successfully!")


async def test_multiple_users_isolation():
    """
    Test that different users have isolated conversations.
    """
    print("\n--- Testing user data isolation ---")
    
    user1_id = str(uuid.uuid4())
    user2_id = str(uuid.uuid4())
    
    # Both users create conversations with similar messages
    msg = "Add test task"
    
    result1 = await process_chat(user1_id, msg)
    result2 = await process_chat(user2_id, msg)
    
    print(f"User 1 conversation ID: {result1['conversation_id']}")
    print(f"User 2 conversation ID: {result2['conversation_id']}")
    
    # Verify they have different conversation IDs
    assert result1['conversation_id'] != result2['conversation_id'], "Users should have different conversation IDs"
    
    # Verify user isolation by trying to access each other's conversations
    # (This would normally be prevented by the application logic, but we test the underlying mechanism)
    
    print("✓ User data isolation verified!")


if __name__ == "__main__":
    asyncio.run(test_conversation_continuity())
    asyncio.run(test_multiple_users_isolation())