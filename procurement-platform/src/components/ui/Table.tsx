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
      return <ChevronsUpDown className="w-3.5 h-3.5 text-gray-400" />;
    }
    
    return sortDirection === 'asc' ? (
      <ChevronUp className="w-3.5 h-3.5 text-kpmg-blue" />
    ) : (
      <ChevronDown className="w-3.5 h-3.5 text-kpmg-blue" />
    );
  };

  if (isLoading) {
    return (
      <div className={cn(
        'bg-white rounded-xl overflow-hidden',
        'border border-gray-200/60',
        'shadow-[0_1px_3px_rgba(0,51,141,0.04),0_1px_2px_rgba(0,0,0,0.03)]'
      )}>
        <div className="animate-pulse">
          <div className="h-11 bg-gradient-to-b from-kpmg-blue-50/80 to-kpmg-blue-50/40" />
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-14 border-t border-gray-100">
              <div className="h-3 bg-gray-100 m-4 rounded-full w-3/4" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={cn(
      'bg-white rounded-xl overflow-hidden',
      'border border-gray-200/60',
      'shadow-[0_1px_3px_rgba(0,51,141,0.04),0_1px_2px_rgba(0,0,0,0.03)]',
      className
    )}>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-gradient-to-b from-kpmg-blue-50/80 to-kpmg-blue-50/40 border-b border-kpmg-blue-100/50">
              {columns.map((column) => (
                <th
                  key={column.key}
                  className={cn(
                    'text-left text-[11px] font-semibold text-kpmg-blue-800 uppercase tracking-wider',
                    compact ? 'px-4 py-2.5' : 'px-5 py-3',
                    column.sortable && 'cursor-pointer hover:bg-kpmg-blue-100/50 transition-colors select-none'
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
                  className="px-5 py-12 text-center text-gray-500 text-sm"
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
                      'border-b border-gray-100/80 last:border-b-0',
                      'transition-colors duration-150',
                      onRowClick && 'cursor-pointer hover:bg-kpmg-blue-50/50'
                    )}
                    onClick={() => onRowClick?.(row)}
                  >
                    {columns.map((column) => (
                      <td
                        key={column.key}
                        className={cn(
                          'text-sm text-gray-700',
                          compact ? 'px-4 py-2.5' : 'px-5 py-3.5'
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
