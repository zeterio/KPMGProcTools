'use client';

import { useState, useRef, useEffect, useCallback, KeyboardEvent } from 'react';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  PaperPlaneTilt,
  Paperclip,
  X,
  FileText,
  Image as ImageIcon,
  SpinnerGap,
  Sparkle,
  CheckCircle,
  WarningCircle,
  CaretUp,
  CaretDown,
  Trash,
} from '@phosphor-icons/react';
import { cn } from '@/lib/utils';
import { useUnifiedChatStore, UnifiedAgentType, FileAttachment, useCurrentAgentMessages, useChatExpanded } from '@/store/unifiedChatStore';
import { MessageRenderer } from './MessageRenderer';
import { AgentSelector } from './AgentSelector';
import { useAIChat } from '@/lib/ai/useChat';
import { generateId } from '@/lib/design-system';
import { MessageContent, DocumentContext } from '@/types';

// Route to agent mapping for auto-switching
const routeToAgent: Record<string, UnifiedAgentType> = {
  '/intake': 'intake',
  '/rfp-generator': 'rfp',
  '/contract-redliner': 'redliner',
};

// Extended attachment with parsed content
interface ParsedAttachment extends FileAttachment {
  parsedContent?: string;
  parseStatus: 'pending' | 'parsing' | 'success' | 'error';
  parseError?: string;
}

// Map unified agent type to original agent type for API
function mapAgentType(agent: UnifiedAgentType): 'intake' | 'redliner' | 'rfp' | 'obligations' {
  if (agent === 'general') return 'intake'; // Fallback to intake for general
  return agent as 'intake' | 'redliner' | 'rfp';
}

