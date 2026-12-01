import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertTriangle, CheckCircle2, Info, SlidersHorizontal } from 'lucide-react';
import { PageContainer } from '@/components/layout/PageContainer';
import { FilterBar } from '@/components/common/FilterBar';
import { DemoBadge } from '@/components/common/DemoBadge';
import { EmptyState, ErrorState } from '@/components/common/StateViews';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useFilters } from '@/context/FilterContext';
import { DEFAULT_DEMO_THRESHOLDS } from '@/mocks/alerts';
import { getAlerts } from '@/services/alertsService';
import type { AlertSeverity, AlertThresholds } from '@/types/alerts';
import { formatTimestampShort } from '@/utils/formatters';

const thresholdSchema = z.object({
  power_watts: z.coerce.number().min(50).max(2000),
  cpu_percent: z.coerce.number().min(10).max(100),
  memory_percent: z.coerce.number().min(10).max(100),
  filesystem_percent: z.coerce.number().min(10).max(100),
  freshness_minutes: z.coerce.number().min(5).max(240),
});

export function Alerts() {
  const { filters } = useFilters();
  const [thresholds, setThresholds] = useState<AlertThresholds>(DEFAULT_DEMO_THRESHOLDS);
  const [severityFilter, setSeverityFilter] = useState<'all' | AlertSeverity>('all');
  const [acknowledgedIds, setAcknowledgedIds] = useState<Record<string, boolean>>({});

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AlertThresholds>({
    resolver: zodResolver(thresholdSchema),
    defaultValues: thresholds,
  });

  const alertsQuery = useQuery({
    queryKey: ['alerts', filters.nodeName, thresholds],
    queryFn: () => getAlerts(filters.nodeName, thresholds),
    retry: false,
  });

  const alerts = (alertsQuery.data ?? []).filter((a) =>
    severityFilter === 'all' ? true : a.severity === severityFilter
  );

  const toggleAck = (id: string, current: boolean) => {
    setAcknowledgedIds((prev) => ({ ...prev, [id]: !current }));
  };

  return (
    <PageContainer
      title="Alerts & Events"
      subtitle="Configurable threshold-based operational alerts and acknowledgement tracking"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card p-3.5">
        <div className="flex flex-wrap items-center gap-3">
          <FilterBar allowAllNodes showTimeRange={false} />
          <div className="flex items-center gap-1">
            {(['all', 'critical', 'warning', 'info'] as const).map((sev) => (
              <button
                key={sev}
                type="button"
                onClick={() => setSeverityFilter(sev)}
                className={`rounded-md border px-2.5 py-1 text-xs font-medium capitalize transition-colors ${
                  severityFilter === sev
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border bg-background text-muted-foreground hover:text-foreground'
                }`}
              >
                {sev}
              </button>
            ))}
          </div>
        </div>
        <DemoBadge />
      </div>

      <div className="flex items-start gap-2.5 rounded-lg border border-amber-500/40 bg-amber-500/5 px-4 py-2.5 text-xs text-amber-800 dark:text-amber-200">
        <Info className="mt-0.5 h-4 w-4 shrink-0" />
        <span>
          <strong>SIMULATED DEMO RULES:</strong> Thresholds below are configurable demo limits, not
          validated operational SLAs.
        </span>
      </div>

      {alertsQuery.error && (
        <ErrorState
          title="Failed to load alerts"
          error={alertsQuery.error as Error}
          onRetry={() => alertsQuery.refetch()}
        />
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Configurable Thresholds Form */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-1.5">
              <SlidersHorizontal className="h-4 w-4 text-primary" />
              Demo Threshold Rules
            </CardTitle>
            <CardDescription>Adjust simulated trigger limits</CardDescription>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={handleSubmit((vals) => setThresholds(vals))}
              className="space-y-3 text-xs"
            >
              <div>
                <label className="mb-1 block font-medium">High Power (W)</label>
                <input
                  type="number"
                  {...register('power_watts')}
                  className="h-8 w-full rounded-md border border-input bg-background px-2.5 font-mono"
                />
                {errors.power_watts && (
                  <p className="mt-0.5 text-[11px] text-red-500">Enter 50–2000 W</p>
                )}
              </div>

              <div>
                <label className="mb-1 block font-medium">High CPU (%)</label>
                <input
                  type="number"
                  {...register('cpu_percent')}
                  className="h-8 w-full rounded-md border border-input bg-background px-2.5 font-mono"
                />
                {errors.cpu_percent && (
                  <p className="mt-0.5 text-[11px] text-red-500">Enter 10–100%</p>
                )}
              </div>

              <div>
                <label className="mb-1 block font-medium">High Memory (%)</label>
                <input
                  type="number"
                  {...register('memory_percent')}
                  className="h-8 w-full rounded-md border border-input bg-background px-2.5 font-mono"
                />
                {errors.memory_percent && (
                  <p className="mt-0.5 text-[11px] text-red-500">Enter 10–100%</p>
                )}
              </div>

              <div>
                <label className="mb-1 block font-medium">High Filesystem (%)</label>
                <input
                  type="number"
                  {...register('filesystem_percent')}
                  className="h-8 w-full rounded-md border border-input bg-background px-2.5 font-mono"
                />
                {errors.filesystem_percent && (
                  <p className="mt-0.5 text-[11px] text-red-500">Enter 10–100%</p>
                )}
              </div>

              <div>
                <label className="mb-1 block font-medium">Freshness Window (min)</label>
                <input
                  type="number"
                  {...register('freshness_minutes')}
                  className="h-8 w-full rounded-md border border-input bg-background px-2.5 font-mono"
                />
              </div>

              <Button type="submit" size="sm" className="w-full">
                Apply Demo Thresholds
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Alerts Table */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-1.5">
              <AlertTriangle className="h-4 w-4 text-amber-500" />
              Alert Events ({alerts.length})
            </CardTitle>
            <CardDescription>
              Simulated events evaluated against current telemetry snapshot
            </CardDescription>
          </CardHeader>
          <CardContent>
            {alerts.length ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-border text-muted-foreground">
                      <th className="py-2 pr-3 font-medium">Severity</th>
                      <th className="py-2 pr-3 font-medium">Alert</th>
                      <th className="py-2 pr-3 font-medium">Node</th>
                      <th className="py-2 pr-3 font-medium">Observed</th>
                      <th className="py-2 pr-3 font-medium">Threshold</th>
                      <th className="py-2 pr-3 font-medium">Time</th>
                      <th className="py-2 font-medium">State</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {alerts.map((a) => {
                      const isAck = acknowledgedIds[a.id] ?? a.acknowledged;
                      return (
                        <tr key={a.id} className={isAck ? 'opacity-65' : ''}>
                          <td className="py-2.5 pr-3">
                            <Badge variant={a.severity}>{a.severity}</Badge>
                          </td>
                          <td className="py-2.5 pr-3 font-medium">{a.title}</td>
                          <td className="py-2.5 pr-3 font-mono">{a.node_name}</td>
                          <td className="py-2.5 pr-3 font-mono font-semibold">
                            {a.observed_value}
                          </td>
                          <td className="py-2.5 pr-3 font-mono text-muted-foreground">
                            {a.threshold_label}
                          </td>
                          <td className="py-2.5 pr-3 font-mono text-muted-foreground">
                            {formatTimestampShort(a.timestamp)}
                          </td>
                          <td className="py-2.5">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => toggleAck(a.id, isAck)}
                              className="h-7 px-2 text-[11px]"
                            >
                              {isAck ? (
                                <>
                                  <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                                  Acked
                                </>
                              ) : (
                                'Acknowledge'
                              )}
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState
                title="No matching alerts"
                description="No simulated events matched the active severity filter and thresholds."
              />
            )}
          </CardContent>
        </Card>
      </div>
    </PageContainer>
  );
}
