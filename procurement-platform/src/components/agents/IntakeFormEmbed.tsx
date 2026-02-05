'use client';

import { IntakeRequest } from '@/types';

interface IntakeFormEmbedProps {
  mode: 'request-list' | 'form';
  data?: {
    requests?: IntakeRequest[];
  };
  onAction?: (action: string, data?: unknown) => void;
}

export function IntakeFormEmbed({ mode, data }: IntakeFormEmbedProps) {
  if (mode === 'request-list' && data?.requests) {
    return (
      <div className="text-sm text-gray-500">
        {data.requests.length} requests
      </div>
    );
  }
  return null;
}
