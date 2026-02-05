'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText,
  Clock,
  CheckCircle,
  PencilSimple,
  Sparkle,
  ArrowRight,
  DownloadSimple,
  Eye,
} from '@phosphor-icons/react';
import { Card, Button } from '@/components/ui';
import { useRfpStore } from '@/store';
import { useUnifiedChatStore } from '@/store/unifiedChatStore';
import { DraftRfp } from '@/types';
import { formatCurrency, formatDate } from '@/lib/design-system';
import { downloadFile } from '@/lib/utils';

interface QuickAction {
  id: string;
  label: string;
  prompt: string;
  icon: React.ReactNode;
}

const quickActions: QuickAction[] = [
  {
    id: 'new-rfp',
    label: 'Create New RFP',
    prompt: 'I need to create a new RFP for a software project',
    icon: <FileText size={16} />,
  },
  {
    id: 'template',
    label: 'Use Template',
    prompt: 'Show me available RFP templates',
    icon: <PencilSimple size={16} />,
  },
  {
    id: 'evaluate',
    label: 'Set Evaluation Criteria',
    prompt: 'Help me define evaluation criteria for vendor selection',
    icon: <CheckCircle size={16} />,
  },
];

export function RfpContextPanel() {
  const { rfps } = useRfpStore();
  const { addMessage } = useUnifiedChatStore();
  const [previewRfp, setPreviewRfp] = useState<DraftRfp | null>(null);

  // Calculate stats
  const stats = {
    total: rfps.length,
    draft: rfps.filter(r => r.status === 'draft').length,
    inProgress: rfps.filter(r => r.status === 'in-progress').length,
    published: rfps.filter(r => r.status === 'published').length,
  };

  const handleQuickAction = (action: QuickAction) => {
    addMessage({ type: 'text', content: action.prompt }, 'user');
  };

  const handlePreview = (rfp: DraftRfp) => {
    setPreviewRfp(rfp);
  };

  const handleDownload = (rfp: DraftRfp) => {
    const content = rfp.sections
      .map(s => `## ${s.name}\n\n${s.content}`)
      .join('\n\n---\n\n');
    
    downloadFile(
      `# ${rfp.title}\n\n${content}`,
      `${rfp.title.replace(/\s+/g, '_')}.md`,
      'text/markdown'
    );
  };

  return (
    <div className="h-full overflow-auto">
      <AnimatePresence mode="wait">
        {previewRfp ? (
          <RfpPreview rfp={previewRfp} onClose={() => setPreviewRfp(null)} onDownload={handleDownload} />
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="p-6 space-y-6"
          >
            {/* Stats Grid */}
            <div>
              <h3 className="text-sm font-medium text-[var(--foreground-secondary)] mb-3">Overview</h3>
              <div className="grid grid-cols-2 gap-3">
                <StatCard
                  icon={<FileText size={18} weight="duotone" />}
                  label="Total RFPs"
                  value={stats.total}
                  color="gray"
                />
                <StatCard
                  icon={<PencilSimple size={18} weight="duotone" />}
                  label="Drafts"
                  value={stats.draft}
                  color="warning"
                />
                <StatCard
                  icon={<Clock size={18} weight="duotone" />}
                  label="In Progress"
                  value={stats.inProgress}
                  color="info"
                />
                <StatCard
                  icon={<CheckCircle size={18} weight="duotone" />}
                  label="Published"
                  value={stats.published}
                  color="success"
                />
              </div>
            </div>

            {/* Quick Actions */}
            <div>
              <h3 className="text-sm font-medium text-[var(--foreground-secondary)] mb-3">Quick Actions</h3>
              <div className="space-y-2">
                {quickActions.map((action) => (
                  <motion.button
                    key={action.id}
                    whileHover={{ x: 4 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleQuickAction(action)}
                    className="w-full flex items-center justify-between p-3 rounded-xl bg-[var(--gray-50)] hover:bg-[var(--kpmg-blue-50)] text-left transition-colors group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center text-[var(--foreground-secondary)] group-hover:text-[var(--kpmg-blue)] transition-colors">
                        {action.icon}
                      </div>
                      <span className="text-sm font-medium text-[var(--foreground)] group-hover:text-[var(--kpmg-blue)]">
                        {action.label}
                      </span>
                    </div>
                    <ArrowRight size={16} className="text-[var(--gray-400)] group-hover:text-[var(--kpmg-blue)] transition-colors" />
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Recent RFPs Quick Access */}
            {rfps.length > 0 && (
              <div>
                <h3 className="text-sm font-medium text-[var(--foreground-secondary)] mb-3">Recent RFPs</h3>
                <div className="space-y-2">
                  {rfps.slice(0, 3).map((rfp) => (
                    <div
                      key={rfp.id}
                      className="p-3 rounded-xl bg-white border border-[var(--gray-100)] hover:border-[var(--kpmg-blue-200)] transition-colors"
                    >
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h4 className="text-sm font-medium text-[var(--foreground)] line-clamp-1">
                          {rfp.title}
                        </h4>
                        <StatusBadgeSmall status={rfp.status} />
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handlePreview(rfp)}
                          className="text-xs text-[var(--kpmg-blue)] hover:underline flex items-center gap-1"
                        >
                          <Eye size={12} /> Preview
                        </button>
                        <button
                          onClick={() => handleDownload(rfp)}
                          className="text-xs text-[var(--foreground-secondary)] hover:text-[var(--foreground)] flex items-center gap-1"
                        >
                          <DownloadSimple size={12} /> Download
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tips */}
            <div className="bg-[var(--kpmg-blue-50)] rounded-xl p-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-[var(--kpmg-blue)] flex items-center justify-center flex-shrink-0">
                  <Sparkle size={16} weight="fill" className="text-white" />
                </div>
                <div>
                  <h4 className="text-sm font-medium text-[var(--kpmg-blue-700)] mb-1">
                    Pro Tip
                  </h4>
                  <p className="text-xs text-[var(--kpmg-blue-600)]">
                    Describe your project requirements and the AI will generate a comprehensive RFP with evaluation criteria and timeline.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// RFP Preview component
function RfpPreview({ 
  rfp, 
  onClose, 
  onDownload 
}: { 
  rfp: DraftRfp; 
  onClose: () => void;
  onDownload: (rfp: DraftRfp) => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="h-full flex flex-col"
    >
      {/* Preview Header */}
      <div className="flex-shrink-0 p-4 border-b border-[var(--gray-100)] flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-[var(--foreground)]">{rfp.title}</h3>
          <p className="text-xs text-[var(--foreground-secondary)]">{rfp.sections.length} sections</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => onDownload(rfp)}>
            <DownloadSimple size={16} />
          </Button>
          <Button variant="ghost" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>

      {/* Preview Content */}
      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-2xl mx-auto prose prose-sm">
          <h1>{rfp.title}</h1>
          {rfp.sections.map((section) => (
            <div key={section.id} className="mb-6">
              <h2>{section.name}</h2>
              <p className="whitespace-pre-wrap">{section.content}</p>
            </div>
          ))}
          
          {rfp.evaluationCriteria.length > 0 && (
            <div className="mt-8">
              <h2>Evaluation Criteria</h2>
              <table className="w-full">
                <thead>
                  <tr>
                    <th>Criteria</th>
                    <th>Weight</th>
                    <th>Description</th>
                  </tr>
                </thead>
                <tbody>
                  {rfp.evaluationCriteria.map((criteria, i) => (
                    <tr key={i}>
                      <td>{criteria.name}</td>
                      <td>{criteria.weight}%</td>
                      <td>{criteria.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

// Stat card sub-component
function StatCard({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  color: 'gray' | 'warning' | 'success' | 'info';
}) {
  const colors = {
    gray: {
      bg: 'bg-[var(--gray-100)]',
      text: 'text-[var(--foreground-secondary)]',
    },
    warning: {
      bg: 'bg-[var(--semantic-warning-light)]',
      text: 'text-[var(--semantic-warning)]',
    },
    success: {
      bg: 'bg-[var(--semantic-success-light)]',
      text: 'text-[var(--semantic-success)]',
    },
    info: {
      bg: 'bg-[var(--semantic-info-light)]',
      text: 'text-[var(--semantic-info)]',
    },
  };

  return (
    <div className="bg-white rounded-xl p-3 border border-[var(--gray-100)]">
      <div className="flex items-center gap-2 mb-2">
        <div className={`w-7 h-7 rounded-lg ${colors[color].bg} flex items-center justify-center ${colors[color].text}`}>
          {icon}
        </div>
      </div>
      <p className="text-xl font-bold text-[var(--foreground)]">{value}</p>
      <p className="text-xs text-[var(--foreground-secondary)]">{label}</p>
    </div>
  );
}

function StatusBadgeSmall({ status }: { status: string }) {
  const statusConfig: Record<string, { bg: string; text: string }> = {
    draft: { bg: 'bg-[var(--gray-100)]', text: 'text-[var(--gray-600)]' },
    'in-progress': { bg: 'bg-[var(--semantic-info-light)]', text: 'text-[var(--semantic-info)]' },
    review: { bg: 'bg-[var(--semantic-warning-light)]', text: 'text-[var(--semantic-warning)]' },
    published: { bg: 'bg-[var(--semantic-success-light)]', text: 'text-[var(--semantic-success)]' },
  };

  const config = statusConfig[status] || statusConfig.draft;

  return (
    <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full ${config.bg} ${config.text}`}>
      {status}
    </span>
  );
}

// History panel for the drawer
export function RfpHistoryPanel() {
  const { rfps } = useRfpStore();

  if (rfps.length === 0) {
    return (
      <div className="p-4 text-center">
        <p className="text-sm text-[var(--foreground-secondary)]">No RFPs yet</p>
        <p className="text-xs text-[var(--gray-400)] mt-1">
          Start a conversation to create your first RFP
        </p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-[var(--gray-100)]">
      {rfps.slice(0, 20).map((rfp) => (
        <div key={rfp.id} className="p-3 hover:bg-[var(--gray-50)] transition-colors cursor-pointer">
          <div className="flex items-start justify-between gap-2 mb-1">
            <h4 className="text-sm font-medium text-[var(--foreground)] line-clamp-1">
              {rfp.title}
            </h4>
            <StatusBadgeSmall status={rfp.status} />
          </div>
          <p className="text-xs text-[var(--foreground-secondary)] mb-1">
            {rfp.category} • {rfp.sections.length} sections
          </p>
          <p className="text-[10px] text-[var(--gray-400)]">
            {formatDate(rfp.createdAt)}
          </p>
        </div>
      ))}
    </div>
  );
}
