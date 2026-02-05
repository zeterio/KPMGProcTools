'use client';

import { motion } from 'framer-motion';
import {
  ClockCounterClockwise,
  ArrowsOut,
  ArrowsIn,
  Gear,
} from '@phosphor-icons/react';
import { cn } from '@/lib/utils';
import { WorkspaceConfig, ContextMode } from './AgentWorkspace';

interface WorkspaceHeaderProps {
  config: WorkspaceConfig;
  contextMode: ContextMode;
  onToggleHistory: () => void;
  onToggleFullFocus: () => void;
  isHistoryOpen: boolean;
}

export function WorkspaceHeader({
  config,
  contextMode,
  onToggleHistory,
  onToggleFullFocus,
  isHistoryOpen,
}: WorkspaceHeaderProps) {
  const isFullFocus = contextMode === 'full-focus';

  return (
    <header className="flex-shrink-0 h-14 px-4 flex items-center justify-between border-b border-[var(--gray-200)] bg-white/80 backdrop-blur-sm">
      {/* Left: Agent info */}
      <div className="flex items-center gap-3">
        {config.icon && (
          <div className="w-8 h-8 rounded-lg bg-[var(--kpmg-blue-50)] flex items-center justify-center text-[var(--kpmg-blue)]">
            {config.icon}
          </div>
        )}
        <div>
          <h1 className="text-base font-semibold text-[var(--foreground)]">
            {config.title}
          </h1>
          {config.subtitle && (
            <p className="text-xs text-[var(--foreground-secondary)]">
              {config.subtitle}
            </p>
          )}
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-1">
        {/* Full Focus toggle */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onToggleFullFocus}
          className={cn(
            "flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors",
            isFullFocus
              ? "bg-[var(--kpmg-blue)] text-white"
              : "text-[var(--foreground-secondary)] hover:bg-[var(--gray-100)]"
          )}
        >
          {isFullFocus ? (
            <>
              <ArrowsIn size={16} weight="bold" />
              <span>Exit Focus</span>
            </>
          ) : (
            <>
              <ArrowsOut size={16} />
              <span>Focus</span>
            </>
          )}
        </motion.button>

        {/* History toggle */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onToggleHistory}
          className={cn(
            "flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors",
            isHistoryOpen
              ? "bg-[var(--kpmg-blue-50)] text-[var(--kpmg-blue)]"
              : "text-[var(--foreground-secondary)] hover:bg-[var(--gray-100)]"
          )}
        >
          <ClockCounterClockwise size={16} weight={isHistoryOpen ? "fill" : "regular"} />
          <span>History</span>
        </motion.button>

        {/* Settings */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="p-2 rounded-lg text-[var(--foreground-secondary)] hover:bg-[var(--gray-100)] transition-colors"
        >
          <Gear size={18} />
        </motion.button>
      </div>
    </header>
  );
}
