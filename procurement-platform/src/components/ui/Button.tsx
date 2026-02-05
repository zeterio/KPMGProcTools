'use client';

import { forwardRef, ButtonHTMLAttributes } from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onAnimationStart' | 'onDragStart' | 'onDragEnd' | 'onDrag'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

// Premium solid button styles with inset shadows for 3D effect
const variantStyles: Record<ButtonVariant, string> = {
  primary: [
    'bg-[#00338D]',
    'text-white',
    'shadow-[0_1px_2px_rgba(0,51,141,0.2),inset_0_1px_0_rgba(255,255,255,0.1)]',
    'hover:bg-[#002b70]',
    'hover:shadow-[0_2px_8px_rgba(0,51,141,0.3),inset_0_1px_0_rgba(255,255,255,0.1)]',
    'active:bg-[#001a47]',
    'active:shadow-[0_1px_2px_rgba(0,51,141,0.2),inset_0_2px_4px_rgba(0,0,0,0.1)]',
    'active:scale-[0.98]',
  ].join(' '),
  secondary: [
    'bg-white',
    'text-[#00338D]',
    'border border-[#00338D]',
    'shadow-[0_1px_2px_rgba(0,51,141,0.06)]',
    'hover:bg-[#F0F4FA]',
    'hover:shadow-[0_2px_8px_rgba(0,51,141,0.1)]',
    'active:bg-[#E5EBF5]',
    'active:scale-[0.98]',
  ].join(' '),
  ghost: [
    'bg-transparent',
    'text-[#374151]',
    'hover:bg-[#F0F4FA] hover:text-[#00338D]',
    'active:bg-[#E5EBF5]',
    'active:scale-[0.98]',
  ].join(' '),
  danger: [
    'bg-[#DC2626]',
    'text-white',
    'shadow-[0_1px_2px_rgba(220,38,38,0.2),inset_0_1px_0_rgba(255,255,255,0.1)]',
    'hover:bg-[#B91C1C]',
    'hover:shadow-[0_2px_8px_rgba(220,38,38,0.3)]',
    'active:bg-[#991B1B]',
    'active:shadow-[0_1px_2px_rgba(220,38,38,0.2),inset_0_2px_4px_rgba(0,0,0,0.1)]',
    'active:scale-[0.98]',
  ].join(' '),
  outline: [
    'bg-transparent',
    'border border-[#E5E7EB]',
    'text-[#374151]',
    'hover:bg-[#F9FAFB]',
    'hover:border-[#D1D5DB]',
    'active:bg-[#F3F4F6]',
    'active:scale-[0.98]',
  ].join(' '),
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-[13px] gap-1.5 rounded-lg',
  md: 'h-10 px-4 text-[14px] gap-2 rounded-[10px]',
  lg: 'h-11 px-5 text-[15px] gap-2 rounded-xl',
};

// Fast, snappy button animation
const buttonAnimation = {
  initial: { scale: 1 },
  hover: { scale: 1 },
  tap: { scale: 0.98 },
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
        variants={buttonAnimation}
        initial="initial"
        whileHover={isDisabled ? undefined : "hover"}
        whileTap={isDisabled ? undefined : "tap"}
        transition={{ duration: 0.1, ease: [0.4, 0, 0.2, 1] }}
        className={cn(
          // Base styles
          'relative inline-flex items-center justify-center',
          'font-medium tracking-[-0.01em]',
          'transition-all duration-150 ease-out',
          // Focus styles
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00338D]/30 focus-visible:ring-offset-2',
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
