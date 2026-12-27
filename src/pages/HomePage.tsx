import { ArrowUpRight, Pin, PinOff } from 'lucide-react';
import { Link, useOutletContext } from 'react-router';
import { findRouteByPath } from '@/app/navigation';
import type { WorkspaceOutletContext } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/Button';
import { PageHeader } from '@/components/ui/PageHeader';
import { cn } from '@/utils/cn';
import { formatWorkspaceDate, getTimeAwareGreeting } from '@/utils/greeting';

const QUICK_SHORTCUT_PATHS = ['/inbox', '/folders', '/library', '/goals'] as const;

interface PinToggleButtonProps {
  readonly label: string;
  readonly pinned: boolean;
  readonly onToggle: () => void;
}

function PinToggleButton({ label, pinned, onToggle }: PinToggleButtonProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={pinned ? `Unpin ${label}` : `Pin ${label}`}
      aria-pressed={pinned}
      title={pinned ? `Unpin ${label}` : `Pin ${label}`}
      className={cn(
        'focus-visible:ring-accent-primary hover:bg-bg-hover inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-sm)] transition-colors duration-150 focus-visible:ring-2 focus-visible:outline-none',
        pinned ? 'text-accent-primary' : 'text-text-secondary hover:text-text-primary',
      )}
    >
      {pinned ? (
        <PinOff className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
      ) : (
        <Pin className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
      )}
    </button>
  );
}

export function HomePage() {
  const { recentDestinations, clearRecentHistory, pinnedRoutes, isPinned, togglePin } =
    useOutletContext<WorkspaceOutletContext>();

  const now = new Date();
  const greeting = getTimeAwareGreeting(now);
  const formattedDate = formatWorkspaceDate(now);

  return (
    <div className="space-y-7 sm:space-y-8">
      <PageHeader title={greeting} subtitle={formattedDate} tone="editorial" />

      {/* Logical slot reserved for the upcoming quick capture bar (intentionally unrendered until capture exists). */}

      {/* Primary quick access */}
      <section aria-labelledby="home-shortcuts-heading">
        <h2
          id="home-shortcuts-heading"
          className="text-text-primary mb-3 text-[15px] font-medium sm:text-[17px]"
        >
          Quick access
        </h2>

        <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          {QUICK_SHORTCUT_PATHS.map((path) => {
            const route = findRouteByPath(path);
            if (!route) return null;
            const Icon = route.icon;
            const pinned = isPinned(route.id);

            return (
              <div
                key={route.id}
                className="border-border bg-bg-surface hover:border-border-strong flex min-h-11 items-center justify-between gap-1 rounded-[var(--radius-md)] border pr-1.5 transition-colors duration-150"
              >
                <Link
                  to={route.path}
                  className="text-text-primary hover:bg-bg-hover focus-visible:ring-accent-primary flex min-h-11 min-w-0 flex-1 items-center gap-2.5 rounded-l-[var(--radius-md)] px-3 py-2 text-sm font-medium transition-colors duration-150 focus-visible:ring-2 focus-visible:outline-none"
                >
                  <Icon
                    className="text-text-secondary h-4 w-4 shrink-0"
                    strokeWidth={1.65}
                    aria-hidden="true"
                  />
                  <span className="truncate">{route.label}</span>
                </Link>

                <PinToggleButton
                  label={route.label}
                  pinned={pinned}
                  onToggle={() => togglePin(route.id)}
                />
              </div>
            );
          })}
        </div>
      </section>

      <div className="grid gap-7 lg:grid-cols-[minmax(0,1.4fr)_minmax(260px,1fr)] lg:items-start">
        {/* Recently visited */}
        <section aria-labelledby="home-recent-heading">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2
              id="home-recent-heading"
              className="text-text-primary text-[15px] font-medium sm:text-[17px]"
            >
              Recently visited
            </h2>
            {recentDestinations.length > 0 ? (
              <Button variant="ghost" size="sm" onClick={clearRecentHistory}>
                Clear
              </Button>
            ) : null}
          </div>

          {recentDestinations.length === 0 ? (
            <p className="border-border bg-bg-surface text-text-secondary rounded-[var(--radius-md)] border px-4 py-3.5 text-sm">
              Destinations you open across Forma will appear here for quick return.
            </p>
          ) : (
            <div className="border-border bg-bg-surface overflow-hidden rounded-[var(--radius-md)] border">
              <ul className="divide-border divide-y">
                {recentDestinations.map(({ route }) => {
                  const Icon = route.icon;
                  const pinned = isPinned(route.id);

                  return (
                    <li key={route.id} className="flex items-center justify-between gap-2 pr-2">
                      <Link
                        to={route.path}
                        className="group hover:bg-bg-hover focus-visible:ring-accent-primary flex min-h-11 min-w-0 flex-1 items-center gap-3 px-4 py-2.5 transition-colors duration-150 focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset"
                      >
                        <Icon
                          className="text-text-secondary group-hover:text-text-primary h-4 w-4 shrink-0"
                          strokeWidth={1.65}
                          aria-hidden="true"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="text-text-primary block truncate text-sm font-medium">
                            {route.label}
                          </span>
                        </span>
                        <span className="text-text-secondary hidden text-xs sm:inline">
                          {route.groupLabel}
                        </span>
                        <ArrowUpRight
                          className="text-text-secondary h-3.5 w-3.5 shrink-0 opacity-0 transition-opacity duration-150 group-hover:opacity-100"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      </Link>

                      <PinToggleButton
                        label={route.label}
                        pinned={pinned}
                        onToggle={() => togglePin(route.id)}
                      />
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </section>

        {/* Pinned destinations (shown only when non-empty) */}
        {pinnedRoutes.length > 0 ? (
          <section aria-labelledby="home-pinned-heading">
            <h2
              id="home-pinned-heading"
              className="text-text-primary mb-3 text-[15px] font-medium sm:text-[17px]"
            >
              Pinned
            </h2>

            <div className="border-border bg-bg-surface overflow-hidden rounded-[var(--radius-md)] border">
              <ul className="divide-border divide-y">
                {pinnedRoutes.map((route) => {
                  const Icon = route.icon;

                  return (
                    <li key={route.id} className="flex items-center justify-between gap-2 pr-2">
                      <Link
                        to={route.path}
                        className="text-text-primary hover:bg-bg-hover focus-visible:ring-accent-primary flex min-h-11 min-w-0 flex-1 items-center gap-3 px-4 py-2.5 text-sm font-medium transition-colors duration-150 focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset"
                      >
                        <Icon
                          className="text-accent-primary h-4 w-4 shrink-0"
                          strokeWidth={1.65}
                          aria-hidden="true"
                        />
                        <span className="truncate">{route.label}</span>
                      </Link>

                      <PinToggleButton
                        label={route.label}
                        pinned
                        onToggle={() => togglePin(route.id)}
                      />
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}
