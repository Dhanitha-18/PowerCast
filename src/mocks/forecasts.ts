import type { ForecastPoint, ForecastRequest, ForecastResponse, ModelName } from '@/types/forecast';
import { MOCK_TELEMETRY_RECORDS } from './telemetry';

const MODEL_VERSIONS: Record<ModelName, string> = {
  LSTM: 'pytorch-lstm-5ep (colab)',
  LNN: 'pytorch-lnn-3ep (colab)',
  'Hybrid LNN-LSTM': 'pytorch-hybrid-3ep (colab)',
};

// Anchored around the Colab notebook tail values across 20-, 40-, and 60-minute intervals
const HORIZON_OFFSETS: Record<number, number> = {
  20: 1.05,
  40: 1.42,
  60: 0.59,
};

const MODEL_DELTA: Record<ModelName, number> = {
  LSTM: 0.14,
  LNN: -0.11,
  'Hybrid LNN-LSTM': 0.04,
};

export function buildMockForecast(req: ForecastRequest): ForecastResponse {
  const nodeRecords = MOCK_TELEMETRY_RECORDS.filter((r) => r.node_name === req.nodeName);
  const latest = nodeRecords[nodeRecords.length - 1];
  const anchorTime = latest ? new Date(latest.timestamp).getTime() : Date.now();
  const anchorPower = latest?.power_watts ?? 83.4629;

  const stepMinutes = 20;
  const steps = Math.max(1, Math.round(req.horizonMinutes / stepMinutes));
  const points: ForecastPoint[] = [];

  for (let i = 1; i <= steps; i++) {
    const horizonMark = i * stepMinutes;
    const ts = new Date(anchorTime + horizonMark * 60 * 1000).toISOString();
    const offset = HORIZON_OFFSETS[horizonMark] ?? Math.sin(i) * 0.8;
    const predicted = anchorPower + offset + MODEL_DELTA[req.modelName];
    points.push({
      timestamp: ts,
      predicted_power: Number(predicted.toFixed(4)),
    });
  }

  return {
    node_name: req.nodeName,
    model_name: req.modelName,
    model_version: MODEL_VERSIONS[req.modelName],
    generated_at: new Date(anchorTime).toISOString(),
    forecast_horizon_minutes: req.horizonMinutes,
    unit: 'W',
    points,
    is_demo: true,
  };
}
