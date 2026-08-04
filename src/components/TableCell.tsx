import React from 'react';
import { Armchair, Utensils, UsersRound } from 'lucide-react';
import { Table } from '../types';

interface TableCellProps {
  table: Table;
  isHovered: boolean;
}

const statusStyles = {
  available: {
    label: 'Available',
    accent: 'bg-[#34a853]',
    surface: 'bg-[#34a853]/10',
    text: 'text-[#137333]',
    border: 'border-[#34a853]/30',
  },
  occupied: {
    label: 'Occupied',
    accent: 'bg-[#fbbc05]',
    surface: 'bg-[#fbbc05]/15',
    text: 'text-[#9a6700]',
    border: 'border-[#fbbc05]/35',
  },
  empty: {
    label: 'Empty',
    accent: 'bg-[#4285f4]',
    surface: 'bg-[#4285f4]/10',
    text: 'text-[#1967d2]',
    border: 'border-[#4285f4]/30',
  },
  'in-progress': {
    label: 'Empty',
    accent: 'bg-[#4285f4]',
    surface: 'bg-[#4285f4]/10',
    text: 'text-[#1967d2]',
    border: 'border-[#4285f4]/30',
  },
  delayed: {
    label: 'Delayed',
    accent: 'bg-[#ea4335]',
    surface: 'bg-[#ea4335]/10',
    text: 'text-[#c5221f]',
    border: 'border-[#ea4335]/30',
  },
} as const;

const TableCell: React.FC<TableCellProps> = ({ table, isHovered }) => {
  const style = statusStyles[table.status] || statusStyles.available;

  return (
    <div className="flex flex-col items-center">
      <div
        className={`relative h-28 w-28 rounded-lg border bg-white p-3 shadow-[0_2px_12px_rgba(60,64,67,0.08)] transition-all duration-200 ${
          style.border
        } ${isHovered ? 'shadow-[0_8px_24px_rgba(60,64,67,0.14)]' : ''}`}
      >
        <div className={`absolute left-0 top-4 h-10 w-1 rounded-r ${style.accent}`} />
        <div className="flex items-start justify-between">
          <div>
            <div className="text-[11px] font-semibold uppercase text-[#5f6368]">Table</div>
            <div className="font-mono text-xl font-bold leading-none text-[#3c4043]">{table.number}</div>
          </div>
          <div className={`flex h-7 w-7 items-center justify-center rounded-lg ${style.surface} ${style.text}`}>
            <UsersRound className="h-3.5 w-3.5" />
          </div>
        </div>

        <div className="relative mx-auto mt-3 h-10 w-16">
          <div className={`absolute left-1/2 top-1/2 h-7 w-11 -translate-x-1/2 -translate-y-1/2 rounded-lg border ${style.border} bg-white shadow-inner`} />
          <div className={`absolute left-1/2 top-1/2 h-4 w-7 -translate-x-1/2 -translate-y-1/2 rounded-md ${style.surface}`} />
          <Armchair className={`absolute left-1/2 top-0 h-3.5 w-3.5 -translate-x-1/2 ${style.text}`} />
          <Armchair className={`absolute bottom-0 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rotate-180 ${style.text}`} />
          <Armchair className={`absolute left-0 top-1/2 h-3.5 w-3.5 -translate-y-1/2 -rotate-90 ${style.text}`} />
          <Armchair className={`absolute right-0 top-1/2 h-3.5 w-3.5 -translate-y-1/2 rotate-90 ${style.text}`} />
          <Utensils className={`absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 ${style.text}`} />
        </div>

      </div>
    </div>
  );
};

export default TableCell;
