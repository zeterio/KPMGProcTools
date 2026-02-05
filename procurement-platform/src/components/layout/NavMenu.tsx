'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  FileInput,
  FileEdit,
  FileText,
  ClipboardCheck,
  Settings,
  BarChart3,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  badge?: string;
}

const navItems: NavItem[] = [
  {
    label: 'Dashboard',
    href: '/',
    icon: <LayoutDashboard className="w-[18px] h-[18px]" strokeWidth={1.75} />,
  },
  {
    label: 'Intake Agent',
    href: '/intake',
    icon: <FileInput className="w-[18px] h-[18px]" strokeWidth={1.75} />,
  },
  {
    label: 'Contract Redliner',
    href: '/contract-redliner',
    icon: <FileEdit className="w-[18px] h-[18px]" strokeWidth={1.75} />,
  },
  {
    label: 'RFP Generator',
    href: '/rfp-generator',
    icon: <FileText className="w-[18px] h-[18px]" strokeWidth={1.75} />,
  },
  {
    label: 'Obligations',
    href: '/obligations',
    icon: <ClipboardCheck className="w-[18px] h-[18px]" strokeWidth={1.75} />,
  },
];

const bottomNavItems: NavItem[] = [
  {
    label: 'Analytics',
    href: '/analytics',
    icon: <BarChart3 className="w-[18px] h-[18px]" strokeWidth={1.75} />,
  },
  {
    label: 'Configuration',
    href: '/config',
    icon: <Settings className="w-[18px] h-[18px]" strokeWidth={1.75} />,
  },
];

export function NavMenu() {
  const pathname = usePathname();

  return (
    <nav className={cn(
      'fixed left-0 top-[60px] h-[calc(100vh-60px)] w-64 flex flex-col z-40',
      'bg-white',
      'border-r border-gray-200/80'
    )}>
      {/* Main Navigation */}
      <div className="flex-1 overflow-y-auto py-6 compact-scrollbar">
        {/* Section Label */}
        <div className="px-5 mb-3">
          <p className="text-[10px] font-semibold text-[#00338D]/50 uppercase tracking-[0.1em]">
            AI Agents
          </p>
        </div>
        
        <ul className="space-y-1 px-3">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    'relative flex items-center gap-3.5 h-11 px-3 rounded-lg font-medium',
                    'transition-all duration-150 ease-out',
                    isActive
                      ? 'text-[#00338D] bg-white'
                      : 'text-gray-600 hover:text-[#00338D] hover:bg-[#F0F4FA]'
                  )}
                >
                  {/* Left accent bar for active state */}
                  {isActive && (
                    <motion.div
                      layoutId="activeNavAccent"
                      className="absolute left-0 top-2 bottom-2 w-[3px] bg-[#00338D] rounded-r-full"
                      transition={{ 
                        type: 'spring', 
                        bounce: 0.2, 
                        duration: 0.4 
                      }}
                    />
                  )}
                  
                  {/* Active background */}
                  {isActive && (
                    <motion.div
                      layoutId="activeNavBg"
                      className={cn(
                        'absolute inset-0 rounded-lg',
                        'bg-white',
                        'shadow-[0_1px_3px_rgba(0,51,141,0.08),0_1px_2px_rgba(0,0,0,0.04)]'
                      )}
                      transition={{ 
                        type: 'spring', 
                        bounce: 0.15, 
                        duration: 0.4 
                      }}
                    />
                  )}
                  
                  <span className="relative z-10">
                    {item.icon}
                  </span>
                  <span className="relative z-10 text-[13px] font-medium">{item.label}</span>
                  {item.badge && (
                    <span className={cn(
                      'relative z-10 ml-auto px-2 py-0.5',
                      'text-[10px] font-semibold',
                      'bg-[#00338D] text-white',
                      'rounded-full'
                    )}>
                      {item.badge}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Bottom Navigation */}
      <div className="border-t border-gray-100 py-4">
        {/* Section Label */}
        <div className="px-5 mb-3">
          <p className="text-[10px] font-semibold text-[#00338D]/50 uppercase tracking-[0.1em]">
            System
          </p>
        </div>
        
        <ul className="space-y-1 px-3">
          {bottomNavItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    'relative flex items-center gap-3.5 h-11 px-3 rounded-lg font-medium',
                    'transition-all duration-150 ease-out',
                    isActive
                      ? 'text-[#00338D] bg-white shadow-[0_1px_3px_rgba(0,51,141,0.08)]'
                      : 'text-gray-500 hover:text-[#00338D] hover:bg-[#F0F4FA]'
                  )}
                >
                  {isActive && (
                    <div className="absolute left-0 top-2 bottom-2 w-[3px] bg-[#00338D] rounded-r-full" />
                  )}
                  <span className="relative z-10">{item.icon}</span>
                  <span className="relative z-10 text-[13px] font-medium">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Version Footer */}
      <div className="px-5 py-4 border-t border-gray-100 bg-gray-50/50">
        <div className="flex items-center justify-between">
          <p className="text-[10px] text-gray-400 font-medium">Version 1.0.0</p>
          <span className={cn(
            'px-2 py-0.5 text-[9px] font-semibold',
            'bg-[#00338D]/10 text-[#00338D]',
            'rounded-full'
          )}>
            Beta
          </span>
        </div>
      </div>
    </nav>
  );
}
