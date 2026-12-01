import { Menu, Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DemoBadge } from '@/components/common/DemoBadge';
import { useFilters } from '@/context/FilterContext';
import { useTheme } from '@/context/ThemeContext';

type TopbarProps = {
  title: string;
  subtitle?: string;
  onOpenMobileMenu: () => void;
};

export function Topbar({ title, subtitle, onOpenMobileMenu }: TopbarProps) {
  const { filters } = useFilters();
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-border bg-card/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-card/80 lg:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden"
        >
          <Menu className="h-4 w-4" />
        </Button>
        <div className="min-w-0">
          <h1 className="truncate text-sm font-semibold text-foreground sm:text-base">
            {title}
          </h1>
          {subtitle && (
            <p className="hidden truncate text-[11px] text-muted-foreground sm:block">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <div className="hidden items-center gap-1.5 rounded-md border border-border bg-muted/50 px-2.5 py-1 text-[11px] text-muted-foreground md:flex">
          <span>Node:</span>
          <span className="font-mono font-medium text-foreground">
            {filters.nodeName === 'all' ? 'All nodes' : filters.nodeName}
          </span>
          <span className="mx-1 text-border">|</span>
          <span>Window:</span>
          <span className="font-mono font-medium text-foreground">{filters.timeRange}</span>
        </div>

        <DemoBadge />

        <Button
          variant="outline"
          size="icon"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
          className="h-8 w-8"
        >
          {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
        </Button>
      </div>
    </header>
  );
}
