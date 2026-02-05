'use client';

import { DraftContract } from '@/types';

interface RedlinerEmbedProps {
  mode: 'upload' | 'contract-list';
  data?: {
    contracts?: DraftContract[];
  };
  onAction?: (action: string, data?: unknown) => void;
}

export function RedlinerEmbed({ mode, data }: RedlinerEmbedProps) {
  if (mode === 'contract-list' && data?.contracts) {
    return (
      <div className="text-sm text-gray-500">
        {data.contracts.length} contracts
      </div>
    );
  }
  if (mode === 'upload') {
    return (
      <div className="text-sm text-gray-500">
        Upload area placeholder
      </div>
    );
  }
  return null;
}
