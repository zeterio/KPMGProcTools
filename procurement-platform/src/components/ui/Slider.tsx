'use client';

import { forwardRef, InputHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

interface SliderProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
  showValue?: boolean;
  valueFormatter?: (value: number) => string;
  labels?: { min: string; max: string };
}

export const Slider = forwardRef<HTMLInputElement, SliderProps>(
  (
    {
      className,
      label,
      showValue = true,
      valueFormatter,
      labels,
      min = 0,
      max = 100,
      value,
      ...props
    },
    ref
  ) => {
    const currentValue = typeof value === 'string' ? parseInt(value) : (value as number) || 0;
    const minVal = typeof min === 'string' ? parseInt(min) : min;
    const maxVal = typeof max === 'string' ? parseInt(max) : max;
    const percentage = ((currentValue - minVal) / (maxVal - minVal)) * 100;

    const displayValue = valueFormatter 
      ? valueFormatter(currentValue) 
      : currentValue.toString();

    return (
      <div className="w-full">
        {(label || showValue) && (
          <div className="flex items-center justify-between mb-2">
            {label && (
              <label className="text-[13px] font-medium text-gray-700">{label}</label>
            )}
            {showValue && (
              <span className={cn(
                'text-[13px] font-semibold',
                'px-2 py-0.5 rounded-md',
                'bg-kpmg-blue-50 text-kpmg-blue'
              )}>
                {displayValue}
              </span>
            )}
          </div>
        )}
        <div className="relative py-1">
          <input
            ref={ref}
            type="range"
            min={min}
            max={max}
            value={value}
            className={cn(
              'w-full h-2 rounded-full appearance-none cursor-pointer',
              'focus:outline-none',
              '[&::-webkit-slider-thumb]:appearance-none',
              '[&::-webkit-slider-thumb]:w-5',
              '[&::-webkit-slider-thumb]:h-5',
              '[&::-webkit-slider-thumb]:rounded-full',
              '[&::-webkit-slider-thumb]:bg-gradient-to-br',
              '[&::-webkit-slider-thumb]:from-kpmg-blue-600',
              '[&::-webkit-slider-thumb]:to-kpmg-blue',
              '[&::-webkit-slider-thumb]:shadow-[0_2px_6px_rgba(0,51,141,0.3)]',
              '[&::-webkit-slider-thumb]:cursor-pointer',
              '[&::-webkit-slider-thumb]:transition-all',
              '[&::-webkit-slider-thumb]:duration-200',
              '[&::-webkit-slider-thumb]:hover:scale-110',
              '[&::-webkit-slider-thumb]:hover:shadow-[0_4px_10px_rgba(0,51,141,0.4)]',
              '[&::-webkit-slider-thumb]:ring-2',
              '[&::-webkit-slider-thumb]:ring-white',
              '[&::-moz-range-thumb]:w-5',
              '[&::-moz-range-thumb]:h-5',
              '[&::-moz-range-thumb]:rounded-full',
              '[&::-moz-range-thumb]:bg-kpmg-blue',
              '[&::-moz-range-thumb]:border-2',
              '[&::-moz-range-thumb]:border-white',
              '[&::-moz-range-thumb]:shadow-md',
              '[&::-moz-range-thumb]:cursor-pointer',
              className
            )}
            style={{
              background: `linear-gradient(to right, 
                #00338D 0%, 
                #3366b3 ${percentage}%, 
                #E8EAED ${percentage}%, 
                #E8EAED 100%)`,
            }}
            {...props}
          />
        </div>
        {labels && (
          <div className="flex justify-between mt-1">
            <span className="text-[11px] text-gray-400 font-medium">{labels.min}</span>
            <span className="text-[11px] text-gray-400 font-medium">{labels.max}</span>
          </div>
        )}
      </div>
    );
  }
);

Slider.displayName = 'Slider';
