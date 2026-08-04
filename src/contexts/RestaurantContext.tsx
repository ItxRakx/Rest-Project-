import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  Table,
  Waiter,
  Camera,
  Alert,
  Order,
  RestaurantMetrics,
  TimelineEvent,
  SpatialObject,
} from '../types';
import { api } from '../lib/api';

interface RestaurantContextType {
  tables: Table[];
  waiters: Waiter[];
  cameras: Camera[];
  alerts: Alert[];
  orders: Order[];
  timeline: TimelineEvent[];
  metrics: RestaurantMetrics;
  selectedTable: Table | null;
  selectedCamera: Camera | null;
  selectedAlert: Alert | null;
  selectedWaiter: Waiter | null;
  setSelectedTable: (table: Table | null) => void;
  setSelectedCamera: (camera: Camera | null) => void;
  setSelectedAlert: (alert: Alert | null) => void;
  setSelectedWaiter: (waiter: Waiter | null) => void;
  liveMode: boolean;
  setLiveMode: (mode: boolean) => void;
  updateTableStatus: (
    tableId: number,
    status: Table['status'],
    updates?: Partial<Pick<Table, 'customerId' | 'detectedTime' | 'seatedTime' | 'occupancyTime'>>
  ) => void;
  addTimelineEvent: (event: Omit<TimelineEvent, 'id' | 'timestamp'> & { timestamp?: Date }) => void;
  spatialData: SpatialObject[];
  updateSpatialData: (objects: SpatialObject[]) => void;
  homographyMatrix: number[][] | null;
  setHomographyMatrix: (matrix: number[][]) => void;
}

const RestaurantContext = createContext<RestaurantContextType | undefined>(
  undefined
);

const tableMatches = (left: Table | null, right: Table) =>
  left ? left.id === right.id : false;

