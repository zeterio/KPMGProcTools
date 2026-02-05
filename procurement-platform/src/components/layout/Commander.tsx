'use client';

import { useState, useRef, useEffect, useCallback, KeyboardEvent } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Command,
  Send,
  Sparkles,
  Trash2,
  ChevronUp,
  ChevronDown,
  CheckCircle,
  XCircle,
  Zap,
} from 'lucide-react';
import { useCommanderStore } from '@/store';
import { Button } from '@/components/ui';
import { LoadingDots } from '@/components/ui/Spinner';
import { MessageRenderer } from '@/components/chat/MessageRenderer';
import { cn } from '@/lib/utils';
import {
  executeAction,
  parseActionFromResponse,
  getAvailableActions,
  getActionDescriptions,
  initializeBuiltInHandlers,
  setNavigationHandler,
} from '@/lib/actions';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export function Commander() {
  const router = useRouter();
  const pathname = usePathname();
  
  const {
    isOpen,
    isExpanded,
    messages,
    lastActionResult,
    toggle,
    open,
    expand,
    collapse,
    addMessage,
    clearMessages,
    setCurrentPath,
    setActionResult,
  } = useCommanderStore();

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Initialize built-in handlers and navigation
  useEffect(() => {
    setNavigationHandler(async (path) => {
      router.push(path);
    });
    initializeBuiltInHandlers();
    // Open Commander by default
    open();
  }, [router, open]);

  // Update current path context
  useEffect(() => {
    setCurrentPath(pathname);
  }, [pathname, setCurrentPath]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Focus input when expanded
  useEffect(() => {
    if (isExpanded && !isLoading) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isExpanded, isLoading]);

  // Global keyboard shortcut: Cmd/Ctrl + K to focus
  useEffect(() => {
    const handler = (e: globalThis.KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (!isExpanded) {
          expand();
        }
        setTimeout(() => inputRef.current?.focus(), 100);
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [expand, isExpanded]);

  // Send message to AI
  const sendMessage = useCallback(async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setIsLoading(true);
    setActionResult(null);

    addMessage({ type: 'text', content: userMessage }, 'user');

    const newHistory: ChatMessage[] = [
      ...chatHistory,
      { role: 'user', content: userMessage },
    ];
    setChatHistory(newHistory);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newHistory,
          agent: 'commander',
          context: {
            currentPath: pathname,
            availableActions: getAvailableActions(),
          },
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get response');
      }

      const data = await response.json();
      
      if (!data.success) {
        throw new Error(data.error || 'AI request failed');
      }

      const aiResponse = data.response;
      let responseText = '';
      
      if (typeof aiResponse === 'string') {
        responseText = aiResponse;
      } else if (aiResponse.content) {
        responseText = aiResponse.content;
      } else if (aiResponse.message) {
        responseText = aiResponse.message;
      } else {
        responseText = JSON.stringify(aiResponse);
      }

      // Check for action blocks
      const { text, action } = parseActionFromResponse(responseText);

      if (action) {
        const result = await executeAction(action);
        setActionResult(result);
        
        const finalContent = text + (result.success
          ? `\n\n✓ ${result.message}`
          : `\n\n✗ ${result.message}`);
        
        addMessage({ type: 'text', content: finalContent }, 'assistant');
        setChatHistory(prev => [...prev, { role: 'assistant', content: finalContent }]);
      } else {
        addMessage(aiResponse, 'assistant');
        setChatHistory(prev => [...prev, { role: 'assistant', content: responseText }]);
      }
    } catch (error) {
      console.error('Commander error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Something went wrong';
      addMessage({ type: 'text', content: `Sorry, I encountered an error: ${errorMessage}` }, 'assistant');
    } finally {
      setIsLoading(false);
    }
  }, [input, isLoading, chatHistory, pathname, addMessage, setActionResult]);

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleClear = () => {
    clearMessages();
    setChatHistory([]);
  };

  // Get page name for display
  const getPageName = () => {
    if (pathname === '/') return 'Dashboard';
    return pathname.slice(1).split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  };

  return (
    <div
      className={cn(
        'fixed bottom-0 left-64 right-0 z-40',
        'bg-white/95 backdrop-blur-xl',
        'border-t border-gray-200/80',
        'shadow-[0_-4px_20px_rgba(0,0,0,0.06)]',
        'transition-all duration-300 ease-out'
      )}
      style={{
        height: isExpanded ? '360px' : '64px',
      }}
    >
      {/* Collapsed Bar / Header */}
      <div
        className={cn(
          'h-16 px-4 flex items-center justify-between',
          'border-b border-gray-100/80',
          !isExpanded && 'cursor-pointer hover:bg-gray-50/50'
        )}
        onClick={() => !isExpanded && expand()}
      >
        {/* Left: Commander Identity */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-kpmg-blue to-kpmg-blue-600 flex items-center justify-center shadow-sm">
            <Zap className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-sm text-gray-900">Commander</h3>
              <kbd className="px-1.5 py-0.5 text-[10px] bg-gray-100 text-gray-500 rounded font-mono">
                ⌘K
              </kbd>
            </div>
            <p className="text-xs text-gray-500">
              {isExpanded ? `On ${getPageName()}` : 'Ask me anything or tell me what to do...'}
            </p>
          </div>
        </div>

        {/* Middle: Quick Input (when collapsed) */}
        {!isExpanded && (
          <div className="flex-1 max-w-xl mx-4">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && input.trim()) {
                  expand();
                  setTimeout(() => sendMessage(), 100);
                }
              }}
              onFocus={() => expand()}
              placeholder="Type a command or question..."
              className={cn(
                'w-full px-4 py-2 text-sm rounded-lg',
                'bg-gray-50 border border-gray-200',
                'placeholder:text-gray-400',
                'focus:outline-none focus:bg-white focus:border-kpmg-blue/40 focus:ring-2 focus:ring-kpmg-blue/10',
                'transition-all'
              )}
            />
          </div>
        )}

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          {/* Action Result Indicator */}
          <AnimatePresence>
            {lastActionResult && !isExpanded && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className={cn(
                  'flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium',
                  lastActionResult.success
                    ? 'bg-emerald-50 text-emerald-600'
                    : 'bg-red-50 text-red-600'
                )}
              >
                {lastActionResult.success ? (
                  <CheckCircle className="w-3.5 h-3.5" />
                ) : (
                  <XCircle className="w-3.5 h-3.5" />
                )}
                <span className="max-w-[150px] truncate">{lastActionResult.message}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {isExpanded && (
            <button
              onClick={handleClear}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              title="Clear conversation"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
          
          <button
            onClick={() => isExpanded ? collapse() : expand()}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            {isExpanded ? (
              <ChevronDown className="w-5 h-5" />
            ) : (
              <ChevronUp className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Expanded Content */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="h-[calc(100%-64px)] flex flex-col"
          >
            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 bg-gradient-to-b from-gray-50/50 to-white">
              {messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-kpmg-blue/10 to-kpmg-blue/5 flex items-center justify-center mb-3">
                    <Command className="w-6 h-6 text-kpmg-blue" />
                  </div>
                  <p className="text-sm font-medium text-gray-900 mb-1">How can I help?</p>
                  <p className="text-xs text-gray-500 max-w-md">
                    I can navigate pages, create requests, manage obligations, answer questions, and more.
                  </p>
                  <div className="flex flex-wrap gap-2 justify-center mt-3">
                    {[
                      'Take me to obligations',
                      'Create an intake request',
                      'Show overdue items',
                    ].map((suggestion) => (
                      <button
                        key={suggestion}
                        onClick={() => {
                          setInput(suggestion);
                          inputRef.current?.focus();
                        }}
                        className={cn(
                          'px-3 py-1.5 text-xs rounded-full',
                          'bg-gray-100 text-gray-600',
                          'hover:bg-kpmg-blue/10 hover:text-kpmg-blue',
                          'transition-colors'
                        )}
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <>
                  {messages.map((message) => (
                    <MessageRenderer key={message.id} message={message} />
                  ))}
                  {isLoading && (
                    <div className="flex items-start gap-2">
                      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-kpmg-blue to-kpmg-blue-600 flex items-center justify-center flex-shrink-0">
                        <Sparkles className="w-3.5 h-3.5 text-white" />
                      </div>
                      <div className="bg-white rounded-xl rounded-tl-sm px-3 py-2 shadow-sm border border-gray-100">
                        <LoadingDots />
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </>
              )}
            </div>

            {/* Input Area */}
            <div className="px-4 py-3 border-t border-gray-100 bg-white">
              <div className="flex items-end gap-2">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask anything or tell me what to do..."
                  rows={1}
                  className={cn(
                    'flex-1 px-3 py-2 text-sm rounded-lg resize-none',
                    'border border-gray-200 bg-gray-50',
                    'placeholder:text-gray-400',
                    'focus:outline-none focus:bg-white focus:border-kpmg-blue/40 focus:ring-2 focus:ring-kpmg-blue/10',
                    'transition-all'
                  )}
                  style={{ minHeight: '40px', maxHeight: '80px' }}
                />
                <Button
                  onClick={sendMessage}
                  disabled={!input.trim() || isLoading}
                  size="sm"
                  className="h-10 w-10 p-0 rounded-lg"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
