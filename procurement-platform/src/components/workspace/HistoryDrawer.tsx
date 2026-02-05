'use client';

import { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { X, ClockCounterClockwise } from '@phosphor-icons/react';
import { cn } from '@/lib/utils';
import { UnifiedAgentType } from '@/store/unifiedChatStore';

interface HistoryDrawerProps {
  agent: UnifiedAgentType;
  onClose: () => void;
  children?: ReactNode;
}

export function HistoryDrawer({ agent, onClose, children }: HistoryDrawerProps) {
  const agentLabels: Record<UnifiedAgentType, string> = {
    general: 'General',
    intake: 'Intake Requests',
    rfp: 'RFP Documents',
    redliner: 'Contracts',
    obligations: 'Obligations',
  };

  return (
    <motion.div
      initial={{ x: -320, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: -320, opacity: 0 }}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      className="absolute left-0 top-0 bottom-0 w-80 bg-white border-r border-[var(--gray-200)] shadow-lg z-20 flex flex-col"
    >
      {/* Header */}
      <div className="flex-shrink-0 h-14 px-4 flex items-center justify-between border-b border-[var(--gray-200)]">
        <div className="flex items-center gap-2">
          <ClockCounterClockwise size={18} className="text-[var(--kpmg-blue)]" />
          <span className="font-medium text-[var(--foreground)]">
            {agentLabels[agent]}
          </span>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onClose}
          className="p-1.5 rounded-lg text-[var(--foreground-secondary)] hover:bg-[var(--gray-100)] transition-colors"
        >
          <X size={16} />
        </motion.button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {children || (
          <div className="p-4 text-center text-sm text-[var(--foreground-secondary)]">
            <p>No recent items</p>
          </div>
        )}
      </div>
    </motion.div>
  );
}

// Default history item component for reuse
interface HistoryItemProps {
  id: string;
  title: string;
  subtitle?: string;
  timestamp: string;
  status?: string;
  statusColor?: 'success' | 'warning' | 'error' | 'info';
  onClick?: () => void;
}

export function HistoryItem({
  title,
  subtitle,
  timestamp,
  status,
  statusColor = 'info',
  onClick,
}: HistoryItemProps) {
  const statusColors = {
    success: 'bg-[var(--semantic-success-light)] text-[var(--semantic-success)]',
    warning: 'bg-[var(--semantic-warning-light)] text-[var(--semantic-warning)]',
    error: 'bg-[var(--semantic-error-light)] text-[var(--semantic-error)]',
    info: 'bg-[var(--kpmg-blue-50)] text-[var(--kpmg-blue)]',
  };

  return (
    <motion.button
      whileHover={{ backgroundColor: 'var(--gray-50)' }}
      onClick={onClick}
      className="w-full p-3 text-left border-b border-[var(--gray-100)] last:border-b-0 transition-colors"
    >
      <div className="flex items-start justify-between gap-2 mb-1">
        <h4 className="font-medium text-sm text-[var(--foreground)] line-clamp-1">
          {title}
        </h4>
        {status && (
          <span className={cn(
            "text-[10px] font-medium px-1.5 py-0.5 rounded-full whitespace-nowrap",
            statusColors[statusColor]
          )}>
            {status}
          </span>
        )}
      </div>
      {subtitle && (
        <p className="text-xs text-[var(--foreground-secondary)] line-clamp-1 mb-1">
          {subtitle}
        </p>
      )}
      <p className="text-[10px] text-[var(--gray-400)]">
        {timestamp}
      </p>
    </motion.button>
  );
}
