import React from 'react';
import { 
  X, 
  User, 
  Users, 
  ChefHat, 
  Clock, 
  Eye, 
  CheckCircle, 
  FileText, 
  Flame, 
  Package, 
  CheckCheck, 
  Trash2 
} from 'lucide-react';
import { useRestaurant } from '../contexts/RestaurantContext';
import { TimelineEvent } from '../types';
import { formatDateTime, getTableStatusDisplay } from '../utils/formatting';
import TimelineView from './TimelineView';

export const DetailPanel: React.FC = () => {
  const { selectedTable, setSelectedTable, waiters, orders, timeline, updateTableStatus, addTimelineEvent } =
    useRestaurant();

  if (!selectedTable) return null;

  const generateCustomerId = () =>
    `CUST-${selectedTable.id}-${Date.now().toString().slice(-6)}`;

  const handleStatusUpdate = (type: string) => {
    if (!selectedTable) return;

    let newStatus = selectedTable.status;
    let description = '';
    const tableUpdates: Parameters<typeof updateTableStatus>[2] = {};
    let shouldAddTimelineEvent = type !== 'available';

    switch (type) {
      case 'customer_detected':
        tableUpdates.customerId = selectedTable.customerId || generateCustomerId();
        tableUpdates.detectedTime = selectedTable.detectedTime || new Date();
        tableUpdates.occupancyTime = selectedTable.detectedTime
          ? selectedTable.occupancyTime
          : 0;
        if (!selectedTable.detectedTime) {
          tableUpdates.seatedTime = undefined;
        }
        description = `Customers detected at Table ${selectedTable.number}`;
        break;
      case 'seated':
        newStatus = 'occupied';
        tableUpdates.customerId = selectedTable.customerId || generateCustomerId();
        tableUpdates.detectedTime = selectedTable.detectedTime || new Date();
        tableUpdates.seatedTime = selectedTable.seatedTime || new Date();
        tableUpdates.occupancyTime = selectedTable.occupancyTime || 1;
        description = `Party seated at Table ${selectedTable.number}`;
        break;
      case 'waiter_arrived':
        newStatus = 'in-progress';
        description = `Waiter arrived at Table ${selectedTable.number}`;
        break;
      case 'order_placed':
        description = `Order placed for Table ${selectedTable.number}`;
        break;
      case 'preparing':
        description = `Order for Table ${selectedTable.number} is preparing`;
        break;
      case 'ready':
        description = `Order for Table ${selectedTable.number} is ready`;
        break;
      case 'served':
        description = `Order served at Table ${selectedTable.number}`;
        break;
      case 'available':
        newStatus = 'available';
        tableUpdates.customerId = undefined;
        tableUpdates.detectedTime = undefined;
        tableUpdates.seatedTime = undefined;
        tableUpdates.occupancyTime = undefined;
        description = `Table ${selectedTable.number} cleared`;
        break;
    }

    if (newStatus !== selectedTable.status || Object.keys(tableUpdates).length > 0) {
      updateTableStatus(selectedTable.id, newStatus, tableUpdates);
    }

    if (shouldAddTimelineEvent) {
       const eventTimestamp =
         type === 'customer_detected' && (tableUpdates.detectedTime || selectedTable.detectedTime)
           ? tableUpdates.detectedTime || selectedTable.detectedTime
           : undefined;

       addTimelineEvent({
         type: type as any,
         description,
         ...(eventTimestamp ? { timestamp: eventTimestamp } : {}),
         durationFromPrevious: type === 'customer_detected' ? undefined : 1,
         tableId: selectedTable.id
       });
    }
  };

  const assignedWaiter = waiters.find((w) => w.id === selectedTable.waiterId);
  const tableOrder = orders.find((o) => o.id === selectedTable.orderId);
  const tableTimeline = timeline
    .filter((event) => event.tableId === undefined || event.tableId === selectedTable.id)
    .reduce<TimelineEvent[]>((events, event) => {
      const key = `${event.tableId ?? 'global'}-${event.type}-${event.timestamp.getTime()}`;
      const existingIndex = events.findIndex(
        (existingEvent) =>
          `${existingEvent.tableId ?? 'global'}-${existingEvent.type}-${existingEvent.timestamp.getTime()}` === key
      );

      if (existingIndex === -1) {
        events.push(event);
      } else if (!String(event.id).startsWith('evt-')) {
        events[existingIndex] = event;
      }

      return events;
    }, []);

  return (
    <div 
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#3c4043]/45 p-4 backdrop-blur-sm"
      onClick={() => setSelectedTable(null)}
    >
      <div
        className="flex max-h-[88dvh] w-full max-w-4xl animate-modal-in flex-col overflow-hidden rounded-lg border border-[#e8eaed] bg-white shadow-[0_16px_48px_rgba(60,64,67,0.24)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#e8eaed] bg-white px-6 py-4">
          <div>
            <h2 className="text-xl font-bold text-[#3c4043]">Table {selectedTable.number}</h2>
            <p className="mt-1 text-sm font-medium text-[#5f6368]">Service and detection details</p>
          </div>
          <button
            onClick={() => setSelectedTable(null)}
            className="material-button-ghost h-10 w-10 p-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto bg-[#f8f9fa] p-6">
          <div className="material-panel p-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-xs font-semibold text-[#5f6368]">
                  Status
                </div>
                <div className="mt-1 text-sm font-bold text-[#3c4043]">
                  {getTableStatusDisplay(selectedTable.status)}
                </div>
              </div>
              <div>
                <div className="text-xs font-semibold text-[#5f6368]">
                  Occupancy Time
                </div>
                <div className="mt-1 font-mono text-sm font-bold text-[#3c4043]">
                  {selectedTable.occupancyTime !== undefined
                    ? `${selectedTable.occupancyTime}m`
                    : 'N/A'}
                </div>
              </div>
              <div>
                <div className="text-xs font-semibold text-[#5f6368]">
                  Customer ID
                </div>
                <div className="mt-1 font-mono text-sm text-[#3c4043]">
                  {selectedTable.customerId || 'N/A'}
                </div>
              </div>
              <div>
                <div className="text-xs font-semibold text-[#5f6368]">
                  Seated Time
                </div>
                <div className="mt-1 font-mono text-xs text-[#3c4043]">
                  {selectedTable.seatedTime
                    ? formatDateTime(selectedTable.seatedTime)
                    : 'N/A'}
                </div>
              </div>
              <div>
                <div className="text-xs font-semibold text-[#5f6368]">
                  Detection Time
                </div>
                <div className="mt-1 font-mono text-xs text-[#3c4043]">
                  {selectedTable.detectedTime
                    ? formatDateTime(selectedTable.detectedTime)
                    : 'N/A'}
                </div>
              </div>
            </div>
          </div>

          {assignedWaiter && (
            <div className="material-panel p-4">
              <div className="flex items-center gap-2 mb-3">
                <User className="w-5 h-5 text-[#00bcd4]" />
                <h3 className="font-semibold text-[#3c4043]">Assigned Waiter</h3>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Name</span>
                  <span className="font-medium text-gray-900">
                    {assignedWaiter.name}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Status</span>
                  <span className="font-medium text-gray-900 capitalize">
                    {assignedWaiter.status}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Tables Assigned</span>
                  <span className="font-medium text-gray-900">
                    {assignedWaiter.assignedTables.length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Avg Response Time</span>
                  <span className="font-medium text-gray-900">
                    {assignedWaiter.averageResponseTime}s
                  </span>
                </div>
              </div>
            </div>
          )}

          {tableOrder && (
            <div className="material-panel p-4">
              <div className="flex items-center gap-2 mb-3">
                <ChefHat className="w-5 h-5 text-[#fbbc05]" />
                <h3 className="font-semibold text-[#3c4043]">Order Status</h3>
                {tableOrder.isDelayed && (
                  <span className="ml-auto px-2 py-1 bg-red-100 text-red-700 text-xs font-semibold rounded">
                    Delayed
                  </span>
                )}
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Order ID</span>
                  <span className="text-sm font-mono font-medium text-gray-900">
                    {tableOrder.id}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Status</span>
                  <span className="text-sm font-medium text-gray-900 capitalize">
                    {tableOrder.status.replace('-', ' ')}
                  </span>
                </div>
                <div className="border-t border-gray-200 pt-2">
                  <h4 className="text-xs font-semibold text-gray-700 uppercase mb-2">
                    Items
                  </h4>
                  <div className="space-y-1">
                    {tableOrder.items.map((item) => (
                      <div key={item.id} className="text-sm text-gray-700">
                        <span className="font-medium">{item.name}</span>
                        <span className="text-gray-500"> x{item.quantity}</span>
                        {item.specialRequests && (
                          <div className="text-xs text-gray-600 italic">
                            {item.specialRequests}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Quick Actions */}
          <div className="material-panel p-4">
            <h3 className="mb-3 text-sm font-semibold text-[#3c4043]">Quick Actions</h3>
            <div className="grid grid-cols-4 gap-2">
              <button 
                onClick={() => handleStatusUpdate('customer_detected')}
                className="flex flex-col items-center gap-1 rounded-lg border border-[#e8eaed] bg-white p-2 text-xs font-medium text-[#5f6368] transition-all hover:-translate-y-0.5 hover:text-[#4285f4] hover:shadow-[0_2px_12px_rgba(60,64,67,0.08)]"
                title="Customer Detected"
              >
                <Eye className="w-5 h-5" />
                <span>Detected</span>
              </button>
              <button 
                onClick={() => handleStatusUpdate('seated')}
                className="flex flex-col items-center gap-1 rounded-lg border border-[#e8eaed] bg-white p-2 text-xs font-medium text-[#5f6368] transition-all hover:-translate-y-0.5 hover:text-[#34a853] hover:shadow-[0_2px_12px_rgba(60,64,67,0.08)]"
                title="Seated"
              >
                <Users className="w-5 h-5" />
                <span>Seated</span>
              </button>
              <button 
                onClick={() => handleStatusUpdate('waiter_arrived')}
                className="flex flex-col items-center gap-1 rounded-lg border border-[#e8eaed] bg-white p-2 text-xs font-medium text-[#5f6368] transition-all hover:-translate-y-0.5 hover:text-[#00bcd4] hover:shadow-[0_2px_12px_rgba(60,64,67,0.08)]"
                title="Waiter Arrived"
              >
                <CheckCircle className="w-5 h-5" />
                <span>Arrived</span>
              </button>
              <button 
                onClick={() => handleStatusUpdate('order_placed')}
                className="flex flex-col items-center gap-1 rounded-lg border border-[#e8eaed] bg-white p-2 text-xs font-medium text-[#5f6368] transition-all hover:-translate-y-0.5 hover:text-[#fbbc05] hover:shadow-[0_2px_12px_rgba(60,64,67,0.08)]"
                title="Order Placed"
              >
                <FileText className="w-5 h-5" />
                <span>Ordered</span>
              </button>
              <button 
                onClick={() => handleStatusUpdate('preparing')}
                className="flex flex-col items-center gap-1 rounded-lg border border-[#e8eaed] bg-white p-2 text-xs font-medium text-[#5f6368] transition-all hover:-translate-y-0.5 hover:text-[#ea4335] hover:shadow-[0_2px_12px_rgba(60,64,67,0.08)]"
                title="Preparing"
              >
                <Flame className="w-5 h-5" />
                <span>Cooking</span>
              </button>
              <button 
                onClick={() => handleStatusUpdate('ready')}
                className="flex flex-col items-center gap-1 rounded-lg border border-[#e8eaed] bg-white p-2 text-xs font-medium text-[#5f6368] transition-all hover:-translate-y-0.5 hover:text-[#fbbc05] hover:shadow-[0_2px_12px_rgba(60,64,67,0.08)]"
                title="Food Ready"
              >
                <Package className="w-5 h-5" />
                <span>Ready</span>
              </button>
              <button 
                onClick={() => handleStatusUpdate('served')}
                className="flex flex-col items-center gap-1 rounded-lg border border-[#e8eaed] bg-white p-2 text-xs font-medium text-[#5f6368] transition-all hover:-translate-y-0.5 hover:text-[#34a853] hover:shadow-[0_2px_12px_rgba(60,64,67,0.08)]"
                title="Served"
              >
                <CheckCheck className="w-5 h-5" />
                <span>Served</span>
              </button>
              <button 
                onClick={() => handleStatusUpdate('available')}
                className="flex flex-col items-center gap-1 rounded-lg border border-[#e8eaed] bg-white p-2 text-xs font-medium text-[#5f6368] transition-all hover:-translate-y-0.5 hover:text-[#3c4043] hover:shadow-[0_2px_12px_rgba(60,64,67,0.08)]"
                title="Clear Table"
              >
                <Trash2 className="w-5 h-5" />
                <span>Clear</span>
              </button>
            </div>
          </div>

          <div>
            <h3 className="mb-4 flex items-center gap-2 font-semibold text-[#3c4043]">
              <Clock className="w-5 h-5 text-[#4285f4]" />
              Service Timeline
            </h3>
            <TimelineView events={tableTimeline} />
          </div>
        </div>

        <div className="flex gap-3 border-t border-[#e8eaed] bg-white px-6 py-4">
          <button className="material-button-primary flex-1">
            Notify Waiter
          </button>
          <button className="material-button-ghost flex-1 text-[#9a6700]">
            Priority
          </button>
        </div>
      </div>
    </div>
  );
};
