/**
 * TypeScript types for chat functionality in the AI-Powered Todo Chatbot
 */

export interface Message {
  id?: number;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface ChatRequest {
  conversation_id?: number;
  message: string;
}

export interface ToolCall {
  tool: string;
  arguments: Record<string, any>;
  result: any;
}

export interface ChatResponse {
  conversation_id: number;
  response: string;
  tool_calls: ToolCall[];
}

export interface ChatState {
  messages: Message[];
  conversationId?: number;
  isLoading: boolean;
  error?: string;
}