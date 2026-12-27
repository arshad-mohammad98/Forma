import type { RefObject } from 'react';
import { NavLink } from 'react-router';
import { SIDEBAR_SECTION_GROUPS, WORKSPACE_ROUTES } from '@/app/navigation';
import { FormaLogo } from '@/components/ui/FormaMark';
import { Sheet } from '@/components/ui/Sheet';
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
  return (
    <Sheet
      open={open}
      id={drawerId}
      side="right"
      title="navigation menu"
      srOnlyTitle
      headerSlot={<FormaLogo markSize={22} />}
      returnFocusRef={returnFocusRef}
      onClose={onClose}
      className="md:hidden"
    >
      <div className="flex-1 overflow-y-auto px-3 py-2.5">
        <nav aria-label="All workspace pages" className="space-y-3">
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
                                  'h-[17px] w-[17px] shrink-0',
                                  isActive ? 'text-accent-primary' : 'text-text-secondary',
                                )}
                                strokeWidth={1.65}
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

      <div className="border-border shrink-0 border-t px-3 py-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))]">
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
                            'h-[17px] w-[17px] shrink-0',
                            isActive ? 'text-accent-primary' : 'text-text-secondary',
                          )}
                          strokeWidth={1.65}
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
    </Sheet>
  );
}
