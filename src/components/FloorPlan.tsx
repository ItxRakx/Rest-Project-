import React, { useEffect, useState } from 'react';
import { useRestaurant } from '../contexts/RestaurantContext';
import { usePlayback } from '../contexts/PlaybackContext';
import { Maximize2, Minimize2, Map, Layers } from 'lucide-react';
import { OperationalGrid } from './OperationalGrid';
import { DashboardVideoPlayer } from './DashboardVideoPlayer';
import { TableStatus } from '../types';

type StatusFilter = 'all' | 'available' | 'occupied' | 'empty' | 'delayed' | null;

export const FloorPlan: React.FC = () => {
  const { tables } = useRestaurant();
  const { isPlaybackView, isPlaying, currentTime } = usePlayback();

  const [isMinimized, setIsMinimized] = useState(() => {
    const saved = localStorage.getItem('floorPlanMinimized');
    return saved ? JSON.parse(saved) : false;
  });

  const [activeView, setActiveView] = useState<'grid' | 'map'>('map');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>(null);

  useEffect(() => {
    if (isPlaybackView) {
      setActiveView('map');
    }
  }, [isPlaybackView]);

  useEffect(() => {
    localStorage.setItem('floorPlanMinimized', JSON.stringify(isMinimized));
  }, [isMinimized]);

  const stats = {
    available: tables.filter((table) => table.status === 'available').length,
    occupied: tables.filter((table) => table.status === 'occupied').length,
    empty: tables.filter((table) => table.status === 'empty' || table.status === 'in-progress').length,
    delayed: tables.filter((table) => table.status === 'delayed').length,
  };
  const filteredTables =
    statusFilter === null
      ? []
      : statusFilter === 'all'
        ? tables
        : tables.filter((table) => tableMatchesFilter(table.status, statusFilter));

  return (
    <section
      className={`material-panel overflow-hidden transition-all duration-300 ${
        isMinimized ? 'h-auto' : 'flex h-full flex-col'
      }`}
    >
      <div className="flex flex-shrink-0 items-center justify-between gap-4 border-b border-[#e8eaed] bg-white px-5 py-4">
        <div className="flex min-w-0 items-center gap-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#4285f4]/10 text-[#4285f4]">
            <Layers className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-[#3c4043]">Ground Floor</h2>
            <p className="mt-1 text-sm font-medium text-[#5f6368]">
              {tables.length} tables / {isMinimized ? 'Summary View' : activeView === 'grid' ? 'Operational Grid' : 'Live Map'}
            </p>
          </div>

          {!isMinimized && (
            <div className="ml-2 hidden items-center gap-3 text-xs lg:flex">
              <ViewToggle activeView={activeView} setActiveView={setActiveView} />
              <Legend
                label="All"
                count={tables.length}
                color="gray"
                active={statusFilter === 'all'}
                onClick={() => {
                  setStatusFilter('all');
                  setActiveView('grid');
                }}
              />
              <Legend label="Occupied" count={stats.occupied} color="yellow" active={statusFilter === 'occupied'} onClick={() => { setStatusFilter('occupied'); setActiveView('grid'); }} />
              <Legend label="Empty" count={stats.empty} color="blue" active={statusFilter === 'empty'} onClick={() => { setStatusFilter('empty'); setActiveView('grid'); }} />
              <Legend label="Delayed" count={stats.delayed} color="red" active={statusFilter === 'delayed'} onClick={() => { setStatusFilter('delayed'); setActiveView('grid'); }} />
            </div>
          )}
        </div>

        <button
          onClick={() => setIsMinimized(!isMinimized)}
          className="material-button-ghost h-10 w-10 p-0"
          title={isMinimized ? 'Expand Floor Plan' : 'Minimize Floor Plan'}
        >
          {isMinimized ? <Maximize2 size={18} /> : <Minimize2 size={18} />}
        </button>
      </div>

      {isMinimized && (
        <div className="grid grid-cols-4 gap-3 border-t border-[#e8eaed] bg-[#f8f9fa] p-4">
          <MiniStat label="Available" value={stats.available} color="green" />
          <MiniStat label="Occupied" value={stats.occupied} color="yellow" />
          <MiniStat label="Empty" value={stats.empty} color="blue" />
          <MiniStat label="Delayed" value={stats.delayed} color="red" />
        </div>
      )}

      <div
        className={`overflow-hidden transition-all duration-300 ease-out ${
          isMinimized ? 'h-0 opacity-0' : 'min-h-0 flex-1 opacity-100'
        }`}
      >
        <div className="border-b border-[#e8eaed] bg-[#f8f9fa] px-5 py-3 lg:hidden">
          <ViewToggle activeView={activeView} setActiveView={setActiveView} />
        </div>
        {activeView === 'grid' ? (
          <div className={`${statusFilter === null ? 'h-0 overflow-hidden' : 'min-h-[360px] overflow-auto'}`}>
            <OperationalGrid
              tables={filteredTables}
              emptyMessage={
                statusFilter === null
                  ? 'Select All, Occupied, Empty, or Delayed to view matching tables.'
                  : 'No tables match this status.'
              }
            />
          </div>
        ) : (
          <div className="relative h-[60vh] w-full flex-shrink-0 bg-[#f8f9fa]">
            <DashboardVideoPlayer
              src="/simulation.mp4"
              showControls={false}
              autoPlay
              loop
              muted
              objectFit="cover"
              className="h-full w-full"
              isPlaying={isPlaying}
              currentTime={currentTime / 1000}
            />
            <div className="pointer-events-none absolute left-4 top-4 rounded-lg border border-[#e8eaed] bg-white/88 px-3 py-1 text-xs font-semibold text-[#3c4043] backdrop-blur">
              Floor Plan Feed
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

const tableMatchesFilter = (status: TableStatus, filter: StatusFilter) => {
  if (filter === null || filter === 'all') return true;
  if (filter === 'empty') return status === 'empty' || status === 'in-progress';
  return status === filter;
};

const ViewToggle: React.FC<{
  activeView: 'grid' | 'map';
  setActiveView: (view: 'grid' | 'map') => void;
}> = ({ activeView, setActiveView }) => (
  <div className="flex rounded-lg border border-[#e8eaed] bg-white p-1 shadow-[0_2px_8px_rgba(60,64,67,0.06)]">
    <button
      onClick={() => setActiveView('map')}
      className={`flex items-center gap-2 rounded-md px-3 py-1.5 text-sm transition-all ${
        activeView === 'map'
          ? 'bg-[#4285f4] text-white shadow-[0_2px_8px_rgba(66,133,244,0.28)]'
          : 'text-[#5f6368] hover:bg-[#f8f9fa] hover:text-[#3c4043]'
      }`}
    >
      <Map size={14} />
      Map
    </button>
  </div>
);

const Legend: React.FC<{
  label: string;
  count: number;
  color: 'green' | 'yellow' | 'blue' | 'red' | 'gray';
  active?: boolean;
  onClick?: () => void;
}> = ({
  label,
  count,
  color,
  active = false,
  onClick,
}) => {
  const classes = {
    green: 'bg-[#34a853]/10 text-[#137333] before:bg-[#34a853]',
    yellow: 'bg-[#fbbc05]/15 text-[#9a6700] before:bg-[#fbbc05]',
    blue: 'bg-[#4285f4]/10 text-[#1967d2] before:bg-[#4285f4]',
    red: 'bg-[#ea4335]/10 text-[#c5221f] before:bg-[#ea4335]',
    gray: 'bg-[#f1f3f4] text-[#3c4043] before:bg-[#5f6368]',
  }[color];

  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative rounded px-2 py-1 pl-6 font-semibold transition-all before:absolute before:left-2 before:top-1/2 before:h-2.5 before:w-2.5 before:-translate-y-1/2 before:rounded-full hover:-translate-y-0.5 hover:shadow-[0_2px_8px_rgba(60,64,67,0.12)] ${classes} ${
        active ? 'ring-2 ring-[#4285f4]/30 ring-offset-1' : ''
      }`}
      title={`Show ${label.toLowerCase()} tables`}
    >
      {label} {count}
    </button>
  );
};

const MiniStat: React.FC<{ label: string; value: number; color: 'green' | 'yellow' | 'blue' | 'red' }> = ({
  label,
  value,
  color,
}) => {
  const colorClasses = {
    green: 'text-[#137333]',
    yellow: 'text-[#9a6700]',
    blue: 'text-[#1967d2]',
    red: 'text-[#c5221f]',
  }[color];

  return (
    <div className="rounded-lg border border-[#e8eaed] bg-white p-3 text-center">
      <div className={`text-xl font-bold ${colorClasses}`}>{value}</div>
      <div className="mt-1 text-xs font-medium text-[#5f6368]">{label}</div>
    </div>
  );
};
