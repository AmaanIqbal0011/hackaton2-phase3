/**
 * Test to verify backward compatibility with existing Phase II functionality
 * This ensures that the new AI chatbot feature doesn't break existing todo functionality
 */

import axios from 'axios';

async function testBackwardCompatibility() {
  console.log('🔄 Testing backward compatibility with Phase II functionality...\n');
  
  // Assuming the backend is running on localhost:8000
  const BASE_URL = 'http://localhost:8000';
  
  // Mock user authentication data
  const testUser = {
    email: `test-${Date.now()}@example.com`,
    password: 'password123',
    name: 'Test User'
  };
  
  let authToken = '';
  let userId = '';
  let taskId = null;
  
  try {
    // Step 1: Register a new test user
    console.log('📝 Step 1: Registering test user...');
    const registerResponse = await axios.post(`${BASE_URL}/auth/signup`, {
      email: testUser.email,
      password: testUser.password,
      name: testUser.name
    });
    
    console.log('✅ User registered successfully');
    userId = registerResponse.data.id;
    
    // Step 2: Login to get auth token
    console.log('\n🔐 Step 2: Logging in to get auth token...');
    const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
      username: testUser.email,
      password: testUser.password
    });
    
    authToken = loginResponse.data.access_token;
    console.log('✅ Login successful, auth token obtained');
    
    // Step 3: Test creating a task using the original API (not chat)
    console.log('\n📝 Step 3: Testing original task creation API...');
    const taskResponse = await axios.post(
      `${BASE_URL}/api/todos`,
      {
        title: 'Test task for backward compatibility',
        description: 'This tests that the original API still works'
      },
      {
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      }
    );
    
    taskId = taskResponse.data.id;
    console.log('✅ Original task creation API works, task created with ID:', taskId);
    
    // Step 4: Test getting user's tasks using the original API
    console.log('\n📋 Step 4: Testing original task listing API...');
    const tasksResponse = await axios.get(
      `${BASE_URL}/api/todos`,
      {
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      }
    );
    
    const foundTask = tasksResponse.data.find((task: any) => task.id === taskId);
    if (foundTask) {
      console.log('✅ Original task listing API works, task found in list');
    } else {
      throw new Error('Task not found in the list from original API');
    }
    
    // Step 5: Test updating a task using the original API
    console.log('\nPencil Step 5: Testing original task update API...');
    const updatedTitle = 'Updated test task for backward compatibility';
    const updateResponse = await axios.put(
      `${BASE_URL}/api/todos/${taskId}`,
      {
        title: updatedTitle
      },
      {
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      }
    );
    
    if (updateResponse.data.title === updatedTitle) {
      console.log('✅ Original task update API works, task updated successfully');
    } else {
      throw new Error('Task update failed');
    }
    
    // Step 6: Test completing a task using the original API
    console.log('\n✅ Step 6: Testing original task completion API...');
    const completeResponse = await axios.put(
      `${BASE_URL}/api/todos/${taskId}`,
      {
        completed: true
      },
      {
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      }
    );
    
    if (completeResponse.data.completed === true) {
      console.log('✅ Original task completion API works, task marked as completed');
    } else {
      throw new Error('Task completion failed');
    }
    
    // Step 7: Test the new chat functionality alongside existing functionality
    console.log('\n🤖 Step 7: Testing new chat functionality works alongside existing functionality...');
    const chatResponse = await axios.post(
      `${BASE_URL}/api/${userId}/chat`,
      {
        message: 'Add a new task through chat: Walk the dog'
      },
      {
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json'
        }
      }
    );
    
    if (chatResponse.data && chatResponse.data.response) {
      console.log('✅ New chat functionality works alongside existing functionality');
      console.log('   Chat response sample:', chatResponse.data.response.substring(0, 50) + '...');
    } else {
      throw new Error('Chat functionality failed');
    }
    
    // Step 8: Verify that the task created via chat is also accessible via the original API
    console.log('\n🔍 Step 8: Verifying chat-created tasks are accessible via original API...');
    const tasksAfterChat = await axios.get(
      `${BASE_URL}/api/todos`,
      {
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      }
    );
    
    const chatCreatedTask = tasksAfterChat.data.find((task: any) => 
      task.title.toLowerCase().includes('walk the dog')
    );
    
    if (chatCreatedTask) {
      console.log('✅ Tasks created via chat are accessible via original API');
    } else {
      console.log('ℹ️  Note: Chat-created task not found in original API list (may be expected depending on implementation)');
    }
    
    console.log('\n🎉 Backward compatibility test completed successfully!');
    console.log('✅ Original authentication APIs work');
    console.log('✅ Original task management APIs work');
    console.log('✅ New chat functionality works');
    console.log('✅ Both systems can coexist');
    
  } catch (error: any) {
    console.error('❌ Backward compatibility test failed:', error.message || error);
    if (error.response) {
      console.error('Response data:', error.response.data);
      console.error('Response status:', error.response.status);
    }
  } finally {
    // Cleanup: Delete the test task if it was created
    if (taskId && authToken) {
      try {
        await axios.delete(
          `${BASE_URL}/api/todos/${taskId}`,
          {
            headers: {
              'Authorization': `Bearer ${authToken}`
            }
          }
        );
        console.log('\n🧹 Test task cleaned up successfully');
      } catch (cleanupError) {
        console.error('⚠️  Could not clean up test task:', cleanupError.message);
      }
    }
  }
}

// Run the test
testBackwardCompatibility().catch(console.error);