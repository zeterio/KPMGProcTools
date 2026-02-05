'use client';

import { ReactNode, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronUp, ChevronDown, ChevronsUpDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { staggerContainer, staggerItem } from '@/lib/design-system';

interface Column<T> {
  key: string;
  label: string;
  width?: string;
  sortable?: boolean;
  render?: (value: unknown, row: T, index: number) => ReactNode;
}

interface TableProps<T extends object> {
  columns: Column<T>[];
  data: T[];
  keyField?: string;
  onRowClick?: (row: T) => void;
  emptyMessage?: string;
  isLoading?: boolean;
  className?: string;
  compact?: boolean;
}

type SortDirection = 'asc' | 'desc' | null;

export function Table<T extends object>({
  columns,
  data,
  keyField = 'id',
  onRowClick,
  emptyMessage = 'No data available',
  isLoading = false,
  className,
  compact = false,
}: TableProps<T>) {
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>(null);

  const handleSort = (column: Column<T>) => {
    if (!column.sortable) return;

    if (sortColumn === column.key) {
      if (sortDirection === 'asc') {
        setSortDirection('desc');
      } else if (sortDirection === 'desc') {
        setSortColumn(null);
        setSortDirection(null);
      }
    } else {
      setSortColumn(column.key);
      setSortDirection('asc');
    }
  };

  const sortedData = [...data].sort((a, b) => {
    if (!sortColumn || !sortDirection) return 0;

    const aValue = (a as Record<string, unknown>)[sortColumn];
    const bValue = (b as Record<string, unknown>)[sortColumn];

    if (aValue === bValue) return 0;
    if (aValue === null || aValue === undefined) return 1;
    if (bValue === null || bValue === undefined) return -1;

    const comparison = aValue < bValue ? -1 : 1;
    return sortDirection === 'asc' ? comparison : -comparison;
  });

  const getSortIcon = (column: Column<T>) => {
    if (!column.sortable) return null;
    
    if (sortColumn !== column.key) {
      return <ChevronsUpDown className="w-3.5 h-3.5 text-[#9CA3AF]" />;
    }
    
    return sortDirection === 'asc' ? (
      <ChevronUp className="w-3.5 h-3.5 text-[#00338D]" />
    ) : (
      <ChevronDown className="w-3.5 h-3.5 text-[#00338D]" />
    );
  };

  if (isLoading) {
    return (
      <div className={cn(
        'bg-white rounded-2xl overflow-hidden',
        'border border-[rgba(0,51,141,0.06)]',
        'shadow-[0_0_0_1px_rgba(0,51,141,0.02),0_1px_2px_rgba(0,0,0,0.02),0_4px_8px_rgba(0,51,141,0.04)]'
      )}>
        <div className="animate-pulse">
          <div className="h-[44px] bg-[#F9FAFB]" />
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-[52px] border-t border-[#F3F4F6]">
              <div className="h-3 bg-[#F3F4F6] m-4 rounded-full w-3/4" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={cn(
      'bg-white rounded-2xl overflow-hidden',
      'border border-[rgba(0,51,141,0.06)]',
      'shadow-[0_0_0_1px_rgba(0,51,141,0.02),0_1px_2px_rgba(0,0,0,0.02),0_4px_8px_rgba(0,51,141,0.04)]',
      className
    )}>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-[#F9FAFB] border-b border-[#F3F4F6]">
              {columns.map((column) => (
                <th
                  key={column.key}
                  className={cn(
                    'text-left text-[11px] font-semibold text-[#6B7280] uppercase tracking-[0.05em]',
                    compact ? 'px-4 h-[40px]' : 'px-4 h-[44px]',
                    column.sortable && 'cursor-pointer hover:bg-[#F3F4F6] transition-colors duration-100 select-none'
                  )}
                  style={{ width: column.width }}
                  onClick={() => handleSort(column)}
                >
                  <div className="flex items-center gap-1.5">
                    {column.label}
                    {getSortIcon(column)}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <motion.tbody
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
          >
            {sortedData.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-4 py-12 text-center text-[#6B7280] text-sm"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              sortedData.map((row, rowIndex) => {
                const rowRecord = row as Record<string, unknown>;
                return (
                  <motion.tr
                    key={String(rowRecord[keyField]) || rowIndex}
                    variants={staggerItem}
                    className={cn(
                      'border-b border-[#F3F4F6] last:border-b-0',
                      'transition-colors duration-100',
                      onRowClick ? 'cursor-pointer hover:bg-[#F0F4FA]' : 'hover:bg-[#F9FAFB]'
                    )}
                    onClick={() => onRowClick?.(row)}
                  >
                    {columns.map((column, colIndex) => (
                      <td
                        key={column.key}
                        className={cn(
                          'text-[14px]',
                          compact ? 'px-4 h-[44px]' : 'px-4 h-[52px]',
                          // First column is bolder
                          colIndex === 0 ? 'font-medium text-[#111827]' : 'text-[#374151]'
                        )}
                      >
                        {column.render
                          ? column.render(rowRecord[column.key], row, rowIndex)
                          : String(rowRecord[column.key] ?? '-')}
                      </td>
                    ))}
                  </motion.tr>
                );
              })
            )}
          </motion.tbody>
        </table>
      </div>
    </div>
  );
}
