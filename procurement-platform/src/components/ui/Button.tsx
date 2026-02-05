'use client';

import { forwardRef, ButtonHTMLAttributes } from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { buttonPress, easing, duration } from '@/lib/design-system';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onAnimationStart' | 'onDragStart' | 'onDragEnd' | 'onDrag'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

// Apple-grade button styles with subtle gradients and refined shadows
const variantStyles: Record<ButtonVariant, string> = {
  primary: [
    'bg-gradient-to-b from-kpmg-blue-600 to-kpmg-blue',
    'text-white',
    'shadow-[0_1px_2px_rgba(0,51,141,0.2),inset_0_1px_0_rgba(255,255,255,0.1)]',
    'hover:from-kpmg-blue-500 hover:to-kpmg-blue-600',
    'hover:shadow-[0_4px_12px_rgba(0,51,141,0.25),inset_0_1px_0_rgba(255,255,255,0.1)]',
    'active:from-kpmg-blue-800 active:to-kpmg-blue-900',
    'active:shadow-[0_1px_2px_rgba(0,51,141,0.2),inset_0_1px_3px_rgba(0,0,0,0.1)]',
  ].join(' '),
  secondary: [
    'bg-gradient-to-b from-kpmg-blue-50 to-kpmg-blue-100',
    'text-kpmg-blue',
    'border border-kpmg-blue-200',
    'shadow-[0_1px_2px_rgba(0,51,141,0.06)]',
    'hover:from-kpmg-blue-100 hover:to-kpmg-blue-200',
    'hover:border-kpmg-blue-300',
    'hover:shadow-[0_2px_8px_rgba(0,51,141,0.1)]',
    'active:from-kpmg-blue-200 active:to-kpmg-blue-300',
  ].join(' '),
  ghost: [
    'bg-transparent',
    'text-gray-700',
    'hover:bg-kpmg-blue-50 hover:text-kpmg-blue',
    'active:bg-kpmg-blue-100',
  ].join(' '),
  danger: [
    'bg-gradient-to-b from-error to-red-700',
    'text-white',
    'shadow-[0_1px_2px_rgba(220,38,38,0.2),inset_0_1px_0_rgba(255,255,255,0.1)]',
    'hover:from-red-500 hover:to-red-600',
    'hover:shadow-[0_4px_12px_rgba(220,38,38,0.25)]',
    'active:from-red-700 active:to-red-800',
  ].join(' '),
  outline: [
    'bg-transparent',
    'border-2 border-kpmg-blue',
    'text-kpmg-blue',
    'hover:bg-kpmg-blue-50',
    'hover:border-kpmg-blue-600',
    'active:bg-kpmg-blue-100',
  ].join(' '),
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-[13px] gap-1.5 rounded-lg',
  md: 'px-4 py-2 text-sm gap-2 rounded-lg',
  lg: 'px-6 py-2.5 text-[15px] gap-2 rounded-xl',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      leftIcon,
      rightIcon,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || isLoading;
    
    return (
      <motion.button
        ref={ref}
        variants={buttonPress}
        initial="initial"
        whileHover={isDisabled ? undefined : "hover"}
        whileTap={isDisabled ? undefined : "tap"}
        transition={{ duration: duration.fast, ease: easing.outQuart }}
        className={cn(
          // Base styles
          'relative inline-flex items-center justify-center',
          'font-medium tracking-[-0.01em]',
          'transition-all duration-200',
          // Focus styles
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-kpmg-blue-400 focus-visible:ring-offset-2',
          // Disabled styles
          'disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none',
          // Variant and size
          variantStyles[variant],
          sizeStyles[size],
          className
        )}
        disabled={isDisabled}
        {...(props as HTMLMotionProps<'button'>)}
      >
        {isLoading ? (
          <Loader2 className="w-4 h-4 animate-spin text-current" />
        ) : (
          leftIcon && <span className="flex-shrink-0">{leftIcon}</span>
        )}
        <span>{children}</span>
        {!isLoading && rightIcon && <span className="flex-shrink-0">{rightIcon}</span>}
      </motion.button>
    );
  }
);

Button.displayName = 'Button';