export function FixedChatBar() {
  const [input, setInput] = useState('');
  const [parsedAttachments, setParsedAttachments] = useState<ParsedAttachment[]>([]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  
  // Track pending document context for redliner responses
  const pendingDocumentContextRef = useRef<DocumentContext | null>(null);
  
  // Get current route for auto-agent switching
  const pathname = usePathname();
  
  const {
    selectedAgent,
    isLoading,
    addMessage,
    setLoading,
    clearMessages,
    setSelectedAgent,
  } = useUnifiedChatStore();

  const messages = useCurrentAgentMessages();
  const { isExpanded, setExpanded, toggle: toggleExpanded } = useChatExpanded();

  // AI Chat hook
  const { sendMessage: sendAIMessage } = useAIChat({
    agent: mapAgentType(selectedAgent),
    onResponse: (response) => {
      const docContext = pendingDocumentContextRef.current;
      pendingDocumentContextRef.current = null;
      addMessage(response as MessageContent, 'assistant', docContext || undefined);
      setLoading(false);
    },
    onError: (error) => {
      pendingDocumentContextRef.current = null;
      addMessage({ type: 'text', content: `Error: ${error}` }, 'assistant');
      setLoading(false);
    },
  });

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    if (isExpanded && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isExpanded]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [input]);

  // Expand chat when there are messages
  useEffect(() => {
    if (messages.length > 0 && !isExpanded) {
      setExpanded(true);
    }
  }, [messages.length, isExpanded, setExpanded]);

  // Route-based auto-agent switching
  useEffect(() => {
    const agent = routeToAgent[pathname];
    if (agent && agent !== selectedAgent) {
      setSelectedAgent(agent);
    }
  }, [pathname, selectedAgent, setSelectedAgent]);

  // Global keyboard shortcut: Cmd/Ctrl + K to focus and expand
  useEffect(() => {
    const handler = (e: globalThis.KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setExpanded(true);
        setTimeout(() => textareaRef.current?.focus(), 100);
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [setExpanded]);

  // Parse file using API
  const parseFile = async (file: File, attachmentId: string) => {
    setParsedAttachments(prev => 
      prev.map(a => a.id === attachmentId ? { ...a, parseStatus: 'parsing' as const } : a)
    );

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/parse-file', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to parse file');
      }

      setParsedAttachments(prev => 
        prev.map(a => a.id === attachmentId 
          ? { ...a, parseStatus: 'success' as const, parsedContent: data.text } 
          : a
        )
      );
    } catch (error) {
      setParsedAttachments(prev => 
        prev.map(a => a.id === attachmentId 
          ? { ...a, parseStatus: 'error' as const, parseError: error instanceof Error ? error.message : 'Parse failed' } 
          : a
        )
      );
    }
  };

  // Handle file selection
  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    for (const file of Array.from(files)) {
      const attachmentId = generateId();
      const attachment: ParsedAttachment = {
        id: attachmentId,
        name: file.name,
        type: file.type,
        size: file.size,
        parseStatus: 'pending',
      };
      
      setParsedAttachments(prev => [...prev, attachment]);
      
      if (file.name.match(/\.(pdf|docx|txt|md)$/i)) {
        parseFile(file, attachmentId);
      } else {
        const reader = new FileReader();
        reader.onload = () => {
          setParsedAttachments(prev => 
            prev.map(a => a.id === attachmentId 
              ? { ...a, parseStatus: 'success' as const, content: reader.result as string } 
              : a
            )
          );
        };
        reader.readAsDataURL(file);
      }
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Remove attachment
  const removeAttachment = (attachmentId: string) => {
    setParsedAttachments(prev => prev.filter(a => a.id !== attachmentId));
  };

  // Clear all attachments
  const clearAllAttachments = () => {
    setParsedAttachments([]);
  };

  // Handle send message
  const handleSend = useCallback(async () => {
    const trimmedInput = input.trim();
    if (!trimmedInput && parsedAttachments.length === 0) return;
    if (isLoading) return;
    
    const stillParsing = parsedAttachments.some(a => a.parseStatus === 'parsing');
    if (stillParsing) return;

    // Build user-visible message content
    let userMessageContent = trimmedInput;
    if (parsedAttachments.length > 0) {
      const attachmentInfo = parsedAttachments
        .map((a) => `[Attached: ${a.name}]`)
        .join('\n');
      userMessageContent = `${attachmentInfo}\n\n${trimmedInput}`;
    }

    addMessage({ type: 'text', content: userMessageContent }, 'user');

    // Build the actual message to send to AI
    let aiMessageContent = trimmedInput;
    
    const successfulAttachments = parsedAttachments.filter(a => a.parseStatus === 'success' && a.parsedContent);
    if (successfulAttachments.length > 0) {
      const documentsContent = successfulAttachments
        .map(a => `=== Document: ${a.name} ===\n${a.parsedContent}\n=== End of ${a.name} ===`)
        .join('\n\n');
      
      aiMessageContent = `${documentsContent}\n\n${trimmedInput || 'Please analyze this document.'}`;
      
      if (selectedAgent === 'redliner' && successfulAttachments.length > 0) {
        const primaryDoc = successfulAttachments[0];
        pendingDocumentContextRef.current = {
          name: primaryDoc.name,
          content: primaryDoc.parsedContent || '',
        };
      }
    }
    
    setInput('');
    clearAllAttachments();
    setLoading(true);
    setExpanded(true);

    await sendAIMessage(aiMessageContent);
  }, [input, parsedAttachments, isLoading, addMessage, setLoading, sendAIMessage, selectedAgent, setExpanded]);

  // Handle keyboard
  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleClearChat = () => {
    clearMessages();
    setExpanded(false);
  };

  return (
    <div className="fixed bottom-0 left-60 right-0 z-40">
      {/* Messages Panel - Expandable */}
      <AnimatePresence>
        {isExpanded && messages.length > 0 && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="bg-white border-t border-gray-200 shadow-[0_-4px_20px_rgba(0,0,0,0.08)]"
          >
            <div 
              ref={messagesContainerRef}
              className="max-h-[50vh] overflow-y-auto compact-scrollbar"
            >
              <div className="max-w-3xl mx-auto py-4 px-4 space-y-4">
                {messages.map((message) => (
                  <MessageRenderer
                    key={message.id}
                    message={message}
                    onFormSubmit={() => {
                      // Handle form submissions if needed
                    }}
                    onActionClick={() => {
                      // Handle action clicks if needed
                    }}
                  />
                ))}
                
                {/* Loading indicator */}
                {isLoading && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-start gap-3"
                  >
                    <div className="w-8 h-8 rounded-full bg-kpmg-blue flex items-center justify-center">
                      <Sparkle size={16} weight="fill" className="text-white" />
                    </div>
                    <div className="bg-gray-100 rounded-2xl rounded-tl-sm px-4 py-3">
                      <div className="flex items-center gap-2 text-gray-500">
                        <SpinnerGap size={16} className="animate-spin" />
                        <span className="text-sm">Thinking...</span>
                      </div>
                    </div>
                  </motion.div>
                )}
                
                <div ref={messagesEndRef} />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input Bar - Always Visible */}
      <div className="bg-white border-t border-gray-200 shadow-[0_-2px_10px_rgba(0,0,0,0.05)]">
        <div className="max-w-3xl mx-auto p-3">
          {/* Attachments Preview */}
          <AnimatePresence>
            {parsedAttachments.length > 0 && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="mb-2 flex flex-wrap gap-2"
              >
                {parsedAttachments.map((attachment) => (
                  <div
                    key={attachment.id}
                    className={cn(
                      "flex items-center gap-2 px-2.5 py-1 bg-gray-50 border rounded-lg text-xs",
                      attachment.parseStatus === 'error' ? 'border-red-300 bg-red-50' :
                      attachment.parseStatus === 'success' ? 'border-green-300 bg-green-50' :
                      'border-gray-200'
                    )}
                  >
                    {attachment.parseStatus === 'parsing' ? (
                      <SpinnerGap size={14} className="text-kpmg-blue animate-spin" />
                    ) : attachment.parseStatus === 'success' ? (
                      <CheckCircle size={14} weight="fill" className="text-semantic-success" />
                    ) : attachment.parseStatus === 'error' ? (
                      <WarningCircle size={14} weight="fill" className="text-semantic-error" />
                    ) : attachment.type.startsWith('image/') ? (
                      <ImageIcon size={14} className="text-gray-400" />
                    ) : (
                      <FileText size={14} className="text-gray-400" />
                    )}
                    
                    <span className={cn(
                      "max-w-[120px] truncate",
                      attachment.parseStatus === 'error' ? 'text-red-700' : 'text-gray-700'
                    )}>
                      {attachment.name}
                    </span>
                    
                    <button
                      onClick={() => removeAttachment(attachment.id)}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Main Input Row */}
          <div className="flex items-end gap-2">
            {/* Agent Selector */}
            <div className="flex-shrink-0 pb-0.5">
              <AgentSelector variant="icons" showLabels={false} />
            </div>

            {/* Divider */}
            <div className="w-px h-8 bg-gray-200 flex-shrink-0" />

            {/* Text Input */}
            <div className="flex-1 relative">
              <textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={getPlaceholder(selectedAgent)}
                rows={1}
                className="w-full resize-none bg-transparent text-gray-900 placeholder-gray-400 text-sm focus:outline-none py-2"
                style={{ maxHeight: '120px' }}
              />
            </div>

            {/* Keyboard shortcut hint */}
            {!input && messages.length === 0 && (
              <kbd className="hidden sm:flex items-center px-1.5 py-0.5 text-[10px] bg-gray-100 text-gray-500 rounded font-mono flex-shrink-0">
                ⌘K
              </kbd>
            )}

            {/* Actions */}
            <div className="flex items-center gap-1 flex-shrink-0 pb-0.5">
              {/* Expand/Collapse Toggle */}
              {messages.length > 0 && (
                <button
                  onClick={toggleExpanded}
                  className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                  title={isExpanded ? 'Collapse chat' : 'Expand chat'}
                >
                  {isExpanded ? (
                    <CaretDown size={16} weight="bold" />
                  ) : (
                    <CaretUp size={16} weight="bold" />
                  )}
                </button>
              )}

              {/* Clear Chat */}
              {messages.length > 0 && (
                <button
                  onClick={handleClearChat}
                  className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                  title="Clear chat"
                >
                  <Trash size={16} />
                </button>
              )}

              {/* Attachment Button */}
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg"
                onChange={handleFileSelect}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                title="Attach file"
              >
                <Paperclip size={16} />
              </button>

              {/* Send Button */}
              <button
                onClick={handleSend}
                disabled={isLoading || (!input.trim() && parsedAttachments.length === 0) || parsedAttachments.some(a => a.parseStatus === 'parsing')}
                className={cn(
                  'p-2 rounded-lg transition-all',
                  (input.trim() || parsedAttachments.length > 0) && !parsedAttachments.some(a => a.parseStatus === 'parsing')
                    ? 'bg-kpmg-blue text-white hover:bg-kpmg-blue/90'
                    : 'text-gray-300 cursor-not-allowed'
                )}
              >
                <PaperPlaneTilt size={16} weight="fill" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Get placeholder based on agent
function getPlaceholder(agent: UnifiedAgentType): string {
  switch (agent) {
    case 'intake':
      return 'Describe your purchase request...';
    case 'rfp':
      return 'Describe the RFP you need to create...';
    case 'redliner':
      return 'Paste contract text or attach a document...';
    default:
      return 'Ask anything about procurement...';
  }
}

export default FixedChatBar;
