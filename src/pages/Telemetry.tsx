import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Download, Thermometer } from 'lucide-react';
import { PageContainer } from '@/components/layout/PageContainer';
import { FilterBar } from '@/components/common/FilterBar';
import { DemoBadge } from '@/components/common/DemoBadge';
import { ErrorState, LoadingChartSkeleton } from '@/components/common/StateViews';
import { PowerChart } from '@/components/charts/PowerChart';
import { TelemetryMultiChart } from '@/components/charts/TelemetryMultiChart';
import { NetworkChart } from '@/components/charts/NetworkChart';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useFilters } from '@/context/FilterContext';
import { getTelemetry } from '@/services/telemetryService';
import { exportTelemetryToCsv } from '@/utils/formatters';
import { hasTemperatureTelemetry } from '@/utils/fieldMapping';

type MetricToggle = 'power' | 'cpu' | 'memory' | 'filesystem' | 'network';

const METRIC_OPTIONS: Array<{ key: MetricToggle; label: string }> = [
  { key: 'power', label: 'Power (Energy)' },
  { key: 'cpu', label: 'CPU (%)' },
  { key: 'memory', label: 'Memory (%)' },
  { key: 'filesystem', label: 'Filesystem (%)' },
  { key: 'network', label: 'Network RX/TX' },
];

export function Telemetry() {
  const { filters, metadata } = useFilters();
  const [selectedMetrics, setSelectedMetrics] = useState<MetricToggle[]>([
    'power',
    'cpu',
    'memory',
    'filesystem',
    'network',
  ]);

  const telemetryQuery = useQuery({
    queryKey: ['telemetry', filters],
    queryFn: () => getTelemetry(filters),
    retry: false,
  });

  const records = telemetryQuery.data ?? [];
  const hasTemp = hasTemperatureTelemetry(records);
  const powerUnit = metadata?.power_unit ?? 'W';

  const toggleMetric = (key: MetricToggle) => {
    setSelectedMetrics((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  };

  const utilizationSelection: Array<'cpu_percent' | 'memory_percent' | 'filesystem_percent'> = [];
  if (selectedMetrics.includes('cpu')) utilizationSelection.push('cpu_percent');
  if (selectedMetrics.includes('memory')) utilizationSelection.push('memory_percent');
  if (selectedMetrics.includes('filesystem')) utilizationSelection.push('filesystem_percent');

  return (
    <PageContainer
      title="Telemetry Analytics"
      subtitle="Interactive time-series exploration for ENACT node telemetry with zoom brush and CSV export"
    >
      <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <FilterBar />
          <div className="flex items-center gap-2">
            <DemoBadge />
            <Button
              variant="outline"
              size="sm"
              disabled={!records.length}
              onClick={() =>
                exportTelemetryToCsv(
                  records,
                  `powercast-telemetry-${filters.nodeName}-${filters.timeRange}.csv`
                )
              }
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV ({records.length})
            </Button>
          </div>
        </div>

        {/* Metric selector */}
        <div className="flex flex-wrap items-center gap-2 border-t border-border pt-2.5">
          <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            Metrics:
          </span>
          {METRIC_OPTIONS.map((opt) => {
            const active = selectedMetrics.includes(opt.key);
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => toggleMetric(opt.key)}
                className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                  active
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border bg-background text-muted-foreground hover:text-foreground'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {telemetryQuery.error && (
        <ErrorState
          title="Failed to load telemetry series"
          error={telemetryQuery.error as Error}
          onRetry={() => telemetryQuery.refetch()}
        />
      )}

      {selectedMetrics.includes('power') && (
        <Card>
          <CardHeader>
            <CardTitle>Power / Energy Trend</CardTitle>
            <CardDescription>
              Raw source field <code className="font-mono">Energy (watts)</code> • Drag brush below
              chart to zoom
            </CardDescription>
          </CardHeader>
          <CardContent>
            {telemetryQuery.isLoading ? (
              <LoadingChartSkeleton height="h-72" />
            ) : (
              <PowerChart data={records} height={300} enableBrush unit={powerUnit} />
            )}
          </CardContent>
        </Card>
      )}

      {utilizationSelection.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Resource Utilization (CPU / Memory / Filesystem)</CardTitle>
            <CardDescription>
              Percentage metrics: <code className="font-mono">CPU (%)</code>,{' '}
              <code className="font-mono">MEM (%)</code>,{' '}
              <code className="font-mono">fs (%)</code>
            </CardDescription>
          </CardHeader>
          <CardContent>
            {telemetryQuery.isLoading ? (
              <LoadingChartSkeleton height="h-64" />
            ) : (
              <TelemetryMultiChart
                data={records}
                metrics={utilizationSelection}
                height={270}
                enableBrush
              />
            )}
          </CardContent>
        </Card>
      )}

      {selectedMetrics.includes('network') && (
        <Card>
          <CardHeader>
            <CardTitle>Network Traffic (RX &amp; TX)</CardTitle>
            <CardDescription>
              <code className="font-mono">rx (B/sec)</code> and{' '}
              <code className="font-mono">tx (B/sec)</code>
            </CardDescription>
          </CardHeader>
          <CardContent>
            {telemetryQuery.isLoading ? (
              <LoadingChartSkeleton height="h-64" />
            ) : (
              <NetworkChart data={records} height={260} enableBrush />
            )}
          </CardContent>
        </Card>
      )}

      {/* Optional Temperature Section: ONLY rendered if temperature columns exist */}
      {hasTemp ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-1.5">
              <Thermometer className="h-4 w-4 text-amber-500" />
              Optional Temperature Telemetry
            </CardTitle>
            <CardDescription>
              Supplied by connected dataset/API (<code className="font-mono">Inlet_Temperature</code>,{' '}
              <code className="font-mono">CPU1_Temperature</code>,{' '}
              <code className="font-mono">CPU2_Temperature</code>)
            </CardDescription>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Temperature telemetry detected ({records.length} records).
          </CardContent>
        </Card>
      ) : (
        <div className="rounded-md border border-dashed border-border bg-muted/30 px-4 py-2.5 text-xs text-muted-foreground">
          Optional temperature sensors (<code className="font-mono">Inlet_Temperature</code>,{' '}
          <code className="font-mono">CPU1_Temperature</code>,{' '}
          <code className="font-mono">CPU2_Temperature</code>) are not present in the canonical raw
          ENACT dataset and are hidden.
        </div>
      )}
    </PageContainer>
  );
}
