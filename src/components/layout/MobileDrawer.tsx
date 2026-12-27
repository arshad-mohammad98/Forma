import { X } from 'lucide-react';
import { useEffect, useId, useRef, type RefObject } from 'react';
import { NavLink } from 'react-router';
import { SIDEBAR_SECTION_GROUPS, WORKSPACE_ROUTES } from '@/app/navigation';
import { FormaLogo } from '@/components/ui/FormaMark';
import { cn } from '@/utils/cn';

interface MobileDrawerProps {
  readonly open: boolean;
  readonly drawerId: string;
  readonly returnFocusRef: RefObject<HTMLElement | null>;
  readonly onClose: (restoreFocus: boolean) => void;
}

const MAIN_ROUTES = WORKSPACE_ROUTES.filter((route) => route.group !== 'bottom');
const BOTTOM_ROUTES = WORKSPACE_ROUTES.filter((route) => route.group === 'bottom');

export function MobileDrawer({ open, drawerId, returnFocusRef, onClose }: MobileDrawerProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const titleId = useId();
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (open) {
      wasOpenRef.current = true;
      closeButtonRef.current?.focus();

      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';

      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
          event.preventDefault();
          onClose(true);
        }
      };

      document.addEventListener('keydown', handleKeyDown);
      return () => {
        document.body.style.overflow = previousOverflow;
        document.removeEventListener('keydown', handleKeyDown);
      };
    }

    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      returnFocusRef.current?.focus();
    }
    return undefined;
  }, [open, onClose, returnFocusRef]);

  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-40 flex justify-end md:hidden">
      <div
        aria-hidden="true"
        onClick={() => onClose(true)}
        className="fixed inset-0 bg-[#222320]/25 transition-opacity duration-150"
      />

      <div
        id={drawerId}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="border-border bg-bg-sidebar relative z-10 flex h-full w-[min(320px,86vw)] flex-col border-l"
      >
        <div className="border-border flex h-12 shrink-0 items-center justify-between border-b px-4">
          <span id={titleId} className="sr-only">
            All workspace destinations
          </span>
          <FormaLogo markSize={20} />
          <button
            ref={closeButtonRef}
            type="button"
            aria-label="Close navigation menu"
            onClick={() => onClose(true)}
            className="text-text-secondary hover:bg-bg-hover hover:text-text-primary focus-visible:ring-accent-primary inline-flex min-h-11 min-w-11 items-center justify-center rounded-[var(--radius-md)] transition-colors duration-150 focus-visible:ring-2 focus-visible:outline-none"
          >
            <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-2.5">
          <nav aria-label="All workspace pages" className="space-y-2.5">
            {SIDEBAR_SECTION_GROUPS.map((section) => {
              const items = MAIN_ROUTES.filter((route) => route.group === section.id);
              return (
                <div key={section.id}>
                  {section.label ? (
                    <p className="text-text-secondary px-3 pb-1 text-xs font-medium">
                      {section.label}
                    </p>
                  ) : null}
                  <ul className="space-y-0.5">
                    {items.map((item) => {
                      const Icon = item.icon;
                      return (
                        <li key={item.id}>
                          <NavLink
                            to={item.path}
                            end={item.path === '/'}
                            onClick={() => onClose(false)}
                            className={({ isActive }) =>
                              cn(
                                'focus-visible:ring-accent-primary flex min-h-11 items-center gap-3 rounded-[var(--radius-md)] px-3 text-sm transition-colors duration-150 focus-visible:ring-2 focus-visible:outline-none',
                                isActive
                                  ? 'bg-nav-selected text-text-primary font-medium'
                                  : 'text-text-secondary hover:bg-bg-hover hover:text-text-primary',
                              )
                            }
                          >
                            {({ isActive }) => (
                              <>
                                <Icon
                                  className={cn(
                                    'h-4 w-4 shrink-0',
                                    isActive ? 'text-accent-primary' : 'text-text-secondary',
                                  )}
                                  strokeWidth={1.75}
                                  aria-hidden="true"
                                />
                                <span>{item.label}</span>
                              </>
                            )}
                          </NavLink>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </nav>
        </div>

        <div className="border-border shrink-0 border-t px-3 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
          <nav aria-label="Workspace utilities">
            <ul className="space-y-0.5">
              {BOTTOM_ROUTES.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.id}>
                    <NavLink
                      to={item.path}
                      onClick={() => onClose(false)}
                      className={({ isActive }) =>
                        cn(
                          'focus-visible:ring-accent-primary flex min-h-11 items-center gap-3 rounded-[var(--radius-md)] px-3 text-sm transition-colors duration-150 focus-visible:ring-2 focus-visible:outline-none',
                          isActive
                            ? 'bg-nav-selected text-text-primary font-medium'
                            : 'text-text-secondary hover:bg-bg-hover hover:text-text-primary',
                        )
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <Icon
                            className={cn(
                              'h-4 w-4 shrink-0',
                              isActive ? 'text-accent-primary' : 'text-text-secondary',
                            )}
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                          <span>{item.label}</span>
                        </>
                      )}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </div>
    </div>
  );
}
