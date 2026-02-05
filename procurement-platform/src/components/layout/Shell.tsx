'use client';

import { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { NavMenu } from './NavMenu';
import { Commander } from './Commander';
import { cn } from '@/lib/utils';

interface ShellProps {
  children: ReactNode;
  className?: string;
}

export function Shell({ children, className }: ShellProps) {
  return (
    <div className={cn(
      'min-h-screen',
      // Modern subtle gradient background for glassmorphism
      'bg-gradient-to-br from-slate-50 via-white to-kpmg-blue-50/30'
    )}>
      {/* Subtle decorative background shapes for depth */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-kpmg-blue/[0.03] rounded-full blur-3xl" />
        <div className="absolute top-1/2 -left-20 w-60 h-60 bg-kpmg-teal/[0.02] rounded-full blur-3xl" />
        <div className="absolute -bottom-20 right-1/4 w-96 h-96 bg-kpmg-violet/[0.02] rounded-full blur-3xl" />
      </div>
      
      <NavMenu />
      <main className="ml-64 min-h-screen relative">
        {/* Subtle top gradient for depth */}
        <div className="fixed top-0 left-64 right-0 h-24 bg-gradient-to-b from-slate-50/90 to-transparent pointer-events-none z-10" />
        
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
          className={cn('relative p-8 pt-6 pb-24 z-0', className)}
        >
          {children}
        </motion.div>
      </main>
      
      {/* Persistent AI Commander - fixed bottom bar */}
      <Commander />
    </div>
  );
}
