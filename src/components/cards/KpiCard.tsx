import type { LucideIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/utils/cn';

type KpiCardProps = {
  label: string;
  value: string;
  sublabel?: string;
  icon: LucideIcon;
  tone?: 'default' | 'warning' | 'critical' | 'success';
};

const TONE_CLASSES: Record<NonNullable<KpiCardProps['tone']>, string> = {
  default: 'text-primary bg-primary/10',
  warning: 'text-amber-600 dark:text-amber-400 bg-amber-500/10',
  critical: 'text-red-600 dark:text-red-400 bg-red-500/10',
  success: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10',
};

export function KpiCard({
  label,
  value,
  sublabel,
  icon: Icon,
  tone = 'default',
}: KpiCardProps) {
  return (
    <Card className="transition-colors hover:border-primary/40">
      <CardContent className="p-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            {label}
          </span>
          <span className={cn('rounded-md p-1.5', TONE_CLASSES[tone])}>
            <Icon className="h-3.5 w-3.5" />
          </span>
        </div>
        <div className="mt-2 font-mono text-xl font-semibold tracking-tight text-foreground">
          {value}
        </div>
        {sublabel && (
          <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{sublabel}</p>
        )}
      </CardContent>
    </Card>
  );
}
