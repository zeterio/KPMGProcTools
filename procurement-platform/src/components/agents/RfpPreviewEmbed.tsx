'use client';

import { DraftRfp } from '@/types';

interface RfpPreviewEmbedProps {
  mode: 'list' | 'preview';
  data?: {
    rfps?: DraftRfp[];
  };
  onAction?: (action: string, data?: unknown) => void;
}

export function RfpPreviewEmbed({ mode, data }: RfpPreviewEmbedProps) {
  if (mode === 'list' && data?.rfps) {
    return (
      <div className="text-sm text-gray-500">
        {data.rfps.length} RFPs
      </div>
    );
  }
  return null;
}
