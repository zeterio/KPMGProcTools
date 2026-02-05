'use client';

import { motion } from 'framer-motion';
import {
  Sparkles,
  ClipboardCheck,
  FileText,
  FileSearch,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUnifiedChatStore, UnifiedAgentType } from '@/store/unifiedChatStore';

interface AgentOption {
  id: UnifiedAgentType;
  label: string;
  shortLabel: string;
  icon: typeof Sparkles;
  description: string;
  color: string;
}

const agents: AgentOption[] = [
  {
    id: 'general',
    label: 'General Assistant',
    shortLabel: 'General',
    icon: Sparkles,
    description: 'Ask anything about procurement',
    color: 'bg-gray-500',
  },
  {
    id: 'intake',
    label: 'Intake Agent',
    shortLabel: 'Intake',
    icon: ClipboardCheck,
    description: 'Create and route purchase requests',
    color: 'bg-kpmg-teal',
  },
  {
    id: 'rfp',
    label: 'RFP Generator',
    shortLabel: 'RFP',
    icon: FileText,
    description: 'Generate request for proposals',
    color: 'bg-kpmg-violet',
  },
  {
    id: 'redliner',
    label: 'Contract Redliner',
    shortLabel: 'Redliner',
    icon: FileSearch,
    description: 'Review and redline contracts',
    color: 'bg-kpmg-magenta',
  },
];

interface AgentSelectorProps {
  variant?: 'icons' | 'pills' | 'dropdown';
  showLabels?: boolean;
}

export function AgentSelector({ variant = 'icons', showLabels = true }: AgentSelectorProps) {
  const { selectedAgent, setSelectedAgent } = useUnifiedChatStore();

  if (variant === 'pills') {
    return (
      <div className="flex items-center gap-1 p-1 bg-gray-100 rounded-lg">
        {agents.map((agent) => {
          const Icon = agent.icon;
          const isSelected = selectedAgent === agent.id;
          
          return (
            <button
              key={agent.id}
              onClick={() => setSelectedAgent(agent.id)}
              className={cn(
                'relative flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors',
                isSelected
                  ? 'text-white'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-200/50'
              )}
            >
              {isSelected && (
                <motion.div
                  layoutId="agent-selector-bg"
                  className={cn('absolute inset-0 rounded-md', agent.color)}
                  transition={{ type: 'spring', duration: 0.3 }}
                />
              )}
              <span className="relative flex items-center gap-2">
                <Icon className="w-4 h-4" />
                {showLabels && agent.shortLabel}
              </span>
            </button>
          );
        })}
      </div>
    );
  }

  // Default: icon buttons
  return (
    <div className="flex items-center gap-1">
      {agents.map((agent) => {
        const Icon = agent.icon;
        const isSelected = selectedAgent === agent.id;
        
        return (
          <button
            key={agent.id}
            onClick={() => setSelectedAgent(agent.id)}
            title={`${agent.label}: ${agent.description}`}
            className={cn(
              'relative p-2 rounded-lg transition-all',
              isSelected
                ? 'text-white shadow-md'
                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
            )}
          >
            {isSelected && (
              <motion.div
                layoutId="agent-icon-bg"
                className={cn('absolute inset-0 rounded-lg', agent.color)}
                transition={{ type: 'spring', duration: 0.3 }}
              />
            )}
            <Icon className="relative w-5 h-5" />
          </button>
        );
      })}
    </div>
  );
}

// Export for use elsewhere
export { agents };
export type { AgentOption };
