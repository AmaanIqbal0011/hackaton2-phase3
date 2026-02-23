'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Message, ChatState } from '@/types/chat';

const QUICK_ACTIONS = [
  { label: '📋 List my tasks', message: 'how many tasks are there' },
  { label: '➕ Add a task', message: 'Create a new task named ' },
  // { label: '✅ Completed tasks', message: 'Show my completed tasks' },
  { label: '🗑️ Clean up', message: 'Delete all completed tasks' },
];

const ChatWidget: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [failedMessageIndex, setFailedMessageIndex] = useState<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [chatState, setChatState] = useState<ChatState>(() => {
    if (typeof window !== 'undefined') {
      const savedChatState = localStorage.getItem('chatState');
      if (savedChatState) {
        const parsed = JSON.parse(savedChatState);
        if (parsed.messages) {
          parsed.messages = parsed.messages.map((msg: Record<string, unknown>) => ({
            ...msg,
            timestamp: new Date(msg.timestamp as string)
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

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    setIsAuthenticated(!!token);
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [chatState.messages]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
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

  useEffect(() => {
    if (isOpen) {
      setUnreadCount(0);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const getAuthToken = (): string | null => {
    return localStorage.getItem('access_token');
  };

  const clearChat = useCallback(() => {
    setChatState({
      messages: [],
      isLoading: false,
      conversationId: undefined,
    });
    setFailedMessageIndex(null);
  }, []);

  const sendMessage = useCallback(async (messageText: string) => {
    if (!messageText.trim() || chatState.isLoading) return;

    if (!isAuthenticated) {
      setChatState(prev => ({
        ...prev,
        messages: [
          ...prev.messages,
          {
            role: 'assistant',
            content: 'Please sign in to use the AI assistant.',
            timestamp: new Date(),
          }
        ],
      }));
      return;
    }

    const token = getAuthToken();
    if (!token) return;

    const tokenParts = token.split('.');
    if (tokenParts.length < 2) return;

    const payload = tokenParts[1];
    const paddedPayload = payload + '='.repeat((4 - payload.length % 4) % 4);
    const decodedPayload = atob(paddedPayload);
    const parsedPayload = JSON.parse(decodedPayload);
    const userId = parsedPayload.sub;

    const userMessage: Message = {
      role: 'user',
      content: messageText,
      timestamp: new Date(),
    };

    setChatState(prev => ({
      ...prev,
      messages: [...prev.messages, userMessage],
      isLoading: true,
    }));
    setFailedMessageIndex(null);

    try {
      const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000';

      const response = await fetch(`${API_BASE}/api/${userId}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          message: messageText,
          conversation_id: chatState.conversationId || null,
        }),
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const data = await response.json();

      const assistantMessage: Message = {
        role: 'assistant',
        content: data.response,
        timestamp: new Date(),
      };

      setChatState(prev => ({
        ...prev,
        messages: [...prev.messages, assistantMessage],
        isLoading: false,
        conversationId: data.conversation_id || prev.conversationId,
      }));

      // Dispatch event to signal task list should be refreshed
      // This is listened to by the dashboard to update the task list in real-time
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('tasks-updated'));
      }

      if (!isOpen) {
        setUnreadCount(prev => prev + 1);
      }
    } catch {
      setChatState(prev => ({
        ...prev,
        isLoading: false,
      }));
      setFailedMessageIndex(chatState.messages.length); // index of the user message we just added
    }
  }, [chatState.isLoading, chatState.conversationId, chatState.messages.length, isAuthenticated, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const msg = inputValue;
    setInputValue('');
    await sendMessage(msg);
  };

  const handleQuickAction = (message: string) => {
    if (message.endsWith(' ')) {
      setInputValue(message);
      inputRef.current?.focus();
    } else {
      sendMessage(message);
    }
  };

  const retryLastMessage = () => {
    if (failedMessageIndex === null) return;
    const failedMsg = chatState.messages[failedMessageIndex];
    if (!failedMsg) return;
    setChatState(prev => ({
      ...prev,
      messages: prev.messages.filter((_, i) => i !== failedMessageIndex),
    }));
    setFailedMessageIndex(null);
    sendMessage(failedMsg.content);
  };

  const formatTime = (date: Date) =>
    date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const showQuickActions = chatState.messages.length === 0 || (
    chatState.messages.length > 0 &&
    !chatState.isLoading &&
    chatState.messages[chatState.messages.length - 1].role === 'assistant'
  );

  // Track window size for responsive design (avoids hydration mismatch)
  const [windowSize, setWindowSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const handleResize = () => {
      setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isMobile = windowSize.width > 0 && windowSize.width < 640;
  const isTablet = windowSize.width >= 640 && windowSize.width < 1024;

  // Calculate responsive dimensions
  const chatWidth = isMobile ? 'w-[calc(100vw-2rem)] max-w-[360px]' : isTablet ? 'w-[380px]' : 'w-[380px]';
  const chatHeight = isMobile ? 'h-[calc(100vh-6rem)] max-h-[600px]' : 'h-[520px]';
  const positionClass = isMobile ? 'bottom-4 right-4 left-4' : 'bottom-5 right-5';

  return (
    <div className={`fixed ${positionClass} z-50`}>
      {isOpen ? (
        <div className={`bg-white rounded-2xl shadow-2xl shadow-black/10 ${chatWidth} ${chatHeight} flex flex-col border border-gray-200 overflow-hidden animate-scale-in`}>
          {/* Header */}
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-4 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-9 h-9 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0112 15a9.065 9.065 0 00-6.23.693L5 14.5m14.8.8l1.402 1.402c1.232 1.232.65 3.318-1.067 3.611A48.309 48.309 0 0112 21c-2.773 0-5.491-.235-8.135-.687-1.718-.293-2.3-2.379-1.067-3.61L5 14.5" />
                  </svg>
                </div>
                <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-400 rounded-full border-2 border-indigo-600" />
              </div>
              <div>
                <h3 className="font-semibold text-white text-sm">AI Assistant</h3>
                <p className="text-[11px] text-indigo-200 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-green-400 rounded-full inline-block" />
                  Online
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {chatState.messages.length > 0 && (
                <button
                  onClick={clearChat}
                  className="p-1.5 hover:bg-white/10 rounded-lg text-white/70 hover:text-white transition-colors"
                  title="Clear chat"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              )}
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 hover:bg-white/10 rounded-lg text-white/70 hover:text-white transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-4 bg-gradient-to-b from-gray-50 to-white space-y-4">
            {chatState.messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center px-4">
                <div className="w-16 h-16 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-2xl flex items-center justify-center mb-4 animate-float">
                  <svg className="w-8 h-8 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0112 15a9.065 9.065 0 00-6.23.693L5 14.5m14.8.8l1.402 1.402c1.232 1.232.65 3.318-1.067 3.611A48.309 48.309 0 0112 21c-2.773 0-5.491-.235-8.135-.687-1.718-.293-2.3-2.379-1.067-3.61L5 14.5" />
                  </svg>
                </div>
                <p className="text-sm font-semibold text-gray-800 mb-1">AI Task Assistant</p>
                <p className="text-xs text-gray-400 mb-5 leading-relaxed">
                  I can help you create, organize, and manage your tasks using natural language.
                </p>
                <div className="w-full space-y-2">
                  <p className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">Try asking</p>
                  {QUICK_ACTIONS.map((action) => (
                    <button
                      key={action.label}
                      onClick={() => handleQuickAction(action.message)}
                      className="w-full text-left px-3.5 py-2.5 bg-white border border-gray-100 rounded-xl text-sm text-gray-600 hover:border-indigo-200 hover:bg-indigo-50/50 hover:text-indigo-700 transition-all duration-200 group"
                    >
                      <span className="group-hover:translate-x-0.5 inline-block transition-transform duration-200">
                        {action.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {chatState.messages.map((message, index) => {
                  const isUser = message.role === 'user';
                  const isFailed = failedMessageIndex === index;
                  const prevMessage = index > 0 ? chatState.messages[index - 1] : null;
                  const isConsecutive = prevMessage?.role === message.role;

                  return (
                    <div
                      key={index}
                      className={`flex items-end gap-2 ${
                        isUser ? 'justify-end' : 'justify-start'
                      } ${isConsecutive ? '-mt-2' : ''} animate-slide-up`}
                      style={{ animationDelay: `${Math.min(index * 50, 300)}ms` }}
                    >
                      {/* Assistant avatar */}
                      {!isUser && (
                        <div className={`shrink-0 ${isConsecutive ? 'invisible' : ''}`}>
                          <div className="w-7 h-7 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-lg flex items-center justify-center">
                            <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3" />
                            </svg>
                          </div>
                        </div>
                      )}

                      {/* Message bubble */}
                      <div
                        className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                          isUser
                            ? 'bg-gradient-to-br from-indigo-600 to-purple-600 text-white rounded-br-md shadow-md shadow-indigo-500/10'
                            : `bg-white text-gray-700 border border-gray-100 shadow-sm rounded-bl-md ${
                                isFailed ? 'border-red-200 bg-red-50/50' : ''
                              }`
                        }`}
                      >
                        <p className="whitespace-pre-wrap break-words">{message.content}</p>
                        <div className={`flex items-center gap-2 mt-1.5 ${
                          isUser ? 'justify-end' : 'justify-between'
                        }`}>
                          <span className={`text-[10px] ${
                            isUser ? 'text-indigo-200' : 'text-gray-400'
                          }`}>
                            {formatTime(message.timestamp)}
                          </span>
                          {isFailed && (
                            <button
                              onClick={retryLastMessage}
                              className="inline-flex items-center gap-1 text-[10px] font-medium text-red-500 hover:text-red-700 transition-colors"
                            >
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                              </svg>
                              Retry
                            </button>
                          )}
                        </div>
                      </div>

                      {/* User avatar */}
                      {isUser && (
                        <div className={`shrink-0 ${isConsecutive ? 'invisible' : ''}`}>
                          <div className="w-7 h-7 bg-gradient-to-br from-gray-700 to-gray-900 rounded-lg flex items-center justify-center">
                            <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* Typing indicator */}
                {chatState.isLoading && (
                  <div className="flex items-end gap-2 justify-start animate-fade-in">
                    <div className="w-7 h-7 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-lg flex items-center justify-center shrink-0">
                      <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3" />
                      </svg>
                    </div>
                    <div className="bg-white rounded-2xl rounded-bl-md px-4 py-3 border border-gray-100 shadow-sm">
                      <div className="flex items-center gap-2">
                        <div className="flex gap-1">
                          <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" />
                          <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0.15s' }} />
                          <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0.3s' }} />
                        </div>
                        <span className="text-xs text-gray-400 ml-1">Thinking...</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Failed message banner */}
                {failedMessageIndex !== null && !chatState.isLoading && (
                  <div className="flex items-center justify-center gap-2 py-2 animate-fade-in">
                    <div className="flex items-center gap-2 px-3 py-2 bg-red-50 border border-red-100 rounded-xl">
                      <svg className="w-4 h-4 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                      </svg>
                      <span className="text-xs text-red-600">Message failed to send</span>
                      <button
                        onClick={retryLastMessage}
                        className="text-xs font-semibold text-red-600 hover:text-red-800 underline transition-colors"
                      >
                        Retry
                      </button>
                    </div>
                  </div>
                )}

                {/* Quick action chips after response */}
                {showQuickActions && chatState.messages.length > 0 && !chatState.isLoading && failedMessageIndex === null && (
                  <div className="flex flex-wrap gap-1.5 pt-1 animate-fade-in">
                    {QUICK_ACTIONS.slice(0, 3).map((action) => (
                      <button
                        key={action.label}
                        onClick={() => handleQuickAction(action.message)}
                        className="px-3 py-1.5 bg-white border border-gray-100 rounded-full text-xs text-gray-500 hover:border-indigo-200 hover:text-indigo-600 hover:bg-indigo-50/50 transition-all duration-200"
                      >
                        {action.label}
                      </button>
                    ))}
                  </div>
                )}

                <div ref={messagesEndRef} />
              </>
            )}
          </div>

          {/* Input */}
          <form onSubmit={handleSubmit} className="border-t border-gray-100 p-3 bg-white shrink-0">
            <div className="flex gap-2">
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={isAuthenticated ? 'Ask me anything...' : 'Sign in to chat'}
                className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-300 focus:bg-white transition-all disabled:bg-gray-100 disabled:text-gray-400"
                disabled={chatState.isLoading || !isAuthenticated}
              />
              <button
                type="submit"
                className="px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:from-indigo-700 hover:to-purple-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200 shadow-sm hover:shadow-md"
                disabled={!inputValue.trim() || chatState.isLoading || !isAuthenticated}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
                </svg>
              </button>
            </div>
            {!isAuthenticated && (
              <p className="mt-2 text-center text-xs text-gray-400">
                <a href="/signin" className="text-indigo-500 hover:underline font-medium">Sign in</a> to unlock the AI assistant
              </p>
            )}
          </form>
        </div>
      ) : (
        <button
          onClick={() => setIsOpen(true)}
          className="group relative w-14 h-14 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-2xl shadow-lg shadow-indigo-500/30 hover:shadow-xl hover:shadow-indigo-500/40 hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-center"
          aria-label="Open chat"
        >
          <svg className="w-6 h-6 transition-transform group-hover:scale-110" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
          {unreadCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-white animate-scale-in">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
          <span className="absolute -top-1 -left-1 w-3.5 h-3.5 bg-green-400 rounded-full border-2 border-white" />
        </button>
      )}
    </div>
  );
};

export default ChatWidget;
