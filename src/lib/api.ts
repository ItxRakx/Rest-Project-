import {
  adaptTable,
  adaptWaiter,
  adaptOrder,
  adaptCamera,
  adaptAlert,
  adaptTimelineEvent
} from '../utils/adapters';

const API_BASE = 'http://localhost:3000/api';
const REQUEST_TIMEOUT_MS = 10000;

// Helper function to fetch with error handling
const fetchWithFallback = async <T, U>(
  url: string,
  fallbackData: T,
  adapterFn: (data: any) => U = (data) => data,
  init?: RequestInit
): Promise<T> => {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      ...init,
      signal: controller.signal
    });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    // If data is an array, map each item with adapter
    if (Array.isArray(data)) {
      return data.map(adapterFn) as unknown as T;
    }
    // If data is an object, adapt it
    return adapterFn(data) as unknown as T;
  } catch (error) {
    console.warn(`Failed to fetch ${url}, using fallback data`, error);
    return fallbackData;
  } finally {
    window.clearTimeout(timeout);
  }
};

export const api = {
  getTables: (fallback: any[]) => fetchWithFallback(`${API_BASE}/tables`, fallback, adaptTable),
  getStaff: (fallback: any[]) => fetchWithFallback(`${API_BASE}/staff`, fallback, adaptWaiter),
  getOrders: (fallback: any[]) => fetchWithFallback(`${API_BASE}/orders`, fallback, adaptOrder),
  getCameras: (fallback: any[]) => fetchWithFallback(`${API_BASE}/cameras`, fallback, adaptCamera),
  getAlerts: (fallback: any[]) => fetchWithFallback(`${API_BASE}/alerts`, fallback, adaptAlert),
  getTimeline: (fallback: any[]) => fetchWithFallback(`${API_BASE}/timeline`, fallback, adaptTimelineEvent),
  getMetrics: (fallback: any) => fetchWithFallback(`${API_BASE}/metrics`, fallback),
  getDashboard: (fallback: any) => fetchWithFallback(`${API_BASE}/dashboard`, fallback),
  getDataQualitySummary: (fallback: any) =>
    fetchWithFallback(`${API_BASE}/internal/data-quality/summary`, fallback),
  runDataQualityChecks: (fallback: any) =>
    fetchWithFallback(`${API_BASE}/internal/data-quality/run`, fallback, (data) => data, {
      method: 'POST'
    })
};
