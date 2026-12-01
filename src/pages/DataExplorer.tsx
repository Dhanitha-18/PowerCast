import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { CheckCircle2, Database, Download, XCircle } from 'lucide-react';
import { PageContainer } from '@/components/layout/PageContainer';
import { FilterBar } from '@/components/common/FilterBar';
import { DemoBadge } from '@/components/common/DemoBadge';
import { ErrorState, LoadingChartSkeleton } from '@/components/common/StateViews';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useFilters } from '@/context/FilterContext';
import { getTelemetry } from '@/services/telemetryService';
import {
  exportTelemetryToCsv,
  formatCompactBytesPerSec,
  formatNumber,
  formatTimestampShort,
} from '@/utils/formatters';

export function DataExplorer() {
  const { filters, metadata } = useFilters();
  const [page, setPage] = useState(0);
  const pageSize = 15;

  const telemetryQuery = useQuery({
    queryKey: ['telemetry', filters],
    queryFn: () => getTelemetry(filters),
    retry: false,
  });

  const records = telemetryQuery.data ?? [];
  const totalPages = Math.max(1, Math.ceil(records.length / pageSize));
  const safePage = Math.min(page, totalPages - 1);
  const slice = records.slice(safePage * pageSize, (safePage + 1) * pageSize);

  return (
    <PageContainer
      title="Dataset / Data Explorer"
      subtitle="ENACT telemetry schema, unit provenance, data quality checks, and raw record preview"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card p-3.5">
        <FilterBar allowAllNodes />
        <div className="flex items-center gap-2">
          <DemoBadge />
          <Button
            variant="outline"
            size="sm"
            disabled={!records.length}
            onClick={() =>
              exportTelemetryToCsv(
                records,
                `powercast-enact-export-${filters.nodeName}-${filters.timeRange}.csv`
              )
            }
          >
            <Download className="h-3.5 w-3.5" />
            Export Filtered CSV
          </Button>
        </div>
      </div>

      {telemetryQuery.error && (
        <ErrorState
          title="Failed to load dataset records"
          error={telemetryQuery.error as Error}
          onRetry={() => telemetryQuery.refetch()}
        />
      )}

      {/* Dataset Summary */}
      {metadata && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardContent className="p-3.5">
              <span className="text-[11px] text-muted-foreground">Source File</span>
              <p className="mt-1 truncate font-mono text-xs font-semibold">
                {metadata.source_file}
              </p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                DOI: {metadata.zenodo_doi ?? 'Pending confirmation'}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-3.5">
              <span className="text-[11px] text-muted-foreground">Snapshot Row Count</span>
              <p className="mt-1 font-mono text-lg font-semibold">
                {metadata.row_count.toLocaleString()}
              </p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                Filtered slice: {records.length} rows
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-3.5">
              <span className="text-[11px] text-muted-foreground">Coverage Window</span>
              <p className="mt-1 font-mono text-xs font-medium">
                {formatTimestampShort(metadata.date_coverage_start)}
              </p>
              <p className="font-mono text-xs font-medium">
                to {formatTimestampShort(metadata.date_coverage_end)}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-3.5">
              <span className="text-[11px] text-muted-foreground">Sampling &amp; Sensors</span>
              <p className="mt-1 font-mono text-sm font-semibold">
                {metadata.sampling_interval_minutes} min interval
              </p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                Temperature fields:{' '}
                {metadata.has_temperature_fields ? 'Supplied' : 'Not in raw ENACT'}
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Schema & Units Table */}
      {metadata && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-1.5">
              <Database className="h-4 w-4 text-primary" />
              Source Schema &amp; Adapter Mapping
            </CardTitle>
            <CardDescription>
              Original ENACT Zenodo field names mapped into normalized frontend keys
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-border text-muted-foreground">
                    <th className="py-2 pr-4 font-medium">Raw Source Field</th>
                    <th className="py-2 pr-4 font-medium">Normalized Key</th>
                    <th className="py-2 pr-4 font-medium">Unit</th>
                    <th className="py-2 pr-4 font-medium">Meaning</th>
                    <th className="py-2 font-medium">In Snapshot</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {metadata.schema_fields.map((field) => (
                    <tr key={field.raw_field}>
                      <td className="py-2 pr-4 font-mono font-medium">{field.raw_field}</td>
                      <td className="py-2 pr-4 font-mono text-primary">{field.normalized_key}</td>
                      <td className="py-2 pr-4 font-mono">{field.unit}</td>
                      <td className="py-2 pr-4 text-muted-foreground">{field.meaning}</td>
                      <td className="py-2">
                        {field.available_in_snapshot ? (
                          <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                            <CheckCircle2 className="h-3.5 w-3.5" /> Available
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-muted-foreground">
                            <XCircle className="h-3.5 w-3.5" /> Optional / Not present
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Data Records Preview */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle>Telemetry Records Preview</CardTitle>
            <CardDescription>
              Showing {slice.length} of {records.length} filtered records
            </CardDescription>
          </div>
          <Badge variant="demo">DEMO DATA</Badge>
        </CardHeader>
        <CardContent>
          {telemetryQuery.isLoading ? (
            <LoadingChartSkeleton />
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-border text-muted-foreground">
                      <th className="py-2 pr-3 font-medium">node_name</th>
                      <th className="py-2 pr-3 font-medium">timestamp</th>
                      <th className="py-2 pr-3 font-medium">Energy (W)</th>
                      <th className="py-2 pr-3 font-medium">CPU (%)</th>
                      <th className="py-2 pr-3 font-medium">MEM (%)</th>
                      <th className="py-2 pr-3 font-medium">fs (%)</th>
                      <th className="py-2 pr-3 font-medium">rx</th>
                      <th className="py-2 font-medium">tx</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border font-mono">
                    {slice.map((row) => (
                      <tr key={`${row.node_name}-${row.timestamp}`}>
                        <td className="py-2 pr-3">{row.node_name}</td>
                        <td className="py-2 pr-3">{formatTimestampShort(row.timestamp)}</td>
                        <td className="py-2 pr-3 font-semibold">{formatNumber(row.power_watts)}</td>
                        <td className="py-2 pr-3">{formatNumber(row.cpu_percent)}</td>
                        <td className="py-2 pr-3">{formatNumber(row.memory_percent)}</td>
                        <td className="py-2 pr-3">{formatNumber(row.filesystem_percent)}</td>
                        <td className="py-2 pr-3">
                          {formatCompactBytesPerSec(row.rx_bytes_per_sec)}
                        </td>
                        <td className="py-2">{formatCompactBytesPerSec(row.tx_bytes_per_sec)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-border pt-3 text-xs">
                <span className="text-muted-foreground">
                  Page {safePage + 1} of {totalPages}
                </span>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={safePage === 0}
                    onClick={() => setPage((p) => Math.max(0, p - 1))}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={safePage >= totalPages - 1}
                    onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                  >
                    Next
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </PageContainer>
  );
}
