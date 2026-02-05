'use client';

import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  FileEdit,
  Upload,
  FileText,
  AlertTriangle,
  CheckCircle,
  Info,
  Settings,
  Sparkles,
  Trash2,
  ClipboardPaste,
  X,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Plus,
} from 'lucide-react';
import { Shell, PageHeader } from '@/components/layout';
import {
  Card,
  Button,
  StatusBadge,
  Slider,
  Checkbox,
  Select,
  useToast,
} from '@/components/ui';
import { LoadingOverlay } from '@/components/ui/Spinner';
import { ContractEditor, IssuesPanel } from '@/components/contract';
import { useRedlinerStore } from '@/store';
import { callAI, AIError } from '@/lib/ai/useChat';
import { DraftContract, Redline } from '@/types';
import { cn, readFileAsText } from '@/lib/utils';

export default function ContractRedlinerPage() {
  const [showConfig, setShowConfig] = useState(false);
  const [showPasteModal, setShowPasteModal] = useState(false);
  const [pasteText, setPasteText] = useState('');
  const [pasteName, setPasteName] = useState('');
  const [selectedContract, setSelectedContract] = useState<DraftContract | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [sidebarExpanded, setSidebarExpanded] = useState(true);
  const [selectedRedlineId, setSelectedRedlineId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const toast = useToast();

  const {
    config,
    contracts,
    uploadContract,
    setContractRedlines,
    deleteContract,
    approveContract,
    setAggressiveness,
    toggleFocusArea,
    setRiskTolerance,
    resetConfig,
  } = useRedlinerStore();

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
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handlePasteSubmit = async () => {
    const text = pasteText.trim();
    if (!text) {
      toast.error('Please paste some contract text.');
      return;
    }
    
    const name = pasteName.trim() || `Contract ${new Date().toLocaleDateString()}`;
    const contract = uploadContract(name, text);
    setSelectedContract(contract);
    setShowPasteModal(false);
    setPasteText('');
    setPasteName('');
    toast.success('Contract added successfully');
    await analyzeContract(contract.id, text);
  };

  const analyzeContract = async (contractId: string, content: string) => {
    if (isAnalyzing) return;
    setIsAnalyzing(true);

    try {
      // Debug: Log clause library status
      console.log('[Redliner] === ANALYSIS START ===');
      console.log(`[Redliner] Clause library has ${config.clauseLibrary.length} rules`);
      if (config.clauseLibrary.length === 0) {
        console.warn('[Redliner] WARNING: Clause library is EMPTY! No rules to check against.');
        toast.error('No rules in clause library. Go to Settings to add rules.');
        setIsAnalyzing(false);
        return;
      }
      config.clauseLibrary.forEach((c, i) => {
        console.log(`[Redliner]   Rule ${i + 1}: [${c.category}] ${c.name}`);
      });

      const focusAreasList = Object.entries(config.focusAreas)
        .filter(([, enabled]) => enabled)
        .map(([area]) => area)
        .join(', ') || 'general contract terms';

      // Build clause library rules for the prompt
      const clauseRules = config.clauseLibrary
        .map(c => `- [${c.category}] ${c.name}: ${c.content}`)
        .join('\n');

      console.log(`[Redliner] Focus areas: ${focusAreasList}`);
      console.log(`[Redliner] Risk tolerance: ${config.riskTolerance}, Aggressiveness: ${config.aggressiveness}`);
      console.log(`[Redliner] Contract length: ${content.length} chars`);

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
5. Common violations to look for:
   - Payment terms different from Net 30 (e.g., 21 days, 45 days, 60 days)
   - Termination notice periods different from 30 days
   - Cure periods less than 30 days
   - Liability caps exceeding 100% of fees
   - Missing IP ownership conditions
6. Be THOROUGH - it's better to flag more issues than miss important ones
7. Risk tolerance: ${config.riskTolerance}, Aggressiveness: ${config.aggressiveness}

Focus areas: ${focusAreasList}

CONTRACT TEXT TO ANALYZE:
${content}

Respond with JSON only:`,
        'redliner',
        { config: JSON.parse(JSON.stringify(config)) }
      );

      console.log('[Redliner] Raw AI response:', response);

      let redlines: Redline[] = [];
      let riskScore = 50;

      if (response) {
        riskScore = typeof response.riskScore === 'number' ? response.riskScore : 50;
        
        // Extract redlines array from response, handling various possible field names
        const possibleRedlines = response.redlines || response.suggestions || response.issues;
        const rawRedlines: Record<string, unknown>[] = Array.isArray(possibleRedlines) ? possibleRedlines : [];
        
        console.log(`[Redliner] AI returned ${rawRedlines.length} raw redlines`);
        
        if (rawRedlines.length === 0) {
          console.warn('[Redliner] WARNING: AI returned 0 redlines. This may indicate:');
          console.warn('[Redliner]   - Contract is fully compliant (unlikely)');
          console.warn('[Redliner]   - AI failed to analyze properly');
          console.warn('[Redliner]   - Response parsing issue');
        }
        
        if (rawRedlines.length > 0) {
          // Log each raw redline for debugging
          rawRedlines.forEach((r, i) => {
            console.log(`[Redliner] Raw redline ${i + 1}:`, {
              originalText: String(r.originalText || '').slice(0, 100),
              ruleViolated: r.ruleViolated,
              riskLevel: r.riskLevel,
            });
          });

          // Normalize whitespace for fuzzy matching
          const normalize = (s: string) => s.replace(/\s+/g, ' ').trim();
          const normalizedContent = normalize(content);
          const lowerContent = normalizedContent.toLowerCase();

          // Enhanced fuzzy matching function
          const findMatchingText = (searchText: string, index: number): { matched: boolean; foundText: string | null } => {
            if (!searchText || searchText.length < 5) {
              console.log(`[Redliner] Redline ${index + 1}: Text too short to match`);
              return { matched: false, foundText: null };
            }

            // Try exact match first
            if (content.includes(searchText)) {
              console.log(`[Redliner] Redline ${index + 1}: ✓ Exact match`);
              return { matched: true, foundText: searchText };
            }
            
            // Try normalized match
            const normalizedSearch = normalize(searchText);
            if (normalizedContent.includes(normalizedSearch)) {
              console.log(`[Redliner] Redline ${index + 1}: ✓ Normalized match`);
              return { matched: true, foundText: searchText };
            }
            
            // Try case-insensitive match
            const lowerSearch = normalizedSearch.toLowerCase();
            if (lowerContent.includes(lowerSearch)) {
              console.log(`[Redliner] Redline ${index + 1}: ✓ Case-insensitive match`);
              return { matched: true, foundText: searchText };
            }
            
            // Try matching first 40 chars (in case AI truncated or added text)
            const shortSearch = lowerSearch.slice(0, 40);
            if (shortSearch.length > 15 && lowerContent.includes(shortSearch)) {
              console.log(`[Redliner] Redline ${index + 1}: ✓ Partial match (first 40 chars)`);
              return { matched: true, foundText: searchText };
            }

            // Try matching last 40 chars
            const endSearch = lowerSearch.slice(-40);
            if (endSearch.length > 15 && lowerContent.includes(endSearch)) {
              console.log(`[Redliner] Redline ${index + 1}: ✓ Partial match (last 40 chars)`);
              return { matched: true, foundText: searchText };
            }

            // Try keyword-based matching - extract key phrases
            const keywords = lowerSearch
              .split(/\s+/)
              .filter(w => w.length > 4)
              .slice(0, 5);
            
            if (keywords.length >= 2) {
              const keywordPattern = keywords.join('.*?');
              const regex = new RegExp(keywordPattern, 'i');
              if (regex.test(lowerContent)) {
                console.log(`[Redliner] Redline ${index + 1}: ✓ Keyword match (${keywords.join(', ')})`);
                return { matched: true, foundText: searchText };
              }
            }
            
            console.log(`[Redliner] Redline ${index + 1}: ✗ NO MATCH for: "${searchText.slice(0, 60)}..."`);
            return { matched: false, foundText: null };
          };

          const allMapped = rawRedlines.map((r, i) => {
            const originalText = String(r.originalText || r.original || r.text || '');
            const { matched } = findMatchingText(originalText, i);
            
            return {
              id: `rl-${Date.now()}-${i}`,
              type: 'modification' as const,
              originalText: originalText,
              newText: String(r.suggestedText || r.suggested || r.replacement || r.newText || ''),
              justification: String(r.justification || r.reason || r.explanation || ''),
              riskLevel: (['low', 'medium', 'high'].includes(String(r.riskLevel || r.risk || '').toLowerCase()) 
                ? String(r.riskLevel || r.risk).toLowerCase() as 'low' | 'medium' | 'high'
                : 'medium'),
              category: String(r.category || r.type || 'general'),
              ruleViolated: String(r.ruleViolated || r.ruleName || ''),
              startIndex: 0,
              endIndex: 0,
              _matched: matched,
            };
          });

          const matchedCount = allMapped.filter(r => r._matched).length;
          const unmatchedCount = allMapped.length - matchedCount;
          
          console.log(`[Redliner] === MATCHING RESULTS ===`);
          console.log(`[Redliner] Matched: ${matchedCount}/${rawRedlines.length}`);
          console.log(`[Redliner] Unmatched: ${unmatchedCount}`);

          // Include ALL redlines, but mark unmatched ones
          // This ensures users see the AI's findings even if text matching fails
          redlines = allMapped
            .filter(r => r.originalText)
            .map(({ _matched, ...rest }) => rest);

          // If many didn't match, warn the user
          if (unmatchedCount > 0 && matchedCount === 0) {
            console.warn('[Redliner] WARNING: No redlines matched! Including all anyway for visibility.');
            toast.info(`Note: ${unmatchedCount} issues found but text matching may be imprecise.`);
          }
        }
      } else {
        console.error('[Redliner] ERROR: No response from AI');
        toast.error('No response from AI. Please try again.');
      }

      console.log(`[Redliner] === FINAL RESULTS ===`);
      console.log(`[Redliner] Total redlines to display: ${redlines.length}`);
      console.log(`[Redliner] Risk score: ${riskScore}`);

      setContractRedlines(contractId, redlines, riskScore);
      setSelectedContract(prev => {
        if (prev?.id === contractId) {
          return { ...prev, redlines, riskScore, status: 'reviewed' as const };
        }
        return prev;
      });
      
      if (redlines.length > 0) {
        toast.success(`Found ${redlines.length} issues. Click highlighted text to view.`);
      } else {
        toast.info('Analysis complete. No issues detected against your clause library rules.');
      }
    } catch (error) {
      console.error('[Redliner] Analysis error:', error);
      const message = error instanceof AIError ? error.message : 'Failed to analyze contract.';
      toast.error(message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleAcceptSuggestion = (redlineId: string) => {
    if (!selectedContract) return;
    
    const redline = selectedContract.redlines.find(r => r.id === redlineId);
    if (!redline) return;

    // Apply the suggestion to the contract content
    const newContent = selectedContract.originalContent.replace(
      redline.originalText,
      redline.newText
    );
    
    // Remove the redline from the list
    const newRedlines = selectedContract.redlines.filter(r => r.id !== redlineId);
    
    setSelectedContract({
      ...selectedContract,
      originalContent: newContent,
      redlines: newRedlines,
    });
    
    // Clear the selected redline
    setSelectedRedlineId(null);
    
    toast.success('Suggestion applied');
  };

  const handleDismissSuggestion = (redlineId: string) => {
    if (!selectedContract) return;
    
    const newRedlines = selectedContract.redlines.filter(r => r.id !== redlineId);
    setSelectedContract({
      ...selectedContract,
      redlines: newRedlines,
    });
    
    // Clear the selected redline
    setSelectedRedlineId(null);
    
    toast.info('Suggestion dismissed');
  };

  return (
    <Shell>
      <PageHeader
        title="Contract Redliner"
        description="AI-powered contract analysis with inline highlights"
        icon={<FileEdit className="w-6 h-6" />}
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowConfig(!showConfig)}
            >
              <Settings className="w-4 h-4 mr-1" />
              Settings
            </Button>
            <Button 
              size="sm" 
              onClick={() => fileInputRef.current?.click()}
              isLoading={isUploading}
              disabled={isAnalyzing}
            >
              <Upload className="w-4 h-4 mr-1" />
              Upload
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.txt"
              onChange={handleFileUpload}
              className="hidden"
            />
          </div>
        }
      />

      {/* New Layout: Compact Sidebar + Document + Issues Panel */}
      <div className="flex gap-6 h-[calc(100vh-180px)]">
        {/* Compact Collapsible Contract Sidebar */}
        <motion.div 
          className="flex-shrink-0 relative"
          animate={{ width: sidebarExpanded ? 240 : 64 }}
          transition={{ duration: 0.2, ease: 'easeInOut' }}
        >
          {/* Expand/Collapse Toggle */}
          <button
            onClick={() => setSidebarExpanded(!sidebarExpanded)}
            className="absolute -right-3 top-6 z-10 w-6 h-6 bg-white rounded-full shadow-md border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition-colors"
          >
            {sidebarExpanded ? (
              <ChevronLeft className="w-4 h-4 text-gray-500" />
            ) : (
              <ChevronRight className="w-4 h-4 text-gray-500" />
            )}
          </button>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-200/60 shadow-lg h-full overflow-hidden">
            {sidebarExpanded ? (
              /* Expanded Sidebar */
              <div className="h-full flex flex-col">
                <div className="p-5 border-b border-gray-100/80">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-gray-900 text-sm">Contracts</h3>
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="w-7 h-7 rounded-lg bg-kpmg-blue/10 hover:bg-kpmg-blue/20 flex items-center justify-center transition-colors"
                      title="Upload contract"
                    >
                      <Plus className="w-4 h-4 text-kpmg-blue" />
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">{contracts.length} uploaded</p>
                </div>
                <div className="flex-1 overflow-y-auto p-2">
                  {contracts.length === 0 ? (
                    <div className="p-4 text-center">
                      <div className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center mx-auto mb-3">
                        <FileText className="w-6 h-6 text-gray-400" />
                      </div>
                      <p className="text-xs text-gray-500">No contracts yet</p>
                      <button
                        onClick={() => setShowPasteModal(true)}
                        className="text-xs text-kpmg-blue hover:underline mt-2"
                      >
                        Paste text
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {contracts.map((contract) => (
                        <motion.div
                          key={contract.id}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          className={cn(
                            'p-3.5 rounded-xl cursor-pointer transition-all duration-150 group border-l-2',
                            selectedContract?.id === contract.id
                              ? 'bg-kpmg-blue/10 shadow-sm border-l-kpmg-blue'
                              : 'hover:bg-gray-50',
                            selectedContract?.id !== contract.id && contract.redlines.length > 0 
                              ? 'border-l-red-400' 
                              : selectedContract?.id !== contract.id ? 'border-l-transparent' : ''
                          )}
                          onClick={() => setSelectedContract(contract)}
                        >
                          <div className="flex items-center gap-3">
                            {/* Contract Avatar - Neutral */}
                            <div className="w-10 h-10 rounded-lg bg-gray-100 text-gray-600 flex items-center justify-center text-xs font-bold flex-shrink-0">
                              {contract.name.slice(0, 2).toUpperCase()}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-gray-900 text-xs truncate">
                                {contract.name.replace(/\.[^/.]+$/, '')}
                              </p>
                              <p className="text-[10px] text-gray-500 capitalize">{contract.status}</p>
                            </div>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteContract(contract.id);
                                if (selectedContract?.id === contract.id) {
                                  setSelectedContract(null);
                                }
                              }}
                              className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-100 rounded transition-all"
                            >
                              <Trash2 className="w-3.5 h-3.5 text-gray-400 hover:text-red-500" />
                            </button>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              /* Collapsed Sidebar - Icons Only */
              <div className="h-full flex flex-col items-center py-4 gap-2">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="w-10 h-10 rounded-xl bg-kpmg-blue/10 hover:bg-kpmg-blue/20 flex items-center justify-center transition-colors mb-2"
                  title="Upload contract"
                >
                  <Plus className="w-5 h-5 text-kpmg-blue" />
                </button>
                <div className="w-8 border-t border-gray-200 mb-2" />
                <div className="flex-1 overflow-y-auto w-full px-2 space-y-2">
                  {contracts.map((contract) => (
                    <button
                      key={contract.id}
                      onClick={() => setSelectedContract(contract)}
                      className={cn(
                        'w-10 h-10 rounded-xl flex items-center justify-center text-xs font-bold transition-all mx-auto bg-gray-100 text-gray-600',
                        selectedContract?.id === contract.id
                          ? 'ring-2 ring-kpmg-blue ring-offset-2'
                          : 'hover:scale-105',
                        contract.redlines.length > 0 && selectedContract?.id !== contract.id && 'ring-1 ring-red-300'
                      )}
                      title={contract.name}
                    >
                      {contract.name.slice(0, 2).toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </motion.div>

        {/* Main Document Area */}
        <div className="flex-1 min-w-0">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-200/60 shadow-lg h-full overflow-hidden relative">
            {isAnalyzing && <LoadingOverlay message="Analyzing contract..." />}
            
            {selectedContract ? (
              <div className="h-full flex flex-col">
                {/* Document Header - Simplified */}
                <div className="flex-shrink-0 px-5 py-3 border-b border-gray-100/80 flex items-center justify-between bg-white/50">
                  <div className="flex items-center gap-3">
                    <div>
                      <h3 className="font-semibold text-gray-900 text-sm">{selectedContract.name}</h3>
                      <StatusBadge status={selectedContract.status} />
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      isLoading={isAnalyzing}
                      onClick={() => analyzeContract(selectedContract.id, selectedContract.originalContent)}
                      className="text-xs"
                    >
                      <Sparkles className="w-3.5 h-3.5 mr-1" />
                      {selectedContract.status === 'uploaded' ? 'Analyze' : 'Re-analyze'}
                    </Button>
                    {selectedContract.status === 'reviewed' && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          approveContract(selectedContract.id);
                          setSelectedContract(prev => prev ? { ...prev, status: 'approved' as const } : null);
                          toast.success('Contract approved!');
                        }}
                        className="text-xs"
                      >
                        <CheckCircle className="w-3.5 h-3.5 mr-1" />
                        Approve
                      </Button>
                    )}
                  </div>
                </div>

                {/* Document Editor */}
                <div className="flex-1 overflow-hidden">
                  <ContractEditor
                    content={selectedContract.originalContent}
                    redlines={selectedContract.redlines}
                    documentName={selectedContract.name}
                    onContentChange={(newContent) => {
                      setSelectedContract(prev => prev ? { ...prev, originalContent: newContent } : null);
                    }}
                    onAcceptSuggestion={handleAcceptSuggestion}
                    onDismissSuggestion={handleDismissSuggestion}
                    selectedRedlineId={selectedRedlineId}
                    onRedlineSelect={setSelectedRedlineId}
                  />
                </div>
              </div>
            ) : (
              /* Empty State */
              <div className="flex flex-col items-center justify-center h-full text-center p-8">
                <div className="w-20 h-20 bg-gradient-to-br from-kpmg-blue/20 to-kpmg-purple/20 rounded-2xl flex items-center justify-center mb-5 shadow-lg">
                  <FileEdit className="w-10 h-10 text-kpmg-blue" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Add a Contract</h3>
                <p className="text-gray-500 max-w-md mb-6 text-sm">
                  Upload a PDF or Word document. Our AI will analyze it against your clause library and highlight any risks.
                </p>
                <div className="flex gap-3">
                  <Button 
                    variant="outline"
                    onClick={() => setShowPasteModal(true)}
                    disabled={isAnalyzing || isUploading}
                    className="rounded-xl"
                  >
                    <ClipboardPaste className="w-4 h-4 mr-2" />
                    Paste Text
                  </Button>
                  <Button 
                    onClick={() => fileInputRef.current?.click()}
                    isLoading={isUploading}
                    disabled={isAnalyzing}
                    className="rounded-xl"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Upload File
                  </Button>
                </div>
                <p className="text-xs text-gray-400 mt-4">Supports PDF, Word (.docx), and text files</p>
              </div>
            )}
          </div>
        </div>

        {/* Issues Panel - Only show when contract is selected */}
        {selectedContract && (
          <IssuesPanel 
            redlines={selectedContract.redlines}
            selectedRedlineId={selectedRedlineId}
            onIssueClick={(redline) => setSelectedRedlineId(redline.id || null)}
            onAcceptSuggestion={handleAcceptSuggestion}
            onDismissSuggestion={handleDismissSuggestion}
          />
        )}

        {/* Settings Panel - Slides in from right */}
        {showConfig && (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="w-[300px] flex-shrink-0"
          >
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-200/60 shadow-lg h-full overflow-hidden">
              <div className="p-4 border-b border-gray-100/80">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-gray-900 text-sm">Settings</h3>
                  <button 
                    onClick={() => setShowConfig(false)}
                    className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <X className="w-4 h-4 text-gray-500" />
                  </button>
                </div>
              </div>
              <div className="p-4 overflow-y-auto max-h-[calc(100%-60px)] space-y-5">
                <Slider
                  label="Aggressiveness"
                  value={config.aggressiveness === 'conservative' ? 0 : config.aggressiveness === 'moderate' ? 50 : 100}
                  min={0}
                  max={100}
                  onChange={(e) => {
                    const val = parseInt(e.target.value);
                    setAggressiveness(val < 33 ? 'conservative' : val < 66 ? 'moderate' : 'aggressive');
                  }}
                  labels={{ min: 'Conservative', max: 'Aggressive' }}
                  valueFormatter={(v) => v < 33 ? 'Conservative' : v < 66 ? 'Moderate' : 'Aggressive'}
                />
                <div>
                  <h4 className="text-xs font-medium text-gray-700 mb-2">Focus Areas</h4>
                  <div className="space-y-1.5">
                    {Object.entries(config.focusAreas).map(([key, enabled]) => (
                      <Checkbox
                        key={key}
                        label={key.replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase())}
                        checked={enabled}
                        onChange={() => toggleFocusArea(key as keyof typeof config.focusAreas)}
                      />
                    ))}
                  </div>
                </div>
                <Select
                  label="Risk Tolerance"
                  value={config.riskTolerance}
                  onChange={(e) => setRiskTolerance(e.target.value as 'low' | 'medium' | 'high')}
                  options={[
                    { value: 'low', label: 'Low - Flag everything' },
                    { value: 'medium', label: 'Medium - Balanced' },
                    { value: 'high', label: 'High - Critical only' },
                  ]}
                />

                {/* Active Rules */}
                <div className="pt-4 border-t border-gray-200">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-xs font-medium text-gray-700">
                      Rules ({config.clauseLibrary.length})
                    </h4>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => {
                          resetConfig();
                          toast.success('Rules reset to defaults');
                        }}
                        className="flex items-center gap-1 text-[10px] text-amber-600 hover:text-amber-700"
                      >
                        <RotateCcw className="w-3 h-3" />
                        Reset
                      </button>
                      <a href="/config" className="text-[10px] text-kpmg-blue hover:underline">
                        Manage
                      </a>
                    </div>
                  </div>
                  {config.clauseLibrary.length === 0 && (
                    <div className="p-2 bg-amber-50 border border-amber-200 rounded-lg mb-2">
                      <p className="text-[10px] text-amber-800 font-medium">
                        No rules configured! Click Reset to load defaults.
                      </p>
                    </div>
                  )}
                  <div className="space-y-1.5 max-h-[200px] overflow-y-auto">
                    {config.clauseLibrary.map((clause) => (
                      <div key={clause.id} className="p-2 bg-gray-50 rounded-lg text-[10px]">
                        <div className="font-medium text-gray-700">{clause.name}</div>
                        <div className="text-gray-500 mt-0.5 line-clamp-1">{clause.content}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Paste Modal */}
      {showPasteModal && (
        <div 
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={(e) => { if (e.target === e.currentTarget) setShowPasteModal(false); }}
        >
          <div className="w-full max-w-2xl bg-white rounded-xl shadow-xl">
            <div className="p-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">Paste Contract Text</h3>
              <Button variant="ghost" size="sm" onClick={() => setShowPasteModal(false)}>
                <X className="w-4 h-4" />
              </Button>
            </div>
            <div className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Contract Name (optional)</label>
                <input
                  type="text"
                  value={pasteName}
                  onChange={(e) => setPasteName(e.target.value)}
                  placeholder="e.g., Vendor Agreement 2024"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-kpmg-blue/20"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Contract Text</label>
                <textarea
                  value={pasteText}
                  onChange={(e) => setPasteText(e.target.value)}
                  placeholder="Paste your contract text here..."
                  rows={12}
                  className="w-full px-4 py-2.5 text-sm bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-kpmg-blue/20 resize-none"
                  autoFocus
                />
              </div>
            </div>
            <div className="p-4 border-t border-gray-100 flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setShowPasteModal(false)}>Cancel</Button>
              <Button onClick={handlePasteSubmit} disabled={!pasteText.trim()}>
                <Sparkles className="w-4 h-4 mr-1" />
                Analyze
              </Button>
            </div>
          </div>
        </div>
      )}
    </Shell>
  );
}