export const RestaurantProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [tables, setTables] = useState<Table[]>([]);
  const [waiters, setWaiters] = useState<Waiter[]>([]);
  const [cameras, setCameras] = useState<Camera[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [timeline, setTimeline] = useState<TimelineEvent[]>([]);
  const [selectedTable, setSelectedTable] = useState<Table | null>(null);
  const [selectedCamera, setSelectedCamera] = useState<Camera | null>(null);
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
  const [selectedWaiter, setSelectedWaiter] = useState<Waiter | null>(null);
  const [liveMode, setLiveMode] = useState(true);
  const [spatialData, setSpatialData] = useState<SpatialObject[]>([]);
  const [homographyMatrix, setHomographyMatrix] = useState<number[][] | null>(null);
  
  const [metrics, setMetrics] = useState<RestaurantMetrics>({
    totalTables: 0,
    occupiedTables: 0,
    availableTables: 0,
    averageOccupancyTime: 0,
    averageServiceTime: 0,
    averageWaitTime: 0,
    slaCompliance: 0,
    activeWaiters: 0,
    ordersInQueue: 0,
    ordersDelayed: 0,
    totalCapacity: 0,
    currentOccupancy: 0,
  });

  const refreshData = useCallback(async () => {
    const [
      tablesData,
      waitersData,
      camerasData,
      alertsData,
      ordersData,
      timelineData,
      metricsData
    ] = await Promise.all([
      api.getTables([]),
      api.getStaff([]),
      api.getCameras([]),
      api.getAlerts([]),
      api.getOrders([]),
      api.getTimeline([]),
      api.getMetrics({
        totalTables: 0,
        occupiedTables: 0,
        availableTables: 0,
        averageOccupancyTime: 0,
        averageServiceTime: 0,
        averageWaitTime: 0,
        slaCompliance: 0,
        activeWaiters: 0,
        ordersInQueue: 0,
        ordersDelayed: 0,
        totalCapacity: 0,
        currentOccupancy: 0,
      })
    ]);

    setTables(tablesData);
    setWaiters(waitersData);
    setCameras(camerasData);
    setAlerts(alertsData);
    setOrders(ordersData);
    setTimeline(timelineData);
    setMetrics(metricsData);
    setSelectedCamera((currentCamera) => currentCamera || camerasData[0] || null);
    setSelectedTable((currentTable) =>
      tablesData.find((table) => tableMatches(currentTable, table)) || currentTable
    );
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  useEffect(() => {
    if (!liveMode) return;

    const refreshInterval = setInterval(() => {
      refreshData();
    }, 5000);

    return () => {
      clearInterval(refreshInterval);
    };
  }, [liveMode, refreshData]);

  // Keep the mock spatial data for now
  useEffect(() => {
    if (!liveMode) return;

    // Define mock paths for waiters (Keyframes)
    const WAITER_PATHS = {
      'W1': [ // Kitchen (Top Right) to Table 4 (35, 35)
        { x: 80, y: 20 }, { x: 75, y: 22 }, { x: 70, y: 25 }, { x: 60, y: 30 }, { x: 50, y: 32 }, { x: 40, y: 35 }, { x: 35, y: 35 },
        { x: 35, y: 35 }, { x: 35, y: 35 }, // Stay
        { x: 40, y: 35 }, { x: 50, y: 32 }, { x: 60, y: 30 }, { x: 70, y: 25 }, { x: 80, y: 20 }
      ],
      'W2': [ // Kitchen to Table 10 (35, 60) - Bottom Left ish
        { x: 80, y: 20 }, { x: 80, y: 30 }, { x: 80, y: 40 }, { x: 70, y: 50 }, { x: 60, y: 60 }, { x: 50, y: 60 }, { x: 35, y: 60 },
        { x: 35, y: 60 }, { x: 35, y: 60 },
        { x: 50, y: 60 }, { x: 60, y: 60 }, { x: 70, y: 50 }, { x: 80, y: 40 }, { x: 80, y: 30 }, { x: 80, y: 20 }
      ]
    };

    let step = 0;
    const totalSteps = 200; // Resolution of the loop

    // Simulate spatial data stream with path interpolation
    const spatialInterval = setInterval(() => {
      step = (step + 1) % totalSteps;
      
      const newSpatialData: SpatialObject[] = [];
      
      // Helper to get position based on step
      const getPos = (path: {x:number, y:number}[], offset: number = 0) => {
          const pathIndex = Math.floor(((step + offset) % totalSteps) / totalSteps * path.length);
          return path[pathIndex % path.length];
      };

      const w1Pos = getPos(WAITER_PATHS['W1']);
      newSpatialData.push({ id: 'W1-Obj', x: w1Pos.x, y: w1Pos.y, type: 'human', label: 'W1' });

      const w2Pos = getPos(WAITER_PATHS['W2'], 50); // Offset W2
      newSpatialData.push({ id: 'W2-Obj', x: w2Pos.x, y: w2Pos.y, type: 'human', label: 'W2' });

      // Add some static customers
      newSpatialData.push({ id: 'C1', x: 20, y: 85, type: 'human', label: 'Customer' });

      setSpatialData(newSpatialData);
    }, 100);

    return () => {
      clearInterval(spatialInterval);
    };
  }, [liveMode]);

  const updateTableStatus = (
    tableId: number,
    status: Table['status'],
    updates: Partial<Pick<Table, 'customerId' | 'detectedTime' | 'seatedTime' | 'occupancyTime'>> = {}
  ) => {
    setTables((prevTables) =>
      prevTables.map((table) =>
        table.id === tableId ? { ...table, status, ...updates } : table
      )
    );
    setSelectedTable((prevTable) =>
      prevTable && prevTable.id === tableId
        ? { ...prevTable, status, ...updates }
        : prevTable
    );
  };

  const addTimelineEvent = (event: Omit<TimelineEvent, 'id' | 'timestamp'> & { timestamp?: Date }) => {
    const newEvent: TimelineEvent = {
      ...event,
      id: `evt-${Date.now()}`,
      timestamp: event.timestamp || new Date(),
    };
    setTimeline((prev) => [newEvent, ...prev]);
  };

  return (
    <RestaurantContext.Provider
      value={{
        tables,
        waiters,
        cameras,
        alerts,
        orders,
        timeline,
        metrics,
        selectedTable,
        selectedCamera,
        selectedAlert,
        selectedWaiter,
        setSelectedTable,
        setSelectedCamera,
        setSelectedAlert,
        setSelectedWaiter,
        liveMode,
        setLiveMode,
        updateTableStatus,
        addTimelineEvent,
        spatialData,
        updateSpatialData: setSpatialData,
        homographyMatrix,
        setHomographyMatrix,
      }}
    >
      {children}
    </RestaurantContext.Provider>
  );
};

export const useRestaurant = () => {
  const context = useContext(RestaurantContext);
  if (!context) {
    throw new Error('useRestaurant must be used within RestaurantProvider');
  }
  return context;
};
