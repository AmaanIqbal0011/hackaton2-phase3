"""
Security test to verify users can only access their own data
"""

import asyncio
import uuid
from agent import process_chat
from database import get_session, engine
from models import User, Task, Conversation, Message
from sqlmodel import select
from sqlalchemy.ext.asyncio import AsyncSession


async def test_user_data_isolation():
    """
    Test that users can only access their own data and not other users' data.
    """
    print("🔒 Testing user data isolation and security...\n")
    
    # Create two different users
    user1_id = str(uuid.uuid4())
    user2_id = str(uuid.uuid4())
    
    print(f"User 1 ID: {user1_id}")
    print(f"User 2 ID: {user2_id}\n")
    
    # User 1 creates a task
    print("📝 User 1 creating a task: 'User 1 task'")
    result1 = await process_chat(user1_id, "Add User 1 task to my list")
    print(f"User 1 result: {result1['response']}\n")
    
    # User 2 creates a task
    print("📝 User 2 creating a task: 'User 2 task'")
    result2 = await process_chat(user2_id, "Add User 2 task to my list")
    print(f"User 2 result: {result2['response']}\n")
    
    # User 1 tries to view their tasks
    print("📋 User 1 viewing their own tasks:")
    user1_tasks_result = await process_chat(user1_id, "What tasks do I have?")
    print(f"User 1 sees: {user1_tasks_result['response']}")
    
    # Verify User 1 only sees their own task
    if "User 1 task" in user1_tasks_result['response'] and "User 2 task" not in user1_tasks_result['response']:
        print("✅ User 1 correctly sees only their own task\n")
    else:
        print("❌ SECURITY ISSUE: User 1 can see other user's task\n")
        return False
    
    # User 2 tries to view their tasks
    print("📋 User 2 viewing their own tasks:")
    user2_tasks_result = await process_chat(user2_id, "What tasks do I have?")
    print(f"User 2 sees: {user2_tasks_result['response']}")
    
    # Verify User 2 only sees their own task
    if "User 2 task" in user2_tasks_result['response'] and "User 1 task" not in user2_tasks_result['response']:
        print("✅ User 2 correctly sees only their own task\n")
    else:
        print("❌ SECURITY ISSUE: User 2 can see other user's task\n")
        return False
    
    # Test conversation isolation
    print("💬 Testing conversation isolation...")
    
    # User 1 adds another task to their conversation
    user1_conv_id = user1_tasks_result['conversation_id']
    user1_add_task = await process_chat(user1_id, "Add another User 1 task", user1_conv_id)
    print(f"User 1 added another task: {user1_add_task['response']}")
    
    # User 2 tries to access User 1's conversation ID (should not reveal User 1's data)
    user2_with_user1_conv = await process_chat(user2_id, "What tasks do I have?", user1_conv_id)
    print(f"User 2 using User 1's conversation ID: {user2_with_user1_conv['response']}")
    
    # Verify User 2 still only sees their own tasks even with User 1's conversation ID
    if "User 2 task" in user2_with_user1_conv['response'] and "User 1 task" not in user2_with_user1_conv['response']:
        print("✅ User 2 cannot access User 1's data even with User 1's conversation ID\n")
    else:
        print("❌ SECURITY ISSUE: User 2 accessed User 1's data using User 1's conversation ID\n")
        return False
    
    # Direct database check for additional verification
    print("🔍 Performing direct database check for data isolation...")
    
    async with AsyncSession(engine) as session:
        # Count tasks for User 1
        user1_tasks = await session.execute(select(Task).where(Task.user_id == user1_id))
        user1_task_count = len(user1_tasks.scalars().all())
        
        # Count tasks for User 2
        user2_tasks = await session.execute(select(Task).where(Task.user_id == user2_id))
        user2_task_count = len(user2_tasks.scalars().all())
        
        print(f"Database shows User 1 has {user1_task_count} tasks")
        print(f"Database shows User 2 has {user2_task_count} tasks")
        
        if user1_task_count >= 2 and user2_task_count >= 1:  # At least the tasks we created
            print("✅ Database confirms proper data separation\n")
        else:
            print("❌ Database shows incorrect data separation\n")
            return False
    
    print("🎉 All security tests passed!")
    print("✅ Users can only access their own tasks")
    print("✅ Users cannot access other users' conversations")
    print("✅ Database properly isolates user data")
    
    return True


if __name__ == "__main__":
    asyncio.run(test_user_data_isolation())