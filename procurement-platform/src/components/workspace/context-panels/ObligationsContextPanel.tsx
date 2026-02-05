'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Clock,
  CheckCircle,
  WarningCircle,
  Calendar,
  Sparkle,
  ArrowRight,
  CaretRight,
  CurrencyDollar,
  Package,
  ShieldCheck,
  FileText,
  CalendarCheck,
  Speedometer,
} from '@phosphor-icons/react';
import { Card, Button, Badge } from '@/components/ui';
import { useObligationsStore, useOverdueObligations, useUpcomingObligations } from '@/store';
import { useUnifiedChatStore } from '@/store/unifiedChatStore';
import { Obligation, ObligationType } from '@/types';
import { formatDate, getDaysUntilDue, formatCurrency } from '@/lib/design-system';
import { cn } from '@/lib/utils';

const OBLIGATION_TYPES: Record<ObligationType, { label: string; icon: React.ElementType; color: string }> = {
  payment: { label: 'Payment', icon: CurrencyDollar, color: 'text-emerald-600' },
  delivery: { label: 'Delivery', icon: Package, color: 'text-blue-600' },
  compliance: { label: 'Compliance', icon: ShieldCheck, color: 'text-purple-600' },
  reporting: { label: 'Reporting', icon: FileText, color: 'text-orange-600' },
  renewal: { label: 'Renewal', icon: CalendarCheck, color: 'text-red-600' },
  sla: { label: 'SLA', icon: Speedometer, color: 'text-cyan-600' },
};

interface QuickAction {
  id: string;
  label: string;
  prompt: string;
  icon: React.ReactNode;
}

const quickActions: QuickAction[] = [
  {
    id: 'overdue',
    label: 'Show Overdue',
    prompt: 'Show me all overdue obligations',
    icon: <WarningCircle size={16} />,
  },
  {
    id: 'upcoming',
    label: 'Upcoming This Week',
    prompt: 'What obligations are due this week?',
    icon: <Calendar size={16} />,
  },
  {
    id: 'summary',
    label: 'Summary Report',
    prompt: 'Give me a summary of all my obligations',
    icon: <FileText size={16} />,
  },
];

