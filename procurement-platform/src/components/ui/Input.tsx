'use client';

import { forwardRef, InputHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

// Premium input base styles with 42px height
const inputBaseStyles = [
  'w-full h-[42px] px-[14px] text-[14px] text-[#111827]',
  'bg-white border rounded-[10px]',
  'transition-all duration-150 ease-out',
  'placeholder:text-[#9CA3AF]',
  // Focus states with KPMG blue ring
  'focus:outline-none',
  'focus:border-[#00338D]',
  'focus:shadow-[0_0_0_3px_rgba(0,51,141,0.1),0_1px_2px_rgba(0,0,0,0.05)]',
  // Hover state
  'hover:border-[#D1D5DB]',
  // Disabled state
  'disabled:bg-[#F9FAFB] disabled:text-[#9CA3AF] disabled:cursor-not-allowed disabled:hover:border-[#E5E7EB]',
].join(' ');

const inputNormalBorder = 'border-[#E5E7EB]';
const inputErrorBorder = 'border-[#DC2626] focus:border-[#DC2626] focus:shadow-[0_0_0_3px_rgba(220,38,38,0.1),0_1px_2px_rgba(0,0,0,0.05)]';

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, hint, leftIcon, rightIcon, id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-[13px] font-medium text-[#374151] mb-2 tracking-[-0.01em]"
          >
            {label}
            {props.required && <span className="text-[#DC2626] ml-0.5">*</span>}
          </label>
        )}
        <div className="relative group">
          {leftIcon && (
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#9CA3AF] group-focus-within:text-[#00338D] transition-colors duration-150">
              {leftIcon}
            </div>
          )}
          <input
            ref={ref}
            id={inputId}
            className={cn(
              inputBaseStyles,
              error ? inputErrorBorder : inputNormalBorder,
              leftIcon && 'pl-10',
              rightIcon && 'pr-10',
              className
            )}
            {...props}
          />
          {rightIcon && (
            <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-[#9CA3AF] group-focus-within:text-[#00338D] transition-colors duration-150">
              {rightIcon}
            </div>
          )}
        </div>
        {error && (
          <p className="mt-2 text-[13px] text-[#DC2626] flex items-center gap-1">
            <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            {error}
          </p>
        )}
        {hint && !error && (
          <p className="mt-2 text-[13px] text-[#6B7280]">{hint}</p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

// Textarea variant
interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

// Premium textarea styles
const textareaBaseStyles = [
  'w-full px-[14px] py-3 text-[14px] text-[#111827]',
  'bg-white border rounded-[10px]',
  'transition-all duration-150 ease-out',
  'placeholder:text-[#9CA3AF]',
  // Focus states with KPMG blue ring
  'focus:outline-none',
  'focus:border-[#00338D]',
  'focus:shadow-[0_0_0_3px_rgba(0,51,141,0.1),0_1px_2px_rgba(0,0,0,0.05)]',
  // Hover state
  'hover:border-[#D1D5DB]',
  // Disabled state
  'disabled:bg-[#F9FAFB] disabled:text-[#9CA3AF] disabled:cursor-not-allowed disabled:hover:border-[#E5E7EB]',
].join(' ');

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, hint, id, ...props }, ref) => {
    const textareaId = id || label?.toLowerCase().replace(/\s+/g, '-');

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={textareaId}
            className="block text-[13px] font-medium text-[#374151] mb-2 tracking-[-0.01em]"
          >
            {label}
            {props.required && <span className="text-[#DC2626] ml-0.5">*</span>}
          </label>
        )}
        <textarea
          ref={ref}
          id={textareaId}
          className={cn(
            textareaBaseStyles,
            'resize-none min-h-[100px]',
            error ? inputErrorBorder : inputNormalBorder,
            className
          )}
          {...props}
        />
        {error && (
          <p className="mt-2 text-[13px] text-[#DC2626] flex items-center gap-1">
            <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            {error}
          </p>
        )}
        {hint && !error && (
          <p className="mt-2 text-[13px] text-[#6B7280]">{hint}</p>
        )}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';
