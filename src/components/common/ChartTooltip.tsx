import { formatTimestampShort } from '@/utils/formatters';

type TooltipEntry = {
  name?: string;
  value?: number | string;
  color?: string;
  dataKey?: string;
};

type CustomTooltipProps = {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string;
  unitMap?: Record<string, string>;
};

export function ChartTooltip({ active, payload, label, unitMap = {} }: CustomTooltipProps) {
  if (!active || !payload || !payload.length) return null;

  return (
    <div className="rounded-md border border-border bg-card px-3 py-2 text-xs shadow-md">
      {label && (
        <p className="mb-1.5 font-mono text-[11px] font-medium text-muted-foreground">
          {formatTimestampShort(label)}
        </p>
      )}
      <div className="space-y-1">
        {payload.map((entry, idx) => {
          const key = String(entry.dataKey ?? entry.name ?? idx);
          const unit = unitMap[key] ?? '';
          const val =
            typeof entry.value === 'number' ? entry.value.toFixed(2) : entry.value ?? 'N/A';
          return (
            <div key={key} className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5 text-foreground">
                <span
                  className="inline-block h-2 w-2 rounded-full"
                  style={{ backgroundColor: entry.color || '#0D9488' }}
                />
                {entry.name}
              </span>
              <span className="font-mono font-semibold text-foreground">
                {val}
                {unit ? ` ${unit}` : ''}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
