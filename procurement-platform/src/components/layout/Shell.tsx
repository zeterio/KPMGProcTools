'use client';

import { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { NavMenu } from './NavMenu';
import { TopHeader } from './TopHeader';
import { cn } from '@/lib/utils';

interface ShellProps {
  children: ReactNode;
  className?: string;
}

export function Shell({ children, className }: ShellProps) {
  return (
    <div className={cn(
      'min-h-screen',
      // Clean, premium background
      'bg-[#F8FAFC]'
    )}>
      {/* Top Header Bar */}
      <TopHeader />
      
      {/* Navigation Sidebar */}
      <NavMenu />
      
      {/* Main Content Area */}
      <main className="ml-64 pt-[60px] min-h-screen relative">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2 }}
          className={cn('relative p-8 pt-8 pb-8 z-0', className)}
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
}
