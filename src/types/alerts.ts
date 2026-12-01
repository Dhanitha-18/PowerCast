export type AlertSeverity = 'info' | 'warning' | 'critical';

export type AlertType =
  | 'high_power'
  | 'high_cpu'
  | 'high_memory'
  | 'high_filesystem'
  | 'telemetry_gap';

export type AlertEvent = {
  id: string;
  type: AlertType;
  title: string;
  severity: AlertSeverity;
  node_name: string;
  timestamp: string;
  observed_value: string;
  threshold_label: string;
  acknowledged: boolean;
  is_simulated: boolean;
};

export type AlertThresholds = {
  power_watts: number;
  cpu_percent: number;
  memory_percent: number;
  filesystem_percent: number;
  freshness_minutes: number;
};

export type RecommendationItem = {
  id: string;
  title: string;
  severity: AlertSeverity;
  node_name: string;
  trigger_metric: string;
  trigger_value: string;
  reason: string;
  suggested_action: string;
  advisory_note: string;
  is_demo: boolean;
};
