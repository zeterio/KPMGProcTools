'use client';

import { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, AlertTriangle, Info, CheckCircle, ArrowRight, BookOpen, FileText } from 'lucide-react';
import { Button } from '@/components/ui';
import { Redline } from '@/types';
import { cn } from '@/lib/utils';

interface DocumentViewerProps {
  content: string;
  redlines: Redline[];
  documentName?: string;
  onAcceptSuggestion?: (redlineId: string) => void;
  onDismissSuggestion?: (redlineId: string) => void;
}

interface ContentSegment {
  text: string;
  redline?: Redline;
  isHighlight: boolean;
}

export function DocumentViewer({
  content,
  redlines,
  documentName,
  onAcceptSuggestion,
  onDismissSuggestion,
}: DocumentViewerProps) {
  const [selectedRedline, setSelectedRedline] = useState<Redline | null>(null);
  const [popoverPosition, setPopoverPosition] = useState<{ top: number; left: number } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Build content segments with highlights
  const segments = useMemo((): ContentSegment[] => {
    if (!content) return [];
    if (redlines.length === 0) return [{ text: content, isHighlight: false }];

    // Normalize function for fuzzy matching
    const normalize = (s: string) => s.replace(/\s+/g, ' ').trim().toLowerCase();
    const normalizedContent = normalize(content);

    // Find positions for each redline
    const matches: { start: number; end: number; redline: Redline }[] = [];

    for (const redline of redlines) {
      const normalizedSearch = normalize(redline.originalText);
      const normalizedIndex = normalizedContent.indexOf(normalizedSearch);
      
      if (normalizedIndex === -1) continue;

      // Map normalized index back to original position
      let origStart = 0;
      let normCount = 0;
      let inWhitespace = false;
      
      for (let i = 0; i < content.length && normCount < normalizedIndex; i++) {
        if (/\s/.test(content[i])) {
          if (!inWhitespace) {
            normCount++;
            inWhitespace = true;
          }
        } else {
          normCount++;
          inWhitespace = false;
        }
        origStart = i + 1;
      }

      // Find the actual matching substring in original content
      // Try to find the best match starting from origStart
      let bestMatch = '';
      let bestStart = origStart;
      
      // Search around the estimated position
      for (let searchStart = Math.max(0, origStart - 50); searchStart < Math.min(content.length, origStart + 50); searchStart++) {
        for (let len = redline.originalText.length - 10; len <= redline.originalText.length + 10; len++) {
          if (len <= 0 || searchStart + len > content.length) continue;
          const candidate = content.slice(searchStart, searchStart + len);
          if (normalize(candidate) === normalizedSearch) {
            if (candidate.length > bestMatch.length || bestMatch === '') {
              bestMatch = candidate;
              bestStart = searchStart;
            }
          }
        }
      }

      if (bestMatch) {
        matches.push({
          start: bestStart,
          end: bestStart + bestMatch.length,
          redline: { ...redline, originalText: bestMatch },
        });
      }
    }

    if (matches.length === 0) return [{ text: content, isHighlight: false }];

    // Sort by position and remove overlaps
    matches.sort((a, b) => a.start - b.start);
    const nonOverlapping: typeof matches = [];
    for (const match of matches) {
      const last = nonOverlapping[nonOverlapping.length - 1];
      if (!last || match.start >= last.end) {
        nonOverlapping.push(match);
      }
    }

    // Build segments
    const result: ContentSegment[] = [];
    let lastEnd = 0;

    for (const match of nonOverlapping) {
      if (match.start > lastEnd) {
        result.push({ text: content.slice(lastEnd, match.start), isHighlight: false });
      }
      result.push({ text: match.redline.originalText, redline: match.redline, isHighlight: true });
      lastEnd = match.end;
    }

    if (lastEnd < content.length) {
      result.push({ text: content.slice(lastEnd), isHighlight: false });
    }

    return result;
  }, [content, redlines]);

  const handleHighlightClick = useCallback((e: React.MouseEvent, redline: Redline) => {
    const rect = (e.target as HTMLElement).getBoundingClientRect();
    const containerRect = containerRef.current?.getBoundingClientRect();
    
    if (containerRect) {
      setPopoverPosition({
        top: rect.bottom - containerRect.top + 12,
        left: Math.min(Math.max(rect.left - containerRect.left - 140, 16), containerRect.width - 360),
      });
    }
    
    setSelectedRedline(redline);
  }, []);

  const handleClosePopover = useCallback(() => {
    setSelectedRedline(null);
    setPopoverPosition(null);
  }, []);

  const handleAccept = useCallback(() => {
    if (selectedRedline && onAcceptSuggestion) {
      onAcceptSuggestion(selectedRedline.id);
    }
    handleClosePopover();
  }, [selectedRedline, onAcceptSuggestion, handleClosePopover]);

  const handleDismiss = useCallback(() => {
    if (selectedRedline && onDismissSuggestion) {
      onDismissSuggestion(selectedRedline.id);
    }
    handleClosePopover();
  }, [selectedRedline, onDismissSuggestion, handleClosePopover]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (selectedRedline && containerRef.current && !containerRef.current.contains(e.target as Node)) {
        handleClosePopover();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [selectedRedline, handleClosePopover]);

  const getHighlightClasses = (riskLevel: string) => {
    switch (riskLevel) {
      case 'high': return 'bg-red-200 hover:bg-red-300 border-b-2 border-red-500 decoration-red-500';
      case 'medium': return 'bg-amber-200 hover:bg-amber-300 border-b-2 border-amber-500 decoration-amber-500';
      default: return 'bg-gray-200 hover:bg-gray-300 border-b-2 border-gray-400 decoration-gray-400';
    }
  };

  const getRiskIcon = (level: string) => {
    switch (level) {
      case 'high': return <AlertTriangle className="w-4 h-4 text-red-500" />;
      case 'medium': return <Info className="w-4 h-4 text-amber-500" />;
      default: return <CheckCircle className="w-4 h-4 text-gray-400" />;
    }
  };

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'high': return 'text-red-600 bg-red-50 border-red-200';
      case 'medium': return 'text-amber-600 bg-amber-50 border-amber-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  // Render text with proper formatting (convert markdown-style to styled elements)
  const renderFormattedText = (text: string) => {
    // Split into lines and process
    const lines = text.split('\n');
    const elements: React.ReactNode[] = [];
    
    lines.forEach((line, lineIndex) => {
      const trimmed = line.trim();
      
      // Heading 2 (## )
      if (trimmed.startsWith('## ')) {
        elements.push(
          <h2 key={lineIndex} className="text-lg font-bold text-gray-900 mt-8 mb-4 uppercase tracking-wide">
            {trimmed.slice(3)}
          </h2>
        );
      }
      // Heading 3 (### )
      else if (trimmed.startsWith('### ')) {
        elements.push(
          <h3 key={lineIndex} className="text-base font-semibold text-gray-800 mt-6 mb-3">
            {trimmed.slice(4)}
          </h3>
        );
      }
      // Bullet point
      else if (trimmed.startsWith('- ') || trimmed.startsWith('• ')) {
        elements.push(
          <div key={lineIndex} className="flex gap-2 ml-4 mb-2">
            <span className="text-gray-400">•</span>
            <span className="text-[15px] leading-7 text-gray-700">{renderInlineFormatting(trimmed.slice(2))}</span>
          </div>
        );
      }
      // Numbered item
      else if (/^\d+\.\s/.test(trimmed)) {
        const match = trimmed.match(/^(\d+\.)\s(.*)$/);
        if (match) {
          elements.push(
            <div key={lineIndex} className="flex gap-2 ml-4 mb-2">
              <span className="text-gray-500 font-medium min-w-[24px]">{match[1]}</span>
              <span className="text-[15px] leading-7 text-gray-700">{renderInlineFormatting(match[2])}</span>
            </div>
          );
        }
      }
      // Empty line = paragraph break
      else if (trimmed === '') {
        elements.push(<div key={lineIndex} className="h-4" />);
      }
      // Regular paragraph
      else {
        elements.push(
          <p key={lineIndex} className="text-[15px] leading-7 text-gray-700 mb-2 text-justify">
            {renderInlineFormatting(line)}
          </p>
        );
      }
    });
    
    return elements;
  };

  // Handle **bold** text
  const renderInlineFormatting = (text: string) => {
    const parts = text.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i} className="font-semibold text-gray-900">{part.slice(2, -2)}</strong>;
      }
      return part;
    });
  };

  if (!content) {
    return (
      <div className="flex items-center justify-center h-full text-gray-400 bg-gray-50">
        <div className="text-center">
          <FileText className="w-16 h-16 mx-auto mb-4 opacity-30" />
          <p className="text-lg">No document loaded</p>
          <p className="text-sm mt-1">Upload a PDF or paste contract text</p>
        </div>
      </div>
    );
  }

  const highlightCount = redlines.length;
  const highCount = redlines.filter(r => r.riskLevel === 'high').length;
  const mediumCount = redlines.filter(r => r.riskLevel === 'medium').length;
  const lowCount = redlines.filter(r => r.riskLevel === 'low').length;

  return (
    <div ref={containerRef} className="relative h-full bg-gray-100">
      {/* Document Editor Chrome */}
      <div className="h-full flex flex-col">
        {/* Toolbar */}
        <div className="flex-shrink-0 bg-white border-b border-gray-200 px-4 py-2 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <FileText className="w-5 h-5 text-gray-400" />
            <span className="font-medium text-gray-700 text-sm">{documentName || 'Contract Document'}</span>
          </div>
          {highlightCount > 0 && (
            <div className="flex items-center gap-4 text-xs">
              <span className="text-gray-500 font-medium">{highlightCount} issues found</span>
              <div className="flex items-center gap-3">
                {highCount > 0 && (
                  <span className="flex items-center gap-1 text-red-600">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                    {highCount} high
                  </span>
                )}
                {mediumCount > 0 && (
                  <span className="flex items-center gap-1 text-amber-600">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                    {mediumCount} medium
                  </span>
                )}
                {lowCount > 0 && (
                  <span className="flex items-center gap-1 text-gray-600">
                    <span className="w-2.5 h-2.5 rounded-full bg-gray-400" />
                    {lowCount} low
                  </span>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Document Canvas */}
        <div className="flex-1 overflow-y-auto py-8 px-4">
          <div className="max-w-[816px] mx-auto">
            {/* Paper */}
            <div className="bg-white shadow-lg rounded-sm border border-gray-200 min-h-[1056px]">
              <div className="px-16 py-12">
                {/* Render segments with highlights */}
                {segments.map((segment, index) => {
                  if (!segment.isHighlight) {
                    return <span key={index}>{renderFormattedText(segment.text)}</span>;
                  }

                  return (
                    <mark
                      key={index}
                      className={cn(
                        'cursor-pointer rounded-sm px-1 -mx-0.5 transition-all inline',
                        getHighlightClasses(segment.redline?.riskLevel || 'low'),
                        selectedRedline?.id === segment.redline?.id && 'ring-2 ring-offset-1 ring-gray-600'
                      )}
                      onClick={(e) => segment.redline && handleHighlightClick(e, segment.redline)}
                      title={`${segment.redline?.riskLevel} risk - Click to view suggestion`}
                    >
                      {segment.text}
                    </mark>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Suggestion Popover */}
      <AnimatePresence>
        {selectedRedline && popoverPosition && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.15 }}
            className="absolute z-50 w-[380px] bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden"
            style={{ top: popoverPosition.top, left: popoverPosition.left }}
          >
            {/* Header */}
            <div className={cn('px-4 py-3 border-b flex items-center justify-between', getRiskColor(selectedRedline.riskLevel))}>
              <div className="flex items-center gap-2">
                {getRiskIcon(selectedRedline.riskLevel)}
                <span className="font-semibold text-sm capitalize">{selectedRedline.riskLevel} Risk Issue</span>
              </div>
              <button onClick={handleClosePopover} className="text-gray-400 hover:text-gray-600 p-1 hover:bg-white/50 rounded">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Rule Badge */}
            {selectedRedline.ruleViolated && (
              <div className="px-4 py-2.5 bg-blue-50 border-b border-blue-100">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-blue-600" />
                  <span className="text-sm font-semibold text-blue-800">
                    Rule Violated: {selectedRedline.ruleViolated}
                  </span>
                </div>
              </div>
            )}

            {/* Content */}
            <div className="p-4 space-y-4 max-h-[350px] overflow-y-auto">
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Contract Says:</p>
                <p className="text-sm text-red-800 bg-red-50 p-3 rounded-lg border border-red-200 line-through decoration-red-400">
                  {selectedRedline.originalText}
                </p>
              </div>

              <div className="flex justify-center py-1">
                <ArrowRight className="w-5 h-5 text-gray-300" />
              </div>

              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Should Say:</p>
                <p className="text-sm text-green-800 bg-green-50 p-3 rounded-lg border border-green-200 font-medium">
                  {selectedRedline.newText}
                </p>
              </div>

              <div className="pt-3 border-t border-gray-100">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">AI Reasoning:</p>
                <p className="text-sm text-gray-700 leading-relaxed">{selectedRedline.justification}</p>
              </div>
            </div>

            {/* Actions */}
            <div className="px-4 py-3 bg-gray-50 border-t border-gray-100 flex gap-3">
              <Button variant="ghost" size="sm" onClick={handleDismiss} className="flex-1">
                Dismiss
              </Button>
              <Button size="sm" onClick={handleAccept} className="flex-1 bg-green-600 hover:bg-green-700 text-white">
                <Check className="w-4 h-4 mr-1.5" />
                Accept Change
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
