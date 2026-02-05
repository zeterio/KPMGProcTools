'use client';

import { useState, useCallback, useEffect } from 'react';
import {
  FileInput,
  Send,
  Sparkles,
  History,
  Plus,
  Package,
  Clock,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';
import { Shell, PageHeader } from '@/components/layout';
import { Card, Button, Table, StatusBadge, Badge, useToast } from '@/components/ui';
import { MessageRenderer } from '@/components/chat';
import { LoadingDots } from '@/components/ui/Spinner';
import { useChatStore, useIntakeStore } from '@/store';
import { useAIChat } from '@/lib/ai/useChat';
import { MessageContent } from '@/types';
import { formatCurrency, formatDate } from '@/lib/design-system';
import { cn } from '@/lib/utils';
import { registerAction, ActionResult } from '@/lib/actions';

export default function IntakePage() {
  const [input, setInput] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const toast = useToast();
  
  const { messages, setCurrentAgent, addMessage, clearMessages } = useChatStore();
  const { requests, createRequest, config } = useIntakeStore();
  
  // Set current agent on mount
  useEffect(() => {
    setCurrentAgent('intake');
    return () => setCurrentAgent(null);
  }, [setCurrentAgent]);

  const currentMessages = messages.intake;

  // Register actions for Commander
  useEffect(() => {
    const cleanups = [
      registerAction('createIntakeRequest', async (payload): Promise<ActionResult> => {
        try {
          const request = createRequest({
            title: String(payload.title || 'New Request'),
            description: String(payload.description || ''),
            category: String(payload.category || 'Technology'),
            requestor: String(payload.requestor || 'Current User'),
            department: String(payload.department || 'Operations'),
            budget: Number(payload.budget || 0),
            currency: String(payload.currency || 'USD'),
            urgency: (payload.urgency as 'low' | 'medium' | 'high' | 'critical') || 'medium',
          });
          
          toast.success(`Request "${request.title}" created!`);
          
          return {
            success: true,
            message: `Created intake request "${request.title}" with ID ${request.id}`,
            data: request,
          };
        } catch (error) {
          return {
            success: false,
            message: error instanceof Error ? error.message : 'Failed to create request',
          };
        }
      }),
    ];

    return () => cleanups.forEach(cleanup => cleanup());
  }, [createRequest, toast]);

  // AI Chat hook
  const { isLoading, sendMessage: sendAIMessage } = useAIChat({
    agent: 'intake',
    context: {
      config: {
        catalogItems: config.catalogItems,
        approvalStages: config.approvalStages.map(s => s.name),
      },
    },
    onResponse: (response) => {
      addMessage('intake', response as unknown as MessageContent, 'assistant');
    },
    onError: (error) => {
      addMessage('intake', { type: 'text', content: `Error: ${error}` }, 'assistant');
      toast.error(error || 'Failed to process your request. Please try again.');
    },
  });

  const handleSend = useCallback(async () => {
    if (!input.trim() || isLoading) return;
    
    const userMessage = input.trim();
    setInput('');
    
    addMessage('intake', { type: 'text', content: userMessage }, 'user');
    await sendAIMessage(userMessage);
  }, [input, isLoading, addMessage, sendAIMessage]);

  const handleFormSubmit = useCallback((formId: string, values: Record<string, unknown>) => {
    if (formId === 'intake-form' || values.title) {
      const request = createRequest({
        title: String(values.title || values.item || 'New Request'),
        description: String(values.description || values.requirements || ''),
        category: String(values.category || 'Technology'),
        requestor: 'Current User',
        department: String(values.department || 'Engineering'),
        budget: Number(values.budget || values.quantity || 0) * (Number(values.unitPrice) || 1),
        currency: 'USD',
        urgency: (values.urgency as 'low' | 'medium' | 'high' | 'critical') || 'medium',
      });

      // Show approval flow
      addMessage('intake', {
        type: 'approval-flow',
        stages: request.approvalStages,
        currentStage: request.currentApprovalStage,
        requestId: request.id,
      } as unknown as MessageContent, 'assistant');

      addMessage('intake', {
        type: 'text',
        content: `Your request "${request.title}" has been submitted! You can track its progress in the approval flow above. You'll be notified as it moves through each stage.`,
      }, 'assistant');

      toast.success(`Request "${request.title}" submitted successfully!`);
    }
  }, [createRequest, addMessage, toast]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const startNewChat = () => {
    clearMessages('intake');
    addMessage('intake', {
      type: 'text',
      content: "Hi! I'm your Intake Agent. I'll help you submit a procurement request quickly and efficiently.\n\nWhat would you like to procure today? You can describe what you need, and I'll guide you through the process.",
    }, 'assistant');
  };

  // Initialize chat if empty
  useEffect(() => {
    if (currentMessages.length === 0) {
      startNewChat();
    }
  }, []);

  // Stats
  const stats = {
    total: requests.length,
    pending: requests.filter(r => r.status === 'submitted' || r.status === 'in-review').length,
    approved: requests.filter(r => r.status === 'approved').length,
    rejected: requests.filter(r => r.status === 'rejected').length,
  };

  return (
    <Shell>
      <PageHeader
        title="Intake Agent"
        description="Submit procurement requests with AI-guided assistance"
        icon={<FileInput className="w-6 h-6" />}
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowHistory(!showHistory)}
            >
              <History className="w-4 h-4 mr-1" />
              {showHistory ? 'Hide History' : 'View History'}
            </Button>
            <Button size="sm" onClick={startNewChat}>
              <Plus className="w-4 h-4 mr-1" />
              New Request
            </Button>
          </div>
        }
      />

      {/* Stats Row */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <Card variant="elevated" padding="md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center">
              <Package className="w-5 h-5 text-gray-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              <p className="text-sm text-gray-500">Total</p>
            </div>
          </div>
        </Card>
        <Card variant="elevated" padding="md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center">
              <Clock className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.pending}</p>
              <p className="text-sm text-gray-500">Pending</p>
            </div>
          </div>
        </Card>
        <Card variant="elevated" padding="md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.approved}</p>
              <p className="text-sm text-gray-500">Approved</p>
            </div>
          </div>
        </Card>
        <Card variant="elevated" padding="md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center">
              <AlertCircle className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.rejected}</p>
              <p className="text-sm text-gray-500">Rejected</p>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Chat Interface */}
        <div className={cn('lg:col-span-2', showHistory && 'lg:col-span-1')}>
          <Card variant="elevated" padding="none" className="h-[calc(100vh-340px)] flex flex-col">
            {/* Chat Header */}
            <div className="p-4 border-b border-gray-100 flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Intake Assistant</h3>
                <p className="text-xs text-gray-500">AI-powered procurement intake</p>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
              {currentMessages.map((message) => (
                <MessageRenderer
                  key={message.id}
                  message={message}
                  onFormSubmit={handleFormSubmit}
                />
              ))}
              {isLoading && (
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-kpmg-blue rounded-full flex items-center justify-center flex-shrink-0">
                    <Sparkles className="w-4 h-4 text-white" />
                  </div>
                  <div className="bg-white rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
                    <LoadingDots />
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <div className="p-4 border-t border-gray-100 bg-white">
              <div className="flex items-end gap-2">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Describe what you need to procure..."
                  rows={1}
                  className="flex-1 px-4 py-2.5 text-sm border border-gray-200 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-kpmg-blue/20 focus:border-kpmg-blue"
                  style={{ minHeight: '44px', maxHeight: '120px' }}
                />
                <Button
                  onClick={handleSend}
                  disabled={!input.trim() || isLoading}
                  className="h-11 w-11 p-0"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
              <p className="text-xs text-gray-400 mt-2">
                Press Enter to send, Shift+Enter for new line
              </p>
            </div>
          </Card>
        </div>

        {/* Request History */}
        {showHistory && (
          <div className="lg:col-span-2">
            <Card variant="elevated" padding="none">
              <div className="p-4 border-b border-gray-100">
                <h3 className="font-semibold text-gray-900">Request History</h3>
                <p className="text-sm text-gray-500">
                  {requests.length} total requests
                </p>
              </div>
              <div className="p-4">
                {requests.length > 0 ? (
                  <Table
                    columns={[
                      { key: 'title', label: 'Title', sortable: true },
                      { key: 'category', label: 'Category' },
                      {
                        key: 'budget',
                        label: 'Budget',
                        render: (v) => formatCurrency(v as number),
                      },
                      {
                        key: 'urgency',
                        label: 'Urgency',
                        render: (v) => (
                          <Badge
                            variant={
                              v === 'critical'
                                ? 'error'
                                : v === 'high'
                                ? 'warning'
                                : 'default'
                            }
                          >
                            {v as string}
                          </Badge>
                        ),
                      },
                      {
                        key: 'status',
                        label: 'Status',
                        render: (v) => <StatusBadge status={v as string} />,
                      },
                      {
                        key: 'createdAt',
                        label: 'Created',
                        render: (v) => formatDate(v as string),
                      },
                    ]}
                    data={requests}
                    emptyMessage="No requests yet"
                  />
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <FileInput className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    <p>No requests yet</p>
                    <p className="text-sm">Use the chat to create your first request</p>
                  </div>
                )}
              </div>
            </Card>
          </div>
        )}

        {/* Quick Tips & Catalog */}
        {!showHistory && (
          <div>
            <Card variant="elevated" padding="md">
              <h3 className="font-semibold text-gray-900 mb-4">Quick Tips</h3>
              <ul className="space-y-3 text-sm text-gray-600">
                <li className="flex items-start gap-2">
                  <span className="text-green-500 mt-0.5">•</span>
                  Describe your need clearly - the AI will ask follow-up questions
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-500 mt-0.5">•</span>
                  Catalog items (laptops, software) get faster processing
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-500 mt-0.5">•</span>
                  Include budget and urgency for better routing
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-500 mt-0.5">•</span>
                  Track your request status in real-time
                </li>
              </ul>
            </Card>

            {/* Catalog Preview */}
            <Card variant="elevated" padding="md" className="mt-4">
              <h3 className="font-semibold text-gray-900 mb-4">Catalog Items</h3>
              <div className="space-y-2">
                {config.catalogItems.slice(0, 4).map((item) => (
                  <div
                    key={item.id}
                    className="p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors"
                    onClick={() => setInput(`I need a ${item.name}`)}
                  >
                    <p className="font-medium text-gray-900 text-sm">{item.name}</p>
                    <p className="text-xs text-gray-500">
                      {formatCurrency(item.estimatedPrice)}
                    </p>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}
      </div>
    </Shell>
  );
}
