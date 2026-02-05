'use client';

import { useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  Sparkles,
  ClipboardCheck,
  FileText,
  FileSearch,
  ArrowRight,
  Plus,
  Upload,
  List,
  BookOpen,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUnifiedChatStore, UnifiedAgentType } from '@/store/unifiedChatStore';
import { useIntakeStore, useRfpStore, useRedlinerStore } from '@/store';
import { IntakeFormEmbed } from './IntakeFormEmbed';
import { RfpPreviewEmbed } from './RfpPreviewEmbed';
import { RedlinerEmbed } from './RedlinerEmbed';
import { staggerContainer, staggerItem } from '@/lib/design-system';
import { IntakeRequest, IntakeConfig, DraftRfp, DraftContract, EvaluationPreset } from '@/types';

// Clause type (matches RedlinerConfig.clauseLibrary item)
interface ClauseItem {
  id: string;
  name: string;
  category: string;
  content: string;
}

// Store types for explicit typing
interface IntakeStoreState {
  requests: IntakeRequest[];
  config: IntakeConfig;
}

interface RfpStoreState {
  rfps: DraftRfp[];
  config: {
    evaluationPresets: EvaluationPreset[];
  };
}

interface RedlinerStoreState {
  contracts: DraftContract[];
  config: {
    clauseLibrary: ClauseItem[];
  };
}

interface AgentDashboardProps {
  onChatAction?: (message: string) => void;
}

export function AgentDashboard({ onChatAction }: AgentDashboardProps) {
  const { selectedAgent, setSelectedAgent } = useUnifiedChatStore();
  const intakeStore = useIntakeStore();
  const rfpStore = useRfpStore();
  const redlinerStore = useRedlinerStore();

  const handleAction = useCallback((action: string, data?: unknown) => {
    // Handle agent-specific actions
    switch (action) {
      case 'switch-agent':
        setSelectedAgent(data as UnifiedAgentType);
        break;
      case 'chat':
        onChatAction?.(data as string);
        break;
      default:
        console.log('Dashboard action:', action, data);
    }
  }, [setSelectedAgent, onChatAction]);

  return (
    <div className="h-full overflow-y-auto pb-32">
      <div className="max-w-5xl mx-auto px-6 py-8">
        {selectedAgent === 'general' && (
          <GeneralDashboard onAction={handleAction} />
        )}
        {selectedAgent === 'intake' && (
          <IntakeDashboard 
            store={intakeStore} 
            onAction={handleAction} 
          />
        )}
        {selectedAgent === 'rfp' && (
          <RfpDashboard 
            store={rfpStore} 
            onAction={handleAction} 
          />
        )}
        {selectedAgent === 'redliner' && (
          <RedlinerDashboard 
            store={redlinerStore} 
            onAction={handleAction} 
          />
        )}
      </div>
    </div>
  );
}

// General Dashboard
function GeneralDashboard({ onAction }: { onAction: (action: string, data?: unknown) => void }) {
  const agents = [
    {
      id: 'intake' as UnifiedAgentType,
      name: 'Intake Agent',
      description: 'Submit and track purchase requests through automated workflows',
      icon: ClipboardCheck,
      color: 'bg-kpmg-teal',
      lightColor: 'bg-kpmg-teal/10',
      features: ['Smart forms', 'Auto-routing', 'Approval tracking'],
    },
    {
      id: 'rfp' as UnifiedAgentType,
      name: 'RFP Generator',
      description: 'Create professional RFP documents with AI-powered content',
      icon: FileText,
      color: 'bg-kpmg-violet',
      lightColor: 'bg-kpmg-violet/10',
      features: ['Template library', 'Eval criteria', 'Export options'],
    },
    {
      id: 'redliner' as UnifiedAgentType,
      name: 'Contract Redliner',
      description: 'Analyze contracts for risks and compliance issues',
      icon: FileSearch,
      color: 'bg-kpmg-magenta',
      lightColor: 'bg-kpmg-magenta/10',
      features: ['Risk detection', 'Clause library', 'Suggestions'],
    },
  ];

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      className="space-y-8"
    >
      {/* Header */}
      <motion.div variants={staggerItem} className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-kpmg-blue/20 to-kpmg-blue/5 mb-4">
          <Sparkles className="w-8 h-8 text-kpmg-blue" />
        </div>
        <h1 className="text-2xl font-semibold text-gray-900 mb-2">
          Welcome to Procurement AI
        </h1>
        <p className="text-gray-500 max-w-md mx-auto">
          Your intelligent assistant for procurement workflows. Select an agent below or ask me anything in the chat.
        </p>
      </motion.div>

      {/* Agent Cards */}
      <motion.div variants={staggerItem} className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {agents.map((agent) => {
          const Icon = agent.icon;
          return (
            <motion.button
              key={agent.id}
              onClick={() => onAction('switch-agent', agent.id)}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              className={cn(
                'relative p-6 rounded-2xl text-left transition-all',
                'bg-white border border-gray-200',
                'hover:border-gray-300 hover:shadow-lg',
                'group'
              )}
            >
              <div className={cn(
                'w-12 h-12 rounded-xl flex items-center justify-center mb-4',
                agent.lightColor
              )}>
                <Icon className={cn('w-6 h-6', agent.color.replace('bg-', 'text-'))} />
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">{agent.name}</h3>
              <p className="text-sm text-gray-500 mb-4">{agent.description}</p>
              <div className="flex flex-wrap gap-2">
                {agent.features.map((feature) => (
                  <span
                    key={feature}
                    className="px-2 py-0.5 text-xs bg-gray-100 text-gray-600 rounded-full"
                  >
                    {feature}
                  </span>
                ))}
              </div>
              <div className="absolute top-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity">
                <ArrowRight className="w-5 h-5 text-gray-400" />
              </div>
            </motion.button>
          );
        })}
      </motion.div>
    </motion.div>
  );
}

