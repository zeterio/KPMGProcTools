'use client';

import { useState, useRef, useEffect, useCallback, KeyboardEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  PaperPlaneTilt,
  Paperclip,
  X,
  FileText,
  SpinnerGap,
  Sparkle,
} from '@phosphor-icons/react';
import { cn } from '@/lib/utils';
import { useUnifiedChatStore, UnifiedAgentType, useCurrentAgentMessages } from '@/store/unifiedChatStore';
import { MessageRenderer } from '@/components/chat/MessageRenderer';
import { useAIChat } from '@/lib/ai/useChat';
import { generateId } from '@/lib/design-system';
import { MessageContent, DocumentContext } from '@/types';

// Map unified agent type to API agent type
function mapAgentType(agent: UnifiedAgentType): 'intake' | 'redliner' | 'rfp' | 'obligations' {
  if (agent === 'general') return 'intake';
  if (agent === 'obligations') return 'obligations';
  return agent as 'intake' | 'redliner' | 'rfp';
}

interface ConversationPanelProps {
  agent: UnifiedAgentType;
}

export function ConversationPanel({ agent }: ConversationPanelProps) {
  const [input, setInput] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const pendingDocumentContextRef = useRef<DocumentContext | null>(null);

  const messages = useCurrentAgentMessages();
  const { addMessage, updateMessage, isLoading, setLoading } = useUnifiedChatStore();

  const { sendMessage } = useAIChat({
    agent: mapAgentType(agent),
    onResponse: (response) => {
      let content: MessageContent;

      if (response.type === 'form') {
        content = {
          type: 'form',
          fields: (response.fields as Array<{
            id: string;
            type: 'text' | 'textarea' | 'select' | 'number' | 'date' | 'file' | 'checkbox' | 'radio';
            label: string;
            placeholder?: string;
            required?: boolean;
            options?: { value: string; label: string }[];
          }>) || [],
          formId: (response.formId as string) || generateId(),
          submitLabel: response.submitLabel as string | undefined,
        };
      } else if (response.type === 'approval-flow') {
        content = {
          type: 'approval-flow',
          stages: (response.stages as Array<{
            id: string;
            name: string;
            approver: string;
            status: 'pending' | 'current' | 'approved' | 'rejected';
          }>) || [],
          currentStage: (response.currentStage as number) || 0,
          requestId: (response.requestId as string) || generateId(),
        };
      } else if (response.type === 'table') {
        content = {
          type: 'table',
          columns: (response.columns as Array<{ key: string; label: string; width?: string }>) || [],
          data: (response.data as Record<string, unknown>[]) || [],
        };
      } else {
        content = {
          type: 'text',
          content: response.content as string || response.message as string || JSON.stringify(response),
        };
      }

      const docContext = pendingDocumentContextRef.current;
      pendingDocumentContextRef.current = null;

      addMessage(content, 'assistant', docContext || undefined);
      setLoading(false);
    },
    onError: (error) => {
      addMessage({ type: 'text', content: `Error: ${error}` }, 'assistant');
      setLoading(false);
    },
  });

  // Auto-scroll to bottom
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [input]);

  const handleSubmit = useCallback(async () => {
    if (!input.trim() || isLoading) return;

    const userInput = input.trim();
    setInput('');
    setLoading(true);

    addMessage({ type: 'text', content: userInput }, 'user');
    await sendMessage(userInput);
  }, [input, isLoading, addMessage, setLoading, sendMessage]);

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="h-full flex flex-col bg-[var(--background-secondary)]">
      {/* Messages area */}
      <div
        ref={messagesContainerRef}
        className="flex-1 overflow-y-auto px-4 py-4"
      >
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center px-8">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[var(--kpmg-blue)] to-[var(--kpmg-blue-600)] flex items-center justify-center mb-4">
              <Sparkle size={24} weight="fill" className="text-white" />
            </div>
            <h3 className="text-lg font-semibold text-[var(--foreground)] mb-2">
              Start a conversation
            </h3>
            <p className="text-sm text-[var(--foreground-secondary)] max-w-sm">
              Ask questions, request actions, or describe what you need help with.
            </p>
          </div>
        ) : (
          <div className="space-y-4 max-w-2xl mx-auto">
            {messages.map((message) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={cn(
                  "rounded-xl p-4",
                  message.role === 'user'
                    ? "bg-[var(--kpmg-blue)] text-white ml-8"
                    : "bg-white border border-[var(--gray-200)] mr-8"
                )}
              >
                <MessageRenderer
                  message={message}
                  onFormSubmit={() => {}}
                  onActionClick={() => {}}
                />
              </motion.div>
            ))}

            {/* Loading indicator */}
            <AnimatePresence>
              {isLoading && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex items-center gap-2 text-[var(--foreground-secondary)] mr-8"
                >
                  <SpinnerGap size={16} className="animate-spin" />
                  <span className="text-sm">Thinking...</span>
                </motion.div>
              )}
            </AnimatePresence>

            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input area */}
      <div className="flex-shrink-0 p-4 border-t border-[var(--gray-200)] bg-white">
        <div className="max-w-2xl mx-auto">
          <div className="relative flex items-end gap-2 p-2 rounded-xl border border-[var(--gray-200)] bg-[var(--background)] focus-within:border-[var(--kpmg-blue-300)] focus-within:ring-2 focus-within:ring-[var(--kpmg-blue-100)] transition-all">
            {/* Attachment button */}
            <button
              className="p-2 rounded-lg text-[var(--foreground-secondary)] hover:bg-[var(--gray-100)] transition-colors"
              title="Attach file"
            >
              <Paperclip size={18} />
            </button>

            {/* Input */}
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type a message..."
              rows={1}
              className="flex-1 bg-transparent border-none outline-none resize-none text-sm text-[var(--foreground)] placeholder:text-[var(--foreground-secondary)] max-h-[200px]"
              disabled={isLoading}
            />

            {/* Send button */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleSubmit}
              disabled={!input.trim() || isLoading}
              className={cn(
                "p-2 rounded-lg transition-colors",
                input.trim() && !isLoading
                  ? "bg-[var(--kpmg-blue)] text-white hover:bg-[var(--kpmg-blue-600)]"
                  : "bg-[var(--gray-100)] text-[var(--gray-400)] cursor-not-allowed"
              )}
            >
              {isLoading ? (
                <SpinnerGap size={18} className="animate-spin" />
              ) : (
                <PaperPlaneTilt size={18} weight="fill" />
              )}
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  );
}
