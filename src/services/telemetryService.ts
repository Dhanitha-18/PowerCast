import { MOCK_DATASET_METADATA, MOCK_TELEMETRY_RECORDS } from '@/mocks/telemetry';
import type {
  DashboardSummary,
  DatasetMetadata,
  TelemetryFilter,
  TelemetryRecord,
  TimeRangePreset,
} from '@/types/telemetry';
import { API_ENDPOINTS, apiFetch, isMockMode } from './apiClient';

function rangeToMilliseconds(preset: TimeRangePreset): number {
  switch (preset) {
    case '1h':
      return 60 * 60 * 1000;
    case '6h':
      return 6 * 60 * 60 * 1000;
    case '24h':
      return 24 * 60 * 60 * 1000;
    case '3d':
      return 3 * 24 * 60 * 60 * 1000;
    case '7d':
      return 7 * 24 * 60 * 60 * 1000;
    default:
      return 24 * 60 * 60 * 1000;
  }
}

function filterMockTelemetry(filters: TelemetryFilter): TelemetryRecord[] {
  const nodeFiltered =
    filters.nodeName === 'all'
      ? MOCK_TELEMETRY_RECORDS
      : MOCK_TELEMETRY_RECORDS.filter((r) => r.node_name === filters.nodeName);

  if (!nodeFiltered.length) return [];

  if (filters.timeRange === 'custom' && (filters.startDate || filters.endDate)) {
    const startMs = filters.startDate ? new Date(filters.startDate).getTime() : -Infinity;
    const endMs = filters.endDate ? new Date(filters.endDate).getTime() : Infinity;
    return nodeFiltered.filter((r) => {
      const t = new Date(r.timestamp).getTime();
      return t >= startMs && t <= endMs;
    });
  }

  const latestMs = Math.max(...nodeFiltered.map((r) => new Date(r.timestamp).getTime()));
  const cutoffMs = latestMs - rangeToMilliseconds(filters.timeRange);

  return nodeFiltered.filter((r) => new Date(r.timestamp).getTime() >= cutoffMs);
}

export async function getDatasetMetadata(): Promise<DatasetMetadata> {
  if (isMockMode()) {
    return MOCK_DATASET_METADATA;
  }
  return apiFetch<DatasetMetadata>(API_ENDPOINTS.metadata);
}

export async function getTelemetry(filters: TelemetryFilter): Promise<TelemetryRecord[]> {
  if (isMockMode()) {
    return filterMockTelemetry(filters);
  }
  const params = new URLSearchParams({
    node_name: filters.nodeName,
    time_range: filters.timeRange,
  });
  if (filters.startDate) params.set('start_date', filters.startDate);
  if (filters.endDate) params.set('end_date', filters.endDate);
  return apiFetch<TelemetryRecord[]>(`${API_ENDPOINTS.telemetry}?${params.toString()}`);
}

export async function getDashboardSummary(filters: TelemetryFilter): Promise<DashboardSummary> {
  if (isMockMode()) {
    const records = filterMockTelemetry(filters);
    const latest = records[records.length - 1];
    const powerValues = records
      .map((r) => r.power_watts)
      .filter((v): v is number => v !== undefined);

    const avgPower = powerValues.length
      ? powerValues.reduce((acc, v) => acc + v, 0) / powerValues.length
      : undefined;
    const peakPower = powerValues.length ? Math.max(...powerValues) : undefined;

    return {
      node_name: filters.nodeName,
      latest_timestamp: latest?.timestamp ?? '',
      latest_power_watts: latest?.power_watts,
      average_power_watts: avgPower,
      peak_power_watts: peakPower,
      latest_cpu_percent: latest?.cpu_percent,
      latest_memory_percent: latest?.memory_percent,
      latest_filesystem_percent: latest?.filesystem_percent,
      latest_rx_bytes_per_sec: latest?.rx_bytes_per_sec,
      latest_tx_bytes_per_sec: latest?.tx_bytes_per_sec,
      record_count: records.length,
      is_demo: true,
    };
  }

  const records = await getTelemetry(filters);
  const latest = records[records.length - 1];
  const powerValues = records
    .map((r) => r.power_watts)
    .filter((v): v is number => v !== undefined);

  return {
    node_name: filters.nodeName,
    latest_timestamp: latest?.timestamp ?? '',
    latest_power_watts: latest?.power_watts,
    average_power_watts: powerValues.length
      ? powerValues.reduce((a, b) => a + b, 0) / powerValues.length
      : undefined,
    peak_power_watts: powerValues.length ? Math.max(...powerValues) : undefined,
    latest_cpu_percent: latest?.cpu_percent,
    latest_memory_percent: latest?.memory_percent,
    latest_filesystem_percent: latest?.filesystem_percent,
    latest_rx_bytes_per_sec: latest?.rx_bytes_per_sec,
    latest_tx_bytes_per_sec: latest?.tx_bytes_per_sec,
    record_count: records.length,
    is_demo: false,
  };
}
