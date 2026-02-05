'use client';

import { motion } from 'framer-motion';
import { TableColumn } from '@/types';
import { staggerContainer, staggerItem } from '@/lib/design-system';

interface TableMessageProps {
  columns: TableColumn[];
  data: Record<string, unknown>[];
}

export function TableMessage({ columns, data }: TableMessageProps) {
  if (data.length === 0) {
    return (
      <div className="text-sm text-gray-500 text-center py-4">
        No data available
      </div>
    );
  }

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={staggerContainer}
      className="overflow-x-auto -mx-4"
    >
      <table className="w-full min-w-[400px]">
        <thead>
          <tr className="border-b border-gray-100">
            {columns.map((column) => (
              <th
                key={column.key}
                className="px-4 py-2 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider"
                style={{ width: column.width }}
              >
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, rowIndex) => (
            <motion.tr
              key={rowIndex}
              variants={staggerItem}
              className="border-b border-gray-50 last:border-b-0"
            >
              {columns.map((column) => (
                <td
                  key={column.key}
                  className="px-4 py-2 text-sm text-gray-700"
                >
                  {formatValue(row[column.key])}
                </td>
              ))}
            </motion.tr>
          ))}
        </tbody>
      </table>
    </motion.div>
  );
}

function formatValue(value: unknown): string {
  if (value === null || value === undefined) return '-';
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (typeof value === 'number') {
    // Format currency if the value looks like money
    if (value >= 1000) {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
      }).format(value);
    }
    return value.toLocaleString();
  }
  if (value instanceof Date) {
    return value.toLocaleDateString();
  }
  return String(value);
}
