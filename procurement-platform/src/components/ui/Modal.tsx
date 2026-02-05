'use client';

import { Fragment, ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { modalOverlay, modalContent } from '@/lib/design-system';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  children: ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  showCloseButton?: boolean;
  closeOnOverlayClick?: boolean;
  accent?: boolean;
}

const sizeStyles: Record<string, string> = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
  full: 'max-w-[90vw] max-h-[90vh]',
};

export function Modal({
  isOpen,
  onClose,
  title,
  description,
  children,
  size = 'md',
  showCloseButton = true,
  closeOnOverlayClick = true,
  accent = true,
}: ModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <Fragment>
          {/* Overlay */}
          <motion.div
            initial="hidden"
            animate="visible"
            exit="exit"
            variants={modalOverlay}
            className="fixed inset-0 z-50 bg-gray-950/40 backdrop-blur-md"
            onClick={closeOnOverlayClick ? onClose : undefined}
          />

          {/* Modal Container */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
            <motion.div
              initial="hidden"
              animate="visible"
              exit="exit"
              variants={modalContent}
              className={cn(
                'relative w-full bg-white rounded-2xl pointer-events-auto overflow-hidden',
                'shadow-[0_24px_80px_rgba(0,51,141,0.2),0_12px_32px_rgba(0,0,0,0.1)]',
                'border border-gray-200/50',
                sizeStyles[size]
              )}
              onClick={(e) => e.stopPropagation()}
            >
              {/* KPMG Blue Accent Line */}
              {accent && (
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-kpmg-blue via-kpmg-blue-500 to-kpmg-light-blue" />
              )}

              {/* Header */}
              {(title || showCloseButton) && (
                <div className={cn(
                  'flex items-start justify-between px-6 pb-4',
                  accent ? 'pt-7' : 'pt-6'
                )}>
                  <div>
                    {title && (
                      <h2 className="text-xl font-semibold text-gray-900 tracking-[-0.01em]">
                        {title}
                      </h2>
                    )}
                    {description && (
                      <p className="mt-1.5 text-sm text-gray-500 leading-relaxed">{description}</p>
                    )}
                  </div>
                  {showCloseButton && (
                    <button
                      onClick={onClose}
                      className={cn(
                        'p-2 rounded-lg transition-all duration-200',
                        'text-gray-400 hover:text-gray-600',
                        'hover:bg-gray-100 active:bg-gray-200',
                        'focus:outline-none focus-visible:ring-2 focus-visible:ring-kpmg-blue-400'
                      )}
                    >
                      <X className="w-5 h-5" />
                    </button>
                  )}
                </div>
              )}

              {/* Content */}
              <div className={cn('px-6 pb-6', !title && !showCloseButton && (accent ? 'pt-7' : 'pt-6'))}>
                {children}
              </div>
            </motion.div>
          </div>
        </Fragment>
      )}
    </AnimatePresence>
  );
}

// Modal Footer helper
interface ModalFooterProps {
  children: ReactNode;
  className?: string;
}

export function ModalFooter({ children, className }: ModalFooterProps) {
  return (
    <div
      className={cn(
        'flex items-center justify-end gap-3 pt-5 mt-5',
        'border-t border-gray-100',
        className
      )}
    >
      {children}
    </div>
  );
}
