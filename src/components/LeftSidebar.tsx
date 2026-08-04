import React, { useState, useEffect } from 'react';
import {
  AlertCircle,
  Users,
  ChefHat,
  Clock,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Bell,
  BellOff
} from 'lucide-react';
import { useRestaurant } from '../contexts/RestaurantContext';
import { getSeverityColor, getTimeAgo } from '../utils/formatting';

export const LeftSidebar: React.FC = () => {
  const { alerts, metrics, waiters, orders, setSelectedAlert, selectedWaiter, setSelectedWaiter } =
    useRestaurant();
  
  const [isCollapsed, setIsCollapsed] = useState(() => {
    const saved = localStorage.getItem('sidebarCollapsed');
    return saved ? JSON.parse(saved) : false;
  });

  const [showAlerts, setShowAlerts] = useState(() => {
    const saved = localStorage.getItem('sidebarShowAlerts');
    return saved ? JSON.parse(saved) : false;
  });

  const [expandedSections, setExpandedSections] = useState({
    alerts: true,
    occupancy: true,
    waiters: true,
    orders: true,
  });

  useEffect(() => {
    localStorage.setItem('sidebarCollapsed', JSON.stringify(isCollapsed));
  }, [isCollapsed]);

  useEffect(() => {
    localStorage.setItem('sidebarShowAlerts', JSON.stringify(showAlerts));
  }, [showAlerts]);

  const toggleSection = (section: keyof typeof expandedSections) => {
    if (isCollapsed) {
      setIsCollapsed(false);
      setExpandedSections(prev => ({ ...prev, [section]: true }));
    } else {
      setExpandedSections((prev) => ({
        ...prev,
        [section]: !prev[section],
      }));
    }
  };

  const unResolvedAlerts = alerts.filter((a) => !a.resolved);

  return (
    <aside 
      className={`${isCollapsed ? 'w-14 px-2' : 'w-80 px-4'} relative flex h-full flex-shrink-0 flex-col border-r border-[#e8eaed] bg-white/82 backdrop-blur-xl transition-all duration-300 ease-out`}
    >
      <div className="absolute -right-3 top-6 flex flex-col gap-2 z-10">
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="rounded-lg border border-[#e8eaed] bg-white p-1.5 text-[#5f6368] shadow-[0_2px_12px_rgba(60,64,67,0.08)] transition-all hover:-translate-y-0.5 hover:text-[#4285f4]"
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
        <button
          onClick={() => setShowAlerts(!showAlerts)}
          className={`rounded-lg border border-[#e8eaed] bg-white p-1.5 shadow-[0_2px_12px_rgba(60,64,67,0.08)] transition-all hover:-translate-y-0.5 ${showAlerts ? 'text-[#4285f4]' : 'text-[#5f6368]'}`}
          title={showAlerts ? "Hide Alert Badges" : "Show Alert Badges"}
        >
          {showAlerts ? <Bell size={16} /> : <BellOff size={16} />}
        </button>
      </div>

      <div className="custom-scrollbar mt-2 flex-1 space-y-4 overflow-y-auto overflow-x-hidden py-4">
        {!isCollapsed && (
          <div className="rounded-lg border border-[#e8eaed] bg-[#f8f9fa] p-4">
            <div className="text-xs font-semibold uppercase text-[#5f6368]">Live Load</div>
            <div className="mt-2 flex items-end justify-between">
              <div className="text-3xl font-bold text-[#3c4043]">{metrics.currentOccupancy}</div>
              <div className="text-sm font-medium text-[#5f6368]">of {metrics.totalCapacity} seats</div>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-white">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#4285f4] via-[#00bcd4] to-[#34a853] transition-all duration-300"
                style={{
                  width: `${metrics.totalCapacity ? (metrics.currentOccupancy / metrics.totalCapacity) * 100 : 0}%`,
                }}
              />
            </div>
          </div>
        )}
        <SidebarItem 
          icon={AlertCircle} 
          label="Critical Alerts" 
          count={unResolvedAlerts.length}
          isActive={expandedSections.alerts}
          onClick={() => toggleSection('alerts')}
          isCollapsed={isCollapsed}
          showAlerts={showAlerts}
        >
            <div className="p-4 space-y-2 max-h-48 overflow-y-auto">
              {unResolvedAlerts.length === 0 ? (
                <p className="text-sm text-gray-500 text-center py-4">
                  No active alerts
                </p>
              ) : (
                unResolvedAlerts.map((alert) => (
                  <button
                    key={alert.id}
                    onClick={() => setSelectedAlert(alert)}
                    className={`w-full p-3 rounded-lg text-left text-xs border-l-4 bg-opacity-50 hover:bg-opacity-100 transition-colors ${
                      alert.severity === 'critical'
                        ? 'bg-red-50 border-red-500'
                        : alert.severity === 'warning'
                          ? 'bg-amber-50 border-amber-500'
                          : 'bg-blue-50 border-blue-500'
                    }`}
                  >
                    <div className={`font-semibold ${getSeverityColor(alert.severity)}`}>
                      {alert.message}
                    </div>
                    <div className="text-gray-600 mt-1">
                      {getTimeAgo(alert.timestamp)}
                    </div>
                  </button>
                ))
              )}
            </div>
        </SidebarItem>

        <SidebarItem 
          icon={Users} 
          label="Table Occupancy" 
          isActive={expandedSections.occupancy}
          onClick={() => toggleSection('occupancy')}
          isCollapsed={isCollapsed}
          showAlerts={showAlerts}
        >
            <div className="p-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-gray-600">Total Capacity</span>
                <span className="font-bold text-gray-900">
                  {metrics.totalCapacity}
                </span>
              </div>
              <div className="flex justify-between items-center mb-4">
                <span className="text-sm text-gray-600">Current Guests</span>
                <span className="font-bold text-gray-900">
                  {metrics.currentOccupancy}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div
                  className="bg-blue-600 h-2.5 rounded-full transition-all duration-500"
                  style={{
                    width: `${(metrics.currentOccupancy / metrics.totalCapacity) * 100}%`,
                  }}
                ></div>
              </div>
              <div className="text-xs text-center text-gray-500 mt-1">
                {Math.round(
                  (metrics.currentOccupancy / metrics.totalCapacity) * 100
                )}
                % Occupied
              </div>
            </div>
        </SidebarItem>

        <SidebarItem 
          icon={Clock} 
          label="Waiter Performance" 
          isActive={expandedSections.waiters}
          onClick={() => toggleSection('waiters')}
          isCollapsed={isCollapsed}
          showAlerts={showAlerts}
        >
            <div className="p-4 space-y-3">
              {waiters.map((waiter) => (
                <div
                  key={waiter.id}
                  onClick={() => setSelectedWaiter(selectedWaiter?.id === waiter.id ? null : waiter)}
                  className={`flex items-center justify-between text-sm p-2 rounded cursor-pointer transition-colors ${selectedWaiter?.id === waiter.id ? 'bg-blue-50 border border-blue-200' : 'hover:bg-gray-50'}`}
                >
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-2 h-2 rounded-full ${
                        waiter.status === 'available'
                          ? 'bg-green-500'
                          : waiter.status === 'busy'
                            ? 'bg-yellow-500'
                            : 'bg-gray-400'
                      }`}
                    ></div>
                    <span className="text-gray-700">{waiter.name}</span>
                  </div>
                  <span className="font-mono text-gray-500">
                    {waiter.assignedTables.length} tables
                  </span>
                </div>
              ))}
            </div>
        </SidebarItem>

        <SidebarItem 
          icon={ChefHat} 
          label="Orders Overview" 
          isActive={expandedSections.orders}
          onClick={() => toggleSection('orders')}
          isCollapsed={isCollapsed}
          showAlerts={showAlerts}
        >
            <div className="p-4 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Pending</span>
                <span className="font-bold text-orange-600">
                  {orders.filter((o) => o.status === 'queued').length}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Preparing</span>
                <span className="font-bold text-blue-600">
                  {orders.filter((o) => o.status === 'preparing').length}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Ready</span>
                <span className="font-bold text-green-600">
                  {orders.filter((o) => o.status === 'ready').length}
                </span>
              </div>
            </div>
        </SidebarItem>
      </div>
    </aside>
  );
};

interface SidebarItemProps {
  icon: any;
  label: string;
  count?: number;
  isActive: boolean;
  onClick: () => void;
  children?: React.ReactNode;
  isCollapsed: boolean;
  showAlerts: boolean;
}

const SidebarItem: React.FC<SidebarItemProps> = ({ 
  icon: Icon, 
  label, 
  count, 
  isActive, 
  onClick,
  children,
  isCollapsed,
  showAlerts
}) => {
  if (isCollapsed) {
    return (
      <div className="relative group">
        <button
          onClick={onClick}
          className="flex w-full justify-center rounded-lg p-2 transition-colors hover:bg-[#f8f9fa]"
        >
          <Icon className={`w-6 h-6 ${count && count > 0 && showAlerts ? 'text-[#ea4335]' : 'text-[#5f6368]'}`} />
          {count !== undefined && count > 0 && showAlerts && (
            <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>
          )}
        </button>
        <div className="pointer-events-none absolute left-full top-0 z-50 ml-2 whitespace-nowrap rounded-lg bg-[#3c4043] px-2 py-1 text-xs text-white opacity-0 transition-opacity group-hover:opacity-100">
          {label} {count !== undefined && `(${count})`}
        </div>
      </div>
    );
  }

  return (
    <div className="material-panel overflow-hidden transition-all duration-300">
      <button
        onClick={(e) => {
          e.stopPropagation(); // Stop bubbling just in case
          onClick();
        }}
        className="flex w-full items-center justify-between border-b border-[#e8eaed] bg-white px-4 py-3 transition-colors hover:bg-[#f8f9fa]"
      >
        <div className="flex items-center gap-2">
          <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${count && count > 0 && showAlerts ? 'bg-[#ea4335]/10 text-[#ea4335]' : 'bg-[#4285f4]/10 text-[#4285f4]'}`}>
            <Icon className="h-4 w-4" />
          </div>
          <h3 className="font-semibold text-[#3c4043]">{label}</h3>
          {count !== undefined && (
            <span className={`ml-2 rounded px-2 py-0.5 text-xs font-bold ${count > 0 && showAlerts ? 'bg-[#ea4335]/10 text-[#ea4335]' : 'bg-[#f8f9fa] text-[#5f6368]'}`}>
              {count}
            </span>
          )}
        </div>
        <ChevronDown
          className={`w-4 h-4 text-gray-500 transition-transform duration-300 ${
            isActive ? 'rotate-180' : ''
          }`}
        />
      </button>
      
      <div className={`transition-all duration-300 ease-in-out overflow-hidden ${isActive ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}>
        {children}
      </div>
    </div>
  );
};