export function ObligationsContextPanel() {
  const { obligations, markComplete, markInProgress } = useObligationsStore();
  const { addMessage } = useUnifiedChatStore();
  const overdueObligations = useOverdueObligations();
  const upcomingObligations = useUpcomingObligations(7);
  const [selectedObligation, setSelectedObligation] = useState<Obligation | null>(null);

  // Calculate stats
  const stats = useMemo(() => ({
    total: obligations.length,
    overdue: obligations.filter(o => o.status === 'overdue').length,
    atRisk: obligations.filter(o => o.status === 'at-risk').length,
    pending: obligations.filter(o => o.status === 'pending').length,
    completed: obligations.filter(o => o.status === 'completed').length,
  }), [obligations]);

  const handleQuickAction = (action: QuickAction) => {
    addMessage({ type: 'text', content: action.prompt }, 'user');
  };

  const handleMarkComplete = (id: string) => {
    markComplete(id);
    setSelectedObligation(null);
  };

  return (
    <div className="h-full overflow-auto">
      <AnimatePresence mode="wait">
        {selectedObligation ? (
          <ObligationDetail
            obligation={selectedObligation}
            onClose={() => setSelectedObligation(null)}
            onMarkComplete={() => handleMarkComplete(selectedObligation.id)}
            onMarkInProgress={() => {
              markInProgress(selectedObligation.id);
              setSelectedObligation(null);
            }}
          />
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
                  icon={<WarningCircle size={18} weight="duotone" />}
                  label="Overdue"
                  value={stats.overdue}
                  color="error"
                  highlight={stats.overdue > 0}
                />
                <StatCard
                  icon={<Clock size={18} weight="duotone" />}
                  label="At Risk"
                  value={stats.atRisk}
                  color="warning"
                  highlight={stats.atRisk > 0}
                />
                <StatCard
                  icon={<Calendar size={18} weight="duotone" />}
                  label="Pending"
                  value={stats.pending}
                  color="info"
                />
                <StatCard
                  icon={<CheckCircle size={18} weight="duotone" />}
                  label="Completed"
                  value={stats.completed}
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

            {/* Overdue Alert */}
            {overdueObligations.length > 0 && (
              <div className="bg-[var(--semantic-error-light)] rounded-xl p-4 border border-[var(--semantic-error)]/20">
                <div className="flex items-start gap-3">
                  <WarningCircle size={20} weight="fill" className="text-[var(--semantic-error)] flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-medium text-[var(--semantic-error)] mb-1">
                      {overdueObligations.length} Overdue Obligation{overdueObligations.length > 1 ? 's' : ''}
                    </h4>
                    <div className="space-y-1">
                      {overdueObligations.slice(0, 3).map((ob) => (
                        <button
                          key={ob.id}
                          onClick={() => setSelectedObligation(ob)}
                          className="block text-xs text-[var(--semantic-error)]/80 hover:underline text-left"
                        >
                          • {ob.title}
                        </button>
                      ))}
                      {overdueObligations.length > 3 && (
                        <p className="text-xs text-[var(--semantic-error)]/60">
                          +{overdueObligations.length - 3} more
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Upcoming This Week */}
            {upcomingObligations.length > 0 && (
              <div>
                <h3 className="text-sm font-medium text-[var(--foreground-secondary)] mb-3">
                  Due This Week ({upcomingObligations.length})
                </h3>
                <div className="space-y-2">
                  {upcomingObligations.slice(0, 5).map((ob) => (
                    <ObligationCard
                      key={ob.id}
                      obligation={ob}
                      onClick={() => setSelectedObligation(ob)}
                    />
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
                    Ask the AI to help you prioritize obligations, send reminders, or generate compliance reports.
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

// Sub-components
function StatCard({ icon, label, value, color, highlight }: {
  icon: React.ReactNode;
  label: string;
  value: number;
  color: 'error' | 'warning' | 'info' | 'success';
  highlight?: boolean;
}) {
  const colors = {
    error: { bg: 'bg-[var(--semantic-error-light)]', text: 'text-[var(--semantic-error)]' },
    warning: { bg: 'bg-[var(--semantic-warning-light)]', text: 'text-[var(--semantic-warning)]' },
    info: { bg: 'bg-[var(--semantic-info-light)]', text: 'text-[var(--semantic-info)]' },
    success: { bg: 'bg-[var(--semantic-success-light)]', text: 'text-[var(--semantic-success)]' },
  };

  return (
    <div className={cn(
      "bg-white rounded-xl p-3 border",
      highlight ? `border-[var(--semantic-${color})]` : "border-[var(--gray-100)]"
    )}>
      <div className={`w-7 h-7 rounded-lg ${colors[color].bg} flex items-center justify-center ${colors[color].text} mb-2`}>
        {icon}
      </div>
      <p className="text-xl font-bold text-[var(--foreground)]">{value}</p>
      <p className="text-xs text-[var(--foreground-secondary)]">{label}</p>
    </div>
  );
}

function ObligationCard({ obligation, onClick }: { obligation: Obligation; onClick: () => void }) {
  const typeConfig = OBLIGATION_TYPES[obligation.type];
  const TypeIcon = typeConfig.icon;
  const daysUntil = getDaysUntilDue(obligation.dueDate);

  return (
    <motion.button
      whileHover={{ x: 4 }}
      onClick={onClick}
      className="w-full p-3 rounded-xl bg-white border border-[var(--gray-100)] text-left hover:border-[var(--kpmg-blue-200)] transition-colors"
    >
      <div className="flex items-start gap-3">
        <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center", typeConfig.color, "bg-opacity-10")}>
          <TypeIcon size={16} weight="duotone" className={typeConfig.color} />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-medium text-[var(--foreground)] line-clamp-1 mb-0.5">
            {obligation.title}
          </h4>
          <p className="text-xs text-[var(--foreground-secondary)]">
            {obligation.contractName}
          </p>
          <div className="flex items-center gap-2 mt-1">
            <span className={cn(
              "text-[10px] font-medium",
              daysUntil === null ? "text-[var(--foreground-secondary)]" :
              daysUntil <= 0 ? "text-[var(--semantic-error)]" :
              daysUntil <= 3 ? "text-[var(--semantic-warning)]" :
              "text-[var(--foreground-secondary)]"
            )}>
              {daysUntil === null ? 'No due date' : daysUntil <= 0 ? 'Overdue' : `${daysUntil} day${daysUntil !== 1 ? 's' : ''} left`}
            </span>
            {obligation.amount && (
              <span className="text-[10px] text-[var(--foreground-secondary)]">
                • {formatCurrency(obligation.amount)}
              </span>
            )}
          </div>
        </div>
        <CaretRight size={16} className="text-[var(--gray-400)]" />
      </div>
    </motion.button>
  );
}

function ObligationDetail({ obligation, onClose, onMarkComplete, onMarkInProgress }: {
  obligation: Obligation;
  onClose: () => void;
  onMarkComplete: () => void;
  onMarkInProgress: () => void;
}) {
  const typeConfig = OBLIGATION_TYPES[obligation.type];
  const TypeIcon = typeConfig.icon;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="h-full flex flex-col"
    >
      <div className="flex-shrink-0 p-4 border-b border-[var(--gray-100)] flex items-center justify-between">
        <button
          onClick={onClose}
          className="text-sm text-[var(--kpmg-blue)] hover:underline"
        >
          ← Back
        </button>
        <div className="flex items-center gap-2">
          {obligation.status !== 'completed' && (
            <>
              {obligation.status !== 'in-progress' && (
                <Button variant="secondary" size="sm" onClick={onMarkInProgress}>
                  In Progress
                </Button>
              )}
              <Button size="sm" onClick={onMarkComplete}>
                Mark Complete
              </Button>
            </>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6">
        <div className="flex items-start gap-3 mb-4">
          <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", typeConfig.color, "bg-opacity-10")}>
            <TypeIcon size={20} weight="duotone" className={typeConfig.color} />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-[var(--foreground)]">{obligation.title}</h2>
            <p className="text-sm text-[var(--foreground-secondary)]">{obligation.contractName}</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-[var(--foreground-secondary)] mb-1">Due Date</p>
              <p className="text-sm font-medium text-[var(--foreground)]">{formatDate(obligation.dueDate)}</p>
            </div>
            <div>
              <p className="text-xs text-[var(--foreground-secondary)] mb-1">Status</p>
              <StatusBadgeSmall status={obligation.status} />
            </div>
            <div>
              <p className="text-xs text-[var(--foreground-secondary)] mb-1">Owner</p>
              <p className="text-sm font-medium text-[var(--foreground)]">{obligation.owner}</p>
            </div>
            <div>
              <p className="text-xs text-[var(--foreground-secondary)] mb-1">Priority</p>
              <p className="text-sm font-medium text-[var(--foreground)] capitalize">{obligation.priority}</p>
            </div>
          </div>

          {obligation.amount && (
            <div>
              <p className="text-xs text-[var(--foreground-secondary)] mb-1">Amount</p>
              <p className="text-lg font-semibold text-[var(--foreground)]">
                {formatCurrency(obligation.amount)}
              </p>
            </div>
          )}

          <div>
            <p className="text-xs text-[var(--foreground-secondary)] mb-1">Description</p>
            <p className="text-sm text-[var(--foreground)]">{obligation.description}</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function StatusBadgeSmall({ status }: { status: string }) {
  const statusConfig: Record<string, { bg: string; text: string }> = {
    pending: { bg: 'bg-[var(--gray-100)]', text: 'text-[var(--gray-600)]' },
    'in-progress': { bg: 'bg-[var(--semantic-info-light)]', text: 'text-[var(--semantic-info)]' },
    'at-risk': { bg: 'bg-[var(--semantic-warning-light)]', text: 'text-[var(--semantic-warning)]' },
    overdue: { bg: 'bg-[var(--semantic-error-light)]', text: 'text-[var(--semantic-error)]' },
    completed: { bg: 'bg-[var(--semantic-success-light)]', text: 'text-[var(--semantic-success)]' },
  };

  const config = statusConfig[status] || statusConfig.pending;

  return (
    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${config.bg} ${config.text}`}>
      {status.replace('-', ' ')}
    </span>
  );
}

// History panel for the drawer
export function ObligationsHistoryPanel() {
  const { obligations } = useObligationsStore();

  const recentlyCompleted = obligations
    .filter(o => o.status === 'completed')
    .sort((a, b) => new Date(b.completedAt || 0).getTime() - new Date(a.completedAt || 0).getTime())
    .slice(0, 10);

  if (recentlyCompleted.length === 0) {
    return (
      <div className="p-4 text-center">
        <p className="text-sm text-[var(--foreground-secondary)]">No completed obligations</p>
        <p className="text-xs text-[var(--gray-400)] mt-1">
          Completed items will appear here
        </p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-[var(--gray-100)]">
      {recentlyCompleted.map((ob) => (
        <div key={ob.id} className="p-3">
          <div className="flex items-start justify-between gap-2 mb-1">
            <h4 className="text-sm font-medium text-[var(--foreground)] line-clamp-1">
              {ob.title}
            </h4>
            <CheckCircle size={14} weight="fill" className="text-[var(--semantic-success)] flex-shrink-0" />
          </div>
          <p className="text-xs text-[var(--foreground-secondary)]">
            {ob.contractName}
          </p>
          {ob.completedAt && (
            <p className="text-[10px] text-[var(--gray-400)] mt-1">
              Completed {formatDate(ob.completedAt)}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
