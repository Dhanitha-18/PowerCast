import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { ActualVsPredictedPoint, ModelMetrics } from '@/types/metrics';
import { formatTimeOnly } from '@/utils/formatters';
import { ChartTooltip } from '@/components/common/ChartTooltip';
import { EmptyState } from '@/components/common/StateViews';

export function ActualVsPredictedChart({
  series,
  height = 290,
}: {
  series: ActualVsPredictedPoint[];
  height?: number;
}) {
  if (!series.length) {
    return (
      <EmptyState
        title="Overlay series not supplied"
        description="The backend has not returned an actual-vs-predicted evaluation series yet."
      />
    );
  }

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <LineChart data={series} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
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
            width={48}
            unit=" W"
          />
          <Tooltip
            content={
              <ChartTooltip
                unitMap={{
                  actual_power: 'W',
                  lstm_predicted: 'W',
                  lnn_predicted: 'W',
                  hybrid_predicted: 'W',
                }}
              />
            }
          />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          <Line
            type="monotone"
            dataKey="actual_power"
            name="Actual"
            stroke="#0F172A"
            strokeWidth={2.2}
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="lstm_predicted"
            name="LSTM"
            stroke="#0284C7"
            strokeWidth={1.6}
            strokeDasharray="4 3"
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="lnn_predicted"
            name="LNN"
            stroke="#7C3AED"
            strokeWidth={1.6}
            strokeDasharray="4 3"
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="hybrid_predicted"
            name="Hybrid LNN-LSTM"
            stroke="#0D9488"
            strokeWidth={1.8}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ResidualChart({
  series,
  height = 240,
}: {
  series: ActualVsPredictedPoint[];
  height?: number;
}) {
  if (!series.length) {
    return (
      <EmptyState
        title="Residual plot unavailable"
        description="Residuals require actual-vs-predicted evaluation points from the model evaluation endpoint."
      />
    );
  }

  const residuals = series.map((pt) => ({
    timestamp: pt.timestamp,
    lstm_err:
      pt.lstm_predicted !== undefined
        ? Number((pt.lstm_predicted - pt.actual_power).toFixed(2))
        : undefined,
    lnn_err:
      pt.lnn_predicted !== undefined
        ? Number((pt.lnn_predicted - pt.actual_power).toFixed(2))
        : undefined,
    hybrid_err:
      pt.hybrid_predicted !== undefined
        ? Number((pt.hybrid_predicted - pt.actual_power).toFixed(2))
        : undefined,
  }));

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <LineChart data={residuals} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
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
            width={44}
            unit=" W"
          />
          <ReferenceLine y={0} stroke="#64748B" strokeDasharray="3 3" />
          <Tooltip
            content={
              <ChartTooltip
                unitMap={{
                  lstm_err: 'W',
                  lnn_err: 'W',
                  hybrid_err: 'W',
                }}
              />
            }
          />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          <Line type="monotone" dataKey="lstm_err" name="LSTM Residual" stroke="#0284C7" dot={false} />
          <Line type="monotone" dataKey="lnn_err" name="LNN Residual" stroke="#7C3AED" dot={false} />
          <Line
            type="monotone"
            dataKey="hybrid_err"
            name="Hybrid Residual"
            stroke="#0D9488"
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ErrorMetricsBarChart({
  metrics,
  height = 240,
}: {
  metrics: ModelMetrics[];
  height?: number;
}) {
  if (!metrics.length) {
    return <EmptyState title="No model metrics" description="No evaluation metrics loaded." />;
  }

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <BarChart data={metrics} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
          <XAxis
            dataKey="model_name"
            tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
            axisLine={false}
            tickLine={false}
            width={40}
          />
          <Tooltip content={<ChartTooltip unitMap={{ mae: 'W', rmse: 'W' }} />} />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          <Bar dataKey="mae" name="MAE (lower is better)" fill="#0D9488" radius={[4, 4, 0, 0]} />
          <Bar dataKey="rmse" name="RMSE (lower is better)" fill="#0284C7" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
