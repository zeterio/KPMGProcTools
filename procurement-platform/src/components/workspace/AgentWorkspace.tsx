'use client';

import { ReactNode, useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { WorkspaceHeader } from './WorkspaceHeader';
import { ConversationPanel } from './ConversationPanel';
import { ContextPanel } from './ContextPanel';
import { HistoryDrawer } from './HistoryDrawer';
import { FloatingChatBar } from './FloatingChatBar';
import { useUnifiedChatStore, UnifiedAgentType } from '@/store/unifiedChatStore';

// Context mode determines the layout proportions
export type ContextMode = 'compact' | 'balanced' | 'expanded' | 'full-focus';

// Width percentages for conversation panel (context panel takes the rest)
const conversationWidths: Record<ContextMode, number> = {
  'compact': 65,      // Conversation 65%, Context 35%
  'balanced': 50,     // 50/50 split
  'expanded': 25,     // Conversation 25%, Context 75%
  'full-focus': 0,    // Context takes 100%, chat becomes floating bar
};

export interface WorkspaceConfig {
  agent: UnifiedAgentType;
  title: string;
  subtitle?: string;
  icon?: ReactNode;
}

interface AgentWorkspaceProps {
  config: WorkspaceConfig;
  contextPanel: ReactNode;
  historyPanel?: ReactNode;
  initialContextMode?: ContextMode;
  onContextModeChange?: (mode: ContextMode) => void;
}

export function AgentWorkspace({
  config,
  contextPanel,
  historyPanel,
  initialContextMode = 'balanced',
  onContextModeChange,
}: AgentWorkspaceProps) {
  const [contextMode, setContextMode] = useState<ContextMode>(initialContextMode);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const { setSelectedAgent } = useUnifiedChatStore();

  // Set the active agent when workspace mounts
  useEffect(() => {
    setSelectedAgent(config.agent);
  }, [config.agent, setSelectedAgent]);

  const handleContextModeChange = useCallback((mode: ContextMode) => {
    setContextMode(mode);
    onContextModeChange?.(mode);
  }, [onContextModeChange]);

  const toggleHistory = useCallback(() => {
    setIsHistoryOpen(prev => !prev);
  }, []);

  const toggleFullFocus = useCallback(() => {
    setContextMode(prev => prev === 'full-focus' ? 'expanded' : 'full-focus');
  }, []);

  const isFullFocus = contextMode === 'full-focus';
  const conversationWidth = conversationWidths[contextMode];

  return (
    <div className="h-full flex flex-col bg-[var(--background)]">
      {/* Header */}
      <WorkspaceHeader
        config={config}
        contextMode={contextMode}
        onToggleHistory={toggleHistory}
        onToggleFullFocus={toggleFullFocus}
        isHistoryOpen={isHistoryOpen}
      />

      {/* Main content area */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* History Drawer (slides in from left) */}
        <AnimatePresence>
          {isHistoryOpen && (
            <HistoryDrawer
              agent={config.agent}
              onClose={() => setIsHistoryOpen(false)}
            >
              {historyPanel}
            </HistoryDrawer>
          )}
        </AnimatePresence>

        {/* Main workspace content */}
        <div className="flex-1 flex overflow-hidden">
          {/* Conversation Panel - hidden in full-focus mode */}
          <AnimatePresence mode="wait">
            {!isFullFocus && (
              <motion.div
                initial={{ width: 0, opacity: 0 }}
                animate={{ 
                  width: `${conversationWidth}%`, 
                  opacity: 1 
                }}
                exit={{ width: 0, opacity: 0 }}
                transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
                className="h-full overflow-hidden border-r border-[var(--gray-200)]"
              >
                <ConversationPanel agent={config.agent} />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Context Panel - takes remaining width or 100% in full-focus */}
          <motion.div
            layout
            className={cn(
              "h-full overflow-hidden",
              isFullFocus ? "w-full" : "flex-1"
            )}
            transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
          >
            <ContextPanel
              contextMode={contextMode}
              onModeChange={handleContextModeChange}
            >
              {contextPanel}
            </ContextPanel>
          </motion.div>
        </div>

        {/* Floating Chat Bar - only visible in full-focus mode */}
        <AnimatePresence>
          {isFullFocus && (
            <FloatingChatBar agent={config.agent} />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
