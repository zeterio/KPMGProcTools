'use client';

import { forwardRef, ComponentType, SVGProps } from 'react';
import { cn } from '@/lib/utils';

// Phosphor icon weight types
export type IconWeight = 'thin' | 'light' | 'regular' | 'bold' | 'fill' | 'duotone';

// Strict size scale (4px rhythm)
export type IconSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';

const sizeMap: Record<IconSize, string> = {
  xs: 'w-3 h-3',      // 12px
  sm: 'w-4 h-4',      // 16px
  md: 'w-5 h-5',      // 20px
  lg: 'w-6 h-6',      // 24px
  xl: 'w-8 h-8',      // 32px
  '2xl': 'w-10 h-10', // 40px
};

const sizePx: Record<IconSize, number> = {
  xs: 12,
  sm: 16,
  md: 20,
  lg: 24,
  xl: 32,
  '2xl': 40,
};

interface IconProps {
  /** The Phosphor icon component */
  icon: ComponentType<{ size?: number; weight?: IconWeight; className?: string }>;
  /** Size preset */
  size?: IconSize;
  /** Phosphor weight (thin, light, regular, bold, fill, duotone) */
  weight?: IconWeight;
  /** Additional CSS classes */
  className?: string;
  /** Color class (e.g., text-kpmg-blue) */
  color?: string;
}

/**
 * Icon wrapper component for consistent sizing and weights
 * 
 * @example
 * import { FileArrowUp } from '@phosphor-icons/react';
 * <Icon icon={FileArrowUp} size="md" weight="duotone" />
 */
export const Icon = forwardRef<SVGSVGElement, IconProps>(
  ({ icon: IconComponent, size = 'md', weight = 'regular', className, color }, ref) => {
    return (
      <IconComponent
        size={sizePx[size]}
        weight={weight}
        className={cn(sizeMap[size], color, className)}
      />
    );
  }
);

Icon.displayName = 'Icon';

// Helper hook for icon sizing
export function useIconSize(size: IconSize) {
  return {
    className: sizeMap[size],
    px: sizePx[size],
  };
}

export default Icon;
