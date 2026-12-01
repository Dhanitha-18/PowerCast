import { NavLink } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  BookOpen,
  Database,
  GitCompare,
  LayoutDashboard,
  Lightbulb,
  TrendingUp,
  X,
  Zap,
} from 'lucide-react';
import { cn } from '@/utils/cn';
import { DemoBadge } from '@/components/common/DemoBadge';

export const NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: LayoutDashboard },
  { to: '/telemetry', label: 'Telemetry', icon: Activity },
  { to: '/forecast', label: 'Forecast', icon: TrendingUp },
  { to: '/models', label: 'Model Comparison', icon: GitCompare },
  { to: '/alerts', label: 'Alerts', icon: AlertTriangle },
  { to: '/recommendations', label: 'Recommendations', icon: Lightbulb },
  { to: '/explorer', label: 'Data Explorer', icon: Database },
  { to: '/methodology', label: 'Methodology', icon: BookOpen },
] as const;

type SidebarProps = {
  mobileOpen: boolean;
  onCloseMobile: () => void;
};

export function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  const navContent = (
    <div className="flex h-full flex-col bg-slate-950 text-slate-200">
      <div className="flex h-14 items-center justify-between border-b border-slate-800/80 px-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-teal-600 text-white">
            <Zap className="h-4 w-4" />
          </div>
          <div>
            <span className="block text-sm font-semibold tracking-tight text-white">
              PowerCast
            </span>
            <span className="block text-[10px] uppercase tracking-wider text-slate-400">
              Telemetry &amp; Forecast
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-2.5 py-4" aria-label="Primary">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={onCloseMobile}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-2.5 rounded-md px-3 py-2 text-xs font-medium transition-colors',
                  isActive
                    ? 'bg-teal-600/15 text-teal-300 ring-1 ring-inset ring-teal-500/30'
                    : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                )
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-slate-800/80 p-3">
        <div className="flex items-center justify-between">
          <span className="text-[11px] text-slate-400">Data Source</span>
          <DemoBadge compact />
        </div>
        <p className="mt-1.5 text-[10px] leading-relaxed text-slate-500">
          Frontend-first build. ML models &amp; FastAPI backend connect via service layer.
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden w-60 shrink-0 border-r border-slate-800 lg:block">
        {navContent}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 w-64 max-w-[80vw] border-r border-slate-800">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
