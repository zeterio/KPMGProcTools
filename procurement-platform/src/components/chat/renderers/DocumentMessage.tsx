'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, Info, CheckCircle } from 'lucide-react';
import { Redline } from '@/types';
import { Tooltip } from '@/components/ui';
import { cn } from '@/lib/utils';

interface DocumentMessageProps {
  content: string;
  redlines: Redline[];
}

export function DocumentMessage({ content, redlines }: DocumentMessageProps) {
  const [hoveredRedline, setHoveredRedline] = useState<string | null>(null);

  // Simple rendering - in production you'd use a more sophisticated approach
  const getRiskIcon = (level: Redline['riskLevel']) => {
    switch (level) {
      case 'high':
        return <AlertTriangle className="w-4 h-4 text-red-500" />;
      case 'medium':
        return <Info className="w-4 h-4 text-amber-500" />;
      case 'low':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
    }
  };

  const getRiskColor = (level: Redline['riskLevel']) => {
    switch (level) {
      case 'high':
        return 'border-red-200 bg-red-50';
      case 'medium':
        return 'border-amber-200 bg-amber-50';
      case 'low':
        return 'border-green-200 bg-green-50';
    }
  };

  if (redlines.length === 0) {
    return (
      <div className="space-y-4">
        <div className="prose prose-sm max-w-none">
          <pre className="whitespace-pre-wrap text-sm text-gray-700 font-sans bg-gray-50 p-4 rounded-lg">
            {content}
          </pre>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Summary stats */}
      <div className="flex items-center gap-4 text-sm">
        <span className="flex items-center gap-1.5 text-red-600">
          <AlertTriangle className="w-4 h-4" />
          {redlines.filter((r) => r.riskLevel === 'high').length} High Risk
        </span>
        <span className="flex items-center gap-1.5 text-amber-600">
          <Info className="w-4 h-4" />
          {redlines.filter((r) => r.riskLevel === 'medium').length} Medium
        </span>
        <span className="flex items-center gap-1.5 text-green-600">
          <CheckCircle className="w-4 h-4" />
          {redlines.filter((r) => r.riskLevel === 'low').length} Low
        </span>
      </div>

      {/* Redlines list */}
      <div className="space-y-3">
        {redlines.map((redline, index) => (
          <motion.div
            key={redline.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className={cn(
              'p-3 rounded-lg border-l-4',
              getRiskColor(redline.riskLevel),
              hoveredRedline === redline.id && 'ring-2 ring-kpmg-blue/20'
            )}
            onMouseEnter={() => setHoveredRedline(redline.id)}
            onMouseLeave={() => setHoveredRedline(null)}
          >
            <div className="flex items-start gap-3">
              {getRiskIcon(redline.riskLevel)}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-medium text-gray-500 uppercase">
                    {redline.category}
                  </span>
                  <span
                    className={cn(
                      'px-2 py-0.5 text-xs font-medium rounded-full',
                      redline.type === 'deletion' && 'bg-red-100 text-red-700',
                      redline.type === 'addition' && 'bg-green-100 text-green-700',
                      redline.type === 'modification' && 'bg-blue-100 text-blue-700'
                    )}
                  >
                    {redline.type}
                  </span>
                </div>

                {/* Original text */}
                <div className="mb-2">
                  <span className="text-xs text-gray-500">Original:</span>
                  <p className="text-sm text-gray-700 line-through decoration-red-400">
                    {redline.originalText}
                  </p>
                </div>

                {/* Suggested text */}
                <div className="mb-2">
                  <span className="text-xs text-gray-500">Suggested:</span>
                  <p className="text-sm text-gray-900 font-medium underline decoration-green-400 decoration-2">
                    {redline.newText}
                  </p>
                </div>

                {/* Justification */}
                <div className="mt-2 p-2 bg-white/50 rounded">
                  <p className="text-xs text-gray-600">
                    <span className="font-medium">Justification:</span>{' '}
                    {redline.justification}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
