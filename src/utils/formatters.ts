import type { TelemetryRecord } from '@/types/telemetry';

export function formatNumber(value: number | undefined | null, decimals = 1): string {
  if (value === undefined || value === null || Number.isNaN(value)) {
    return 'Not available';
  }
  return value.toFixed(decimals);
}

export function formatWatts(value: number | undefined | null, unit = 'W'): string {
  if (value === undefined || value === null || Number.isNaN(value)) {
    return 'Not available';
  }
  return `${value.toFixed(1)} ${unit}`;
}

export function formatPercent(value: number | undefined | null): string {
  if (value === undefined || value === null || Number.isNaN(value)) {
    return 'Not available';
  }
  return `${value.toFixed(1)}%`;
}

export function formatBytesPerSec(
  value: number | undefined | null,
  includeReadable = true
): string {
  if (value === undefined || value === null || Number.isNaN(value)) {
    return 'Not available';
  }
  if (!includeReadable || value < 1024) {
    return `${Math.round(value).toLocaleString()} B/s`;
  }
  if (value < 1024 * 1024) {
    return `${(value / 1024).toFixed(1)} KB/s (${Math.round(value).toLocaleString()} B/s)`;
  }
  return `${(value / (1024 * 1024)).toFixed(2)} MB/s`;
}

export function formatCompactBytesPerSec(value: number | undefined | null): string {
  if (value === undefined || value === null || Number.isNaN(value)) {
    return 'Not available';
  }
  if (value < 1024) return `${Math.round(value)} B/s`;
  if (value < 1024 * 1024) return `${(value / 1024).toFixed(1)} KB/s`;
  return `${(value / (1024 * 1024)).toFixed(2)} MB/s`;
}

export function formatTimestampShort(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString(undefined, {
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export function formatTimeOnly(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export function formatTimestampFull(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
}

export function exportTelemetryToCsv(records: TelemetryRecord[], filename: string): void {
  if (!records.length) return;
  const hasTemp = records.some(
    (r) =>
      r.inlet_temperature !== undefined ||
      r.cpu1_temperature !== undefined ||
      r.cpu2_temperature !== undefined
  );

  const headers = [
    'node_name',
    'timestamp',
    'Energy (watts)',
    'CPU (%)',
    'MEM (%)',
    'fs (%)',
    'rx (B/sec)',
    'tx (B/sec)',
    ...(hasTemp ? ['Inlet_Temperature', 'CPU1_Temperature', 'CPU2_Temperature'] : []),
  ];

  const rows = records.map((r) => [
    r.node_name,
    r.timestamp,
    r.power_watts ?? '',
    r.cpu_percent ?? '',
    r.memory_percent ?? '',
    r.filesystem_percent ?? '',
    r.rx_bytes_per_sec ?? '',
    r.tx_bytes_per_sec ?? '',
    ...(hasTemp
      ? [r.inlet_temperature ?? '', r.cpu1_temperature ?? '', r.cpu2_temperature ?? '']
      : []),
  ]);

  const csvContent = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
