import { ChevronRight, Menu, Search } from 'lucide-react';
import type { RefObject } from 'react';
import { Link } from 'react-router';
import { FormaMark } from '@/components/ui/FormaMark';
import type { WorkspaceRouteItem } from '@/types/navigation';

interface WorkspaceHeaderProps {
  readonly currentRoute?: WorkspaceRouteItem;
  readonly isNotFound: boolean;
  readonly isPreviewRoute?: boolean;
  readonly searchTriggerRef: RefObject<HTMLButtonElement | null>;
  readonly mobileMenuTriggerRef: RefObject<HTMLButtonElement | null>;
  readonly mobileDrawerOpen: boolean;
  readonly mobileDrawerId: string;
  readonly onOpenSearch: (trigger: HTMLButtonElement | null) => void;
  readonly onOpenMobileDrawer: (trigger: HTMLButtonElement | null) => void;
}

export function WorkspaceHeader({
  currentRoute,
  isNotFound,
  isPreviewRoute = false,
  searchTriggerRef,
  mobileMenuTriggerRef,
  mobileDrawerOpen,
  mobileDrawerId,
  onOpenSearch,
  onOpenMobileDrawer,
}: WorkspaceHeaderProps) {
  const isHome = currentRoute?.path === '/';
  const pageTitle = isPreviewRoute
    ? 'Components'
    : isNotFound
      ? 'Page not found'
      : isHome
        ? 'Forma'
        : (currentRoute?.label ?? 'Forma');

  const showGroup =
    !isHome &&
    !isPreviewRoute &&
    !isNotFound &&
    currentRoute &&
    currentRoute.group !== 'primary' &&
    currentRoute.group !== 'bottom';

  return (
    <header className="border-border bg-bg-main/95 sticky top-0 z-20 flex h-12 shrink-0 items-center justify-between gap-3 border-b px-4 sm:px-6 lg:px-10">
      {/* Mobile brand + contextual title (never duplicates "Home") */}
      <div className="flex min-w-0 items-center gap-2 md:hidden">
        <Link
          to="/"
          aria-label="Forma Home"
          className="hover:bg-bg-hover focus-visible:ring-accent-primary inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-md)] transition-colors focus-visible:ring-2 focus-visible:outline-none"
        >
          <FormaMark size={20} />
        </Link>
        <span className="text-text-primary truncate text-sm font-medium tracking-[-0.01em]">
          {pageTitle}
        </span>
      </div>

      {/* Desktop contextual breadcrumb (kept calm on Home) */}
      <nav aria-label="Breadcrumb" className="hidden min-w-0 items-center gap-1.5 text-sm md:flex">
        {isHome ? (
          <span className="text-text-secondary text-xs font-medium">Workspace</span>
        ) : (
          <>
            <Link
              to="/"
              className="text-text-secondary hover:text-text-primary focus-visible:ring-accent-primary rounded-[var(--radius-sm)] px-1 py-0.5 transition-colors duration-150 focus-visible:ring-2 focus-visible:outline-none"
            >
              Forma
            </Link>
            {showGroup ? (
              <>
                <ChevronRight
                  className="text-text-secondary h-3.5 w-3.5 shrink-0"
                  strokeWidth={1.65}
                  aria-hidden="true"
                />
                <span className="text-text-secondary">{currentRoute.groupLabel}</span>
              </>
            ) : null}
            <ChevronRight
              className="text-text-secondary h-3.5 w-3.5 shrink-0"
              strokeWidth={1.65}
              aria-hidden="true"
            />
            <span className="text-text-primary truncate font-medium">{pageTitle}</span>
          </>
        )}
      </nav>

      {/* Toolbar actions */}
      <div className="flex shrink-0 items-center gap-1">
        <div className="relative flex items-center">
          <button
            ref={searchTriggerRef}
            type="button"
            onClick={(event) => onOpenSearch(event.currentTarget)}
            aria-label="Search workspace pages"
            aria-keyshortcuts="Control+K"
            className="text-text-secondary hover:bg-bg-hover hover:text-text-primary focus-visible:ring-accent-primary md:border-border md:bg-bg-surface md:hover:border-border-strong inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-[var(--radius-md)] px-2 text-sm transition-colors duration-150 focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset md:min-h-8 md:min-w-0 md:border md:pr-[66px] md:pl-2.5 md:focus-visible:ring-offset-0"
          >
            <Search className="h-[17px] w-[17px] shrink-0" strokeWidth={1.65} aria-hidden="true" />
            <span className="hidden text-[13px] md:inline">Search</span>
          </button>
          <kbd
            aria-hidden="true"
            className="border-border bg-bg-sidebar text-text-secondary pointer-events-none absolute right-1.5 hidden rounded-[var(--radius-sm)] border px-1.5 py-0.5 font-mono text-[11px] leading-none md:inline-block"
          >
            Ctrl K
          </kbd>
        </div>

        <button
          ref={mobileMenuTriggerRef}
          type="button"
          aria-expanded={mobileDrawerOpen}
          aria-controls={mobileDrawerId}
          aria-label="Open navigation menu"
          onClick={(event) => onOpenMobileDrawer(event.currentTarget)}
          className="text-text-primary hover:bg-bg-hover focus-visible:ring-accent-primary inline-flex min-h-11 min-w-11 items-center justify-center rounded-[var(--radius-md)] transition-colors duration-150 focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset md:hidden"
        >
          <Menu className="h-[18px] w-[18px]" strokeWidth={1.65} aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
