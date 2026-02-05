'use client';

import { ReactNode } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowsOutSimple,
  ArrowsInSimple,
  Columns,
} from '@phosphor-icons/react';
import { cn } from '@/lib/utils';
import { ContextMode } from './AgentWorkspace';

interface ContextPanelProps {
  children: ReactNode;
  contextMode: ContextMode;
  onModeChange: (mode: ContextMode) => void;
}

export function ContextPanel({
  children,
  contextMode,
  onModeChange,
}: ContextPanelProps) {
  const isFullFocus = contextMode === 'full-focus';

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Mode controls - subtle bar at top */}
      {!isFullFocus && (
        <div className="flex-shrink-0 h-10 px-3 flex items-center justify-end gap-1 border-b border-[var(--gray-100)] bg-[var(--gray-50)]">
          <span className="text-xs text-[var(--foreground-secondary)] mr-2">View:</span>
          
          <button
            onClick={() => onModeChange('compact')}
            className={cn(
              "p-1.5 rounded-md transition-colors",
              contextMode === 'compact'
                ? "bg-[var(--kpmg-blue-50)] text-[var(--kpmg-blue)]"
                : "text-[var(--foreground-secondary)] hover:bg-[var(--gray-100)]"
            )}
            title="Compact view (35%)"
          >
            <ArrowsInSimple size={14} />
          </button>

          <button
            onClick={() => onModeChange('balanced')}
            className={cn(
              "p-1.5 rounded-md transition-colors",
              contextMode === 'balanced'
                ? "bg-[var(--kpmg-blue-50)] text-[var(--kpmg-blue)]"
                : "text-[var(--foreground-secondary)] hover:bg-[var(--gray-100)]"
            )}
            title="Balanced view (50%)"
          >
            <Columns size={14} />
          </button>

          <button
            onClick={() => onModeChange('expanded')}
            className={cn(
              "p-1.5 rounded-md transition-colors",
              contextMode === 'expanded'
                ? "bg-[var(--kpmg-blue-50)] text-[var(--kpmg-blue)]"
                : "text-[var(--foreground-secondary)] hover:bg-[var(--gray-100)]"
            )}
            title="Expanded view (75%)"
          >
            <ArrowsOutSimple size={14} />
          </button>
        </div>
      )}

      {/* Content area */}
      <motion.div
        layout
        className="flex-1 overflow-auto"
        transition={{ duration: 0.2 }}
      >
        {children}
      </motion.div>
    </div>
  );
}
