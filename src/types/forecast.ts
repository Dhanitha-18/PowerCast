export type ModelName = 'LSTM' | 'LNN' | 'Hybrid LNN-LSTM';

export type ForecastPoint = {
  timestamp: string;
  predicted_power: number;
  lower_bound?: number;
  upper_bound?: number;
};

export type ForecastResponse = {
  node_name: string;
  model_name: ModelName;
  model_version?: string;
  generated_at: string;
  forecast_horizon_minutes: number;
  unit: 'W';
  points: ForecastPoint[];
  lower_bound?: number;
  upper_bound?: number;
  is_demo?: boolean;
};

export type ForecastRequest = {
  nodeName: string;
  horizonMinutes: number;
  modelName: ModelName;
};
