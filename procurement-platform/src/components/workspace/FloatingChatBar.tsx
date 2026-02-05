'use client';

import { useState, useRef, useEffect, useCallback, KeyboardEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  PaperPlaneTilt,
  SpinnerGap,
  ChatCircle,
  X,
} from '@phosphor-icons/react';
import { cn } from '@/lib/utils';
import { useUnifiedChatStore, UnifiedAgentType, useCurrentAgentMessages } from '@/store/unifiedChatStore';
import { MessageRenderer } from '@/components/chat/MessageRenderer';
import { useAIChat } from '@/lib/ai/useChat';
import { generateId } from '@/lib/design-system';
import { MessageContent } from '@/types';

// Map unified agent type to API agent type
function mapAgentType(agent: UnifiedAgentType): 'intake' | 'redliner' | 'rfp' | 'obligations' {
  if (agent === 'general') return 'intake';
  if (agent === 'obligations') return 'obligations';
  return agent as 'intake' | 'redliner' | 'rfp';
}

interface FloatingChatBarProps {
  agent: UnifiedAgentType;
}

export function FloatingChatBar({ agent }: FloatingChatBarProps) {
  const [input, setInput] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const messages = useCurrentAgentMessages();
  const { addMessage, isLoading, setLoading } = useUnifiedChatStore();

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
      } else {
        content = {
          type: 'text',
          content: response.content as string || response.message as string || JSON.stringify(response),
        };
      }

      addMessage(content, 'assistant');
      setLoading(false);
      
      // Auto-expand to show response
      setIsExpanded(true);
    },
    onError: (error) => {
      addMessage({ type: 'text', content: `Error: ${error}` }, 'assistant');
      setLoading(false);
    },
  });

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    if (messagesEndRef.current && isExpanded) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isExpanded]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 100)}px`;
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
    <motion.div
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 100, opacity: 0 }}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      className="fixed bottom-4 left-1/2 -translate-x-1/2 w-full max-w-3xl px-4 z-30"
    >
      <div className="bg-white rounded-2xl shadow-lg border border-[var(--gray-200)] overflow-hidden">
        {/* Expanded messages area */}
        <AnimatePresence>
          {isExpanded && messages.length > 0 && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="max-h-64 overflow-y-auto border-b border-[var(--gray-100)]"
            >
              <div className="p-3 space-y-2">
                {messages.slice(-5).map((message) => (
                  <div
                    key={message.id}
                    className={cn(
                      "rounded-lg p-2 text-sm",
                      message.role === 'user'
                        ? "bg-[var(--kpmg-blue)] text-white ml-12"
                        : "bg-[var(--gray-50)] text-[var(--foreground)] mr-12"
                    )}
                  >
                    <MessageRenderer
                      message={message}
                      onFormSubmit={() => {}}
                      onActionClick={() => {}}
                    />
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Input bar */}
        <div className="flex items-center gap-2 p-2">
          {/* Toggle messages button */}
          {messages.length > 0 && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsExpanded(!isExpanded)}
              className={cn(
                "p-2 rounded-lg transition-colors",
                isExpanded
                  ? "bg-[var(--kpmg-blue-50)] text-[var(--kpmg-blue)]"
                  : "text-[var(--foreground-secondary)] hover:bg-[var(--gray-100)]"
              )}
            >
              {isExpanded ? <X size={18} /> : <ChatCircle size={18} />}
            </motion.button>
          )}

          {/* Input */}
          <div className="flex-1 flex items-center">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask a question..."
              rows={1}
              className="flex-1 bg-transparent border-none outline-none resize-none text-sm text-[var(--foreground)] placeholder:text-[var(--foreground-secondary)]"
              disabled={isLoading}
            />
          </div>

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
    </motion.div>
  );
}
