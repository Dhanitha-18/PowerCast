import {
  Area,
  AreaChart,
  Brush,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { TelemetryRecord } from '@/types/telemetry';
import { formatTimeOnly } from '@/utils/formatters';
import { ChartTooltip } from '@/components/common/ChartTooltip';
import { EmptyState } from '@/components/common/StateViews';

type PowerChartProps = {
  data: TelemetryRecord[];
  height?: number;
  enableBrush?: boolean;
  unit?: string;
};

export function PowerChart({
  data,
  height = 280,
  enableBrush = false,
  unit = 'W',
}: PowerChartProps) {
  const valid = data.filter((d) => d.power_watts !== undefined);
  if (!valid.length) {
    return (
      <EmptyState
        title="Power telemetry not available"
        description="No Energy (watts) values were returned for the selected node and time range."
      />
    );
  }

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <AreaChart data={valid} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="powerFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#0D9488" stopOpacity={0.22} />
              <stop offset="95%" stopColor="#0D9488" stopOpacity={0.0} />
            </linearGradient>
          </defs>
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
            tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
            axisLine={false}
            tickLine={false}
            width={48}
            unit={` ${unit}`}
          />
          <Tooltip content={<ChartTooltip unitMap={{ power_watts: unit }} />} />
          <Area
            type="monotone"
            dataKey="power_watts"
            name="Power (Energy)"
            stroke="#0D9488"
            strokeWidth={2}
            fill="url(#powerFill)"
            dot={false}
            activeDot={{ r: 4 }}
          />
          {enableBrush && (
            <Brush
              dataKey="timestamp"
              height={22}
              stroke="#0D9488"
              tickFormatter={formatTimeOnly}
            />
          )}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
