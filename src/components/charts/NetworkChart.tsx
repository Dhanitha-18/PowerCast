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
import { formatCompactBytesPerSec, formatTimeOnly } from '@/utils/formatters';
import { ChartTooltip } from '@/components/common/ChartTooltip';
import { EmptyState } from '@/components/common/StateViews';

export function NetworkChart({
  data,
  height = 240,
  enableBrush = false,
}: {
  data: TelemetryRecord[];
  height?: number;
  enableBrush?: boolean;
}) {
  const valid = data.filter(
    (d) => d.rx_bytes_per_sec !== undefined || d.tx_bytes_per_sec !== undefined
  );
  if (!valid.length) {
    return (
      <EmptyState
        title="Network telemetry not available"
        description="No rx (B/sec) or tx (B/sec) observations are available for this selection."
      />
    );
  }

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <LineChart data={valid} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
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
            tickFormatter={(v) => formatCompactBytesPerSec(Number(v))}
            tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
            axisLine={false}
            tickLine={false}
            width={68}
          />
          <Tooltip
            content={
              <ChartTooltip
                unitMap={{
                  rx_bytes_per_sec: 'B/s',
                  tx_bytes_per_sec: 'B/s',
                }}
              />
            }
          />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          <Line
            type="monotone"
            dataKey="rx_bytes_per_sec"
            name="RX (B/sec)"
            stroke="#0D9488"
            strokeWidth={1.8}
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="tx_bytes_per_sec"
            name="TX (B/sec)"
            stroke="#6366F1"
            strokeWidth={1.8}
            dot={false}
          />
          {enableBrush && (
            <Brush
              dataKey="timestamp"
              height={22}
              stroke="#0D9488"
              tickFormatter={formatTimeOnly}
            />
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
