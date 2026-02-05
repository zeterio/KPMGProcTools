'use client';

import { useState, useRef, useEffect, KeyboardEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MessageSquare,
  X,
  Minus,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useChatStore } from '@/store';
import { Button } from '@/components/ui';
import { LoadingDots } from '@/components/ui/Spinner';
import { cn } from '@/lib/utils';
import { AgentType } from '@/types';
import { easing, duration } from '@/lib/design-system';

// Dynamic import for message renderer (will be created later)
import { MessageRenderer } from '@/components/chat/MessageRenderer';

const agentNames: Record<AgentType, string> = {
  intake: 'Intake Agent',
  redliner: 'Contract Redliner',
  rfp: 'RFP Generator',
  obligations: 'Obligations Agent',
};

// Using KPMG brand accent colors
const agentColors: Record<AgentType, string> = {
  intake: 'bg-kpmg-teal',
  redliner: 'bg-kpmg-magenta',
  rfp: 'bg-kpmg-violet',
  obligations: 'bg-kpmg-blue',
};

interface ChatBarProps {
  onSendMessage?: (message: string) => void;
  isLoading?: boolean;
}

export function ChatBar({ onSendMessage, isLoading = false }: ChatBarProps) {
  const {
    messages,
    currentAgent,
    isOpen,
    isMinimized,
    toggleChat,
    closeChat,
    minimizeChat,
    maximizeChat,
    clearMessages,
  } = useChatStore();

  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const currentMessages = currentAgent ? messages[currentAgent] : [];

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentMessages]);

  // Focus input when chat opens
  useEffect(() => {
    if (isOpen && !isMinimized) {
      inputRef.current?.focus();
    }
  }, [isOpen, isMinimized]);

  const handleSend = () => {
    if (!input.trim() || isLoading) return;
    onSendMessage?.(input.trim());
    setInput('');
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleClearChat = () => {
    if (currentAgent) {
      clearMessages(currentAgent);
    }
  };

  // Don't render if no agent is selected
  if (!currentAgent) {
    return null;
  }

  return (
    <>
      {/* Floating Chat Button (when closed) */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={toggleChat}
            className={cn(
              'fixed bottom-6 right-6 w-14 h-14 rounded-full z-50',
              'bg-gradient-to-br from-kpmg-blue-600 to-kpmg-blue',
              'text-white shadow-[0_4px_20px_rgba(0,51,141,0.3)]',
              'flex items-center justify-center',
              'hover:shadow-[0_6px_24px_rgba(0,51,141,0.4)]',
              'transition-shadow duration-200'
            )}
          >
            <MessageSquare className="w-6 h-6" />
            {currentMessages.length > 0 && (
              <span className={cn(
                'absolute -top-1 -right-1 w-5 h-5',
                'bg-kpmg-light-blue text-white text-xs font-bold',
                'rounded-full flex items-center justify-center',
                'shadow-sm ring-2 ring-white'
              )}>
                {currentMessages.length}
              </span>
            )}
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ 
              opacity: 1, 
              y: 0, 
              scale: 1,
              height: isMinimized ? 'auto' : '600px'
            }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: duration.normal, ease: easing.outExpo }}
            className={cn(
              'fixed bottom-6 right-6 w-[420px] flex flex-col z-50 overflow-hidden',
              'bg-white/95 backdrop-blur-[24px] backdrop-saturate-[180%]',
              'rounded-2xl',
              'shadow-[0_24px_80px_rgba(0,51,141,0.15),0_12px_32px_rgba(0,0,0,0.08)]',
              'border border-white/70',
              isMinimized && 'h-auto'
            )}
          >
            {/* Header */}
            <div className={cn(
              'flex items-center justify-between px-4 py-3',
              'bg-gradient-to-r from-kpmg-blue via-kpmg-blue to-kpmg-blue-600',
              'text-white'
            )}>
              <div className="flex items-center gap-3">
                <div className={cn(
                  'w-2.5 h-2.5 rounded-full ring-2 ring-white/30',
                  agentColors[currentAgent]
                )} />
                <div>
                  <h3 className="font-semibold text-[13px] tracking-[-0.01em]">
                    {agentNames[currentAgent]}
                  </h3>
                  <p className="text-[11px] text-white/60">AI-powered assistant</p>
                </div>
              </div>
              <div className="flex items-center gap-0.5">
                <button
                  onClick={handleClearChat}
                  className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                  title="Clear chat"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  onClick={isMinimized ? maximizeChat : minimizeChat}
                  className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <button
                  onClick={closeChat}
                  className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Messages */}
            {!isMinimized && (
              <>
                <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gradient-to-b from-gray-50 to-white compact-scrollbar">
                  {currentMessages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-center py-12">
                      <div className={cn(
                        'w-16 h-16 rounded-2xl flex items-center justify-center mb-4',
                        'bg-gradient-to-br from-kpmg-blue/15 to-kpmg-blue/5',
                        'shadow-[0_4px_12px_rgba(0,51,141,0.06)]'
                      )}>
                        <Sparkles className="w-8 h-8 text-kpmg-blue" />
                      </div>
                      <h4 className="text-[15px] font-semibold text-gray-900 mb-1.5">
                        Start a conversation
                      </h4>
                      <p className="text-[13px] text-gray-500 max-w-[280px] leading-relaxed">
                        I&apos;m your {agentNames[currentAgent].toLowerCase()}. How can I help you today?
                      </p>
                    </div>
                  ) : (
                    currentMessages.map((message) => (
                      <MessageRenderer key={message.id} message={message} />
                    ))
                  )}
                  {isLoading && (
                    <div className="flex items-start gap-3">
                      <div className={cn(
                        'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0',
                        'bg-gradient-to-br from-kpmg-blue-600 to-kpmg-blue'
                      )}>
                        <Sparkles className="w-4 h-4 text-white" />
                      </div>
                      <div className={cn(
                        'bg-white rounded-2xl rounded-tl-md px-4 py-3',
                        'shadow-[0_1px_3px_rgba(0,51,141,0.06)]',
                        'border border-gray-100'
                      )}>
                        <LoadingDots />
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Input */}
                <div className="p-4 border-t border-gray-100 bg-white">
                  <div className="flex items-end gap-2">
                    <textarea
                      ref={inputRef}
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder="Type your message..."
                      rows={1}
                      className={cn(
                        'flex-1 px-4 py-2.5 text-sm rounded-xl resize-none',
                        'border border-gray-200',
                        'bg-gray-50/50',
                        'placeholder:text-gray-400',
                        'focus:outline-none focus:bg-white',
                        'focus:border-kpmg-blue-400 focus:ring-[3px] focus:ring-kpmg-blue-100',
                        'transition-all duration-200'
                      )}
                      style={{ minHeight: '44px', maxHeight: '120px' }}
                    />
                    <Button
                      onClick={handleSend}
                      disabled={!input.trim() || isLoading}
                      size="md"
                      className="h-11 w-11 p-0 rounded-xl"
                    >
                      <Send className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
