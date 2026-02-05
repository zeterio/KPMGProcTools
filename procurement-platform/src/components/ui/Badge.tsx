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

// Premium badge variants with subtle colors and borders
const variantStyles: Record<BadgeVariant, string> = {
  default: 'bg-[#F3F4F6] text-[#374151] border border-[#E5E7EB]',
  primary: 'bg-[#00338D] text-white',
  secondary: 'bg-[#F0F4FA] text-[#00338D] border border-[#C7D7EE]',
  success: 'bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0]',
  warning: 'bg-[#FFFBEB] text-[#92400E] border border-[#FDE68A]',
  error: 'bg-[#FEF2F2] text-[#991B1B] border border-[#FECACA]',
  info: 'bg-[#F0F4FA] text-[#00338D] border border-[#C7D7EE]',
  outline: 'bg-transparent border border-[#D1D5DB] text-[#4B5563]',
};

const sizeStyles: Record<BadgeSize, string> = {
  sm: 'px-2 py-[3px] text-[11px]',
  md: 'px-2.5 py-[3px] text-[12px]',
  lg: 'px-3 py-1 text-[13px]',
};

const dotColors: Record<BadgeVariant, string> = {
  default: 'bg-[#9CA3AF]',
  primary: 'bg-white',
  secondary: 'bg-[#00338D]',
  success: 'bg-[#10B981]',
  warning: 'bg-[#F59E0B]',
  error: 'bg-[#EF4444]',
  info: 'bg-[#00338D]',
  outline: 'bg-[#6B7280]',
};

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = 'default', size = 'md', dot = false, children, ...props }, ref) => {
    return (
      <span
        ref={ref}
        className={cn(
          'inline-flex items-center font-semibold rounded-md tracking-[0.02em]',
          variantStyles[variant],
          sizeStyles[size],
          className
        )}
        {...props}
      >
        {dot && (
          <span
            className={cn(
              'w-[6px] h-[6px] rounded-full mr-1.5 flex-shrink-0',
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
