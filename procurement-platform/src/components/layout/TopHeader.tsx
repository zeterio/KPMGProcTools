'use client';

import Image from 'next/image';
import { Bell, Search, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TopHeaderProps {
  className?: string;
}

export function TopHeader({ className }: TopHeaderProps) {
  return (
    <header
      className={cn(
        'fixed top-0 left-0 right-0 z-50',
        'h-[60px] flex items-center justify-between',
        'bg-[#00338D]',
        'shadow-[0_2px_8px_rgba(0,0,0,0.15),inset_0_-1px_0_rgba(0,0,0,0.1)]',
        className
      )}
    >
      {/* Subtle noise texture overlay for premium feel */}
      <div 
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Left section - Logo */}
      <div className="flex items-center h-full pl-6">
        <div className="flex items-center gap-3">
          {/* KPMG Logo - White version */}
          <div className="relative w-[100px] h-[32px] flex items-center">
            <Image
              src="/kpmg-logo.svg"
              alt="KPMG"
              width={100}
              height={32}
              className="object-contain brightness-0 invert"
              priority
            />
          </div>
          {/* Divider */}
          <div className="h-6 w-px bg-white/20 mx-2" />
          {/* Product name */}
          <span className="text-white/90 text-[15px] font-medium tracking-[-0.01em]">
            Procurement AI
          </span>
        </div>
      </div>

      {/* Center section - Search (optional) */}
      <div className="hidden lg:flex items-center flex-1 max-w-md mx-8">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/50" />
          <input
            type="text"
            placeholder="Search contracts, RFPs, obligations..."
            className={cn(
              'w-full h-9 pl-10 pr-4',
              'bg-white/10 border border-white/10',
              'rounded-lg text-sm text-white placeholder:text-white/50',
              'focus:outline-none focus:bg-white/15 focus:border-white/20',
              'transition-all duration-150'
            )}
          />
        </div>
      </div>

      {/* Right section - Actions & User */}
      <div className="flex items-center h-full pr-6 gap-2">
        {/* Notifications */}
        <button
          className={cn(
            'relative w-9 h-9 flex items-center justify-center',
            'rounded-lg text-white/80',
            'hover:bg-white/10 hover:text-white',
            'transition-all duration-150'
          )}
          aria-label="Notifications"
        >
          <Bell className="w-[18px] h-[18px]" />
          {/* Notification badge */}
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#00A3A1] rounded-full" />
        </button>

        {/* User menu */}
        <button
          className={cn(
            'flex items-center gap-2.5 h-9 pl-1 pr-3',
            'rounded-lg',
            'hover:bg-white/10',
            'transition-all duration-150'
          )}
        >
          {/* Avatar */}
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#00A3A1] to-[#483698] flex items-center justify-center">
            <span className="text-white text-xs font-semibold">ZB</span>
          </div>
          <span className="text-white/90 text-sm font-medium hidden sm:block">
            Zach Burns
          </span>
          <ChevronDown className="w-4 h-4 text-white/60" />
        </button>
      </div>
    </header>
  );
}
