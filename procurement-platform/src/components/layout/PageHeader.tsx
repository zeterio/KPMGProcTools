'use client';

import { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { fadeIn } from '@/lib/design-system';
import { cn } from '@/lib/utils';

interface PageHeaderProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  actions?: ReactNode;
  className?: string;
}

export function PageHeader({ title, description, icon, actions, className }: PageHeaderProps) {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={fadeIn}
      className={cn('flex items-center justify-between mb-8', className)}
    >
      <div className="flex items-center gap-4">
        {icon && (
          <div className={cn(
            'w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0',
            'bg-gradient-to-br from-kpmg-blue/15 to-kpmg-blue/5',
            'text-kpmg-blue'
          )}>
            {icon}
          </div>
        )}
        <div>
          <h1 className="text-[1.625rem] font-semibold text-gray-900 tracking-[-0.02em]">
            {title}
          </h1>
          {description && (
            <p className="mt-1 text-[15px] text-gray-500 leading-relaxed">
              {description}
            </p>
          )}
        </div>
      </div>
      {actions && (
        <div className="flex items-center gap-3">
          {actions}
        </div>
      )}
    </motion.div>
  );
}
