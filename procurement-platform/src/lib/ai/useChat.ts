'use client';

import { useState, useCallback } from 'react';
import { AgentType } from './prompts';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface AIResponse {
  type: string;
  message?: string;
  [key: string]: unknown;
}

export interface UseChatOptions {
  agent: AgentType;
  context?: {
    config?: Record<string, unknown>;
    documentContent?: string;
    currentData?: Record<string, unknown>;
  };
  onResponse?: (response: AIResponse) => void;
  onError?: (error: string) => void;
}

export function useAIChat(options: UseChatOptions) {
  const { agent, context, onResponse, onError } = options;
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendMessage = useCallback(
    async (content: string) => {
      setIsLoading(true);
      setError(null);

      const userMessage: ChatMessage = { role: 'user', content };
      const updatedMessages = [...messages, userMessage];
      setMessages(updatedMessages);

      try {
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            messages: updatedMessages,
            agent,
            context,
          }),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to get response');
        }

        const data = await response.json();
        
        if (!data.success) {
          throw new Error(data.error || 'Failed to get response');
        }

        const aiResponse: AIResponse = data.response;
        const assistantMessage: ChatMessage = {
          role: 'assistant',
          content: JSON.stringify(aiResponse),
        };

        setMessages((prev) => [...prev, assistantMessage]);
        onResponse?.(aiResponse);

        return aiResponse;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Unknown error';
        setError(errorMessage);
        onError?.(errorMessage);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [messages, agent, context, onResponse, onError]
  );

  const clearMessages = useCallback(() => {
    setMessages([]);
    setError(null);
  }, []);

  const setInitialMessages = useCallback((initialMessages: ChatMessage[]) => {
    setMessages(initialMessages);
  }, []);

  return {
    messages,
    isLoading,
    error,
    sendMessage,
    clearMessages,
    setInitialMessages,
  };
}

// Custom error class for AI-related errors
export class AIError extends Error {
  constructor(message: string, public readonly originalError?: unknown) {
    super(message);
    this.name = 'AIError';
  }
}

// Standalone function for one-off AI calls (e.g., contract analysis)
export async function callAI(
  prompt: string,
  agent: AgentType,
  context?: {
    config?: Record<string, unknown>;
    documentContent?: string;
    currentData?: Record<string, unknown>;
  }
): Promise<AIResponse> {
  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages: [{ role: 'user', content: prompt }],
        agent,
        context,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const errorMessage = errorData.error || `Request failed with status ${response.status}`;
      throw new AIError(errorMessage);
    }

    const data = await response.json();
    
    if (!data.success) {
      throw new AIError(data.error || 'AI request failed');
    }

    return data.response;
  } catch (err) {
    // Re-throw AIError as-is
    if (err instanceof AIError) {
      throw err;
    }
    // Wrap other errors
    const message = err instanceof Error ? err.message : 'An unexpected error occurred';
    console.error('AI call error:', err);
    throw new AIError(message, err);
  }
}
