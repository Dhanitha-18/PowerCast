import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Cpu,
  Flame,
  HardDrive,
  Lightbulb,
  MemoryStick,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { PageContainer } from '@/components/layout/PageContainer';
import { FilterBar } from '@/components/common/FilterBar';
import { DemoBadge } from '@/components/common/DemoBadge';
import {
  EmptyState,
  ErrorState,
  LoadingChartSkeleton,
  LoadingGridSkeleton,
} from '@/components/common/StateViews';
import { KpiCard } from '@/components/cards/KpiCard';
import { PowerChart } from '@/components/charts/PowerChart';
import { TelemetryMultiChart } from '@/components/charts/TelemetryMultiChart';
import { NetworkChart } from '@/components/charts/NetworkChart';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useFilters } from '@/context/FilterContext';
import { getDashboardSummary, getTelemetry } from '@/services/telemetryService';
import { getForecast } from '@/services/forecastService';
import { getModelMetrics } from '@/services/metricsService';
import { getAlerts, getRecommendations } from '@/services/alertsService';
import {
  formatPercent,
  formatTimestampShort,
  formatWatts,
} from '@/utils/formatters';

export function Overview() {
  const { filters, selectedModel, selectedHorizon, metadata } = useFilters();
  const powerUnit = metadata?.power_unit ?? 'W';

  const summaryQuery = useQuery({
    queryKey: ['dashboard-summary', filters],
    queryFn: () => getDashboardSummary(filters),
    retry: false,
  });

  const telemetryQuery = useQuery({
    queryKey: ['telemetry', filters],
    queryFn: () => getTelemetry(filters),
    retry: false,
  });

  const forecastNode =
    filters.nodeName === 'all' ? (metadata?.nodes[0] ?? 'rpi4-node-01') : filters.nodeName;
  const forecastQuery = useQuery({
    queryKey: ['forecast', forecastNode, selectedHorizon, selectedModel],
    queryFn: () =>
      getForecast({
        nodeName: forecastNode,
        horizonMinutes: selectedHorizon,
        modelName: selectedModel,
      }),
    retry: false,
  });

  const metricsQuery = useQuery({
    queryKey: ['model-metrics', forecastNode],
    queryFn: () => getModelMetrics(forecastNode),
    retry: false,
  });

  const alertsQuery = useQuery({
    queryKey: ['alerts', filters.nodeName],
    queryFn: () => getAlerts(filters.nodeName),
    retry: false,
  });

  const recsQuery = useQuery({
    queryKey: ['recommendations', filters.nodeName],
    queryFn: () => getRecommendations(filters.nodeName),
    retry: false,
  });

  const primaryError = summaryQuery.error || telemetryQuery.error;
  const summary = summaryQuery.data;
  const telemetry = telemetryQuery.data ?? [];
  const forecast = forecastQuery.data;
  const latestForecastPoint = forecast?.points[forecast.points.length - 1];

  return (
    <PageContainer
      title="Overview"
      subtitle="Data-center telemetry summary, short-term power forecast preview, and operational status"
    >
      {/* Top filter row */}
      <div className="flex flex-col justify-between gap-3 rounded-lg border border-border bg-card p-3.5 sm:flex-row sm:items-center">
        <FilterBar />
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          {summary?.latest_timestamp && (
            <span className="font-mono">
              Latest: {formatTimestampShort(summary.latest_timestamp)}
            </span>
          )}
          <DemoBadge />
        </div>
      </div>

      {primaryError && (
        <ErrorState
          title="Failed to load telemetry overview"
          error={primaryError as Error}
          onRetry={() => {
            summaryQuery.refetch();
            telemetryQuery.refetch();
          }}
        />
      )}

      {/* KPI Row */}
      {summaryQuery.isLoading ? (
        <LoadingGridSkeleton count={6} />
      ) : summary ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          <KpiCard
            label="Latest Power"
            value={formatWatts(summary.latest_power_watts, powerUnit)}
            sublabel="Energy (watts)"
            icon={Zap}
          />
          <KpiCard
            label="Average Power"
            value={formatWatts(summary.average_power_watts, powerUnit)}
            sublabel={`${summary.record_count} observations`}
            icon={Activity}
          />
          <KpiCard
            label="Peak Power"
            value={formatWatts(summary.peak_power_watts, powerUnit)}
            sublabel={`Window: ${filters.timeRange}`}
            icon={Flame}
            tone="warning"
          />
          <KpiCard
            label="CPU Utilization"
            value={formatPercent(summary.latest_cpu_percent)}
            sublabel="CPU (%)"
            icon={Cpu}
          />
          <KpiCard
            label="Memory Utilization"
            value={formatPercent(summary.latest_memory_percent)}
            sublabel="MEM (%)"
            icon={MemoryStick}
          />
          <KpiCard
            label="Filesystem Usage"
            value={formatPercent(summary.latest_filesystem_percent)}
            sublabel="fs (%)"
            icon={HardDrive}
          />
        </div>
      ) : null}

      {/* Main Chart Row: Wide Power Trend + Latest Forecast Preview */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Power Consumption Trend</CardTitle>
              <CardDescription>
                Observed <code className="font-mono">Energy (watts)</code> over selected window
              </CardDescription>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link to="/telemetry">
                Explore <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {telemetryQuery.isLoading ? (
              <LoadingChartSkeleton />
            ) : (
              <PowerChart data={telemetry} height={270} unit={powerUnit} />
            )}
          </CardContent>
        </Card>

        <Card className="flex flex-col justify-between">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-1.5">
                <TrendingUp className="h-4 w-4 text-primary" />
                Forecast Preview
              </CardTitle>
              <DemoBadge compact />
            </div>
            <CardDescription>
              {forecast
                ? `${forecast.model_name} • +${forecast.forecast_horizon_minutes} min horizon`
                : 'Short-term power forecast'}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col justify-between space-y-4">
            {forecastQuery.isLoading ? (
              <LoadingChartSkeleton height="h-40" />
            ) : forecastQuery.error ? (
              <ErrorState
                title="Forecast unavailable"
                error={forecastQuery.error as Error}
                onRetry={() => forecastQuery.refetch()}
              />
            ) : forecast && latestForecastPoint ? (
              <>
                <div className="rounded-md border border-border bg-muted/40 p-3.5">
                  <span className="text-[11px] uppercase tracking-wider text-muted-foreground">
                    Predicted at +{forecast.forecast_horizon_minutes} min
                  </span>
                  <div className="mt-1 font-mono text-2xl font-semibold text-foreground">
                    {formatWatts(latestForecastPoint.predicted_power, forecast.unit)}
                  </div>
                  <div className="mt-2 space-y-1 text-[11px] text-muted-foreground">
                    <div className="flex justify-between">
                      <span>Node</span>
                      <span className="font-mono text-foreground">{forecast.node_name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Model</span>
                      <span className="font-mono text-foreground">{forecast.model_name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Target time</span>
                      <span className="font-mono text-foreground">
                        {formatTimestampShort(latestForecastPoint.timestamp)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <p className="text-[11px] text-muted-foreground">
                    {forecast.is_demo
                      ? 'Simulated placeholder curve until trained FastAPI model endpoints are connected.'
                      : 'Live model prediction from FastAPI backend.'}
                  </p>
                  <Button asChild variant="outline" size="sm" className="w-full">
                    <Link to="/forecast">
                      Open Power Forecast <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </Button>
                </div>
              </>
            ) : (
              <EmptyState title="No forecast data" description="Forecast service returned empty." />
            )}
          </CardContent>
        </Card>
      </div>

      {/* Secondary Charts Row */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>CPU &amp; Memory Utilization</CardTitle>
            <CardDescription>Processor and RAM occupancy (%)</CardDescription>
          </CardHeader>
          <CardContent>
            {telemetryQuery.isLoading ? (
              <LoadingChartSkeleton height="h-56" />
            ) : (
              <TelemetryMultiChart
                data={telemetry}
                metrics={['cpu_percent', 'memory_percent']}
                height={220}
              />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Network RX / TX</CardTitle>
            <CardDescription>Incoming and outgoing traffic (B/sec)</CardDescription>
          </CardHeader>
          <CardContent>
            {telemetryQuery.isLoading ? (
              <LoadingChartSkeleton height="h-56" />
            ) : (
              <NetworkChart data={telemetry} height={220} />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Filesystem Utilization</CardTitle>
            <CardDescription>Storage occupancy trend — fs (%)</CardDescription>
          </CardHeader>
          <CardContent>
            {telemetryQuery.isLoading ? (
              <LoadingChartSkeleton height="h-56" />
            ) : (
              <TelemetryMultiChart
                data={telemetry}
                metrics={['filesystem_percent']}
                height={220}
              />
            )}
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row: Recent Alerts + Model Performance Snapshot + Top Recommendations */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Recent Alerts */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div className="flex items-center gap-1.5">
              <AlertTriangle className="h-4 w-4 text-amber-500" />
              <CardTitle>Recent Alerts</CardTitle>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link to="/alerts">View all</Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-2">
            {alertsQuery.error ? (
              <ErrorState title="Alerts error" error={alertsQuery.error as Error} />
            ) : (alertsQuery.data ?? []).slice(0, 3).length ? (
              (alertsQuery.data ?? []).slice(0, 3).map((alert) => (
                <div
                  key={alert.id}
                  className="flex items-start justify-between gap-2 rounded-md border border-border p-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-foreground">{alert.title}</p>
                    <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                      {alert.node_name} • {alert.observed_value} ({alert.threshold_label})
                    </p>
                  </div>
                  <Badge variant={alert.severity}>{alert.severity}</Badge>
                </div>
              ))
            ) : (
              <EmptyState title="No recent alerts" description="No simulated threshold breaches." />
            )}
          </CardContent>
        </Card>

        {/* Model Performance Snapshot */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle>Model Snapshot</CardTitle>
            <Button asChild variant="ghost" size="sm">
              <Link to="/models">Compare</Link>
            </Button>
          </CardHeader>
          <CardContent>
            {metricsQuery.error ? (
              <ErrorState title="Metrics error" error={metricsQuery.error as Error} />
            ) : metricsQuery.data?.metrics.length ? (
              <div className="space-y-2">
                {metricsQuery.data.metrics.map((m) => (
                  <div
                    key={m.model_name}
                    className="flex items-center justify-between rounded-md border border-border px-3 py-2 text-xs"
                  >
                    <div>
                      <span className="font-medium text-foreground">{m.model_name}</span>
                      <span className="ml-2 text-[11px] text-muted-foreground">
                        n={m.sample_count}
                      </span>
                    </div>
                    <div className="font-mono text-[11px] text-foreground">
                      MAE {m.mae.toFixed(2)} • R² {m.r2.toFixed(3)}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState title="No metrics" description="Model evaluation metrics unavailable." />
            )}
          </CardContent>
        </Card>

        {/* Top Recommendations */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div className="flex items-center gap-1.5">
              <Lightbulb className="h-4 w-4 text-primary" />
              <CardTitle>Top Recommendations</CardTitle>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link to="/recommendations">View all</Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-2">
            {recsQuery.error ? (
              <ErrorState title="Recommendations error" error={recsQuery.error as Error} />
            ) : (recsQuery.data ?? []).slice(0, 3).length ? (
              (recsQuery.data ?? []).slice(0, 3).map((rec) => (
                <div
                  key={rec.id}
                  className="rounded-md border border-border p-2.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-medium text-foreground">{rec.title}</span>
                    <Badge variant="outline">Advisory</Badge>
                  </div>
                  <p className="mt-1 line-clamp-2 text-[11px] text-muted-foreground">
                    {rec.suggested_action}
                  </p>
                </div>
              ))
            ) : (
              <EmptyState title="No recommendations" description="No advisory rules triggered." />
            )}
          </CardContent>
        </Card>
      </div>
    </PageContainer>
  );
}
