/**
 * API functions for the AI-Powered Todo Chatbot
 */

import { ChatRequest, ChatResponse } from '@/types/chat';

// Base API URL - in a real app, this would come from environment variables
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

/**
 * Sends a chat message to the backend API
 * @param userId - The ID of the user sending the message
 * @param message - The message content
 * @param conversationId - Optional conversation ID to continue an existing conversation
 * @returns Promise resolving to the chat response
 */
export const sendChatMessage = async (
  userId: string,
  message: string,
  conversationId?: number
): Promise<ChatResponse> => {
  const token = localStorage.getItem('auth-token');
  
  if (!token) {
    throw new Error('Authentication token not found. User must be logged in.');
  }

  const requestBody: ChatRequest = {
    message,
    conversation_id: conversationId,
  };

  const response = await fetch(`${API_BASE_URL}/api/${userId}/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ detail: 'Unknown error' }));
    throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
  }

  const data: ChatResponse = await response.json();
  return data;
};

/**
 * Gets the current user's auth token
 * @returns The auth token or null if not authenticated
 */
export const getAuthToken = (): string | null => {
  return localStorage.getItem('auth-token');
};

/**
 * Checks if the user is currently authenticated
 * @returns Boolean indicating authentication status
 */
export const isAuthenticated = (): boolean => {
  const token = getAuthToken();
  // In a real app, you would also validate the token's expiry
  return !!token;
};