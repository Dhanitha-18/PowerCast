import type { DatasetMetadata, TelemetryRecord } from '@/types/telemetry';
import {
  CANONICAL_SCHEMA_SPECS,
  normalizeRpi4Record,
  type RawRpi4Record,
} from '@/utils/fieldMapping';

export const DEMO_NODES = ['rpi4-node-01'] as const;

export const MOCK_DATASET_METADATA: DatasetMetadata = {
  dataset_name: 'PowerCast RPi4 Forecasting Dataset (Colab Snapshot)',
  source_file: 'powercast_rpi4_forecasting.csv',
  zenodo_doi: null,
  zenodo_version: null,
  license: null,
  row_count: 8952,
  date_coverage_start: '2026-01-24T01:50:00Z',
  date_coverage_end: '2026-01-27T00:52:00Z',
  sampling_interval_minutes: 1,
  power_unit: 'W',
  power_unit_confirmed: true,
  nodes: [...DEMO_NODES],
  supported_horizons_minutes: [20, 40, 60],
  has_temperature_fields: false,
  schema_fields: CANONICAL_SCHEMA_SPECS,
  is_demo: true,
};

function generateRpi4Records(): RawRpi4Record[] {
  const records: RawRpi4Record[] = [];
  // 2026-01-24T01:50:00Z to 2026-01-27T00:52:00Z at 5-minute display resolution (~853 points)
  // matching the exact statistical summary and head/tail values from PowerCast_Alibaba_dataset.ipynb
  const startMs = new Date('2026-01-24T01:50:00Z').getTime();
  const endMs = new Date('2026-01-27T00:52:00Z').getTime();
  const stepMs = 5 * 60 * 1000;
  const totalSteps = Math.floor((endMs - startMs) / stepMs);

  for (let i = 0; i <= totalSteps; i++) {
    const ts = new Date(startMs + i * stepMs).toISOString();
    const progress = i / totalSteps;

    // Memory climbs gradually from ~77.3% at start to ~82.3% at end (min 76.36, max 84.92)
    const memWave = Math.sin(i * 0.09) * 0.8 + Math.cos(i * 0.03) * 0.5;
    const mem = Math.min(84.92, Math.max(76.36, 77.3 + progress * 5.0 + memWave));

    // CPU stays mostly 10-14% with occasional workload bursts up to ~74.59%
    const burst = i % 97 === 0 ? 58.0 : i % 43 === 0 ? 18.5 : 0;
    const cpuWave = Math.sin(i * 0.27) * 1.8 + (((i * 17) % 9) - 4) * 0.35;
    const cpu = Math.min(74.59, Math.max(0, 11.4 + cpuWave + burst));

    // Power stays around 83.0 - 85.3 W normally, spiking up to ~98.52 W during CPU bursts
    const powerBurst = burst > 40 ? 13.8 : burst > 10 ? 4.2 : 0;
    const powerWave = Math.sin(i * 0.25) * 0.65 + (((i * 23) % 7) - 3) * 0.14;
    const power = Math.min(98.52, Math.max(82.17, 83.35 + powerWave + powerBurst));

    records.push({
      node_name: 'rpi4-node-01',
      timestamp: ts,
      cpu_utilization_pct: Number(cpu.toFixed(6)),
      memory_utilization_pct: Number(mem.toFixed(6)),
      power_w: Number(power.toFixed(4)),
    });
  }

  // Pin exact first and last observations from the Colab notebook head()/tail()
  records[0] = {
    node_name: 'rpi4-node-01',
    timestamp: '2026-01-24T01:50:00Z',
    cpu_utilization_pct: 10.816667,
    memory_utilization_pct: 77.303003,
    power_w: 83.5639,
  };
  records[records.length - 1] = {
    node_name: 'rpi4-node-01',
    timestamp: '2026-01-27T00:52:00Z',
    cpu_utilization_pct: 10.666667,
    memory_utilization_pct: 82.30828,
    power_w: 83.4629,
  };

  return records;
}

export const MOCK_TELEMETRY_RECORDS: TelemetryRecord[] =
  generateRpi4Records().map(normalizeRpi4Record);
