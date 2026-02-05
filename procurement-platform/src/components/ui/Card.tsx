'use client';

import { forwardRef, HTMLAttributes } from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import { cn } from '@/lib/utils';
import { cardInteractive } from '@/lib/design-system';

type CardVariant = 'default' | 'elevated' | 'outlined' | 'interactive' | 'glass' | 'accent' | 'metric';
type CardPadding = 'none' | 'sm' | 'md' | 'lg';
type AccentColor = 'blue' | 'teal' | 'violet' | 'magenta' | 'none';

interface BaseCardProps {
  variant?: CardVariant;
  padding?: CardPadding;
  accentColor?: AccentColor;
}

type CardProps = BaseCardProps & Omit<HTMLAttributes<HTMLDivElement>, 'onAnimationStart' | 'onDragStart' | 'onDragEnd' | 'onDrag'>;

// Premium solid card variants with multi-layered shadows
const variants: Record<string, string> = {
  default: [
    'bg-white',
    'border border-[rgba(0,51,141,0.06)]',
    'shadow-[0_0_0_1px_rgba(0,51,141,0.02),0_1px_2px_rgba(0,0,0,0.02),0_4px_8px_rgba(0,51,141,0.04),0_12px_24px_rgba(0,51,141,0.06)]',
  ].join(' '),
  elevated: [
    'bg-white',
    'border border-[rgba(0,51,141,0.06)]',
    'shadow-[0_0_0_1px_rgba(0,51,141,0.02),0_2px_4px_rgba(0,0,0,0.02),0_8px_16px_rgba(0,51,141,0.06),0_24px_48px_rgba(0,51,141,0.08)]',
  ].join(' '),
  outlined: [
    'bg-white',
    'border border-gray-200',
    'shadow-none',
  ].join(' '),
  interactive: [
    'bg-white',
    'border border-[rgba(0,51,141,0.06)]',
    'cursor-pointer',
    'shadow-[0_0_0_1px_rgba(0,51,141,0.02),0_1px_2px_rgba(0,0,0,0.02),0_4px_8px_rgba(0,51,141,0.04),0_12px_24px_rgba(0,51,141,0.06)]',
  ].join(' '),
  glass: [
    'bg-white',
    'border border-[rgba(0,51,141,0.06)]',
    'shadow-[0_0_0_1px_rgba(0,51,141,0.02),0_1px_2px_rgba(0,0,0,0.02),0_4px_8px_rgba(0,51,141,0.04),0_12px_24px_rgba(0,51,141,0.06)]',
  ].join(' '),
  accent: [
    'bg-white',
    'border border-[rgba(0,51,141,0.08)]',
    'shadow-[0_0_0_1px_rgba(0,51,141,0.02),0_2px_4px_rgba(0,0,0,0.02),0_8px_16px_rgba(0,51,141,0.06),0_20px_40px_rgba(0,51,141,0.08)]',
  ].join(' '),
  metric: [
    'bg-white',
    'border border-[rgba(0,51,141,0.06)]',
    'shadow-[0_0_0_1px_rgba(0,51,141,0.02),0_1px_2px_rgba(0,0,0,0.02),0_4px_8px_rgba(0,51,141,0.04),0_12px_24px_rgba(0,51,141,0.06)]',
    'overflow-hidden',
  ].join(' '),
};

const accentColors: Record<AccentColor, string> = {
  blue: 'before:bg-[#00338D]',
  teal: 'before:bg-[#00A3A1]',
  violet: 'before:bg-[#483698]',
  magenta: 'before:bg-[#7D2248]',
  none: '',
};

const paddingStyles: Record<string, string> = {
  none: '',
  sm: 'p-4',
  md: 'p-5',
  lg: 'p-6',
};

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant = 'default', padding = 'md', accentColor = 'none', children, ...props }, ref) => {
    const isInteractive = variant === 'interactive';
    const isMetric = variant === 'metric';
    const hasAccent = accentColor !== 'none' || isMetric;
    
    const accentClasses = hasAccent ? cn(
      'relative',
      'before:absolute before:left-0 before:top-0 before:bottom-0 before:w-1',
      accentColor !== 'none' ? accentColors[accentColor] : accentColors['blue']
    ) : '';
    
    if (isInteractive) {
      return (
        <motion.div
          ref={ref}
          variants={cardInteractive}
          initial="initial"
          whileHover="hover"
          whileTap="tap"
          className={cn(
            'rounded-2xl',
            'transition-all duration-200 ease-out',
            'hover:border-[rgba(0,51,141,0.1)]',
            'hover:shadow-[0_0_0_1px_rgba(0,51,141,0.04),0_2px_4px_rgba(0,0,0,0.02),0_8px_16px_rgba(0,51,141,0.06),0_24px_48px_rgba(0,51,141,0.08)]',
            'hover:-translate-y-[1px]',
            variants[variant],
            paddingStyles[padding],
            accentClasses,
            className
          )}
          {...(props as HTMLMotionProps<'div'>)}
        >
          {children}
        </motion.div>
      );
    }

    return (
      <div
        ref={ref}
        className={cn(
          'rounded-2xl',
          variants[variant],
          paddingStyles[padding],
          accentClasses,
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';

// Card sub-components with refined styling
export const CardHeader = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('flex flex-col space-y-1', className)}
      {...props}
    />
  )
);
CardHeader.displayName = 'CardHeader';

export const CardTitle = forwardRef<HTMLHeadingElement, HTMLAttributes<HTMLHeadingElement>>(
  ({ className, ...props }, ref) => (
    <h3
      ref={ref}
      className={cn(
        'text-[17px] font-semibold text-[#111827] tracking-[-0.015em] leading-tight',
        className
      )}
      {...props}
    />
  )
);
CardTitle.displayName = 'CardTitle';

export const CardDescription = forwardRef<HTMLParagraphElement, HTMLAttributes<HTMLParagraphElement>>(
  ({ className, ...props }, ref) => (
    <p
      ref={ref}
      className={cn('text-sm text-[#6B7280] leading-relaxed', className)}
      {...props}
    />
  )
);
CardDescription.displayName = 'CardDescription';

export const CardContent = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn('', className)} {...props} />
  )
);
CardContent.displayName = 'CardContent';

export const CardFooter = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'flex items-center pt-4 mt-4 border-t border-gray-100',
        className
      )}
      {...props}
    />
  )
);
CardFooter.displayName = 'CardFooter';

// Metric value component for dashboard cards
export const CardMetric = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement> & { value: string | number; trend?: { value: string; positive?: boolean } }>(
  ({ className, value, trend, ...props }, ref) => (
    <div ref={ref} className={cn('', className)} {...props}>
      <p className="text-[36px] font-bold text-[#111827] tracking-[-0.03em] tabular-nums leading-none">
        {value}
      </p>
      {trend && (
        <p className={cn(
          'mt-2 text-[13px] font-medium flex items-center gap-1',
          trend.positive ? 'text-[#059669]' : 'text-[#DC2626]'
        )}>
          <span>{trend.positive ? '↑' : '↓'}</span>
          {trend.value}
        </p>
      )}
    </div>
  )
);
CardMetric.displayName = 'CardMetric';
