'use client';

import { motion } from 'framer-motion';
import {
  Package,
  Clock,
  CheckCircle,
  WarningCircle,
  Sparkle,
  ArrowRight,
} from '@phosphor-icons/react';
import { Card } from '@/components/ui';
import { useIntakeStore } from '@/store';
import { useUnifiedChatStore } from '@/store/unifiedChatStore';

interface QuickAction {
  id: string;
  label: string;
  prompt: string;
  icon: React.ReactNode;
}

const quickActions: QuickAction[] = [
  {
    id: 'equipment',
    label: 'New Equipment',
    prompt: 'I need to request new equipment for my team',
    icon: <Package size={16} />,
  },
  {
    id: 'software',
    label: 'Software License',
    prompt: 'I need to purchase a software license',
    icon: <Sparkle size={16} />,
  },
  {
    id: 'service',
    label: 'Professional Service',
    prompt: 'I need to engage a professional service provider',
    icon: <Clock size={16} />,
  },
];

export function IntakeContextPanel() {
  const { requests } = useIntakeStore();
  const { addMessage, setLoading } = useUnifiedChatStore();

  // Calculate stats
  const stats = {
    total: requests.length,
    pending: requests.filter(r => r.status === 'submitted' || r.status === 'in-review').length,
    approved: requests.filter(r => r.status === 'approved').length,
    rejected: requests.filter(r => r.status === 'rejected').length,
  };

  const handleQuickAction = (action: QuickAction) => {
    addMessage({ type: 'text', content: action.prompt }, 'user');
    // The ConversationPanel will handle sending to AI
  };

  return (
    <div className="h-full overflow-auto p-6 space-y-6">
      {/* Stats Grid */}
      <div>
        <h3 className="text-sm font-medium text-[var(--foreground-secondary)] mb-3">Overview</h3>
        <div className="grid grid-cols-2 gap-3">
          <StatCard
            icon={<Package size={18} weight="duotone" />}
            label="Total"
            value={stats.total}
            color="gray"
          />
          <StatCard
            icon={<Clock size={18} weight="duotone" />}
            label="Pending"
            value={stats.pending}
            color="warning"
          />
          <StatCard
            icon={<CheckCircle size={18} weight="duotone" />}
            label="Approved"
            value={stats.approved}
            color="success"
          />
          <StatCard
            icon={<WarningCircle size={18} weight="duotone" />}
            label="Rejected"
            value={stats.rejected}
            color="error"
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
              Describe what you need in plain language. The AI will guide you through the request process and auto-fill forms where possible.
            </p>
          </div>
        </div>
      </div>
    </div>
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
  color: 'gray' | 'warning' | 'success' | 'error';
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
    error: {
      bg: 'bg-[var(--semantic-error-light)]',
      text: 'text-[var(--semantic-error)]',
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

// History panel for the drawer
export function IntakeHistoryPanel() {
  const { requests } = useIntakeStore();
  const { formatCurrency, formatDate } = require('@/lib/design-system');

  if (requests.length === 0) {
    return (
      <div className="p-4 text-center">
        <p className="text-sm text-[var(--foreground-secondary)]">No requests yet</p>
        <p className="text-xs text-[var(--gray-400)] mt-1">
          Start a conversation to create your first request
        </p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-[var(--gray-100)]">
      {requests.slice(0, 20).map((request) => (
        <div key={request.id} className="p-3 hover:bg-[var(--gray-50)] transition-colors cursor-pointer">
          <div className="flex items-start justify-between gap-2 mb-1">
            <h4 className="text-sm font-medium text-[var(--foreground)] line-clamp-1">
              {request.title}
            </h4>
            <StatusBadgeSmall status={request.status} />
          </div>
          <p className="text-xs text-[var(--foreground-secondary)] mb-1">
            {request.category} • {formatCurrency(request.budget)}
          </p>
          <p className="text-[10px] text-[var(--gray-400)]">
            {formatDate(request.createdAt)}
          </p>
        </div>
      ))}
    </div>
  );
}

function StatusBadgeSmall({ status }: { status: string }) {
  const statusConfig: Record<string, { bg: string; text: string }> = {
    draft: { bg: 'bg-[var(--gray-100)]', text: 'text-[var(--gray-600)]' },
    submitted: { bg: 'bg-[var(--semantic-info-light)]', text: 'text-[var(--semantic-info)]' },
    'in-review': { bg: 'bg-[var(--semantic-warning-light)]', text: 'text-[var(--semantic-warning)]' },
    approved: { bg: 'bg-[var(--semantic-success-light)]', text: 'text-[var(--semantic-success)]' },
    rejected: { bg: 'bg-[var(--semantic-error-light)]', text: 'text-[var(--semantic-error)]' },
    completed: { bg: 'bg-[var(--kpmg-blue-50)]', text: 'text-[var(--kpmg-blue)]' },
  };

  const config = statusConfig[status] || statusConfig.draft;

  return (
    <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full ${config.bg} ${config.text}`}>
      {status}
    </span>
  );
}
