import {
  Brush,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { TelemetryRecord } from '@/types/telemetry';
import { formatTimeOnly } from '@/utils/formatters';
import { ChartTooltip } from '@/components/common/ChartTooltip';
import { EmptyState } from '@/components/common/StateViews';

type MetricSeriesKey = 'cpu_percent' | 'memory_percent' | 'filesystem_percent';

const SERIES_META: Record<MetricSeriesKey, { label: string; color: string }> = {
  cpu_percent: { label: 'CPU (%)', color: '#0284C7' },
  memory_percent: { label: 'Memory (%)', color: '#7C3AED' },
  filesystem_percent: { label: 'Filesystem (%)', color: '#D97706' },
};

export function TelemetryMultiChart({
  data,
  metrics = ['cpu_percent', 'memory_percent'],
  height = 240,
  enableBrush = false,
}: {
  data: TelemetryRecord[];
  metrics?: MetricSeriesKey[];
  height?: number;
  enableBrush?: boolean;
}) {
  if (!data.length || !metrics.length) {
    return (
      <EmptyState
        title="No utilization telemetry"
        description="Select at least one utilization metric or adjust the time range."
      />
    );
  }

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
          <XAxis
            dataKey="timestamp"
            tickFormatter={formatTimeOnly}
            tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
            minTickGap={28}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            domain={[0, 100]}
            tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
            axisLine={false}
            tickLine={false}
            width={40}
            unit="%"
          />
          <Tooltip
            content={
              <ChartTooltip
                unitMap={{
                  cpu_percent: '%',
                  memory_percent: '%',
                  filesystem_percent: '%',
                }}
              />
            }
          />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          {metrics.map((key) => (
            <Line
              key={key}
              type="monotone"
              dataKey={key}
              name={SERIES_META[key].label}
              stroke={SERIES_META[key].color}
              strokeWidth={1.8}
              dot={false}
              activeDot={{ r: 3.5 }}
            />
          ))}
          {enableBrush && (
            <Brush
              dataKey="timestamp"
              height={22}
              stroke="#0284C7"
              tickFormatter={formatTimeOnly}
            />
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
