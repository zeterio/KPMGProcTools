'use client';

import { cn } from '@/lib/utils';

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeStyles = {
  sm: 'w-4 h-4 border-2',
  md: 'w-6 h-6 border-2',
  lg: 'w-8 h-8 border-[3px]',
};

export function Spinner({ size = 'md', className }: SpinnerProps) {
  return (
    <div
      className={cn(
        'animate-spin rounded-full',
        'border-kpmg-blue-300 border-t-kpmg-blue',
        sizeStyles[size],
        className
      )}
    />
  );
}

interface LoadingOverlayProps {
  message?: string;
}

export function LoadingOverlay({ message = 'Loading...' }: LoadingOverlayProps) {
  return (
    <div className={cn(
      'absolute inset-0 flex flex-col items-center justify-center z-10',
      'bg-white/90 backdrop-blur-md'
    )}>
      <div className={cn(
        'w-12 h-12 rounded-xl flex items-center justify-center mb-3',
        'bg-gradient-to-br from-kpmg-blue-100 to-kpmg-blue-50'
      )}>
        <Spinner size="md" />
      </div>
      <p className="text-sm text-gray-600 font-medium">{message}</p>
    </div>
  );
}

interface LoadingDotsProps {
  className?: string;
}

export function LoadingDots({ className }: LoadingDotsProps) {
  return (
    <div className={cn('flex items-center gap-1.5', className)}>
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className={cn(
            'w-1.5 h-1.5 rounded-full',
            'bg-kpmg-blue-400 animate-bounce'
          )}
          style={{ 
            animationDelay: `${i * 0.15}s`,
            animationDuration: '0.6s'
          }}
        />
      ))}
    </div>
  );
}
