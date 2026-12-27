import { MoreHorizontal } from 'lucide-react';
import type { RefObject } from 'react';
import { NavLink } from 'react-router';
import { MOBILE_BAR_ROUTES } from '@/app/navigation';
import { cn } from '@/utils/cn';

interface MobileNavigationProps {
  readonly currentPath: string;
  readonly drawerOpen: boolean;
  readonly drawerId: string;
  readonly moreButtonRef: RefObject<HTMLButtonElement | null>;
  readonly onOpenDrawer: (trigger: HTMLButtonElement | null) => void;
}

const MOBILE_PATHS = new Set(MOBILE_BAR_ROUTES.map((route) => route.path));

export function MobileNavigation({
  currentPath,
  drawerOpen,
  drawerId,
  moreButtonRef,
  onOpenDrawer,
}: MobileNavigationProps) {
  const isOverflowRouteActive = !MOBILE_PATHS.has(currentPath);

  return (
    <nav
      aria-label="Mobile navigation"
      className="border-border bg-bg-sidebar fixed inset-x-0 bottom-0 z-30 border-t pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="grid grid-cols-5">
        {MOBILE_BAR_ROUTES.map((item) => {
          const Icon = item.icon;
          return (
            <li key={item.id}>
              <NavLink
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  cn(
                    'focus-visible:ring-accent-primary flex min-h-[52px] flex-col items-center justify-center gap-0.5 px-1 text-[11px] font-medium transition-colors duration-150 focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset',
                    isActive
                      ? 'bg-nav-selected/70 text-accent-primary'
                      : 'text-text-secondary hover:bg-bg-hover hover:text-text-primary',
                  )
                }
              >
                <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            </li>
          );
        })}

        <li>
          <button
            ref={moreButtonRef}
            type="button"
            aria-expanded={drawerOpen}
            aria-controls={drawerId}
            onClick={(event) => onOpenDrawer(event.currentTarget)}
            className={cn(
              'focus-visible:ring-accent-primary flex min-h-[52px] w-full flex-col items-center justify-center gap-0.5 px-1 text-[11px] font-medium transition-colors duration-150 focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset',
              drawerOpen || isOverflowRouteActive
                ? 'bg-nav-selected/70 text-accent-primary'
                : 'text-text-secondary hover:bg-bg-hover hover:text-text-primary',
            )}
          >
            <MoreHorizontal className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>More</span>
          </button>
        </li>
      </ul>
    </nav>
  );
}
