import type { RawEnactRecord, SchemaFieldSpec, TelemetryRecord } from '@/types/telemetry';

/**
 * Preserves source field names while mapping them to normalized frontend keys.
 * Supports both canonical ENACT Zenodo fields and the Colab dataset
 * (`powercast_rpi4_forecasting.csv`).
 */
export const ENACT_SOURCE_FIELD_MAP: Record<keyof TelemetryRecord, string> = {
  node_name: 'node_name',
  timestamp: 'timestamp',
  power_watts: 'power_w / Energy (watts)',
  cpu_percent: 'cpu_utilization_pct / CPU (%)',
  memory_percent: 'memory_utilization_pct / MEM (%)',
  filesystem_percent: 'fs (%)',
  rx_bytes_per_sec: 'rx (B/sec)',
  tx_bytes_per_sec: 'tx (B/sec)',
  inlet_temperature: 'Inlet_Temperature',
  cpu1_temperature: 'CPU1_Temperature',
  cpu2_temperature: 'CPU2_Temperature',
};

export type RawRpi4Record = {
  node_name?: string;
  timestamp: string;
  cpu_utilization_pct?: number;
  memory_utilization_pct?: number;
  power_w?: number;
  power_15min_w?: number;
  power_30min_w?: number;
  power_45min_w?: number;
  power_60min_w?: number;
};

export const CANONICAL_SCHEMA_SPECS: SchemaFieldSpec[] = [
  {
    raw_field: 'timestamp',
    normalized_key: 'timestamp',
    unit: 'ISO 8601',
    meaning: 'Observation timestamp (2026-01-24 01:50 to 2026-01-27 00:52)',
    required: true,
    available_in_snapshot: true,
  },
  {
    raw_field: 'cpu_utilization_pct',
    normalized_key: 'cpu_percent',
    unit: '%',
    meaning: 'CPU utilization percentage (mean 11.92%, max 74.59%)',
    required: true,
    available_in_snapshot: true,
  },
  {
    raw_field: 'memory_utilization_pct',
    normalized_key: 'memory_percent',
    unit: '%',
    meaning: 'Memory utilization percentage (mean 78.71%, max 84.92%)',
    required: true,
    available_in_snapshot: true,
  },
  {
    raw_field: 'power_w',
    normalized_key: 'power_watts',
    unit: 'W',
    meaning: 'Measured power consumption in watts (mean 83.61 W, max 98.52 W)',
    required: true,
    available_in_snapshot: true,
  },
  {
    raw_field: 'fs (%)',
    normalized_key: 'filesystem_percent',
    unit: '%',
    meaning: 'Filesystem utilization percentage (not present in rpi4 forecasting CSV)',
    required: false,
    available_in_snapshot: false,
  },
  {
    raw_field: 'rx (B/sec)',
    normalized_key: 'rx_bytes_per_sec',
    unit: 'B/s',
    meaning: 'Incoming network traffic rate (not present in rpi4 forecasting CSV)',
    required: false,
    available_in_snapshot: false,
  },
  {
    raw_field: 'tx (B/sec)',
    normalized_key: 'tx_bytes_per_sec',
    unit: 'B/s',
    meaning: 'Outgoing network traffic rate (not present in rpi4 forecasting CSV)',
    required: false,
    available_in_snapshot: false,
  },
  {
    raw_field: 'Inlet_Temperature',
    normalized_key: 'inlet_temperature',
    unit: '°C (optional)',
    meaning: 'Optional inlet temperature (only when supplied by backend)',
    required: false,
    available_in_snapshot: false,
  },
  {
    raw_field: 'CPU1_Temperature',
    normalized_key: 'cpu1_temperature',
    unit: '°C (optional)',
    meaning: 'Optional CPU 1 temperature (only when supplied by backend)',
    required: false,
    available_in_snapshot: false,
  },
  {
    raw_field: 'CPU2_Temperature',
    normalized_key: 'cpu2_temperature',
    unit: '°C (optional)',
    meaning: 'Optional CPU 2 temperature (only when supplied by backend)',
    required: false,
    available_in_snapshot: false,
  },
];

function toOptionalNumber(val: unknown): number | undefined {
  if (val === undefined || val === null || val === '') return undefined;
  const num = Number(val);
  return Number.isFinite(num) ? num : undefined;
}

export function normalizeEnactRecord(raw: RawEnactRecord): TelemetryRecord {
  const normalized: TelemetryRecord = {
    node_name: String(raw.node_name),
    timestamp: new Date(raw.timestamp).toISOString(),
    cpu_percent: toOptionalNumber(raw['CPU (%)']),
    memory_percent: toOptionalNumber(raw['MEM (%)']),
    filesystem_percent: toOptionalNumber(raw['fs (%)']),
    power_watts: toOptionalNumber(raw['Energy (watts)']),
    rx_bytes_per_sec: toOptionalNumber(raw['rx (B/sec)']),
    tx_bytes_per_sec: toOptionalNumber(raw['tx (B/sec)']),
  };

  const inlet = toOptionalNumber(raw.Inlet_Temperature);
  const cpu1 = toOptionalNumber(raw.CPU1_Temperature);
  const cpu2 = toOptionalNumber(raw.CPU2_Temperature);

  if (inlet !== undefined) normalized.inlet_temperature = inlet;
  if (cpu1 !== undefined) normalized.cpu1_temperature = cpu1;
  if (cpu2 !== undefined) normalized.cpu2_temperature = cpu2;

  return normalized;
}

export function normalizeRpi4Record(raw: RawRpi4Record): TelemetryRecord {
  return {
    node_name: raw.node_name ?? 'rpi4-node-01',
    timestamp: new Date(raw.timestamp).toISOString(),
    cpu_percent: toOptionalNumber(raw.cpu_utilization_pct),
    memory_percent: toOptionalNumber(raw.memory_utilization_pct),
    power_watts: toOptionalNumber(raw.power_w),
  };
}

export function hasTemperatureTelemetry(records: TelemetryRecord[]): boolean {
  return records.some(
    (r) =>
      r.inlet_temperature !== undefined ||
      r.cpu1_temperature !== undefined ||
      r.cpu2_temperature !== undefined
  );
}
