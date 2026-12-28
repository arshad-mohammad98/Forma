import { ArrowUpRight, Pin, PinOff, SlidersHorizontal } from 'lucide-react';
import { useRef, useState } from 'react';
import { Link, useOutletContext } from 'react-router';
import type { WorkspaceOutletContext } from '@/components/layout/AppShell';
import { ShortcutManagerModal } from '@/components/layout/ShortcutManagerModal';
import { Button } from '@/components/ui/Button';
import { PageHeader } from '@/components/ui/PageHeader';
import { cn } from '@/utils/cn';
import { formatWorkspaceDate, getTimeAwareGreeting } from '@/utils/greeting';

export function HomePage() {
  const {
    recentDestinations,
    clearRecentHistory,
    pinnedRoutes,
    isCustomized,
    isPinned,
    togglePin,
    addShortcut,
    removeShortcut,
    moveShortcut,
    restoreDefaultShortcuts,
  } = useOutletContext<WorkspaceOutletContext>();

  const [manageOpen, setManageOpen] = useState(false);
  const editButtonRef = useRef<HTMLButtonElement | null>(null);

  const now = new Date();
  const greeting = getTimeAwareGreeting(now);
  const formattedDate = formatWorkspaceDate(now);

  return (
    <div className="max-w-4xl space-y-8">
      <PageHeader title={greeting} subtitle={formattedDate} tone="editorial" />

      {/* Logical slot reserved for the upcoming quick capture bar (intentionally unrendered until capture exists). */}

      {/* Unified Quick access shortcuts */}
      <section aria-labelledby="home-shortcuts-heading">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2
            id="home-shortcuts-heading"
            className="text-text-primary text-[15px] font-medium sm:text-[17px]"
          >
            Quick access
          </h2>

          <Button
            ref={editButtonRef}
            variant="ghost"
            size="sm"
            aria-label="Edit quick access shortcuts"
            onClick={() => setManageOpen(true)}
            leftIcon={
              <SlidersHorizontal
                className="text-text-secondary h-3.5 w-3.5"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            }
          >
            Edit
          </Button>
        </div>

        {pinnedRoutes.length === 0 ? (
          <div className="border-border text-text-secondary flex flex-wrap items-center justify-between gap-3 border-y py-3.5 text-sm">
            <span>No shortcuts pinned to Home.</span>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={() => setManageOpen(true)}>
                Add shortcuts
              </Button>
              <Button variant="secondary" size="sm" onClick={restoreDefaultShortcuts}>
                Restore defaults
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-2 min-[340px]:grid-cols-2 lg:grid-cols-4">
            {pinnedRoutes.map((route) => {
              const Icon = route.icon;

              return (
                <Link
                  key={route.id}
                  to={route.path}
                  className="group border-border bg-bg-surface text-text-primary hover:border-border-strong hover:bg-bg-hover focus-visible:ring-accent-primary flex min-h-11 items-center gap-2.5 rounded-[var(--radius-md)] border px-3.5 py-2.5 text-sm font-medium transition-colors duration-150 focus-visible:ring-2 focus-visible:outline-none"
                >
                  <Icon
                    className="text-text-secondary group-hover:text-text-primary h-4 w-4 shrink-0 transition-colors duration-150"
                    strokeWidth={1.65}
                    aria-hidden="true"
                  />
                  <span className="truncate">{route.label}</span>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* Lightweight borderless Recently visited list */}
      <section aria-labelledby="home-recent-heading">
        <div className="mb-2 flex items-center justify-between gap-3">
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
          <p className="border-border text-text-secondary border-t py-3.5 text-sm">
            Pages you visit across Forma will appear here for quick return.
          </p>
        ) : (
          <ul className="divide-border border-border divide-y border-y">
            {recentDestinations.map(({ route }) => {
              const Icon = route.icon;
              const pinned = isPinned(route.id);

              return (
                <li
                  key={route.id}
                  className="group hover:bg-bg-hover/70 flex items-center justify-between gap-2 transition-colors duration-150"
                >
                  <Link
                    to={route.path}
                    className="focus-visible:ring-accent-primary flex min-h-11 min-w-0 flex-1 items-center gap-3 px-2 py-2 text-sm focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset sm:px-2.5"
                  >
                    <Icon
                      className="text-text-secondary group-hover:text-text-primary h-4 w-4 shrink-0"
                      strokeWidth={1.65}
                      aria-hidden="true"
                    />
                    <span className="text-text-primary min-w-0 flex-1 truncate font-medium">
                      {route.label}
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

                  {/* Fixed-width slot prevents layout shifts when contextual pin control reveals on hover/focus */}
                  <div className="hidden w-9 shrink-0 items-center justify-center md:flex">
                    <button
                      type="button"
                      onClick={() => togglePin(route.id)}
                      aria-label={
                        pinned
                          ? `Remove ${route.label} from Quick access`
                          : `Pin ${route.label} to Quick access`
                      }
                      aria-pressed={pinned}
                      title={pinned ? 'Remove from Quick access' : 'Pin to Quick access'}
                      className={cn(
                        'hover:bg-bg-hover focus-visible:ring-accent-primary inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] opacity-0 transition-opacity duration-150 group-focus-within:opacity-100 group-hover:opacity-100 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:outline-none',
                        pinned
                          ? 'text-accent-primary'
                          : 'text-text-secondary hover:text-text-primary',
                      )}
                    >
                      {pinned ? (
                        <PinOff className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                      ) : (
                        <Pin className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <ShortcutManagerModal
        open={manageOpen}
        shortcutRoutes={pinnedRoutes}
        isCustomized={isCustomized}
        returnFocusRef={editButtonRef}
        onAddShortcut={addShortcut}
        onRemoveShortcut={removeShortcut}
        onMoveShortcut={moveShortcut}
        onRestoreDefaults={restoreDefaultShortcuts}
        onClose={() => setManageOpen(false)}
      />
    </div>
  );
}
