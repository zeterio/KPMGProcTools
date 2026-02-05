'use client';

import { useState, useCallback, useEffect } from 'react';
import {
  FileText,
  Send,
  Sparkles,
  Download,
  Eye,
  History,
  Plus,
  Clock,
  CheckCircle,
  Edit,
} from 'lucide-react';
import { Shell, PageHeader } from '@/components/layout';
import { Card, Button, Table, StatusBadge, Badge, useToast } from '@/components/ui';
import { MessageRenderer } from '@/components/chat';
import { LoadingDots } from '@/components/ui/Spinner';
import { useChatStore, useRfpStore, useGlobalStore } from '@/store';
import { useAIChat } from '@/lib/ai/useChat';
import { MessageContent, DraftRfp } from '@/types';
import { formatCurrency, formatDate } from '@/lib/design-system';
import { cn } from '@/lib/utils';
import { downloadFile } from '@/lib/utils';
import { registerAction, ActionResult } from '@/lib/actions';

export default function RfpGeneratorPage() {
  const [input, setInput] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const [previewRfp, setPreviewRfp] = useState<DraftRfp | null>(null);
  const toast = useToast();

  const { messages, setCurrentAgent, addMessage, clearMessages } = useChatStore();
  const { rfps, createRfp, config } = useRfpStore();
  const { compliance, referenceData } = useGlobalStore();

  useEffect(() => {
    setCurrentAgent('rfp');
    return () => setCurrentAgent(null);
  }, [setCurrentAgent]);

  const currentMessages = messages.rfp;

  // Register actions for Commander
  useEffect(() => {
    const cleanups = [
      registerAction('createRfpDraft', async (payload): Promise<ActionResult> => {
        try {
          const rfp = createRfp({
            title: String(payload.title || 'New RFP'),
            category: String(payload.category || 'Technology'),
            scope: String(payload.scope || ''),
            timeline: Number(payload.timeline || 30),
            budget: Number(payload.budget || 0),
            requirements: Array.isArray(payload.requirements) ? payload.requirements as string[] : [],
            sections: [],
            evaluationCriteria: [],
          });
          
          toast.success(`RFP "${rfp.title}" created!`);
          setPreviewRfp(rfp);
          
          return {
            success: true,
            message: `Created RFP draft "${rfp.title}" with ID ${rfp.id}`,
            data: rfp,
          };
        } catch (error) {
          return {
            success: false,
            message: error instanceof Error ? error.message : 'Failed to create RFP',
          };
        }
      }),
    ];

    return () => cleanups.forEach(cleanup => cleanup());
  }, [createRfp, toast]);

  const { isLoading, sendMessage: sendAIMessage } = useAIChat({
    agent: 'rfp',
    context: {
      config: {
        sectionTemplates: config.sectionTemplates.map((t) => t.name),
        evaluationPresets: config.evaluationPresets.map((p) => p.name),
        categories: referenceData.categories,
        complianceRules: compliance.filter((c) => c.enabled).map((c) => c.name),
      },
    },
    onResponse: (response) => {
      addMessage('rfp', response as unknown as MessageContent, 'assistant');

      // If we got an RFP document, save it
      if (response.type === 'rfp-document' && response.document) {
        const doc = response.document as {
          title: string;
          sections: Array<{ id?: string; name: string; content: string }>;
          evaluationCriteria: Array<{ name: string; weight: number; description: string }>;
          timeline?: { responseDeadline?: string };
        };
        const newRfp = createRfp({
          title: doc.title || 'Untitled RFP',
          category: 'Technology',
          scope: '',
          timeline: 30,
          budget: 0,
          requirements: [],
          sections: (doc.sections || []).map((s, i) => ({
            id: s.id || `section-${i}`,
            name: s.name,
            content: s.content,
          })),
          evaluationCriteria: doc.evaluationCriteria || [],
        });
        setPreviewRfp(newRfp);
        toast.success('RFP generated successfully!');
      }
    },
    onError: (error) => {
      addMessage('rfp', { type: 'text', content: `Error: ${error}` }, 'assistant');
      toast.error(error || 'Failed to generate response. Please try again.');
    },
  });

  const handleSend = useCallback(async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');

    addMessage('rfp', { type: 'text', content: userMessage }, 'user');
    await sendAIMessage(userMessage);
  }, [input, isLoading, addMessage, sendAIMessage]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const startNewChat = () => {
    clearMessages('rfp');
    setPreviewRfp(null);
    addMessage('rfp', {
      type: 'text',
      content: `Hi! I'm your RFP Generator. I'll help you create a professional, comprehensive RFP.

Let's start with the basics:
- What goods or services do you need?
- What category does this fall under? (Technology, Professional Services, etc.)
- What's your approximate budget and timeline?

Tell me about your procurement need, and I'll guide you through creating a complete RFP.`,
    }, 'assistant');
  };

  useEffect(() => {
    if (currentMessages.length === 0) {
      startNewChat();
    }
  }, []);

  const handleDownload = (rfp: DraftRfp) => {
    const content = `# ${rfp.title}

## Overview
Category: ${rfp.category}
Budget: ${formatCurrency(rfp.budget)}
Timeline: ${rfp.timeline} days

${rfp.sections.map((s) => `## ${s.name}\n\n${s.content}`).join('\n\n')}

## Evaluation Criteria
${rfp.evaluationCriteria.map((c) => `- ${c.name} (${c.weight}%): ${c.description}`).join('\n')}
`;

    downloadFile(content, `${rfp.title.replace(/\s+/g, '_')}.md`, 'text/markdown');
  };

  // Stats
  const stats = {
    total: rfps.length,
    draft: rfps.filter(r => r.status === 'draft').length,
    inProgress: rfps.filter(r => r.status === 'in-progress').length,
    published: rfps.filter(r => r.status === 'published').length,
  };

  return (
    <Shell>
      <PageHeader
        title="RFP Generator"
        description="Create professional RFPs with AI assistance"
        icon={<FileText className="w-6 h-6" />}
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowHistory(!showHistory)}
            >
              <History className="w-4 h-4 mr-1" />
              {showHistory ? 'Hide History' : 'View RFPs'}
            </Button>
            <Button size="sm" onClick={startNewChat}>
              <Plus className="w-4 h-4 mr-1" />
              New RFP
            </Button>
          </div>
        }
      />

      {/* Stats Row */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <Card variant="elevated" padding="md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center">
              <FileText className="w-5 h-5 text-gray-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              <p className="text-sm text-gray-500">Total</p>
            </div>
          </div>
        </Card>
        <Card variant="elevated" padding="md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center">
              <Edit className="w-5 h-5 text-gray-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.draft}</p>
              <p className="text-sm text-gray-500">Drafts</p>
            </div>
          </div>
        </Card>
        <Card variant="elevated" padding="md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center">
              <Clock className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.inProgress}</p>
              <p className="text-sm text-gray-500">In Progress</p>
            </div>
          </div>
        </Card>
        <Card variant="elevated" padding="md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.published}</p>
              <p className="text-sm text-gray-500">Published</p>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Chat Interface */}
        <div className={cn('lg:col-span-2', showHistory && 'lg:col-span-1')}>
          <Card variant="elevated" padding="none" className="h-[calc(100vh-340px)] flex flex-col">
            <div className="p-4 border-b border-gray-100 flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">RFP Assistant</h3>
                <p className="text-xs text-gray-500">AI-powered RFP creation</p>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
              {currentMessages.map((message) => (
                <MessageRenderer key={message.id} message={message} />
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

            <div className="p-4 border-t border-gray-100 bg-white">
              <div className="flex items-end gap-2">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Describe your RFP requirements..."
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
            </div>
          </Card>
        </div>

        {/* RFP History or Preview */}
        {showHistory ? (
          <div className="lg:col-span-2">
            <Card variant="elevated" padding="none">
              <div className="p-4 border-b border-gray-100">
                <h3 className="font-semibold text-gray-900">Generated RFPs</h3>
                <p className="text-sm text-gray-500">{rfps.length} total</p>
              </div>
              <div className="p-4">
                {rfps.length > 0 ? (
                  <Table
                    columns={[
                      { key: 'title', label: 'Title', sortable: true },
                      { key: 'category', label: 'Category' },
                      {
                        key: 'budget',
                        label: 'Budget',
                        render: (v) => (v ? formatCurrency(v as number) : '-'),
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
                      {
                        key: 'actions',
                        label: '',
                        render: (_, row) => (
                          <div className="flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setPreviewRfp(row as DraftRfp)}
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDownload(row as DraftRfp)}
                            >
                              <Download className="w-4 h-4" />
                            </Button>
                          </div>
                        ),
                      },
                    ]}
                    data={rfps}
                    emptyMessage="No RFPs generated yet"
                  />
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <FileText className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    <p>No RFPs generated yet</p>
                  </div>
                )}
              </div>
            </Card>
          </div>
        ) : (
          <div>
            {previewRfp ? (
              <Card variant="elevated" padding="md">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-900">Generated RFP</h3>
                  <Button size="sm" onClick={() => handleDownload(previewRfp)}>
                    <Download className="w-4 h-4 mr-1" />
                    Download
                  </Button>
                </div>
                <div className="space-y-4">
                  <div>
                    <h4 className="text-lg font-semibold text-gray-900">
                      {previewRfp.title}
                    </h4>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="default">{previewRfp.category}</Badge>
                      <StatusBadge status={previewRfp.status} />
                    </div>
                  </div>
                  <div className="max-h-[400px] overflow-y-auto space-y-3">
                    {previewRfp.sections.map((section) => (
                      <div key={section.id} className="p-3 bg-gray-50 rounded-lg">
                        <h5 className="font-medium text-gray-900 text-sm">
                          {section.name}
                        </h5>
                        <p className="text-sm text-gray-600 mt-1 whitespace-pre-wrap">
                          {section.content.slice(0, 200)}
                          {section.content.length > 200 && '...'}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>
            ) : (
              <Card variant="elevated" padding="md">
                <h3 className="font-semibold text-gray-900 mb-4">RFP Templates</h3>
                <div className="space-y-2">
                  {config.evaluationPresets.map((preset) => (
                    <div
                      key={preset.id}
                      className="p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors"
                      onClick={() =>
                        setInput(
                          `Create an RFP using the "${preset.name}" evaluation template`
                        )
                      }
                    >
                      <p className="font-medium text-gray-900 text-sm">
                        {preset.name}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {preset.criteria.length} evaluation criteria
                      </p>
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </div>
        )}
      </div>
    </Shell>
  );
}
