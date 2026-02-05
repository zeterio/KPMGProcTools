'use client';

import { forwardRef, InputHTMLAttributes } from 'react';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
  description?: string;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, label, description, id, ...props }, ref) => {
    const checkboxId = id || label?.toLowerCase().replace(/\s+/g, '-');

    return (
      <div className="flex items-start gap-3">
        <div className="relative flex items-center mt-0.5">
          <input
            ref={ref}
            type="checkbox"
            id={checkboxId}
            className={cn(
              'peer w-[18px] h-[18px] rounded-md appearance-none cursor-pointer',
              'border-2 border-gray-300',
              'transition-all duration-200',
              'checked:bg-gradient-to-br checked:from-kpmg-blue-600 checked:to-kpmg-blue',
              'checked:border-kpmg-blue',
              'hover:border-kpmg-blue-300',
              'focus:outline-none',
              'focus-visible:ring-[3px] focus-visible:ring-kpmg-blue-100',
              'focus-visible:border-kpmg-blue-400',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              className
            )}
            {...props}
          />
          <Check 
            className={cn(
              'absolute w-3 h-3 text-white pointer-events-none',
              'opacity-0 peer-checked:opacity-100',
              'left-[3px] top-[3px]',
              'transition-opacity duration-150'
            )} 
            strokeWidth={3}
          />
        </div>
        {(label || description) && (
          <div className="flex-1">
            {label && (
              <label
                htmlFor={checkboxId}
                className="text-[13px] font-medium text-gray-900 cursor-pointer leading-tight"
              >
                {label}
              </label>
            )}
            {description && (
              <p className="text-[13px] text-gray-500 mt-0.5 leading-relaxed">{description}</p>
            )}
          </div>
        )}
      </div>
    );
  }
);

Checkbox.displayName = 'Checkbox';
