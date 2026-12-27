import { ChevronRight, Menu, Search } from 'lucide-react';
import type { RefObject } from 'react';
import { Link } from 'react-router';
import { FormaMark } from '@/components/ui/FormaMark';
import type { WorkspaceRouteItem } from '@/types/navigation';

interface WorkspaceHeaderProps {
  readonly currentRoute?: WorkspaceRouteItem;
  readonly isNotFound: boolean;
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
  searchTriggerRef,
  mobileMenuTriggerRef,
  mobileDrawerOpen,
  mobileDrawerId,
  onOpenSearch,
  onOpenMobileDrawer,
}: WorkspaceHeaderProps) {
  const pageTitle = isNotFound ? 'Page not found' : (currentRoute?.label ?? 'Forma');
  const showGroup =
    !isNotFound &&
    currentRoute &&
    currentRoute.path !== '/' &&
    currentRoute.group !== 'primary' &&
    currentRoute.group !== 'bottom';

  return (
    <header className="border-border bg-bg-main/95 sticky top-0 z-20 flex h-12 shrink-0 items-center justify-between gap-3 border-b px-4 sm:px-6 lg:px-10">
      {/* Mobile brand + active page title */}
      <div className="flex min-w-0 items-center gap-2.5 md:hidden">
        <Link
          to="/"
          aria-label="Forma Home"
          className="focus-visible:ring-accent-primary inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] focus-visible:ring-2 focus-visible:outline-none"
        >
          <FormaMark size={20} />
        </Link>
        <span className="text-text-primary truncate text-sm font-medium">{pageTitle}</span>
      </div>

      {/* Desktop contextual location breadcrumb */}
      <nav aria-label="Breadcrumb" className="hidden min-w-0 items-center gap-1.5 text-sm md:flex">
        {currentRoute?.path === '/' ? (
          <span className="text-text-primary font-medium">Home</span>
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
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span className="text-text-secondary">{currentRoute.groupLabel}</span>
              </>
            ) : null}
            <ChevronRight
              className="text-text-secondary h-3.5 w-3.5 shrink-0"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span className="text-text-primary truncate font-medium">{pageTitle}</span>
          </>
        )}
      </nav>

      {/* Contextual toolbar actions */}
      <div className="flex shrink-0 items-center gap-1.5">
        <button
          ref={searchTriggerRef}
          type="button"
          onClick={(event) => onOpenSearch(event.currentTarget)}
          aria-label="Search workspace pages"
          className="border-border bg-bg-surface text-text-secondary hover:border-border-strong hover:bg-bg-hover hover:text-text-primary focus-visible:ring-accent-primary inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-[var(--radius-md)] border px-2.5 text-sm transition-colors duration-150 focus-visible:ring-2 focus-visible:outline-none md:min-h-8 md:min-w-0 md:px-3"
        >
          <Search className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span className="hidden md:inline">Jump to page</span>
          <kbd className="border-border bg-bg-sidebar text-text-secondary hidden rounded-[var(--radius-sm)] border px-1.5 py-0.5 font-mono text-[11px] leading-none md:inline-block">
            Ctrl K
          </kbd>
        </button>

        <button
          ref={mobileMenuTriggerRef}
          type="button"
          aria-expanded={mobileDrawerOpen}
          aria-controls={mobileDrawerId}
          aria-label="Open navigation menu"
          onClick={(event) => onOpenMobileDrawer(event.currentTarget)}
          className="border-border bg-bg-surface text-text-primary hover:bg-bg-hover focus-visible:ring-accent-primary inline-flex min-h-11 min-w-11 items-center justify-center rounded-[var(--radius-md)] border transition-colors duration-150 focus-visible:ring-2 focus-visible:outline-none md:hidden"
        >
          <Menu className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
