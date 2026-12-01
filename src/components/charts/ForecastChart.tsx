import {
  Area,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { ForecastResponse } from '@/types/forecast';
import type { TelemetryRecord } from '@/types/telemetry';
import { formatTimeOnly } from '@/utils/formatters';
import { ChartTooltip } from '@/components/common/ChartTooltip';
import { EmptyState } from '@/components/common/StateViews';

type CombinedPoint = {
  timestamp: string;
  historical_power?: number;
  predicted_power?: number;
  band?: [number, number];
};

export function ForecastChart({
  historical,
  forecast,
  height = 320,
}: {
  historical: TelemetryRecord[];
  forecast?: ForecastResponse;
  height?: number;
}) {
  if (!forecast || !forecast.points.length) {
    return (
      <EmptyState
        title="No forecast points available"
        description="Select a node, supported horizon, and model to view the power forecast."
      />
    );
  }

  const recentHist = historical.slice(-24);
  const lastHist = recentHist[recentHist.length - 1];
  const forecastStartTs = lastHist?.timestamp ?? forecast.points[0].timestamp;

  const hasBounds = forecast.points.some(
    (p) => p.lower_bound !== undefined && p.upper_bound !== undefined
  );

  const combined: CombinedPoint[] = recentHist.map((h, idx) => ({
    timestamp: h.timestamp,
    historical_power: h.power_watts,
    // Connect the dashed forecast line smoothly from the last observed point
    ...(idx === recentHist.length - 1 && h.power_watts !== undefined
      ? { predicted_power: h.power_watts }
      : {}),
  }));

  for (const p of forecast.points) {
    combined.push({
      timestamp: p.timestamp,
      predicted_power: p.predicted_power,
      ...(hasBounds && p.lower_bound !== undefined && p.upper_bound !== undefined
        ? { band: [p.lower_bound, p.upper_bound] }
        : {}),
    });
  }

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <ComposedChart data={combined} margin={{ top: 12, right: 16, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
          <XAxis
            dataKey="timestamp"
            tickFormatter={formatTimeOnly}
            tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
            minTickGap={24}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
            axisLine={false}
            tickLine={false}
            width={50}
            unit={` ${forecast.unit}`}
          />
          <Tooltip
            content={
              <ChartTooltip
                unitMap={{
                  historical_power: forecast.unit,
                  predicted_power: forecast.unit,
                }}
              />
            }
          />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          <ReferenceLine
            x={forecastStartTs}
            stroke="#64748B"
            strokeDasharray="4 4"
            label={{
              value: 'Forecast start',
              position: 'insideTopRight',
              fill: '#64748B',
              fontSize: 10,
            }}
          />
          {hasBounds && (
            <Area
              type="monotone"
              dataKey="band"
              name="Uncertainty band"
              stroke="none"
              fill="#F59E0B"
              fillOpacity={0.16}
            />
          )}
          <Line
            type="monotone"
            dataKey="historical_power"
            name="Observed Power"
            stroke="#0D9488"
            strokeWidth={2}
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="predicted_power"
            name={`Predicted (${forecast.model_name})`}
            stroke="#F59E0B"
            strokeWidth={2.2}
            strokeDasharray="6 4"
            dot={{ r: 3 }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
