'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Message, ChatState } from '@/types/chat';

const ChatWidget: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize chat state from localStorage
  const [chatState, setChatState] = useState<ChatState>(() => {
    if (typeof window !== 'undefined') {
      const savedChatState = localStorage.getItem('chatState');
      if (savedChatState) {
        const parsed = JSON.parse(savedChatState);
        // Convert timestamp strings back to Date objects
        if (parsed.messages) {
          parsed.messages = parsed.messages.map((msg: any) => ({
            ...msg,
            timestamp: new Date(msg.timestamp)
          }));
        }
        return parsed;
      }
    }
    return {
      messages: [],
      isLoading: false,
      conversationId: undefined,
    };
  });

  // Check if user is authenticated
  useEffect(() => {
    // Check for auth tokens - using the same key as in dashboard
    const token = localStorage.getItem('access_token');
    setIsAuthenticated(!!token);
  }, []);

  // Scroll to bottom of messages
  useEffect(() => {
    scrollToBottom();
  }, [chatState.messages]);

  // Save chat state to localStorage whenever it changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      // Convert Date objects to strings for storage
      const chatStateForStorage = {
        ...chatState,
        messages: chatState.messages.map(msg => ({
          ...msg,
          timestamp: msg.timestamp.toISOString()
        }))
      };
      localStorage.setItem('chatState', JSON.stringify(chatStateForStorage));
    }
  }, [chatState]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Function to get auth token
  const getAuthToken = (): string | null => {
    return localStorage.getItem('access_token');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || chatState.isLoading) return;

    // Check if user is authenticated before allowing message submission
    if (!isAuthenticated) {
      setChatState(prev => ({
        ...prev,
        messages: [
          ...prev.messages,
          {
            role: 'assistant',
            content: 'Authentication required. Please sign in to use the chat.',
            timestamp: new Date(),
          }
        ],
        isLoading: false,
      }));
      return;
    }

    // Get user ID from auth token
    const token = getAuthToken();
    if (!token) {
      setChatState(prev => ({
        ...prev,
        messages: [
          ...prev.messages,
          {
            role: 'assistant',
            content: 'Authentication required. Please sign in to use the chat.',
            timestamp: new Date(),
          }
        ],
        isLoading: false,
      }));
      return;
    }

    // Extract user ID from the JWT token
    // Token is already retrieved above, so we don't need to get it again
    if (!token) {
      throw new Error('No authentication token found');
    }

    // Decode the JWT token to get the user ID
    // Split the token to remove the header and signature, then parse the payload
    const tokenParts = token.split('.');
    if (tokenParts.length < 2) {
      throw new Error('Invalid token format');
    }

    // Decode the payload (second part of the JWT)
    const payload = tokenParts[1];
    // Add padding if needed
    const paddedPayload = payload + '='.repeat((4 - payload.length % 4) % 4);
    const decodedPayload = atob(paddedPayload);
    const parsedPayload = JSON.parse(decodedPayload);

    // Extract the user ID from the payload (adjust based on your JWT structure)
    // In the backend, we use payload.sub = str(user.id) when creating the token
    const userId = parsedPayload.sub;

    // Add user message to chat
    const userMessage: Message = {
      role: 'user',
      content: inputValue,
      timestamp: new Date(),
    };

    setChatState(prev => ({
      ...prev,
      messages: [...prev.messages, userMessage],
      isLoading: true,
    }));

    try {
      // Get the API base URL from environment
      const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000';
      
      // Call the chat API
      const response = await fetch(`${API_BASE}/api/${userId}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`, // Include auth token
        },
        body: JSON.stringify({
          message: inputValue,
          conversation_id: chatState.conversationId || null,
        }),
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const data = await response.json();

      // Update conversation ID if it's the first message
      if (!chatState.conversationId) {
        setChatState(prev => ({
          ...prev,
          conversationId: data.conversation_id,
        }));
      }

      const assistantMessage: Message = {
        role: 'assistant',
        content: data.response,
        timestamp: new Date(),
      };

      setChatState(prev => ({
        ...prev,
        messages: [...prev.messages, assistantMessage],
        isLoading: false,
      }));
    } catch (error) {
      const errorMessage: Message = {
        role: 'assistant',
        content: 'Sorry, I encountered an error processing your request. Please try again.',
        timestamp: new Date(),
      };

      setChatState(prev => ({
        ...prev,
        messages: [...prev.messages, errorMessage],
        isLoading: false,
      }));
    }

    setInputValue('');
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {isOpen ? (
        <div className="bg-white rounded-lg shadow-xl w-80 h-96 flex flex-col border border-gray-200">
          {/* Header */}
          <div className="bg-blue-600 text-white p-3 rounded-t-lg flex justify-between items-center">
            <h3 className="font-semibold">AI Todo Assistant</h3>
            <button
              onClick={() => setIsOpen(false)}
              className="text-white hover:text-gray-200 focus:outline-none"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3 bg-gray-50">
            {chatState.messages.length === 0 ? (
              <div className="h-full flex items-center justify-center text-gray-500">
                <p>Start a conversation with the AI assistant...</p>
              </div>
            ) : (
              <div className="space-y-3">
                {chatState.messages.map((message, index) => (
                  <div
                    key={index}
                    className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-lg px-3 py-2 ${
                        message.role === 'user'
                          ? 'bg-blue-500 text-white'
                          : 'bg-gray-200 text-gray-800'
                      }`}
                    >
                      <p>{message.content}</p>
                      <p className={`text-xs mt-1 ${message.role === 'user' ? 'text-blue-200' : 'text-gray-500'}`}>
                        {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                ))}
                {chatState.isLoading && (
                  <div className="flex justify-start">
                    <div className="bg-gray-200 text-gray-800 rounded-lg px-3 py-2 max-w-[80%]">
                      <div className="flex space-x-2">
                        <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                        <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>

          {/* Input */}
          <form onSubmit={handleSubmit} className="border-t border-gray-200 p-3 bg-white">
            <div className="flex">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={isAuthenticated ? "Type your message..." : "Sign in to send messages"}
                className={`flex-1 border border-gray-300 rounded-l-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 ${!isAuthenticated ? 'bg-gray-100' : ''}`}
                disabled={chatState.isLoading || !isAuthenticated}
              />
              <button
                type="submit"
                className={`px-4 py-2 rounded-r-lg focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:opacity-50 ${isAuthenticated ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-gray-400 text-white cursor-not-allowed'}`}
                disabled={!inputValue.trim() || chatState.isLoading || !isAuthenticated}
              >
                {isAuthenticated ? 'Send' : 'Sign In'}
              </button>
            </div>
            {!isAuthenticated && (
              <div className="mt-2 text-center text-sm text-gray-600">
                <a href="/signin" className="text-blue-600 hover:underline">Sign in</a> to unlock full chat functionality
              </div>
            )}
          </form>
        </div>
      ) : (
        <button
          onClick={() => setIsOpen(true)}
          className="bg-blue-600 text-white p-4 rounded-full shadow-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 transition-all"
          aria-label="Open chat"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
        </button>
      )}
    </div>
  );
};

export default ChatWidget;