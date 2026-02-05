'use client';

import { HTMLAttributes, forwardRef } from 'react';
import { cn } from '@/lib/utils';

type BadgeVariant = 
  | 'default' 
  | 'primary' 
  | 'secondary' 
  | 'success' 
  | 'warning' 
  | 'error' 
  | 'info'
  | 'outline';

type BadgeSize = 'sm' | 'md' | 'lg';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: BadgeSize;
  dot?: boolean;
}

// Apple-grade badge variants with KPMG blue theming
const variantStyles: Record<BadgeVariant, string> = {
  default: 'bg-gray-100 text-gray-700 ring-1 ring-gray-200/50',
  primary: 'bg-gradient-to-b from-kpmg-blue-600 to-kpmg-blue text-white shadow-sm',
  secondary: 'bg-kpmg-blue-50 text-kpmg-blue ring-1 ring-kpmg-blue-200/50',
  success: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/50',
  warning: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200/50',
  error: 'bg-red-50 text-red-700 ring-1 ring-red-200/50',
  info: 'bg-kpmg-blue-50 text-kpmg-blue-600 ring-1 ring-kpmg-blue-200/50',
  outline: 'bg-transparent border border-gray-300 text-gray-600',
};

const sizeStyles: Record<BadgeSize, string> = {
  sm: 'px-2 py-0.5 text-[11px]',
  md: 'px-2.5 py-0.5 text-xs',
  lg: 'px-3 py-1 text-sm',
};

const dotColors: Record<BadgeVariant, string> = {
  default: 'bg-gray-400',
  primary: 'bg-white',
  secondary: 'bg-kpmg-blue',
  success: 'bg-emerald-500',
  warning: 'bg-amber-500',
  error: 'bg-red-500',
  info: 'bg-kpmg-blue-500',
  outline: 'bg-gray-500',
};

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = 'default', size = 'md', dot = false, children, ...props }, ref) => {
    return (
      <span
        ref={ref}
        className={cn(
          'inline-flex items-center font-medium rounded-full tracking-wide',
          variantStyles[variant],
          sizeStyles[size],
          className
        )}
        {...props}
      >
        {dot && (
          <span
            className={cn(
              'w-1.5 h-1.5 rounded-full mr-1.5 flex-shrink-0',
              dotColors[variant]
            )}
          />
        )}
        {children}
      </span>
    );
  }
);

Badge.displayName = 'Badge';

// Status badge helper
interface StatusBadgeProps extends Omit<BadgeProps, 'variant'> {
  status: string;
}

const statusVariantMap: Record<string, BadgeVariant> = {
  // General
  pending: 'warning',
  'in-progress': 'info',
  'in-review': 'info',
  completed: 'success',
  approved: 'success',
  rejected: 'error',
  overdue: 'error',
  'at-risk': 'warning',
  draft: 'default',
  submitted: 'info',
  uploaded: 'default',
  analyzing: 'info',
  reviewed: 'success',
  published: 'success',
  review: 'warning',
  current: 'primary',
  // Priority
  low: 'success',
  medium: 'warning',
  high: 'warning',
  critical: 'error',
};

export const StatusBadge = forwardRef<HTMLSpanElement, StatusBadgeProps>(
  ({ status, size = 'sm', ...props }, ref) => {
    const variant = statusVariantMap[status] || 'default';
    const displayStatus = status.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
    
    return (
      <Badge ref={ref} variant={variant} size={size} dot {...props}>
        {displayStatus}
      </Badge>
    );
  }
);

StatusBadge.displayName = 'StatusBadge';
