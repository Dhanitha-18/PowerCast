import type { AlertEvent, AlertThresholds, RecommendationItem } from '@/types/alerts';
import { MOCK_TELEMETRY_RECORDS } from './telemetry';

export const DEFAULT_DEMO_THRESHOLDS: AlertThresholds = {
  power_watts: 88,
  cpu_percent: 45,
  memory_percent: 82,
  filesystem_percent: 75,
  freshness_minutes: 30,
};

export function generateMockAlerts(
  nodeName: string,
  thresholds: AlertThresholds = DEFAULT_DEMO_THRESHOLDS
): AlertEvent[] {
  const scoped =
    nodeName === 'all'
      ? MOCK_TELEMETRY_RECORDS
      : MOCK_TELEMETRY_RECORDS.filter((r) => r.node_name === nodeName);

  const recent = scoped.slice(-240);
  const alerts: AlertEvent[] = [];

  for (let i = recent.length - 1; i >= 0; i--) {
    const r = recent[i];
    if (r.power_watts !== undefined && r.power_watts > thresholds.power_watts) {
      alerts.push({
        id: `demo-pwr-${r.node_name}-${r.timestamp}`,
        type: 'high_power',
        title: 'Elevated Power Draw (Simulated)',
        severity: r.power_watts > thresholds.power_watts + 6 ? 'critical' : 'warning',
        node_name: r.node_name,
        timestamp: r.timestamp,
        observed_value: `${r.power_watts.toFixed(2)} W`,
        threshold_label: `> ${thresholds.power_watts} W`,
        acknowledged: false,
        is_simulated: true,
      });
    }
    if (r.cpu_percent !== undefined && r.cpu_percent > thresholds.cpu_percent) {
      alerts.push({
        id: `demo-cpu-${r.node_name}-${r.timestamp}`,
        type: 'high_cpu',
        title: 'High CPU Utilization (Simulated)',
        severity: r.cpu_percent > thresholds.cpu_percent + 15 ? 'critical' : 'warning',
        node_name: r.node_name,
        timestamp: r.timestamp,
        observed_value: `${r.cpu_percent.toFixed(1)}%`,
        threshold_label: `> ${thresholds.cpu_percent}%`,
        acknowledged: false,
        is_simulated: true,
      });
    }
    if (r.memory_percent !== undefined && r.memory_percent > thresholds.memory_percent) {
      alerts.push({
        id: `demo-mem-${r.node_name}-${r.timestamp}`,
        type: 'high_memory',
        title: 'High Memory Utilization (Simulated)',
        severity: 'warning',
        node_name: r.node_name,
        timestamp: r.timestamp,
        observed_value: `${r.memory_percent.toFixed(1)}%`,
        threshold_label: `> ${thresholds.memory_percent}%`,
        acknowledged: false,
        is_simulated: true,
      });
    }
    if (alerts.length >= 16) break;
  }

  return alerts;
}

export function generateMockRecommendations(nodeName: string): RecommendationItem[] {
  const targetNode = nodeName === 'all' ? 'rpi4-node-01' : nodeName;
  return [
    {
      id: 'rec-memory-pressure',
      title: 'Inspect Sustained High Memory Utilization',
      severity: 'warning',
      node_name: targetNode,
      trigger_metric: 'memory_utilization_pct',
      trigger_value: 'Mean 78.71% (peaking at 84.92%)',
      reason:
        'Memory occupancy remains consistently above 76% across the entire 8,952-row snapshot, leaving narrow headroom.',
      suggested_action:
        'Review memory pressure, resident container limits, and background process allocation on the node.',
      advisory_note: 'Advisory only — no automated server or scheduler changes are performed.',
      is_demo: true,
    },
    {
      id: 'rec-cpu-power',
      title: 'Review Intermittent CPU & Power Spikes',
      severity: 'warning',
      node_name: targetNode,
      trigger_metric: 'cpu_utilization_pct & power_w',
      trigger_value: 'CPU spikes up to 74.59% with power up to 98.52 W',
      reason:
        'Short-duration CPU bursts drive sharp increases in power draw above the ~83.6 W baseline.',
      suggested_action:
        'Identify periodic CPU-intensive jobs and evaluate whether batch tasks can be staggered.',
      advisory_note: 'Advisory only — no automated server or scheduler changes are performed.',
      is_demo: true,
    },
    {
      id: 'rec-idle-power',
      title: 'Check Baseline Power at Low CPU Utilization',
      severity: 'info',
      node_name: targetNode,
      trigger_metric: 'power_w vs cpu_utilization_pct',
      trigger_value: '~83.3 W baseline at ~10.8% median CPU',
      reason:
        'Power draw stays tightly clustered around 83–84 W even during low CPU utilization windows.',
      suggested_action:
        'Review idle power-management configuration, peripheral draw, and always-on services.',
      advisory_note: 'Advisory only — no automated server or scheduler changes are performed.',
      is_demo: true,
    },
  ];
}
