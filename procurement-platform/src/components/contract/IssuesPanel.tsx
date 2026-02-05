'use client';

import { useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  AlertTriangle, 
  Info, 
  CheckCircle, 
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  Shield,
  BookOpen,
  ArrowDown,
  Check,
  X
} from 'lucide-react';
import { Redline } from '@/types';
import { cn } from '@/lib/utils';

interface IssuesPanelProps {
  redlines: Redline[];
  onIssueClick?: (redline: Redline) => void;
  selectedRedlineId?: string | null;
  onAcceptSuggestion?: (redlineId: string) => void;
  onDismissSuggestion?: (redlineId: string) => void;
}

export function IssuesPanel({ 
  redlines, 
  onIssueClick, 
  selectedRedlineId,
  onAcceptSuggestion,
  onDismissSuggestion 
}: IssuesPanelProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  
  const highCount = redlines.filter(r => r.riskLevel === 'high').length;
  const mediumCount = redlines.filter(r => r.riskLevel === 'medium').length;
  const lowCount = redlines.filter(r => r.riskLevel === 'low').length;
  const totalCount = redlines.length;

  // Scroll selected item into view when it changes
  useEffect(() => {
    if (selectedRedlineId && itemRefs.current.has(selectedRedlineId)) {
      const element = itemRefs.current.get(selectedRedlineId);
      element?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [selectedRedlineId]);

  const getRiskIcon = (level: string, size = 'w-4 h-4') => {
    switch (level) {
      case 'high': return <AlertTriangle className={cn(size, 'text-red-500')} />;
      case 'medium': return <Info className={cn(size, 'text-amber-500')} />;
      default: return <CheckCircle className={cn(size, 'text-gray-400')} />;
    }
  };

  const getRiskBorderColor = (level: string) => {
    switch (level) {
      case 'high': return 'border-l-red-500';
      case 'medium': return 'border-l-amber-500';
      default: return 'border-l-gray-400';
    }
  };

  const handleItemClick = (redline: Redline) => {
    // Toggle: if clicking the same item, deselect it; otherwise select new item
    if (selectedRedlineId === redline.id) {
      onIssueClick?.({ ...redline, id: '' } as Redline); // Signal to clear selection
    } else {
      onIssueClick?.(redline);
    }
  };

  if (totalCount === 0) {
    return (
      <div className="w-[320px] flex-shrink-0">
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-200/60 shadow-lg p-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center">
              <Shield className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">All Clear</h3>
              <p className="text-xs text-gray-500">No issues detected</p>
            </div>
          </div>
          <p className="text-sm text-gray-600">
            This contract appears to comply with your clause library standards.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-[340px] flex-shrink-0">
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-200/60 shadow-lg overflow-hidden h-full flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-gray-100/80 flex-shrink-0">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-gray-900">
              {totalCount} {totalCount === 1 ? 'Issue' : 'Issues'} Found
            </h3>
            <div className="flex items-center gap-2">
              {highCount > 0 && (
                <span className="flex items-center gap-1 text-xs text-red-600 bg-red-50 px-2 py-0.5 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                  {highCount}
                </span>
              )}
              {mediumCount > 0 && (
                <span className="flex items-center gap-1 text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  {mediumCount}
                </span>
              )}
              {lowCount > 0 && (
                <span className="flex items-center gap-1 text-xs text-gray-600 bg-gray-100 px-2 py-0.5 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-gray-400" />
                  {lowCount}
                </span>
              )}
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-1">Click an issue to view details and take action</p>
        </div>

        {/* Issues List */}
        <div 
          ref={listRef}
          className="flex-1 overflow-y-auto p-3 space-y-2"
        >
          {redlines.map((redline, index) => {
            const isSelected = selectedRedlineId === redline.id;
            
            return (
              <motion.div
                key={redline.id}
                ref={(el) => {
                  if (el) itemRefs.current.set(redline.id, el);
                }}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ 
                  layout: { type: 'spring', stiffness: 300, damping: 30 },
                  opacity: { duration: 0.2 },
                  y: { delay: index * 0.03 }
                }}
                className={cn(
                  'rounded-xl bg-white border border-gray-200/80 overflow-hidden transition-shadow duration-200',
                  'border-l-4',
                  getRiskBorderColor(redline.riskLevel),
                  isSelected ? 'shadow-lg ring-1 ring-gray-300' : 'shadow-sm hover:shadow-md'
                )}
              >
                {/* Collapsed Header - Always visible */}
                <button
                  onClick={() => handleItemClick(redline)}
                  className={cn(
                    'w-full text-left p-3 flex items-center gap-3 transition-colors',
                    isSelected ? 'bg-gray-50' : 'hover:bg-gray-50/50'
                  )}
                >
                  <div className="flex-shrink-0">
                    {getRiskIcon(redline.riskLevel)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">
                      {redline.ruleViolated || redline.category}
                    </p>
                    {!isSelected && (
                      <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">
                        {redline.originalText.slice(0, 50)}...
                      </p>
                    )}
                  </div>
                  <motion.div
                    animate={{ rotate: isSelected ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                    className="flex-shrink-0"
                  >
                    <ChevronDown className="w-4 h-4 text-gray-400" />
                  </motion.div>
                </button>

                {/* Expanded Content */}
                <AnimatePresence>
                  {isSelected && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ 
                        height: { type: 'spring', stiffness: 300, damping: 30 },
                        opacity: { duration: 0.15, delay: 0.05 }
                      }}
                      className="overflow-hidden"
                    >
                      <div className="px-3 pb-4 space-y-3">
                        {/* Divider */}
                        <div className="border-t border-gray-100" />
                        
                        {/* Rule Badge */}
                        {redline.ruleViolated && (
                          <div className="flex items-center gap-2 px-2 py-1.5 bg-blue-50 rounded-lg">
                            <BookOpen className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
                            <span className="text-xs font-medium text-blue-800 truncate">
                              Rule: {redline.ruleViolated}
                            </span>
                          </div>
                        )}

                        {/* Contract Says */}
                        <div>
                          <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                            Contract Says
                          </p>
                          <div className="text-xs text-red-800 bg-red-50 p-2.5 rounded-lg border border-red-100 line-through decoration-red-400/60">
                            {redline.originalText}
                          </div>
                        </div>

                        {/* Arrow */}
                        <div className="flex justify-center">
                          <ArrowDown className="w-4 h-4 text-gray-300" />
                        </div>

                        {/* Should Say */}
                        <div>
                          <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                            Should Say
                          </p>
                          <div className="text-xs text-green-800 bg-green-50 p-2.5 rounded-lg border border-green-100 font-medium">
                            {redline.newText}
                          </div>
                        </div>

                        {/* AI Reasoning */}
                        <div>
                          <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                            AI Reasoning
                          </p>
                          <p className="text-xs text-gray-600 leading-relaxed bg-gray-50 p-2.5 rounded-lg">
                            {redline.justification}
                          </p>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-2 pt-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onDismissSuggestion?.(redline.id);
                            }}
                            className="flex-1 px-3 py-2 text-xs font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-gray-300 transition-all duration-150 flex items-center justify-center gap-1.5"
                          >
                            <X className="w-3.5 h-3.5" />
                            Dismiss
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onAcceptSuggestion?.(redline.id);
                            }}
                            className="flex-1 px-3 py-2 text-xs font-medium text-white bg-gradient-to-r from-green-600 to-green-500 rounded-lg hover:from-green-700 hover:to-green-600 shadow-sm hover:shadow transition-all duration-150 flex items-center justify-center gap-1.5"
                          >
                            <Check className="w-3.5 h-3.5" />
                            Accept Change
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
