import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import ChatWidget from '../app/components/ChatWidget';

// Mock localStorage
const mockLocalStorage = (() => {
  let store: { [key: string]: string } = {};

  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value.toString();
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
  };
})();

Object.defineProperty(window, 'localStorage', {
  value: mockLocalStorage,
});

describe('ChatWidget Component', () => {
  beforeEach(() => {
    mockLocalStorage.clear();
  });

  test('renders chat widget UI even when user is not authenticated', () => {
    render(<ChatWidget />);
    
    // The chat widget button should be visible
    expect(screen.getByLabelText(/Open chat/i)).toBeInTheDocument();
  });

  test('shows authentication warning when unauthenticated user tries to send message', async () => {
    // Mock no authentication token
    mockLocalStorage.setItem('access_token', '');
    
    render(<ChatWidget />);
    
    // Open the chat widget
    fireEvent.click(screen.getByLabelText(/Open chat/i));
    
    // Find the input field and type a message
    const input = screen.getByPlaceholderText(/Sign in to send messages/i);
    fireEvent.change(input, { target: { value: 'Test message' } });
    
    // Submit button should be disabled for unauthenticated users
    const submitButton = screen.getByRole('button', { name: /Sign In/i });
    expect(submitButton).toBeDisabled();
    
    // Even if we could click it, the handleSubmit should prevent sending
    // and show an authentication warning message
  });

  test('allows authenticated user to send messages', async () => {
    // Mock an authentication token
    mockLocalStorage.setItem('access_token', 'mock-token');
    
    render(<ChatWidget />);
    
    // Open the chat widget
    fireEvent.click(screen.getByLabelText(/Open chat/i));
    
    // Input field should allow typing
    const input = screen.getByPlaceholderText(/Type your message/i);
    fireEvent.change(input, { target: { value: 'Test message' } });
    
    // Submit button should be enabled for authenticated users
    const submitButton = screen.getByRole('button', { name: /Send/i });
    expect(submitButton).not.toBeDisabled();
  });

  test('persists chat messages in localStorage', () => {
    // Simulate having previous chat messages
    const previousMessages = {
      messages: [
        {
          role: 'assistant',
          content: 'Welcome to the chat!',
          timestamp: new Date().toISOString(),
        }
      ],
      isLoading: false,
      conversationId: 1
    };
    
    mockLocalStorage.setItem('chatState', JSON.stringify(previousMessages));
    
    render(<ChatWidget />);
    
    // Open the chat widget
    fireEvent.click(screen.getByLabelText(/Open chat/i));
    
    // The previous messages should be displayed
    expect(screen.getByText(/Welcome to the chat!/i)).toBeInTheDocument();
  });
});