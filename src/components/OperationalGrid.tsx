import React, { useState } from 'react';
import { useRestaurant } from '../contexts/RestaurantContext';
import TableCell from './TableCell';
import { Table } from '../types';

interface OperationalGridProps {
  tables?: Table[];
  emptyMessage?: string;
}

export const OperationalGrid: React.FC<OperationalGridProps> = ({
  tables: filteredTables,
  emptyMessage = 'No tables match this status.'
}) => {
  const { tables, setSelectedTable, selectedWaiter, selectedTable } = useRestaurant();
  const visibleTables = filteredTables ?? tables;
  const [hoveredTable, setHoveredTable] = useState<number | null>(null);

  return (
    <div className={`relative min-h-96 bg-[#f8f9fa] p-6 transition-all duration-500 ease-out ${selectedTable ? 'scale-[1.01] origin-top-left' : ''}`}>
      <div className="pointer-events-none absolute inset-0 opacity-60" style={{ backgroundImage: 'radial-gradient(#e8eaed 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
      <div className="relative mx-auto grid w-fit grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {visibleTables.map((table) => {
          const isAssigned = selectedWaiter?.assignedTables.includes(table.id);
          return (
            <div key={table.id} className="flex justify-center relative p-0">
               {isAssigned && (
                  <div className="absolute inset-0 z-0 scale-110 animate-pulse rounded-lg bg-[#4285f4]/15"></div>
               )}
              <div
                role="button"
                tabIndex={0}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setSelectedTable(table);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedTable(table);
                  }
                }}
                onMouseEnter={() => setHoveredTable(table.id)}
                onMouseLeave={() => setHoveredTable(null)}
                className={`z-10 cursor-pointer transition-all duration-200 focus:outline-none ${isAssigned ? 'rounded-lg ring-2 ring-[#4285f4] ring-offset-2' : ''}`}
              >
                <TableCell
                  table={table}
                  isHovered={hoveredTable === table.id}
                />
              </div>
            </div>
          );
        })}
      </div>
      {visibleTables.length === 0 && (
        <div className="relative mx-auto flex min-h-48 max-w-md items-center justify-center rounded-lg border border-dashed border-[#dfe5ea] bg-white/70 px-4 text-center text-sm font-semibold text-[#5f6368]">
          {emptyMessage}
        </div>
      )}
    </div>
  );
};