// Intake Dashboard
function IntakeDashboard({ 
  store, 
  onAction 
}: { 
  store: IntakeStoreState;
  onAction: (action: string, data?: unknown) => void;
}) {
  const recentRequests = store.requests.slice(0, 5);
  const catalogItems = store.config.catalogItems.slice(0, 6);

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      className="space-y-8"
    >
      {/* Header */}
      <motion.div variants={staggerItem} className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-kpmg-teal/10 flex items-center justify-center">
            <ClipboardCheck className="w-6 h-6 text-kpmg-teal" />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-gray-900">Intake Agent</h1>
            <p className="text-sm text-gray-500">Submit and track purchase requests</p>
          </div>
        </div>
        <button
          onClick={() => onAction('chat', 'I need to submit a new purchase request')}
          className="flex items-center gap-2 px-4 py-2 bg-kpmg-teal text-white rounded-lg text-sm font-medium hover:bg-kpmg-teal/90 transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Request
        </button>
      </motion.div>

      {/* Quick Order Grid */}
      <motion.div variants={staggerItem}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-medium text-gray-900">Quick Order</h2>
          <button 
            onClick={() => onAction('chat', 'Show me the procurement catalog')}
            className="text-sm text-kpmg-blue hover:underline"
          >
            View all
          </button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {catalogItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onAction('chat', `I want to order a ${item.name}`)}
              className="p-4 bg-white border border-gray-200 rounded-xl text-left hover:border-kpmg-teal/50 hover:bg-kpmg-teal/5 transition-colors"
            >
              <p className="font-medium text-gray-900 text-sm">{item.name}</p>
              <p className="text-xs text-gray-500 mt-1">{item.category}</p>
            </button>
          ))}
        </div>
      </motion.div>

      {/* Recent Requests */}
      <motion.div variants={staggerItem}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-medium text-gray-900">Recent Requests</h2>
          <button 
            onClick={() => onAction('chat', 'Show me all my requests')}
            className="text-sm text-kpmg-blue hover:underline flex items-center gap-1"
          >
            <List className="w-3.5 h-3.5" />
            View all
          </button>
        </div>
        <IntakeFormEmbed 
          mode="request-list" 
          data={{ requests: recentRequests }}
          onAction={onAction}
        />
      </motion.div>
    </motion.div>
  );
}

