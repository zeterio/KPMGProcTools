'use client';

import { forwardRef, HTMLAttributes } from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import { cn } from '@/lib/utils';
import { cardHover, cardInteractive, easing, duration } from '@/lib/design-system';

type CardVariant = 'default' | 'elevated' | 'outlined' | 'interactive' | 'glass' | 'accent';
type CardPadding = 'none' | 'sm' | 'md' | 'lg';

interface BaseCardProps {
  variant?: CardVariant;
  padding?: CardPadding;
}

type CardProps = BaseCardProps & Omit<HTMLAttributes<HTMLDivElement>, 'onAnimationStart' | 'onDragStart' | 'onDragEnd' | 'onDrag'>;

// Modern glassmorphism card variants - clean, no colored borders
const variants: Record<string, string> = {
  default: [
    'bg-white/90',
    'backdrop-blur-sm',
    'border border-white/60',
    'shadow-[0_2px_8px_rgba(0,51,141,0.04),0_1px_2px_rgba(0,0,0,0.02)]',
  ].join(' '),
  elevated: [
    'bg-white/95',
    'backdrop-blur-sm',
    'border border-white/70',
    'shadow-[0_4px_16px_rgba(0,51,141,0.06),0_2px_4px_rgba(0,0,0,0.03)]',
  ].join(' '),
  outlined: [
    'bg-white/80',
    'backdrop-blur-sm',
    'border border-gray-200/80',
    'shadow-none',
  ].join(' '),
  interactive: [
    'bg-white/90',
    'backdrop-blur-sm',
    'border border-white/60',
    'cursor-pointer',
    'shadow-[0_2px_8px_rgba(0,51,141,0.04),0_1px_2px_rgba(0,0,0,0.02)]',
    'hover:bg-white hover:shadow-[0_8px_24px_rgba(0,51,141,0.08),0_2px_6px_rgba(0,0,0,0.03)]',
  ].join(' '),
  glass: [
    'bg-white/70',
    'backdrop-blur-[24px] backdrop-saturate-[180%]',
    'border border-white/60',
    'shadow-[0_4px_24px_rgba(0,51,141,0.06),0_1px_2px_rgba(0,0,0,0.04),inset_0_1px_0_rgba(255,255,255,0.9)]',
  ].join(' '),
  accent: [
    'bg-white/95',
    'backdrop-blur-sm',
    'border border-white/80',
    'shadow-[0_4px_20px_rgba(0,51,141,0.08),0_2px_4px_rgba(0,0,0,0.03)]',
  ].join(' '),
};

const paddingStyles: Record<string, string> = {
  none: '',
  sm: 'p-4',
  md: 'p-5',
  lg: 'p-6',
};

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant = 'default', padding = 'md', children, ...props }, ref) => {
    const isInteractive = variant === 'interactive';
    
    if (isInteractive) {
      return (
        <motion.div
          ref={ref}
          variants={cardInteractive}
          initial="initial"
          whileHover="hover"
          whileTap="tap"
          className={cn(
            'rounded-2xl transition-all',
            variants[variant],
            paddingStyles[padding],
            className
          )}
          style={{ 
            transitionDuration: '250ms',
            transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)'
          }}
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
        'text-[17px] font-semibold text-gray-900 tracking-[-0.01em] leading-tight',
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
      className={cn('text-sm text-gray-500 leading-relaxed', className)}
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
