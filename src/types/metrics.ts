import type { ModelName } from './forecast';

export type ModelMetrics = {
  model_name: ModelName | string;
  dataset_name: string;
  evaluated_at?: string;
  model_version?: string;
  split_method?: string;
  mae: number;
  rmse: number;
  r2: number;
  mape?: number;
  sample_count: number;
  architecture_note?: string;
  is_demo?: boolean;
};

export type ActualVsPredictedPoint = {
  timestamp: string;
  actual_power: number;
  lstm_predicted?: number;
  lnn_predicted?: number;
  hybrid_predicted?: number;
};

export type ModelComparisonPayload = {
  metrics: ModelMetrics[];
  series: ActualVsPredictedPoint[];
  is_demo: boolean;
};
