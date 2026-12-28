import { CornerDownLeft, Search, X } from 'lucide-react';
import { Fragment, useId, useMemo, useRef, useState, type RefObject } from 'react';
import { useNavigate } from 'react-router';
import { WORKSPACE_ROUTES } from '@/app/navigation';
import { Dialog } from '@/components/ui/Dialog';
import type { WorkspaceRouteItem } from '@/types/navigation';
import { cn } from '@/utils/cn';
import { rankWorkspaceRoutes } from '@/utils/searchRanking';

interface NavigationSearchProps {
  readonly open: boolean;
  readonly recentRoutes: readonly WorkspaceRouteItem[];
  readonly returnFocusRef: RefObject<HTMLElement | null>;
  readonly onClose: (restoreFocus: boolean) => void;
}

export function NavigationSearch({
  open,
  recentRoutes,
  returnFocusRef,
  onClose,
}: NavigationSearchProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listId = useId();
  const navigate = useNavigate();

  const recentIds = useMemo(() => new Set(recentRoutes.map((route) => route.id)), [recentRoutes]);

  const orderedResults = useMemo(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      if (recentRoutes.length === 0) {
        return WORKSPACE_ROUTES;
      }
      const remaining = WORKSPACE_ROUTES.filter((route) => !recentIds.has(route.id));
      return [...recentRoutes, ...remaining];
    }
    return rankWorkspaceRoutes(WORKSPACE_ROUTES, trimmed);
  }, [query, recentRoutes, recentIds]);

  const isEmptyQuery = query.trim().length === 0;
  const recentSplitIndex = isEmptyQuery && recentRoutes.length > 0 ? recentRoutes.length : 0;

  const safeActiveIndex =
    orderedResults.length === 0 ? -1 : Math.min(activeIndex, orderedResults.length - 1);

  const handleClose = (restoreFocus: boolean) => {
    setQuery('');
    setActiveIndex(0);
    onClose(restoreFocus);
  };

  const handleSelectPath = (path: string) => {
    setQuery('');
    setActiveIndex(0);
    navigate(path);
    onClose(false);
  };

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (orderedResults.length === 0) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % orderedResults.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) => (prev - 1 + orderedResults.length) % orderedResults.length);
    } else if (event.key === 'Enter' && safeActiveIndex >= 0) {
      event.preventDefault();
      const target = orderedResults[safeActiveIndex];
      if (target) {
        handleSelectPath(target.path);
      }
    }
  };

  return (
    <Dialog
      open={open}
      title="Jump to page"
      srOnlyTitle
      initialFocusRef={inputRef}
      returnFocusRef={returnFocusRef}
      onClose={handleClose}
    >
      <div className="border-border flex items-center gap-2.5 border-b px-3.5 py-2.5">
        <Search
          className="text-text-secondary h-4 w-4 shrink-0"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-label="Search workspace pages"
          aria-expanded="true"
          aria-controls={listId}
          aria-activedescendant={
            safeActiveIndex >= 0 && orderedResults[safeActiveIndex]
              ? `${listId}-${orderedResults[safeActiveIndex].id}`
              : undefined
          }
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActiveIndex(0);
          }}
          onKeyDown={handleInputKeyDown}
          placeholder="Jump to a page..."
          className="text-text-primary placeholder:text-text-secondary w-full bg-transparent text-sm focus:outline-none"
        />
        {query.length > 0 ? (
          <button
            type="button"
            aria-label="Clear search query"
            onClick={() => {
              setQuery('');
              setActiveIndex(0);
              inputRef.current?.focus();
            }}
            className="text-text-secondary hover:bg-bg-hover hover:text-text-primary focus-visible:ring-accent-primary inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--radius-sm)] transition-colors focus-visible:ring-2 focus-visible:outline-none"
          >
            <X className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          </button>
        ) : null}
        <button
          type="button"
          aria-label="Esc, close page search"
          onClick={() => handleClose(true)}
          className="border-border bg-bg-sidebar text-text-secondary hover:bg-bg-hover hover:text-text-primary focus-visible:ring-accent-primary inline-flex h-7 shrink-0 items-center rounded-[var(--radius-sm)] border px-1.5 font-mono text-[11px] transition-colors focus-visible:ring-2 focus-visible:outline-none"
        >
          Esc
        </button>
      </div>

      {orderedResults.length === 0 ? (
        <div className="max-h-[360px] overflow-y-auto px-4 py-8 text-center">
          <p className="text-text-primary text-sm font-medium">No matching pages</p>
          <p className="text-text-secondary mt-1 text-xs">
            Try a destination name such as Inbox, Folders, Library, or Goals.
          </p>
        </div>
      ) : (
        <div
          id={listId}
          role="listbox"
          aria-label="Workspace destinations"
          className="max-h-[360px] overflow-y-auto p-1.5"
        >
          {orderedResults.map((route, index) => {
            const Icon = route.icon;
            const isSelected = index === safeActiveIndex;
            const showRecentHeader = recentSplitIndex > 0 && index === 0;
            const showAllHeader = recentSplitIndex > 0 && index === recentSplitIndex;

            return (
              <Fragment key={route.id}>
                {showRecentHeader ? (
                  <div
                    role="presentation"
                    className="text-text-secondary px-3 pt-1.5 pb-1 text-xs font-medium"
                  >
                    Recent
                  </div>
                ) : null}
                {showAllHeader ? (
                  <div
                    role="presentation"
                    className="border-border text-text-secondary mt-1 border-t px-3 pt-2 pb-1 text-xs font-medium"
                  >
                    All destinations
                  </div>
                ) : null}

                <button
                  id={`${listId}-${route.id}`}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => handleSelectPath(route.path)}
                  className={cn(
                    'focus-visible:ring-accent-primary flex min-h-11 w-full items-center justify-between gap-3 rounded-[var(--radius-md)] px-3 py-2 text-left text-sm transition-colors duration-150 focus-visible:ring-2 focus-visible:outline-none',
                    isSelected
                      ? 'bg-nav-selected text-text-primary'
                      : 'text-text-secondary hover:bg-bg-hover hover:text-text-primary',
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <Icon
                      className={cn(
                        'h-4 w-4 shrink-0',
                        isSelected ? 'text-accent-primary' : 'text-text-secondary',
                      )}
                      strokeWidth={1.65}
                      aria-hidden="true"
                    />
                    <span className="min-w-0">
                      <span className="text-text-primary block font-medium">{route.label}</span>
                      <span className="text-text-secondary block truncate text-xs">
                        {route.description}
                      </span>
                    </span>
                  </span>
                  <span className="flex shrink-0 items-center gap-2">
                    <span className="text-text-secondary text-xs">{route.groupLabel}</span>
                    {isSelected ? (
                      <CornerDownLeft
                        className="text-accent-primary h-3.5 w-3.5"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    ) : null}
                  </span>
                </button>
              </Fragment>
            );
          })}
        </div>
      )}

      <div className="border-border bg-bg-sidebar text-text-secondary flex items-center justify-between border-t px-3.5 py-2 text-xs">
        <span>Navigate between pages</span>
        <span className="font-mono">↑ ↓ · Enter · Esc</span>
      </div>
    </Dialog>
  );
}
