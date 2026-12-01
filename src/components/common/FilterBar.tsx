import { Calendar, Server } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useFilters } from '@/context/FilterContext';
import type { TimeRangePreset } from '@/types/telemetry';

const TIME_RANGES: Array<{ value: TimeRangePreset; label: string }> = [
  { value: '1h', label: 'Last 1 hour' },
  { value: '6h', label: 'Last 6 hours' },
  { value: '24h', label: 'Last 24 hours' },
  { value: '3d', label: 'Last 3 days' },
  { value: '7d', label: 'Last 7 days' },
  { value: 'custom', label: 'Custom range' },
];

export function FilterBar({
  allowAllNodes = false,
  showTimeRange = true,
}: {
  allowAllNodes?: boolean;
  showTimeRange?: boolean;
}) {
  const {
    filters,
    setNodeName,
    setTimeRange,
    setCustomDates,
    metadata,
  } = useFilters();

  const nodes = metadata?.nodes ?? ['rpi4-node-01'];

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex items-center gap-1.5">
        <Server className="h-3.5 w-3.5 text-muted-foreground" />
        <Select value={filters.nodeName} onValueChange={setNodeName}>
          <SelectTrigger className="w-[155px]" aria-label="Select node">
            <SelectValue placeholder="Select node" />
          </SelectTrigger>
          <SelectContent>
            {allowAllNodes && <SelectItem value="all">All nodes</SelectItem>}
            {nodes.map((node) => (
              <SelectItem key={node} value={node}>
                {node}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {showTimeRange && (
        <div className="flex items-center gap-1.5">
          <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
          <Select
            value={filters.timeRange}
            onValueChange={(v) => setTimeRange(v as TimeRangePreset)}
          >
            <SelectTrigger className="w-[140px]" aria-label="Select time range">
              <SelectValue placeholder="Time range" />
            </SelectTrigger>
            <SelectContent>
              {TIME_RANGES.map((tr) => (
                <SelectItem key={tr.value} value={tr.value}>
                  {tr.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {showTimeRange && filters.timeRange === 'custom' && (
        <div className="flex flex-wrap items-center gap-1.5">
          <input
            type="datetime-local"
            aria-label="Custom start date"
            value={filters.startDate ?? ''}
            onChange={(e) => setCustomDates(e.target.value, filters.endDate)}
            className="h-8 rounded-md border border-input bg-card px-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <span className="text-xs text-muted-foreground">to</span>
          <input
            type="datetime-local"
            aria-label="Custom end date"
            value={filters.endDate ?? ''}
            onChange={(e) => setCustomDates(filters.startDate, e.target.value)}
            className="h-8 rounded-md border border-input bg-card px-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
      )}
    </div>
  );
}
