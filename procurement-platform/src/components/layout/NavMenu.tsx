'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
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
    icon: <LayoutDashboard className="w-[18px] h-[18px]" />,
  },
  {
    label: 'Intake Agent',
    href: '/intake',
    icon: <FileInput className="w-[18px] h-[18px]" />,
  },
  {
    label: 'Contract Redliner',
    href: '/contract-redliner',
    icon: <FileEdit className="w-[18px] h-[18px]" />,
  },
  {
    label: 'RFP Generator',
    href: '/rfp-generator',
    icon: <FileText className="w-[18px] h-[18px]" />,
  },
  {
    label: 'Obligations',
    href: '/obligations',
    icon: <ClipboardCheck className="w-[18px] h-[18px]" />,
  },
];

const bottomNavItems: NavItem[] = [
  {
    label: 'Analytics',
    href: '/analytics',
    icon: <BarChart3 className="w-[18px] h-[18px]" />,
  },
  {
    label: 'Configuration',
    href: '/config',
    icon: <Settings className="w-[18px] h-[18px]" />,
  },
];

export function NavMenu() {
  const pathname = usePathname();

  return (
    <nav className={cn(
      'fixed left-0 top-0 h-full w-64 flex flex-col z-40',
      'bg-white/75 backdrop-blur-[24px] backdrop-saturate-[180%]',
      'border-r border-white/60',
      'shadow-[4px_0_24px_rgba(0,51,141,0.03)]'
    )}>
      {/* Logo */}
      <div className="p-5 border-b border-gray-100/60">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="relative w-10 h-10 flex items-center justify-center">
            <Image
              src="/kpmg-logo.png"
              alt="KPMG"
              width={40}
              height={40}
              className="object-contain"
              priority
            />
          </div>
          <div>
            <h1 className="text-[15px] font-bold text-kpmg-blue tracking-tight">
              Procurement AI
            </h1>
            <p className="text-[11px] text-gray-500 font-medium">
              Powered by KPMG
            </p>
          </div>
        </Link>
      </div>

      {/* Main Navigation */}
      <div className="flex-1 overflow-y-auto py-5 compact-scrollbar">
        <div className="px-4 mb-3">
          <p className="px-2 text-[10px] font-semibold text-gray-400 uppercase tracking-[0.08em]">
            AI Agents
          </p>
        </div>
        <ul className="space-y-0.5 px-3">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    'relative flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium',
                    'transition-all duration-200 ease-out',
                    isActive
                      ? 'text-kpmg-blue'
                      : 'text-gray-600 hover:text-kpmg-blue hover:bg-white/60'
                  )}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeNav"
                      className={cn(
                        'absolute inset-0 rounded-xl',
                        'bg-white/90',
                        'border border-white/80',
                        'shadow-[0_2px_8px_rgba(0,51,141,0.06)]'
                      )}
                      transition={{ 
                        type: 'spring', 
                        bounce: 0.15, 
                        duration: 0.5 
                      }}
                    />
                  )}
                  <span className={cn(
                    'relative z-10 transition-transform duration-200',
                    isActive && 'text-kpmg-blue'
                  )}>
                    {item.icon}
                  </span>
                  <span className="relative z-10 text-[13px]">{item.label}</span>
                  {item.badge && (
                    <span className={cn(
                      'relative z-10 ml-auto px-2 py-0.5',
                      'text-[10px] font-semibold',
                      'bg-gradient-to-r from-kpmg-blue to-kpmg-light-blue text-white',
                      'rounded-full shadow-sm'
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
      <div className="border-t border-gray-100/60 py-4">
        <ul className="space-y-0.5 px-3">
          {bottomNavItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    'relative flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium',
                    'transition-all duration-200 ease-out',
                    isActive
                      ? 'text-kpmg-blue bg-white/80 shadow-[0_2px_8px_rgba(0,51,141,0.06)]'
                      : 'text-gray-500 hover:text-kpmg-blue hover:bg-white/60'
                  )}
                >
                  <span>{item.icon}</span>
                  <span className="text-[13px]">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Commander Hint */}
      <div className="px-4 py-3 border-t border-gray-100/60 bg-gradient-to-r from-kpmg-blue/5 to-transparent">
        <div className="flex items-center gap-2 text-[11px] text-gray-500">
          <kbd className="px-1.5 py-0.5 bg-white/80 rounded text-[10px] font-mono shadow-sm border border-gray-200/50">
            ⌘K
          </kbd>
          <span>Open Commander</span>
        </div>
      </div>

      {/* Version */}
      <div className="px-5 py-4 border-t border-gray-100/60 bg-white/40">
        <div className="flex items-center justify-between">
          <p className="text-[10px] text-gray-400 font-medium">Version 1.0.0</p>
          <span className={cn(
            'px-2 py-0.5 text-[9px] font-semibold',
            'bg-white/80 text-kpmg-blue',
            'rounded-full shadow-sm'
          )}>
            Beta
          </span>
        </div>
      </div>
    </nav>
  );
}
