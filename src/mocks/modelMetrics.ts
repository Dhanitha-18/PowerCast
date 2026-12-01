import type { ActualVsPredictedPoint, ModelComparisonPayload, ModelMetrics } from '@/types/metrics';
import { MOCK_TELEMETRY_RECORDS } from './telemetry';

export const MOCK_MODEL_METRICS: ModelMetrics[] = [
  {
    model_name: 'LSTM',
    dataset_name: 'ENACT Demo Snapshot (Simulated)',
    evaluated_at: '2026-01-27T01:55:00Z',
    model_version: 'demo-lstm-v0.1',
    split_method: 'Chronological 80/20 (Demo placeholder)',
    mae: 8.42,
    rmse: 11.15,
    r2: 0.874,
    mape: 3.12,
    sample_count: 360,
    architecture_note:
      'Long Short-Term Memory recurrent neural network learning temporal dependencies from historical telemetry.',
    is_demo: true,
  },
  {
    model_name: 'LNN',
    dataset_name: 'ENACT Demo Snapshot (Simulated)',
    evaluated_at: '2026-01-27T01:55:00Z',
    model_version: 'demo-lnn-custom-v0.1',
    split_method: 'Chronological 80/20 (Demo placeholder)',
    mae: 7.91,
    rmse: 10.48,
    r2: 0.891,
    mape: 2.89,
    sample_count: 360,
    architecture_note:
      'Custom Liquid-inspired recurrent layer with trainable parameters and adaptive state updates (prototype; not claimed as canonical LTC).',
    is_demo: true,
  },
  {
    model_name: 'Hybrid LNN-LSTM',
    dataset_name: 'ENACT Demo Snapshot (Simulated)',
    evaluated_at: '2026-01-27T01:55:00Z',
    model_version: 'demo-hybrid-v0.1',
    split_method: 'Chronological 80/20 (Demo placeholder)',
    mae: 6.84,
    rmse: 9.21,
    r2: 0.918,
    mape: 2.48,
    sample_count: 360,
    architecture_note:
      'Experimental combined architecture pairing liquid-inspired state dynamics with LSTM sequence learning.',
    is_demo: true,
  },
];

export function buildMockComparisonPayload(nodeName: string): ModelComparisonPayload {
  const records = MOCK_TELEMETRY_RECORDS.filter((r) => r.node_name === nodeName).slice(-36);
  const series: ActualVsPredictedPoint[] = records.map((r, idx) => {
    const actual = r.power_watts ?? 250;
    return {
      timestamp: r.timestamp,
      actual_power: Number(actual.toFixed(2)),
      lstm_predicted: Number((actual + Math.sin(idx * 0.6) * 8.2 - 1.5).toFixed(2)),
      lnn_predicted: Number((actual + Math.cos(idx * 0.5) * 7.1 + 1.1).toFixed(2)),
      hybrid_predicted: Number((actual + Math.sin(idx * 0.8) * 5.2 + 0.4).toFixed(2)),
    };
  });

  return {
    metrics: MOCK_MODEL_METRICS,
    series,
    is_demo: true,
  };
}
