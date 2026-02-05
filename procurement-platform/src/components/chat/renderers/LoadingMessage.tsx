'use client';

import { LoadingDots } from '@/components/ui/Spinner';

interface LoadingMessageProps {
  content?: string;
}

export function LoadingMessage({ content }: LoadingMessageProps) {
  return (
    <div className="flex items-center gap-3">
      <LoadingDots />
      {content && <span className="text-sm text-gray-500">{content}</span>}
    </div>
  );
}
