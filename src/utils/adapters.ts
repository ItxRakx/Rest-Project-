
import {
  Table,
  Waiter,
  Camera,
  Alert,
  Order,
  TimelineEvent,
  OrderItem
} from '../types';

// Helper function to safely convert strings to Date objects
const parseDate = (dateStr: string | Date | undefined | null): Date | undefined => {
  if (!dateStr) return undefined;
  if (dateStr instanceof Date) return dateStr;
  const date = new Date(dateStr);
  return isNaN(date.getTime()) ? undefined : date;
};

// Table adapter
export const adaptTable = (data: any): Table => ({
  id: data.id,
  number: String(data.number),
  status: data.status,
  customerId: data.customerId,
  waiterId: data.waiterId,
  detectedTime: parseDate(data.detectedTime),
  seatedTime: parseDate(data.seatedTime),
  orderId: data.orderId,
  x: data.x || 0,
  y: data.y || 0,
  occupancyTime: data.occupancyTime ?? undefined
});

// Waiter adapter
export const adaptWaiter = (data: any): Waiter => ({
  id: String(data.id),
  name: data.name,
  status: data.status,
  assignedTables: data.assignedTables || [],
  currentTask: data.currentTask,
  averageResponseTime: data.averageResponseTime || 0,
  delayedTables: data.delayedTables || 0
});

// Order adapter
export const adaptOrder = (data: any): Order => ({
  id: data.id,
  tableId: data.tableId,
  status: data.status,
  items: (data.items || []).map(adaptOrderItem),
  placedTime: parseDate(data.placedTime) || new Date(),
  estimatedReadyTime: parseDate(data.estimatedReadyTime),
  actualReadyTime: parseDate(data.actualReadyTime),
  deliveredTime: parseDate(data.deliveredTime),
  isDelayed: data.isDelayed || false
});

const adaptOrderItem = (data: any): OrderItem => ({
  id: data.id,
  name: data.name,
  quantity: data.quantity,
  specialRequests: data.specialRequests
});

// Camera adapter
export const adaptCamera = (data: any): Camera => ({
  id: data.id,
  name: data.name,
  zone: data.zone,
  status: data.status,
  x: data.x || 0,
  y: data.y || 0
});

// Alert adapter
export const adaptAlert = (data: any): Alert => ({
  id: data.id,
  type: data.type,
  severity: data.severity,
  message: data.message,
  timestamp: parseDate(data.timestamp) || new Date(),
  resourceId: data.resourceId,
  resourceType: data.resourceType,
  resolved: data.resolved || false
});

// TimelineEvent adapter
export const adaptTimelineEvent = (data: any): TimelineEvent => ({
  id: data.id,
  type: data.type,
  timestamp: parseDate(data.timestamp) || new Date(),
  description: data.description,
  durationFromPrevious: data.durationFromPrevious,
  tableId: data.tableId
});
