export type RawEnactRecord = {
  node_name: string;
  timestamp: string;
  'CPU (%)'?: number;
  'MEM (%)'?: number;
  'fs (%)'?: number;
  'Energy (watts)'?: number;
  'rx (B/sec)'?: number;
  'tx (B/sec)'?: number;
  Inlet_Temperature?: number;
  CPU1_Temperature?: number;
  CPU2_Temperature?: number;
};

export type TelemetryRecord = {
  node_name: string;
  timestamp: string; // ISO 8601
  cpu_percent?: number;
  memory_percent?: number;
  filesystem_percent?: number;
  power_watts?: number;
  rx_bytes_per_sec?: number;
  tx_bytes_per_sec?: number;
  inlet_temperature?: number;
  cpu1_temperature?: number;
  cpu2_temperature?: number;
};

export type TimeRangePreset = '1h' | '6h' | '24h' | '3d' | '7d' | 'custom';

export type TelemetryFilter = {
  nodeName: string;
  timeRange: TimeRangePreset;
  startDate?: string;
  endDate?: string;
};

export type DashboardSummary = {
  node_name: string;
  latest_timestamp: string;
  latest_power_watts?: number;
  average_power_watts?: number;
  peak_power_watts?: number;
  latest_cpu_percent?: number;
  latest_memory_percent?: number;
  latest_filesystem_percent?: number;
  latest_rx_bytes_per_sec?: number;
  latest_tx_bytes_per_sec?: number;
  record_count: number;
  is_demo: boolean;
};

export type SchemaFieldSpec = {
  raw_field: string;
  normalized_key: keyof TelemetryRecord;
  unit: string;
  meaning: string;
  required: boolean;
  available_in_snapshot: boolean;
};

export type DatasetMetadata = {
  dataset_name: string;
  source_file: string;
  zenodo_doi: string | null;
  zenodo_version: string | null;
  license: string | null;
  row_count: number;
  date_coverage_start: string;
  date_coverage_end: string;
  sampling_interval_minutes: number;
  power_unit: 'W';
  power_unit_confirmed: boolean;
  nodes: string[];
  supported_horizons_minutes: number[];
  has_temperature_fields: boolean;
  schema_fields: SchemaFieldSpec[];
  is_demo: boolean;
};
