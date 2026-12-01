import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Clock, Cpu, Info, Server, TrendingUp } from 'lucide-react';
import { PageContainer } from '@/components/layout/PageContainer';
import { DemoBadge } from '@/components/common/DemoBadge';
import { ErrorState, LoadingChartSkeleton } from '@/components/common/StateViews';
import { ForecastChart } from '@/components/charts/ForecastChart';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useFilters } from '@/context/FilterContext';
import { getForecast } from '@/services/forecastService';
import { getTelemetry } from '@/services/telemetryService';
import type { ModelName } from '@/types/forecast';
import { formatTimestampFull, formatTimestampShort, formatWatts } from '@/utils/formatters';

const CANDIDATE_MODELS: ModelName[] = ['LSTM', 'LNN', 'Hybrid LNN-LSTM'];

export function Forecast() {
  const {
    filters,
    setNodeName,
    selectedModel,
    setSelectedModel,
    selectedHorizon,
    setSelectedHorizon,
    metadata,
  } = useFilters();

  const nodes = metadata?.nodes ?? ['rpi4-node-01'];
  const supportedHorizons = metadata?.supported_horizons_minutes ?? [20, 40, 60];
  const activeNode = filters.nodeName === 'all' ? nodes[0] : filters.nodeName;

  useEffect(() => {
    if (supportedHorizons.length && !supportedHorizons.includes(selectedHorizon)) {
      setSelectedHorizon(supportedHorizons[0]);
    }
  }, [supportedHorizons, selectedHorizon, setSelectedHorizon]);

  const telemetryQuery = useQuery({
    queryKey: ['telemetry', { nodeName: activeNode, timeRange: '6h' }],
    queryFn: () => getTelemetry({ nodeName: activeNode, timeRange: '6h' }),
    retry: false,
  });

  const forecastQuery = useQuery({
    queryKey: ['forecast', activeNode, selectedHorizon, selectedModel],
    queryFn: () =>
      getForecast({
        nodeName: activeNode,
        horizonMinutes: selectedHorizon,
        modelName: selectedModel,
      }),
    retry: false,
  });

  const forecast = forecastQuery.data;
  const endpointPoint = forecast?.points[forecast.points.length - 1];
  const hasUncertainty = Boolean(
    forecast?.points.some((p) => p.lower_bound !== undefined && p.upper_bound !== undefined)
  );

  return (
    <PageContainer
      title="Power Forecast"
      subtitle="Short-term power consumption forecast with historical context and metadata-driven horizons"
    >
      {/* Controls bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card p-3.5">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5">
            <Server className="h-3.5 w-3.5 text-muted-foreground" />
            <Select value={activeNode} onValueChange={setNodeName}>
              <SelectTrigger className="w-[155px]" aria-label="Select forecast node">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {nodes.map((n) => (
                  <SelectItem key={n} value={n}>
                    {n}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-1.5">
            <Cpu className="h-3.5 w-3.5 text-muted-foreground" />
            <Select
              value={selectedModel}
              onValueChange={(v) => setSelectedModel(v as ModelName)}
            >
              <SelectTrigger className="w-[165px]" aria-label="Select forecasting model">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CANDIDATE_MODELS.map((m) => (
                  <SelectItem key={m} value={m}>
                    {m}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-muted-foreground" />
            <Select
              value={String(selectedHorizon)}
              onValueChange={(v) => setSelectedHorizon(Number(v))}
            >
              <SelectTrigger className="w-[140px]" aria-label="Select forecast horizon">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {supportedHorizons.map((h) => (
                  <SelectItem key={h} value={String(h)}>
                    +{h} minutes
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <DemoBadge />
      </div>

      {/* Demo notice */}
      {forecast?.is_demo && (
        <div className="flex items-start gap-2.5 rounded-lg border border-amber-500/40 bg-amber-500/5 px-4 py-2.5 text-xs text-amber-800 dark:text-amber-200">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            <strong>DEMO DATA:</strong> Predicted curves below are simulated placeholders for UI
            validation. Live predictions will appear once the trained LSTM / LNN / Hybrid LNN-LSTM
            models are served by FastAPI.
          </span>
        </div>
      )}

      {forecastQuery.error && (
        <ErrorState
          title="Forecast request failed"
          error={forecastQuery.error as Error}
          onRetry={() => forecastQuery.refetch()}
        />
      )}

      {/* Metadata summary strip */}
      {forecast && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <Card>
            <CardContent className="p-3">
              <span className="text-[11px] text-muted-foreground">Selected Node</span>
              <p className="mt-1 font-mono text-sm font-semibold">{forecast.node_name}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-3">
              <span className="text-[11px] text-muted-foreground">Model &amp; Version</span>
              <p className="mt-1 text-sm font-semibold">{forecast.model_name}</p>
              <p className="truncate font-mono text-[10px] text-muted-foreground">
                {forecast.model_version ?? 'Pending version'}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-3">
              <span className="text-[11px] text-muted-foreground">Horizon</span>
              <p className="mt-1 font-mono text-sm font-semibold">
                +{forecast.forecast_horizon_minutes} min
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-3">
              <span className="text-[11px] text-muted-foreground">Predicted Endpoint</span>
              <p className="mt-1 font-mono text-sm font-semibold text-primary">
                {formatWatts(endpointPoint?.predicted_power, forecast.unit)}
              </p>
            </CardContent>
          </Card>
          <Card className="col-span-2 sm:col-span-1">
            <CardContent className="p-3">
              <span className="text-[11px] text-muted-foreground">Generated At</span>
              <p className="mt-1 font-mono text-xs font-medium">
                {formatTimestampFull(forecast.generated_at)}
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Main Forecast Chart */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle className="flex items-center gap-1.5">
              <TrendingUp className="h-4 w-4 text-primary" />
              Historical Context &amp; Predicted Power Curve
            </CardTitle>
            <CardDescription>
              Solid line: observed telemetry • Dashed line: forecast horizon •{' '}
              {hasUncertainty
                ? 'Shaded band: calibrated model bounds'
                : 'No uncertainty band (not supplied by model)'}
            </CardDescription>
          </div>
          {forecast?.is_demo && <Badge variant="demo">DEMO</Badge>}
        </CardHeader>
        <CardContent>
          {forecastQuery.isLoading || telemetryQuery.isLoading ? (
            <LoadingChartSkeleton height="h-80" />
          ) : (
            <ForecastChart
              historical={telemetryQuery.data ?? []}
              forecast={forecast}
              height={340}
            />
          )}
        </CardContent>
      </Card>

      {/* Forecast Points Table */}
      {forecast && forecast.points.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Forecast Schedule</CardTitle>
            <CardDescription>
              Predicted power values for each step in the +{forecast.forecast_horizon_minutes}-minute
              horizon
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-border text-muted-foreground">
                    <th className="py-2 pr-4 font-medium">Step</th>
                    <th className="py-2 pr-4 font-medium">Target Timestamp</th>
                    <th className="py-2 pr-4 font-medium">
                      Predicted Power ({forecast.unit})
                    </th>
                    <th className="py-2 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {forecast.points.map((pt, idx) => (
                    <tr key={pt.timestamp}>
                      <td className="py-2 pr-4 font-mono text-muted-foreground">+{idx + 1}</td>
                      <td className="py-2 pr-4 font-mono">{formatTimestampShort(pt.timestamp)}</td>
                      <td className="py-2 pr-4 font-mono font-semibold">
                        {formatWatts(pt.predicted_power, forecast.unit)}
                      </td>
                      <td className="py-2">
                        <DemoBadge compact />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </PageContainer>
  );
}
