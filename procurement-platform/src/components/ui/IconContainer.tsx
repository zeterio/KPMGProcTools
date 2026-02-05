'use client';

import { forwardRef, ReactNode } from 'react';
import { cn } from '@/lib/utils';

// Container variants
export type IconContainerVariant = 'subtle' | 'solid' | 'gradient';

// KPMG color palette for containers
export type IconContainerColor = 
  | 'blue'      // KPMG Navy
  | 'teal'      // KPMG Teal (success)
  | 'purple'    // KPMG Purple (AI)
  | 'magenta'   // KPMG Magenta (error/attention)
  | 'violet'    // KPMG Violet
  | 'info'      // KPMG Medium Blue
  | 'warning'   // Amber
  | 'gray';     // Neutral

// Container sizes (aligned with icon sizes)
export type IconContainerSize = 'sm' | 'md' | 'lg' | 'xl';

const sizeStyles: Record<IconContainerSize, string> = {
  sm: 'w-8 h-8',    // 32px - for sm icons
  md: 'w-10 h-10',  // 40px - for md icons
  lg: 'w-12 h-12',  // 48px - for lg icons
  xl: 'w-14 h-14',  // 56px - for xl icons
};

// Subtle variant: light tinted background
const subtleStyles: Record<IconContainerColor, string> = {
  blue: 'bg-kpmg-blue/10 text-kpmg-blue',
  teal: 'bg-semantic-success/10 text-semantic-success',
  purple: 'bg-kpmg-purple/10 text-kpmg-purple',
  magenta: 'bg-kpmg-magenta/10 text-kpmg-magenta',
  violet: 'bg-kpmg-violet/10 text-kpmg-violet',
  info: 'bg-kpmg-medium-blue/10 text-kpmg-medium-blue',
  warning: 'bg-semantic-warning/10 text-semantic-warning',
  gray: 'bg-gray-100 text-gray-600',
};

// Solid variant: filled background
const solidStyles: Record<IconContainerColor, string> = {
  blue: 'bg-kpmg-blue text-white',
  teal: 'bg-semantic-success text-white',
  purple: 'bg-kpmg-purple text-white',
  magenta: 'bg-kpmg-magenta text-white',
  violet: 'bg-kpmg-violet text-white',
  info: 'bg-kpmg-medium-blue text-white',
  warning: 'bg-semantic-warning text-white',
  gray: 'bg-gray-600 text-white',
};

// Gradient variant: premium feel
const gradientStyles: Record<IconContainerColor, string> = {
  blue: 'bg-gradient-to-br from-kpmg-blue to-kpmg-blue-800 text-white',
  teal: 'bg-gradient-to-br from-kpmg-teal to-teal-600 text-white',
  purple: 'bg-gradient-to-br from-kpmg-purple to-purple-900 text-white',
  magenta: 'bg-gradient-to-br from-kpmg-magenta to-rose-800 text-white',
  violet: 'bg-gradient-to-br from-kpmg-violet to-indigo-700 text-white',
  info: 'bg-gradient-to-br from-kpmg-medium-blue to-blue-700 text-white',
  warning: 'bg-gradient-to-br from-amber-500 to-orange-600 text-white',
  gray: 'bg-gradient-to-br from-gray-500 to-gray-700 text-white',
};

interface IconContainerProps {
  /** Icon element to wrap */
  children: ReactNode;
  /** Visual variant */
  variant?: IconContainerVariant;
  /** Color from KPMG palette */
  color?: IconContainerColor;
  /** Container size */
  size?: IconContainerSize;
  /** Border radius style */
  rounded?: 'md' | 'lg' | 'xl' | 'full';
  /** Additional CSS classes */
  className?: string;
}

/**
 * Container wrapper for icons with KPMG brand colors
 * 
 * @example
 * import { FileArrowUp } from '@phosphor-icons/react';
 * <IconContainer variant="subtle" color="teal" size="md">
 *   <FileArrowUp weight="duotone" className="w-5 h-5" />
 * </IconContainer>
 */
export const IconContainer = forwardRef<HTMLDivElement, IconContainerProps>(
  (
    {
      children,
      variant = 'subtle',
      color = 'blue',
      size = 'md',
      rounded = 'xl',
      className,
    },
    ref
  ) => {
    const roundedStyles = {
      md: 'rounded-md',
      lg: 'rounded-lg',
      xl: 'rounded-xl',
      full: 'rounded-full',
    };

    const variantStyleMap = {
      subtle: subtleStyles,
      solid: solidStyles,
      gradient: gradientStyles,
    };

    return (
      <div
        ref={ref}
        className={cn(
          'flex items-center justify-center flex-shrink-0',
          'transition-all duration-200',
          sizeStyles[size],
          roundedStyles[rounded],
          variantStyleMap[variant][color],
          className
        )}
      >
        {children}
      </div>
    );
  }
);

IconContainer.displayName = 'IconContainer';

export default IconContainer;