// RFP Dashboard
function RfpDashboard({ 
  store, 
  onAction 
}: { 
  store: RfpStoreState;
  onAction: (action: string, data?: unknown) => void;
}) {
  const recentRfps = store.rfps.slice(0, 5);
  const templates = store.config.evaluationPresets.slice(0, 4);

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      className="space-y-8"
    >
      {/* Header */}
      <motion.div variants={staggerItem} className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-kpmg-violet/10 flex items-center justify-center">
            <FileText className="w-6 h-6 text-kpmg-violet" />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-gray-900">RFP Generator</h1>
            <p className="text-sm text-gray-500">Create professional RFP documents</p>
          </div>
        </div>
        <button
          onClick={() => onAction('chat', 'I need to create a new RFP')}
          className="flex items-center gap-2 px-4 py-2 bg-kpmg-violet text-white rounded-lg text-sm font-medium hover:bg-kpmg-violet/90 transition-colors"
        >
          <Plus className="w-4 h-4" />
          New RFP
        </button>
      </motion.div>

      {/* Templates */}
      <motion.div variants={staggerItem}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-medium text-gray-900">Evaluation Templates</h2>
          <button 
            onClick={() => onAction('chat', 'Show me all evaluation templates')}
            className="text-sm text-kpmg-blue hover:underline flex items-center gap-1"
          >
            <BookOpen className="w-3.5 h-3.5" />
            View all
          </button>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {templates.map((template) => (
            <button
              key={template.id}
              onClick={() => onAction('chat', `Create an RFP using the ${template.name} evaluation criteria`)}
              className="p-4 bg-white border border-gray-200 rounded-xl text-left hover:border-kpmg-violet/50 hover:bg-kpmg-violet/5 transition-colors"
            >
              <p className="font-medium text-gray-900 text-sm">{template.name}</p>
              <p className="text-xs text-gray-500 mt-1">{template.criteria.length} criteria</p>
            </button>
          ))}
        </div>
      </motion.div>

      {/* Recent RFPs */}
      <motion.div variants={staggerItem}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-medium text-gray-900">Recent RFPs</h2>
          <button 
            onClick={() => onAction('chat', 'Show me all my RFPs')}
            className="text-sm text-kpmg-blue hover:underline flex items-center gap-1"
          >
            <List className="w-3.5 h-3.5" />
            View all
          </button>
        </div>
        <RfpPreviewEmbed 
          mode="list" 
          data={{ rfps: recentRfps }}
          onAction={onAction}
        />
      </motion.div>
    </motion.div>
  );
}

// Redliner Dashboard
function RedlinerDashboard({ 
  store, 
  onAction 
}: { 
  store: RedlinerStoreState;
  onAction: (action: string, data?: unknown) => void;
}) {
  const recentContracts = store.contracts.slice(0, 5);
  const clauses = store.config.clauseLibrary.slice(0, 4);

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      className="space-y-8"
    >
      {/* Header */}
      <motion.div variants={staggerItem} className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-kpmg-magenta/10 flex items-center justify-center">
            <FileSearch className="w-6 h-6 text-kpmg-magenta" />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-gray-900">Contract Redliner</h1>
            <p className="text-sm text-gray-500">Analyze contracts for risks</p>
          </div>
        </div>
        <button
          onClick={() => onAction('chat', 'I want to upload a contract for review')}
          className="flex items-center gap-2 px-4 py-2 bg-kpmg-magenta text-white rounded-lg text-sm font-medium hover:bg-kpmg-magenta/90 transition-colors"
        >
          <Upload className="w-4 h-4" />
          Upload Contract
        </button>
      </motion.div>

      {/* Upload Area */}
      <motion.div variants={staggerItem}>
        <RedlinerEmbed 
          mode="upload"
          onAction={onAction}
        />
      </motion.div>

      {/* Clause Library */}
      <motion.div variants={staggerItem}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-medium text-gray-900">Standard Clauses</h2>
          <button 
            onClick={() => onAction('chat', 'Show me our standard contract clauses')}
            className="text-sm text-kpmg-blue hover:underline flex items-center gap-1"
          >
            <BookOpen className="w-3.5 h-3.5" />
            View library
          </button>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {clauses.map((clause) => (
            <button
              key={clause.id}
              onClick={() => onAction('chat', `Show me the "${clause.name}" clause`)}
              className="p-4 bg-white border border-gray-200 rounded-xl text-left hover:border-kpmg-magenta/50 hover:bg-kpmg-magenta/5 transition-colors"
            >
              <p className="font-medium text-gray-900 text-sm">{clause.name}</p>
              <p className="text-xs text-gray-500 mt-1 line-clamp-2">{clause.content.slice(0, 80)}...</p>
            </button>
          ))}
        </div>
      </motion.div>

      {/* Recent Contracts */}
      {recentContracts.length > 0 && (
        <motion.div variants={staggerItem}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-medium text-gray-900">Recent Contracts</h2>
            <button 
              onClick={() => onAction('chat', 'Show me all analyzed contracts')}
              className="text-sm text-kpmg-blue hover:underline flex items-center gap-1"
            >
              <List className="w-3.5 h-3.5" />
              View all
            </button>
          </div>
          <RedlinerEmbed 
            mode="contract-list"
            data={{ contracts: recentContracts }}
            onAction={onAction}
          />
        </motion.div>
      )}
    </motion.div>
  );
}

export default AgentDashboard;
