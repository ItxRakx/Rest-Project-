import { useEffect, useState } from 'react';
import { Activity, AlertTriangle, Camera, ChefHat, Clock3, Table2, UsersRound } from 'lucide-react';
import { api } from '../lib/api';
import { DashboardKpi, HomeDashboardData } from '../types';

const emptyDashboard: HomeDashboardData = {
  database: 'restaurant_db',
  generatedAt: '',
  tableCount: 0,
  tables: [],
  kpis: {
    todaysTotalOrdersTaken: {
      value: null,
      available: false,
      reason: 'Dashboard data has not loaded yet.'
    },
    todaysTotalFoodDelivered: {
      value: null,
      available: false,
      reason: 'Dashboard data has not loaded yet.'
    },
    averageServiceTime: {
      value: null,
      available: false,
      reason: 'Dashboard data has not loaded yet.'
    },
    busiestTable: {
      value: null,
      available: false,
      reason: 'Dashboard data has not loaded yet.'
    },
    occupiedTables: {
      value: null,
      available: false,
      reason: 'Dashboard data has not loaded yet.'
    },
    vacantTables: {
      value: null,
      available: false,
      reason: 'Dashboard data has not loaded yet.'
    },
    delayedServiceEvents: {
      value: null,
      available: false,
      reason: 'Dashboard data has not loaded yet.'
    },
    activeCamera: {
      value: null,
      available: false,
      reason: 'Dashboard data has not loaded yet.'
    }
  }
};

const formatKpiValue = (kpi: DashboardKpi, fallback = '-') => {
  if (!kpi.available || kpi.value === null || kpi.value === undefined) return fallback;
  if (kpi.unit === 'minutes') return `${kpi.value}m`;
  if (kpi.unit === 'seconds') return `${kpi.value}s`;
  return String(kpi.value);
};

function KpiCard({
  label,
  kpi,
  icon: Icon,
  accent
}: {
  label: string;
  kpi: DashboardKpi;
  icon: typeof Activity;
  accent: string;
}) {
  return (
    <div className="rounded-lg border border-[#dfe5ea] bg-white p-4 shadow-[0_12px_30px_rgba(60,64,67,0.08)]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-[#5f6368]">{label}</p>
          <div className="mt-3 text-3xl font-bold tracking-normal text-[#202124]">
            {formatKpiValue(kpi)}
          </div>
        </div>
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ${accent}`}>
          <Icon size={22} />
        </div>
      </div>
      {!kpi.available && (
        <p className="mt-3 text-sm leading-5 text-[#6b7280]">{kpi.reason}</p>
      )}
      {kpi.available && typeof kpi.orderCount === 'number' && !kpi.detail && (
        <p className="mt-3 text-sm font-medium text-[#5f6368]">
          {kpi.orderCount} orders today
        </p>
      )}
      {kpi.available && kpi.detail && (
        <p className="mt-3 text-sm font-medium text-[#5f6368]">{kpi.detail}</p>
      )}
    </div>
  );
}

export default function HomeDashboard() {
  const [dashboard, setDashboard] = useState<HomeDashboardData>(emptyDashboard);

  useEffect(() => {
    let active = true;

    const loadDashboard = async () => {
      const data = await api.getDashboard(emptyDashboard);
      if (active) setDashboard(data);
    };

    loadDashboard();
    const interval = window.setInterval(loadDashboard, 15000);

    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, []);

  return (
    <div className="flex h-full flex-col gap-5">
      <section className="w-full">
        <div className="mb-4">
          <h1 className="text-2xl font-bold text-[#202124]">Home Dashboard</h1>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            label="Today's Total Orders Taken"
            kpi={dashboard.kpis.todaysTotalOrdersTaken}
            icon={Activity}
            accent="bg-[#e8f0fe] text-[#1a73e8]"
          />
          <KpiCard
            label="Today's Total Food Delivered"
            kpi={dashboard.kpis.todaysTotalFoodDelivered}
            icon={ChefHat}
            accent="bg-[#e6f4ea] text-[#137333]"
          />
          <KpiCard
            label="Average Service Time"
            kpi={dashboard.kpis.averageServiceTime}
            icon={Clock3}
            accent="bg-[#fef7e0] text-[#b06000]"
          />
          <KpiCard
            label="Busiest Table"
            kpi={dashboard.kpis.busiestTable}
            icon={Table2}
            accent="bg-[#fce8e6] text-[#c5221f]"
          />
          <KpiCard
            label="Occupied Tables"
            kpi={dashboard.kpis.occupiedTables}
            icon={UsersRound}
            accent="bg-[#fff4d7] text-[#9a6700]"
          />
          <KpiCard
            label="Vacant Tables"
            kpi={dashboard.kpis.vacantTables}
            icon={Table2}
            accent="bg-[#e8f0fe] text-[#1967d2]"
          />
          <KpiCard
            label="Delayed Service Events"
            kpi={dashboard.kpis.delayedServiceEvents}
            icon={AlertTriangle}
            accent="bg-[#fce8e6] text-[#c5221f]"
          />
          <KpiCard
            label="Active Camera"
            kpi={dashboard.kpis.activeCamera}
            icon={Camera}
            accent="bg-[#e6f4ea] text-[#137333]"
          />
        </div>
      </section>
    </div>
  );
}
