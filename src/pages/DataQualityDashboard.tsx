import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Database, Play, RefreshCw } from 'lucide-react';
import { api } from '../lib/api';
import { DataQualityFlag, DataQualityResponse, DataQualitySeverity } from '../types';

const emptyDataQuality: DataQualityResponse = {
  generatedAt: '',
  summary: [],
  flags: []
};

const severityClasses: Record<DataQualitySeverity, string> = {
  critical: 'bg-[#fce8e6] text-[#c5221f] border-[#f4b6af]',
  warning: 'bg-[#fef7e0] text-[#9a6700] border-[#f6d57a]',
  info: 'bg-[#e8f0fe] text-[#1967d2] border-[#aecbfa]'
};

const formatDateTime = (value?: string | null) => {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleString();
};

function FlagRow({ flag }: { flag: DataQualityFlag }) {
  return (
    <div className="rounded-lg border border-[#dfe5ea] bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded border px-2 py-1 text-xs font-bold uppercase ${severityClasses[flag.severity]}`}>
              {flag.severity}
            </span>
            <span className="text-sm font-semibold text-[#3c4043]">{flag.module_name}</span>
            <span className="rounded bg-[#f1f3f4] px-2 py-1 font-mono text-xs text-[#5f6368]">
              {flag.flag_type}
            </span>
          </div>
          <p className="mt-3 text-sm font-medium text-[#202124]">{flag.message}</p>
        </div>
        <p className="text-xs font-medium text-[#6b7280]">{formatDateTime(flag.created_at)}</p>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 text-xs md:grid-cols-5">
        <Meta label="Source" value={flag.source_table} />
        <Meta label="Row ID" value={flag.source_row_id} />
        <Meta label="Table" value={flag.table_id ?? undefined} />
        <Meta label="Camera" value={flag.camera_id} />
        <Meta label="Event" value={flag.event_id} />
      </div>
    </div>
  );
}

function Meta({ label, value }: { label: string; value?: string | number | null }) {
  return (
    <div>
      <p className="font-semibold text-[#6b7280]">{label}</p>
      <p className="mt-1 break-words font-mono text-[#202124]">{value ?? '-'}</p>
    </div>
  );
}

export default function DataQualityDashboard() {
  const [dataQuality, setDataQuality] = useState<DataQualityResponse>(emptyDataQuality);
  const [loading, setLoading] = useState(false);
  const [running, setRunning] = useState(false);
  const [selectedModule, setSelectedModule] = useState<string>('all');

  const totals = useMemo(() => {
    return dataQuality.summary.reduce(
      (acc, module) => ({
        open: acc.open + module.open_count,
        critical: acc.critical + module.critical_count,
        warning: acc.warning + module.warning_count,
        info: acc.info + module.info_count
      }),
      { open: 0, critical: 0, warning: 0, info: 0 }
    );
  }, [dataQuality.summary]);

  const filteredFlags = useMemo(() => {
    if (selectedModule === 'all') return dataQuality.flags;
    return dataQuality.flags.filter((flag) => flag.module_name === selectedModule);
  }, [dataQuality.flags, selectedModule]);

  const loadSummary = async () => {
    setLoading(true);
    const result = await api.getDataQualitySummary(emptyDataQuality);
    setDataQuality(result);
    setLoading(false);
  };

  const runChecks = async () => {
    setRunning(true);
    const result = await api.runDataQualityChecks(emptyDataQuality);
    setDataQuality(result);
    setRunning(false);
  };

  useEffect(() => {
    loadSummary();
  }, []);

  return (
    <div className="flex h-full flex-col gap-5">
      <section className="w-full">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-[#202124]">Internal Data Quality</h1>
            <p className="mt-1 text-sm font-medium text-[#5f6368]">
              Hidden admin view for backend/database flags. Not shown in customer navigation.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={loadSummary}
              disabled={loading || running}
              className="material-button border border-[#dfe5ea] bg-white px-3 py-2 text-sm text-[#3c4043] hover:bg-[#f8f9fa] disabled:opacity-60"
            >
              <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
              Refresh
            </button>
            <button
              onClick={runChecks}
              disabled={loading || running}
              className="material-button bg-[#4285f4] px-3 py-2 text-sm text-white hover:bg-[#3367d6] disabled:opacity-60"
            >
              <Play size={16} />
              {running ? 'Running...' : 'Run Checks'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <div className="rounded-lg border border-[#dfe5ea] bg-white p-4 shadow-[0_12px_30px_rgba(60,64,67,0.08)]">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#e8f0fe] text-[#1967d2]">
                <Database size={22} />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#5f6368]">Open Flags</p>
                <p className="text-3xl font-bold text-[#202124]">{totals.open}</p>
              </div>
            </div>
          </div>
          <SummaryTotal label="Critical" value={totals.critical} severity="critical" />
          <SummaryTotal label="Warning" value={totals.warning} severity="warning" />
          <SummaryTotal label="Info" value={totals.info} severity="info" />
        </div>

        <div className="mt-5 rounded-lg border border-[#dfe5ea] bg-white p-4 shadow-[0_8px_24px_rgba(60,64,67,0.06)]">
          <p className="mb-3 text-sm font-semibold text-[#5f6368]">Module Filter</p>
          <div className="flex flex-wrap gap-2">
            <ModuleFilterChip
              active={selectedModule === 'all'}
              label="All Modules"
              count={totals.open}
              onClick={() => setSelectedModule('all')}
            />
            {dataQuality.summary.map((module) => (
              <ModuleFilterChip
                key={module.module_name}
                active={selectedModule === module.module_name}
                label={module.module_name}
                count={module.open_count}
                onClick={() => setSelectedModule(module.module_name)}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="w-full">
        <div className="mb-3 flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-[#c5221f]" />
          <h2 className="text-xl font-bold text-[#202124]">Open Flag Details</h2>
        </div>
        <div className="grid gap-3">
          {filteredFlags.length === 0 ? (
            <div className="rounded-lg border border-[#dfe5ea] bg-white p-5 text-sm font-medium text-[#5f6368]">
              No open flags found.
            </div>
          ) : (
            filteredFlags.map((flag) => <FlagRow key={flag.id ?? `${flag.module_name}-${flag.flag_type}-${flag.source_row_id}`} flag={flag} />)
          )}
        </div>
      </section>
    </div>
  );
}

function ModuleFilterChip({
  active,
  label,
  count,
  onClick
}: {
  active: boolean;
  label: string;
  count: number;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-lg border px-3 py-2 text-sm font-semibold transition-all ${
        active
          ? 'border-[#4285f4] bg-[#e8f0fe] text-[#1967d2] shadow-[0_2px_8px_rgba(66,133,244,0.18)]'
          : 'border-[#dfe5ea] bg-[#f8f9fa] text-[#3c4043] hover:border-[#aecbfa] hover:bg-white'
      }`}
    >
      {label} <span className="ml-1 font-mono">{count}</span>
    </button>
  );
}

function SummaryTotal({
  label,
  value,
  severity
}: {
  label: string;
  value: number;
  severity: DataQualitySeverity;
}) {
  return (
    <div className={`rounded-lg border p-4 shadow-[0_12px_30px_rgba(60,64,67,0.08)] ${severityClasses[severity]}`}>
      <p className="text-sm font-semibold">{label}</p>
      <p className="mt-2 text-3xl font-bold">{value}</p>
    </div>
  );
}
