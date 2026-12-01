import { isMockMode } from '@/services/apiClient';

export function Footer() {
  const mock = isMockMode();
  return (
    <footer className="border-t border-border bg-card/60 px-4 py-3 text-[11px] text-muted-foreground lg:px-6">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <span className="font-medium text-foreground">PowerCast Dashboard v0.1.0</span>
          <span className="mx-2 text-border">•</span>
          <span>
            Source schema: ENACT Zenodo (<code className="font-mono">node_telemetry_pods_on.csv</code>
            ) — DOI &amp; license pending team verification
          </span>
        </div>
        <div className="font-mono">
          Mode:{' '}
          <span className={mock ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'}>
            {mock ? 'MOCK (DEMO DATA)' : 'LIVE API'}
          </span>
        </div>
      </div>
    </footer>
  );
}
