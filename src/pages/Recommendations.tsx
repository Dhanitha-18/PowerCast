import { useQuery } from '@tanstack/react-query';
import { Lightbulb, ShieldAlert } from 'lucide-react';
import { PageContainer } from '@/components/layout/PageContainer';
import { FilterBar } from '@/components/common/FilterBar';
import { DemoBadge } from '@/components/common/DemoBadge';
import { EmptyState, ErrorState } from '@/components/common/StateViews';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useFilters } from '@/context/FilterContext';
import { getRecommendations } from '@/services/alertsService';

export function Recommendations() {
  const { filters } = useFilters();

  const recsQuery = useQuery({
    queryKey: ['recommendations', filters.nodeName],
    queryFn: () => getRecommendations(filters.nodeName),
    retry: false,
  });

  const recs = recsQuery.data ?? [];

  return (
    <PageContainer
      title="Recommendations"
      subtitle="Rule-based advisory suggestions tied to observed telemetry patterns"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card p-3.5">
        <FilterBar allowAllNodes showTimeRange={false} />
        <DemoBadge />
      </div>

      <div className="flex items-start gap-2.5 rounded-lg border border-sky-500/40 bg-sky-500/5 px-4 py-2.5 text-xs text-sky-900 dark:text-sky-200">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
        <span>
          <strong>Advisory Only:</strong> Recommendations are explainable rule-based hints derived
          from telemetry patterns. PowerCast does not automatically alter server settings, CPU
          governors, or workload scheduling.
        </span>
      </div>

      {recsQuery.error && (
        <ErrorState
          title="Failed to load recommendations"
          error={recsQuery.error as Error}
          onRetry={() => recsQuery.refetch()}
        />
      )}

      {recs.length ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {recs.map((rec) => (
            <Card key={rec.id} className="flex flex-col justify-between">
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="flex items-center gap-1.5 text-sm">
                    <Lightbulb className="h-4 w-4 shrink-0 text-primary" />
                    {rec.title}
                  </CardTitle>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <Badge variant={rec.severity}>{rec.severity}</Badge>
                    <Badge variant="outline">Advisory</Badge>
                  </div>
                </div>
                <CardDescription>
                  Node: <span className="font-mono">{rec.node_name}</span> • Trigger:{' '}
                  <span className="font-mono">{rec.trigger_metric}</span>
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-xs">
                <div className="rounded-md bg-muted/50 p-2.5">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Why triggered ({rec.trigger_value})
                  </span>
                  <p className="mt-1 text-foreground">{rec.reason}</p>
                </div>

                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Suggested Action
                  </span>
                  <p className="mt-1 leading-relaxed text-foreground">{rec.suggested_action}</p>
                </div>

                <p className="border-t border-border pt-2 text-[11px] italic text-muted-foreground">
                  {rec.advisory_note}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No recommendations"
          description="No advisory rules were triggered for the selected node."
        />
      )}
    </PageContainer>
  );
}
