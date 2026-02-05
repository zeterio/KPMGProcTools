'use client';

import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload,
  FileText,
  WarningCircle,
  CheckCircle,
  Sparkle,
  ArrowRight,
  Trash,
  ClipboardText,
  Gear,
  X,
} from '@phosphor-icons/react';
import { Card, Button, Slider, Checkbox, Select, useToast } from '@/components/ui';
import { LoadingOverlay } from '@/components/ui/Spinner';
import { ContractEditor, IssuesPanel } from '@/components/contract';
import { useRedlinerStore } from '@/store';
import { callAI, AIError } from '@/lib/ai/useChat';
import { DraftContract, Redline, RedlinerConfig } from '@/types';
import { readFileAsText } from '@/lib/utils';

export function RedlinerContextPanel() {
  const [showConfig, setShowConfig] = useState(false);
  const [showPasteModal, setShowPasteModal] = useState(false);
  const [pasteText, setPasteText] = useState('');
  const [pasteName, setPasteName] = useState('');
  const [selectedContract, setSelectedContract] = useState<DraftContract | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedRedlineId, setSelectedRedlineId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const toast = useToast();

  const {
    config,
    contracts,
    uploadContract,
    setContractRedlines,
    deleteContract,
    setAggressiveness,
    toggleFocusArea,
    setRiskTolerance,
    resetConfig,
  } = useRedlinerStore();

  // Stats
  const stats = {
    total: contracts.length,
    analyzed: contracts.filter(c => c.status === 'reviewed').length,
    highRisk: contracts.filter(c => c.riskScore >= 70).length,
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const content = await readFileAsText(file);
      const contract = uploadContract(file.name, content);
      setSelectedContract(contract);
      toast.success(`Contract uploaded successfully`);
      await analyzeContract(contract.id, content);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to read file.';
      toast.error(message);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handlePasteContract = async () => {
    if (!pasteText.trim() || !pasteName.trim()) {
      toast.error('Please provide both contract name and content');
      return;
    }

    setIsUploading(true);
    try {
      const contract = uploadContract(pasteName, pasteText);
      setSelectedContract(contract);
      setShowPasteModal(false);
      setPasteText('');
      setPasteName('');
      toast.success(`Contract added successfully`);
      await analyzeContract(contract.id, pasteText);
    } catch (error) {
      toast.error('Failed to process contract');
    } finally {
      setIsUploading(false);
    }
  };

  const analyzeContract = async (contractId: string, content: string) => {
    if (isAnalyzing) return;
    setIsAnalyzing(true);

    try {
      if (config.clauseLibrary.length === 0) {
        toast.error('No rules in clause library. Go to Settings to add rules.');
        setIsAnalyzing(false);
        return;
      }

      const focusAreasList = Object.entries(config.focusAreas)
        .filter(([, enabled]) => enabled)
        .map(([area]) => area)
        .join(', ') || 'general contract terms';

      const clauseRules = config.clauseLibrary
        .map(c => `- [${c.category}] ${c.name}: ${c.content}`)
        .join('\n');

      const response = await callAI(
        `You are a contract analyst. Analyze this contract against COMPANY STANDARDS and identify ALL violations. You MUST respond with valid JSON only - no markdown, no explanation.

COMPANY STANDARD RULES (you MUST check each one):
${clauseRules}

REQUIRED JSON RESPONSE FORMAT:
{
  "type": "document-analysis",
  "riskScore": <number 0-100 based on severity of violations>,
  "redlines": [
    {
      "originalText": "<copy the EXACT problematic text from the contract - must be a real substring>",
      "suggestedText": "<your recommended replacement text>",
      "ruleViolated": "<exact name of the rule that was violated>",
      "justification": "<explain: Company standard requires X, but contract says Y>",
      "riskLevel": "low|medium|high",
      "category": "liability|ip|payment|termination|confidentiality|indemnification"
    }
  ]
}

CRITICAL INSTRUCTIONS:
1. You MUST check EVERY rule listed above against the contract
2. If a rule is violated or the contract deviates from the standard, create a redline
3. "originalText" MUST be copied EXACTLY from the contract (word-for-word substring)
4. Keep "originalText" to 1-2 sentences max for accurate matching
5. Risk tolerance: ${config.riskTolerance}, Aggressiveness: ${config.aggressiveness}

Focus areas: ${focusAreasList}

CONTRACT TEXT TO ANALYZE:
${content}

Respond with JSON only:`,
        'redliner',
        { config: JSON.parse(JSON.stringify(config)) }
      );

      let redlines: Redline[] = [];
      let riskScore = 50;

      if (response) {
        riskScore = typeof response.riskScore === 'number' ? response.riskScore : 50;
        const possibleRedlines = response.redlines || response.suggestions || response.issues;
        const rawRedlines: Record<string, unknown>[] = Array.isArray(possibleRedlines) ? possibleRedlines : [];
        
        if (rawRedlines.length > 0) {
          const normalize = (s: string) => s.replace(/\s+/g, ' ').trim();
          const normalizedContent = normalize(content);
          const lowerContent = normalizedContent.toLowerCase();

          const findMatchingText = (searchText: string): { matched: boolean } => {
            if (!searchText || searchText.length < 5) return { matched: false };
            if (content.includes(searchText)) return { matched: true };
            const normalizedSearch = normalize(searchText);
            if (normalizedContent.includes(normalizedSearch)) return { matched: true };
            const lowerSearch = normalizedSearch.toLowerCase();
            if (lowerContent.includes(lowerSearch)) return { matched: true };
            return { matched: false };
          };

          redlines = rawRedlines
            .map((r, i) => {
              const originalText = String(r.originalText || r.original || r.text || '');
              const { matched } = findMatchingText(originalText);
              
              return {
                id: `rl-${Date.now()}-${i}`,
                type: 'modification' as const,
                originalText,
                newText: String(r.suggestedText || r.suggested || r.replacement || r.newText || ''),
                justification: String(r.justification || r.reason || r.explanation || ''),
                riskLevel: (['low', 'medium', 'high'].includes(String(r.riskLevel || '').toLowerCase()) 
                  ? String(r.riskLevel).toLowerCase() as 'low' | 'medium' | 'high'
                  : 'medium'),
                category: String(r.category || r.type || 'general'),
                ruleViolated: String(r.ruleViolated || r.ruleName || ''),
                startIndex: 0,
                endIndex: 0,
                _matched: matched,
              };
            })
            .filter(r => r.originalText)
            .map(({ _matched, ...rest }) => rest);
        }

        setContractRedlines(contractId, redlines, riskScore);
        setSelectedContract(prev => {
          if (prev?.id === contractId) {
            return { ...prev, redlines, riskScore, status: 'reviewed' as const };
          }
          return prev;
        });
        
        if (redlines.length > 0) {
          toast.success(`Found ${redlines.length} issues.`);
        } else {
          toast.info('Analysis complete. No issues detected.');
        }
      } else {
        toast.error('No response from AI. Please try again.');
      }
    } catch (error) {
      const message = error instanceof AIError ? error.message : 'Failed to analyze contract.';
      toast.error(message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // No contract selected - show upload UI
  if (!selectedContract) {
    return (
      <div className="h-full overflow-auto p-6 space-y-6">
        {/* Stats */}
        <div>
          <h3 className="text-sm font-medium text-[var(--foreground-secondary)] mb-3">Overview</h3>
          <div className="grid grid-cols-3 gap-3">
            <StatCard
              icon={<FileText size={18} weight="duotone" />}
              label="Total"
              value={stats.total}
              color="gray"
            />
            <StatCard
              icon={<CheckCircle size={18} weight="duotone" />}
              label="Analyzed"
              value={stats.analyzed}
              color="success"
            />
            <StatCard
              icon={<WarningCircle size={18} weight="duotone" />}
              label="High Risk"
              value={stats.highRisk}
              color="error"
            />
          </div>
        </div>

        {/* Upload Area */}
        <div>
          <h3 className="text-sm font-medium text-[var(--foreground-secondary)] mb-3">Upload Contract</h3>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept=".txt,.md,.doc,.docx,.pdf"
            className="hidden"
          />
          
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-[var(--gray-200)] rounded-xl p-6 text-center hover:border-[var(--kpmg-blue)] hover:bg-[var(--kpmg-blue-50)] transition-all cursor-pointer"
          >
            <Upload size={32} className="mx-auto mb-2 text-[var(--foreground-secondary)]" />
            <p className="text-sm font-medium text-[var(--foreground)]">Upload Contract</p>
            <p className="text-xs text-[var(--foreground-secondary)]">.txt, .md, .doc, .docx, .pdf</p>
          </div>

          <button
            onClick={() => setShowPasteModal(true)}
            className="w-full mt-3 flex items-center justify-center gap-2 p-3 rounded-xl bg-[var(--gray-50)] hover:bg-[var(--gray-100)] text-sm text-[var(--foreground-secondary)] transition-colors"
          >
            <ClipboardText size={16} />
            Or paste contract text
          </button>
        </div>

        {/* Recent Contracts */}
        {contracts.length > 0 && (
          <div>
            <h3 className="text-sm font-medium text-[var(--foreground-secondary)] mb-3">Recent Contracts</h3>
            <div className="space-y-2">
              {contracts.slice(0, 5).map((contract) => (
                <motion.button
                  key={contract.id}
                  whileHover={{ x: 4 }}
                  onClick={() => setSelectedContract(contract)}
                  className="w-full p-3 rounded-xl bg-white border border-[var(--gray-100)] text-left hover:border-[var(--kpmg-blue-200)] transition-colors"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-[var(--foreground)] line-clamp-1">
                      {contract.name}
                    </span>
                    <RiskBadge score={contract.riskScore} />
                  </div>
                  <p className="text-xs text-[var(--foreground-secondary)]">
                    {contract.redlines.length} issues found
                  </p>
                </motion.button>
              ))}
            </div>
          </div>
        )}

        {/* Config Button */}
        <button
          onClick={() => setShowConfig(true)}
          className="w-full flex items-center justify-between p-3 rounded-xl bg-[var(--gray-50)] text-sm transition-colors hover:bg-[var(--gray-100)]"
        >
          <div className="flex items-center gap-2">
            <Gear size={16} className="text-[var(--foreground-secondary)]" />
            <span className="text-[var(--foreground)]">Analysis Settings</span>
          </div>
          <ArrowRight size={16} className="text-[var(--gray-400)]" />
        </button>

        {/* Loading Overlay */}
        {(isUploading || isAnalyzing) && (
          <LoadingOverlay message={isAnalyzing ? 'Analyzing contract...' : 'Uploading...'} />
        )}

        {/* Paste Modal */}
        <AnimatePresence>
          {showPasteModal && (
            <PasteModal
              text={pasteText}
              name={pasteName}
              onTextChange={setPasteText}
              onNameChange={setPasteName}
              onSubmit={handlePasteContract}
              onClose={() => setShowPasteModal(false)}
              isLoading={isUploading}
            />
          )}
        </AnimatePresence>

        {/* Config Modal */}
        <AnimatePresence>
          {showConfig && (
            <ConfigModal
              config={config}
              onAggressivenessChange={setAggressiveness}
              onRiskToleranceChange={setRiskTolerance}
              onToggleFocusArea={toggleFocusArea}
              onReset={resetConfig}
              onClose={() => setShowConfig(false)}
            />
          )}
        </AnimatePresence>
      </div>
    );
  }

  // Contract selected - show document with issues
  return (
    <div className="h-full flex flex-col">
      {/* Contract Header */}
      <div className="flex-shrink-0 p-3 border-b border-[var(--gray-100)] flex items-center justify-between bg-white">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSelectedContract(null)}
            className="p-1.5 rounded-lg hover:bg-[var(--gray-100)] text-[var(--foreground-secondary)] transition-colors"
          >
            <X size={16} />
          </button>
          <div>
            <h3 className="text-sm font-medium text-[var(--foreground)]">{selectedContract.name}</h3>
            <div className="flex items-center gap-2">
              <RiskBadge score={selectedContract.riskScore} />
              <span className="text-xs text-[var(--foreground-secondary)]">
                {selectedContract.redlines.length} issues
              </span>
            </div>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => analyzeContract(selectedContract.id, selectedContract.originalContent)}
          disabled={isAnalyzing}
        >
          {isAnalyzing ? 'Analyzing...' : 'Re-analyze'}
        </Button>
      </div>

      {/* Document + Issues Split */}
      <div className="flex-1 flex overflow-hidden">
        {/* Document */}
        <div className="flex-1 overflow-auto p-4">
          <ContractEditor
            content={selectedContract.redlinedContent || selectedContract.originalContent}
            redlines={selectedContract.redlines}
            documentName={selectedContract.name}
            selectedRedlineId={selectedRedlineId}
            onRedlineSelect={(id) => setSelectedRedlineId(id === selectedRedlineId ? null : id)}
          />
        </div>

        {/* Issues Panel */}
        {selectedContract.redlines.length > 0 && (
          <div className="w-72 border-l border-[var(--gray-100)] overflow-auto">
            <IssuesPanel
              redlines={selectedContract.redlines}
              selectedRedlineId={selectedRedlineId}
              onIssueClick={(redline) => setSelectedRedlineId(redline.id === selectedRedlineId ? null : redline.id)}
            />
          </div>
        )}
      </div>

      {/* Loading Overlay */}
      {isAnalyzing && (
        <LoadingOverlay message="Analyzing contract..." />
      )}
    </div>
  );
}

// Sub-components
function StatCard({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: number; color: 'gray' | 'success' | 'error' }) {
  const colors = {
    gray: { bg: 'bg-[var(--gray-100)]', text: 'text-[var(--foreground-secondary)]' },
    success: { bg: 'bg-[var(--semantic-success-light)]', text: 'text-[var(--semantic-success)]' },
    error: { bg: 'bg-[var(--semantic-error-light)]', text: 'text-[var(--semantic-error)]' },
  };

  return (
    <div className="bg-white rounded-xl p-3 border border-[var(--gray-100)]">
      <div className={`w-7 h-7 rounded-lg ${colors[color].bg} flex items-center justify-center ${colors[color].text} mb-2`}>
        {icon}
      </div>
      <p className="text-xl font-bold text-[var(--foreground)]">{value}</p>
      <p className="text-xs text-[var(--foreground-secondary)]">{label}</p>
    </div>
  );
}

function RiskBadge({ score }: { score: number }) {
  const level = score >= 70 ? 'high' : score >= 40 ? 'medium' : 'low';
  const colors = {
    high: 'bg-[var(--semantic-error-light)] text-[var(--semantic-error)]',
    medium: 'bg-[var(--semantic-warning-light)] text-[var(--semantic-warning)]',
    low: 'bg-[var(--semantic-success-light)] text-[var(--semantic-success)]',
  };

  return (
    <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full ${colors[level]}`}>
      {score}% risk
    </span>
  );
}

function PasteModal({ text, name, onTextChange, onNameChange, onSubmit, onClose, isLoading }: {
  text: string;
  name: string;
  onTextChange: (v: string) => void;
  onNameChange: (v: string) => void;
  onSubmit: () => void;
  onClose: () => void;
  isLoading: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-white rounded-2xl w-full max-w-lg max-h-[80vh] overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-4 border-b border-[var(--gray-100)] flex items-center justify-between">
          <h3 className="font-semibold">Paste Contract</h3>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-[var(--gray-100)]">
            <X size={16} />
          </button>
        </div>
        <div className="p-4 space-y-4">
          <input
            type="text"
            value={name}
            onChange={e => onNameChange(e.target.value)}
            placeholder="Contract name"
            className="w-full p-3 rounded-xl border border-[var(--gray-200)] focus:border-[var(--kpmg-blue)] focus:ring-2 focus:ring-[var(--kpmg-blue-100)] outline-none"
          />
          <textarea
            value={text}
            onChange={e => onTextChange(e.target.value)}
            placeholder="Paste contract text here..."
            rows={10}
            className="w-full p-3 rounded-xl border border-[var(--gray-200)] focus:border-[var(--kpmg-blue)] focus:ring-2 focus:ring-[var(--kpmg-blue-100)] outline-none resize-none"
          />
        </div>
        <div className="p-4 border-t border-[var(--gray-100)] flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button onClick={onSubmit} disabled={isLoading || !text.trim() || !name.trim()}>
            {isLoading ? 'Processing...' : 'Analyze Contract'}
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
}

type FocusAreaKey = 'liability' | 'ip' | 'paymentTerms' | 'termination' | 'confidentiality' | 'indemnification';

function ConfigModal({ config, onAggressivenessChange, onRiskToleranceChange, onToggleFocusArea, onReset, onClose }: {
  config: RedlinerConfig;
  onAggressivenessChange: (v: 'conservative' | 'moderate' | 'aggressive') => void;
  onRiskToleranceChange: (v: 'low' | 'medium' | 'high') => void;
  onToggleFocusArea: (area: FocusAreaKey) => void;
  onReset: () => void;
  onClose: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-white rounded-2xl w-full max-w-md overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-4 border-b border-[var(--gray-100)] flex items-center justify-between">
          <h3 className="font-semibold">Analysis Settings</h3>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-[var(--gray-100)]">
            <X size={16} />
          </button>
        </div>
        <div className="p-4 space-y-4 max-h-[60vh] overflow-auto">
          <div>
            <label className="text-sm font-medium text-[var(--foreground)] mb-2 block">Aggressiveness</label>
            <Select
              options={[
                { value: 'conservative', label: 'Conservative' },
                { value: 'moderate', label: 'Moderate' },
                { value: 'aggressive', label: 'Aggressive' },
              ]}
              value={config.aggressiveness}
              onChange={(e) => onAggressivenessChange(e.target.value as 'conservative' | 'moderate' | 'aggressive')}
            />
          </div>
          <div>
            <label className="text-sm font-medium text-[var(--foreground)] mb-2 block">Risk Tolerance</label>
            <Select
              options={[
                { value: 'low', label: 'Low' },
                { value: 'medium', label: 'Medium' },
                { value: 'high', label: 'High' },
              ]}
              value={config.riskTolerance}
              onChange={(e) => onRiskToleranceChange(e.target.value as 'low' | 'medium' | 'high')}
            />
          </div>
          <div>
            <label className="text-sm font-medium text-[var(--foreground)] mb-2 block">Focus Areas</label>
            <div className="space-y-2">
              {Object.entries(config.focusAreas).map(([area, enabled]) => (
                <Checkbox
                  key={area}
                  label={area.charAt(0).toUpperCase() + area.slice(1).replace(/([A-Z])/g, ' $1')}
                  checked={enabled}
                  onChange={() => onToggleFocusArea(area as FocusAreaKey)}
                />
              ))}
            </div>
          </div>
        </div>
        <div className="p-4 border-t border-[var(--gray-100)] flex justify-between">
          <Button variant="ghost" onClick={onReset}>Reset to Defaults</Button>
          <Button onClick={onClose}>Done</Button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// History panel for the drawer
export function RedlinerHistoryPanel() {
  const { contracts } = useRedlinerStore();

  if (contracts.length === 0) {
    return (
      <div className="p-4 text-center">
        <p className="text-sm text-[var(--foreground-secondary)]">No contracts yet</p>
        <p className="text-xs text-[var(--gray-400)] mt-1">
          Upload a contract to start analyzing
        </p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-[var(--gray-100)]">
      {contracts.map((contract) => (
        <div key={contract.id} className="p-3 hover:bg-[var(--gray-50)] transition-colors cursor-pointer">
          <div className="flex items-start justify-between gap-2 mb-1">
            <h4 className="text-sm font-medium text-[var(--foreground)] line-clamp-1">
              {contract.name}
            </h4>
            <RiskBadge score={contract.riskScore} />
          </div>
          <p className="text-xs text-[var(--foreground-secondary)]">
            {contract.redlines.length} issues found
          </p>
        </div>
      ))}
    </div>
  );
}
