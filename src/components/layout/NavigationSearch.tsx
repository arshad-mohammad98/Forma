import { CornerDownLeft, Search, X } from 'lucide-react';
import { useEffect, useId, useMemo, useRef, useState, type RefObject } from 'react';
import { useNavigate } from 'react-router';
import { WORKSPACE_ROUTES } from '@/app/navigation';
import { cn } from '@/utils/cn';

interface NavigationSearchProps {
  readonly open: boolean;
  readonly returnFocusRef: RefObject<HTMLElement | null>;
  readonly onClose: (restoreFocus: boolean) => void;
}

export function NavigationSearch({ open, returnFocusRef, onClose }: NavigationSearchProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const wasOpenRef = useRef(false);
  const titleId = useId();
  const listId = useId();
  const navigate = useNavigate();

  const filteredRoutes = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) {
      return WORKSPACE_ROUTES;
    }
    return WORKSPACE_ROUTES.filter(
      (route) =>
        route.label.toLowerCase().includes(trimmed) ||
        route.groupLabel.toLowerCase().includes(trimmed) ||
        route.description.toLowerCase().includes(trimmed),
    );
  }, [query]);

  const safeActiveIndex =
    filteredRoutes.length === 0 ? -1 : Math.min(activeIndex, filteredRoutes.length - 1);

  useEffect(() => {
    if (open) {
      wasOpenRef.current = true;
      inputRef.current?.focus();

      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
          event.preventDefault();
          onClose(true);
        }
      };

      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }

    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      setQuery('');
      setActiveIndex(0);
      returnFocusRef.current?.focus();
    }
    return undefined;
  }, [open, onClose, returnFocusRef]);

  if (!open) {
    return null;
  }

  const handleSelectPath = (path: string) => {
    navigate(path);
    onClose(false);
  };

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (filteredRoutes.length === 0) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % filteredRoutes.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) => (prev - 1 + filteredRoutes.length) % filteredRoutes.length);
    } else if (event.key === 'Enter' && safeActiveIndex >= 0) {
      event.preventDefault();
      const target = filteredRoutes[safeActiveIndex];
      if (target) {
        handleSelectPath(target.path);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]">
      <div
        aria-hidden="true"
        onClick={() => onClose(true)}
        className="fixed inset-0 bg-[#222320]/25 transition-opacity duration-150"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="border-border bg-bg-surface relative z-10 w-full max-w-lg overflow-hidden rounded-[var(--radius-lg)] border"
      >
        <h2 id={titleId} className="sr-only">
          Workspace page navigation search
        </h2>

        <div className="border-border flex items-center gap-2.5 border-b px-3.5 py-2.5">
          <Search
            className="text-text-secondary h-4 w-4 shrink-0"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="search"
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-activedescendant={
              safeActiveIndex >= 0 && filteredRoutes[safeActiveIndex]
                ? `${listId}-${filteredRoutes[safeActiveIndex].id}`
                : undefined
            }
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={handleInputKeyDown}
            placeholder="Jump to a workspace page..."
            className="text-text-primary placeholder:text-text-secondary w-full bg-transparent text-sm focus:outline-none"
          />
          <button
            type="button"
            aria-label="Close page search"
            onClick={() => onClose(true)}
            className="text-text-secondary hover:bg-bg-hover hover:text-text-primary focus-visible:ring-accent-primary inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-sm)] transition-colors focus-visible:ring-2 focus-visible:outline-none"
          >
            <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>

        <ul
          id={listId}
          role="listbox"
          aria-label="Workspace destinations"
          className="max-h-[360px] overflow-y-auto p-1.5"
        >
          {filteredRoutes.length === 0 ? (
            <li className="text-text-secondary px-3 py-6 text-center text-sm">
              No matching workspace page.
            </li>
          ) : (
            filteredRoutes.map((route, index) => {
              const Icon = route.icon;
              const isSelected = index === safeActiveIndex;

              return (
                <li
                  key={route.id}
                  id={`${listId}-${route.id}`}
                  role="option"
                  aria-selected={isSelected}
                >
                  <button
                    type="button"
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => handleSelectPath(route.path)}
                    className={cn(
                      'focus-visible:ring-accent-primary flex w-full items-center justify-between gap-3 rounded-[var(--radius-md)] px-3 py-2 text-left text-sm transition-colors duration-150 focus-visible:ring-2 focus-visible:outline-none',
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
                        strokeWidth={1.75}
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
                      <span className="text-text-secondary font-mono text-xs">{route.path}</span>
                      {isSelected ? (
                        <CornerDownLeft
                          className="text-text-secondary h-3.5 w-3.5"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      ) : null}
                    </span>
                  </button>
                </li>
              );
            })
          )}
        </ul>

        <div className="border-border bg-bg-sidebar text-text-secondary flex items-center justify-between border-t px-3.5 py-2 text-xs">
          <span>Page navigation only</span>
          <span className="font-mono">Up / Down · Enter · Esc</span>
        </div>
      </div>
    </div>
  );
}
