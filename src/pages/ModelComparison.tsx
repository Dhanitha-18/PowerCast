import { useQuery } from '@tanstack/react-query';
import { GitCompare, Info } from 'lucide-react';
import { PageContainer } from '@/components/layout/PageContainer';
import { FilterBar } from '@/components/common/FilterBar';
import { DemoBadge } from '@/components/common/DemoBadge';
import { EmptyState, ErrorState, LoadingChartSkeleton } from '@/components/common/StateViews';
import {
  ActualVsPredictedChart,
  ErrorMetricsBarChart,
  ResidualChart,
} from '@/components/charts/ModelComparisonCharts';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useFilters } from '@/context/FilterContext';
import { getModelMetrics } from '@/services/metricsService';
import { formatTimestampShort } from '@/utils/formatters';

export function ModelComparison() {
  const { filters } = useFilters();
  const activeNode = filters.nodeName === 'all' ? 'rpi4-node-01' : filters.nodeName;

  const metricsQuery = useQuery({
    queryKey: ['model-metrics', activeNode],
    queryFn: () => getModelMetrics(activeNode),
    retry: false,
  });

  const payload = metricsQuery.data;
  const metrics = payload?.metrics ?? [];
  const series = payload?.series ?? [];

  return (
    <PageContainer
      title="Model Comparison"
      subtitle="Regression evaluation across LSTM, Liquid Neural Network (LNN), and Hybrid LNN-LSTM"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card p-3.5">
        <FilterBar showTimeRange={false} />
        <DemoBadge />
      </div>

      {payload?.is_demo && (
        <div className="flex items-start gap-2.5 rounded-lg border border-amber-500/40 bg-amber-500/5 px-4 py-2.5 text-xs text-amber-800 dark:text-amber-200">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            <strong>DEMO DATA:</strong> Metric values and evaluation curves below are placeholder
            demonstration figures. Actual MAE, RMSE, R², and MAPE will be populated from the
            training team&apos;s evaluated models.
          </span>
        </div>
      )}

      {metricsQuery.error && (
        <ErrorState
          title="Failed to load model evaluation metrics"
          error={metricsQuery.error as Error}
          onRetry={() => metricsQuery.refetch()}
        />
      )}

      {/* Model Cards */}
      {metricsQuery.isLoading ? (
        <LoadingChartSkeleton height="h-44" />
      ) : metrics.length ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {metrics.map((m) => (
            <Card key={m.model_name}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="flex items-center gap-1.5 text-base">
                    <GitCompare className="h-4 w-4 text-primary" />
                    {m.model_name}
                  </CardTitle>
                  {m.is_demo && <Badge variant="demo">DEMO</Badge>}
                </div>
                <CardDescription>
                  {m.model_version ?? 'Version pending'} • n={m.sample_count}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-md bg-muted/50 p-2">
                    <span className="text-[10px] uppercase text-muted-foreground">MAE (W)</span>
                    <p className="font-mono text-base font-semibold">{m.mae.toFixed(2)}</p>
                  </div>
                  <div className="rounded-md bg-muted/50 p-2">
                    <span className="text-[10px] uppercase text-muted-foreground">RMSE (W)</span>
                    <p className="font-mono text-base font-semibold">{m.rmse.toFixed(2)}</p>
                  </div>
                  <div className="rounded-md bg-muted/50 p-2">
                    <span className="text-[10px] uppercase text-muted-foreground">R²</span>
                    <p className="font-mono text-base font-semibold">{m.r2.toFixed(3)}</p>
                  </div>
                  <div className="rounded-md bg-muted/50 p-2">
                    <span className="text-[10px] uppercase text-muted-foreground">MAPE</span>
                    <p className="font-mono text-base font-semibold">
                      {m.mape !== undefined ? `${m.mape.toFixed(2)}%` : 'Not available'}
                    </p>
                  </div>
                </div>
                {m.mape !== undefined && (
                  <p className="text-[11px] text-muted-foreground">
                    100 − MAPE (approx.):{' '}
                    <span className="font-mono font-medium text-foreground">
                      {(100 - m.mape).toFixed(2)}%
                    </span>
                  </p>
                )}
                {m.architecture_note && (
                  <p className="text-[11px] leading-relaxed text-muted-foreground">
                    {m.architecture_note}
                  </p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No model metrics available"
          description="Connect the model evaluation endpoint or switch to mock mode."
        />
      )}

      {/* Charts */}
      <Tabs defaultValue="overlay">
        <TabsList>
          <TabsTrigger value="overlay">Actual vs Predicted</TabsTrigger>
          <TabsTrigger value="residuals">Residuals</TabsTrigger>
          <TabsTrigger value="errors">MAE &amp; RMSE Comparison</TabsTrigger>
        </TabsList>

        <TabsContent value="overlay">
          <Card>
            <CardHeader>
              <CardTitle>Actual vs Predicted Power Overlay ({activeNode})</CardTitle>
              <CardDescription>
                Regression output comparison against observed <code className="font-mono">Energy (watts)</code>
              </CardDescription>
            </CardHeader>
            <CardContent>
              {metricsQuery.isLoading ? (
                <LoadingChartSkeleton />
              ) : (
                <ActualVsPredictedChart series={series} height={310} />
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="residuals">
          <Card>
            <CardHeader>
              <CardTitle>Prediction Residuals (Predicted − Actual)</CardTitle>
              <CardDescription>
                Zero line indicates exact match; values in watts (W)
              </CardDescription>
            </CardHeader>
            <CardContent>
              {metricsQuery.isLoading ? (
                <LoadingChartSkeleton />
              ) : (
                <ResidualChart series={series} height={280} />
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="errors">
          <Card>
            <CardHeader>
              <CardTitle>MAE &amp; RMSE Comparison</CardTitle>
              <CardDescription>Lower error values indicate closer fit to observed power</CardDescription>
            </CardHeader>
            <CardContent>
              {metricsQuery.isLoading ? (
                <LoadingChartSkeleton />
              ) : (
                <ErrorMetricsBarChart metrics={metrics} height={270} />
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Evaluation Metadata Table */}
      {metrics.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Evaluation Metadata</CardTitle>
            <CardDescription>
              Regression task only — classification metrics (F1, precision, recall, confusion matrix)
              are intentionally excluded.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-border text-muted-foreground">
                    <th className="py-2 pr-4 font-medium">Model</th>
                    <th className="py-2 pr-4 font-medium">Version</th>
                    <th className="py-2 pr-4 font-medium">Dataset</th>
                    <th className="py-2 pr-4 font-medium">Split</th>
                    <th className="py-2 pr-4 font-medium">Samples</th>
                    <th className="py-2 font-medium">Evaluated At</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {metrics.map((m) => (
                    <tr key={m.model_name}>
                      <td className="py-2 pr-4 font-medium">{m.model_name}</td>
                      <td className="py-2 pr-4 font-mono">{m.model_version ?? 'N/A'}</td>
                      <td className="py-2 pr-4">{m.dataset_name}</td>
                      <td className="py-2 pr-4">{m.split_method ?? 'N/A'}</td>
                      <td className="py-2 pr-4 font-mono">{m.sample_count}</td>
                      <td className="py-2 font-mono">
                        {m.evaluated_at ? formatTimestampShort(m.evaluated_at) : 'N/A'}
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
