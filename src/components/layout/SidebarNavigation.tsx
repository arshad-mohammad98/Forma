import { useRef, useState } from 'react';
import { NavLink } from 'react-router';
import type { NavGroupId, WorkspaceRouteItem } from '@/types/navigation';
import { cn } from '@/utils/cn';

interface TooltipState {
  readonly label: string;
  readonly top: number;
  readonly left: number;
}

interface SidebarNavGroupProps {
  readonly label?: string;
  readonly items: readonly WorkspaceRouteItem[];
  readonly collapsed: boolean;
  readonly onHoverCollapsedItem: (tooltip: TooltipState | null) => void;
}

function SidebarNavGroup({ label, items, collapsed, onHoverCollapsedItem }: SidebarNavGroupProps) {
  return (
    <div>
      {!collapsed && label ? (
        <p className="text-text-secondary px-2.5 pt-3.5 pb-1 text-xs font-medium">{label}</p>
      ) : null}
      <ul className="space-y-0.5">
        {items.map((item) => {
          const Icon = item.icon;

          return (
            <li key={item.id}>
              <NavLink
                to={item.path}
                end={item.path === '/'}
                aria-label={collapsed ? item.label : undefined}
                title={collapsed ? item.label : undefined}
                onMouseEnter={(event) => {
                  if (!collapsed) return;
                  const rect = event.currentTarget.getBoundingClientRect();
                  onHoverCollapsedItem({
                    label: item.label,
                    top: rect.top + rect.height / 2,
                    left: rect.right + 10,
                  });
                }}
                onFocus={(event) => {
                  if (!collapsed) return;
                  const rect = event.currentTarget.getBoundingClientRect();
                  onHoverCollapsedItem({
                    label: item.label,
                    top: rect.top + rect.height / 2,
                    left: rect.right + 10,
                  });
                }}
                onMouseLeave={() => onHoverCollapsedItem(null)}
                onBlur={() => onHoverCollapsedItem(null)}
                className={({ isActive }) =>
                  cn(
                    'group focus-visible:ring-accent-primary flex h-9 items-center rounded-[var(--radius-md)] text-sm transition-colors duration-150 focus-visible:ring-2 focus-visible:outline-none',
                    collapsed ? 'mx-auto w-10 justify-center' : 'gap-3 px-2.5',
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
                        'h-[17px] w-[17px] shrink-0 transition-colors duration-150',
                        isActive
                          ? 'text-accent-primary'
                          : 'text-text-secondary group-hover:text-text-primary',
                      )}
                      strokeWidth={1.65}
                      aria-hidden="true"
                    />
                    {!collapsed ? <span className="truncate">{item.label}</span> : null}
                  </>
                )}
              </NavLink>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

interface SidebarNavigationProps {
  readonly routes: readonly WorkspaceRouteItem[];
  readonly sections: ReadonlyArray<{
    readonly id: Exclude<NavGroupId, 'bottom'>;
    readonly label?: string;
  }>;
  readonly bottomRoutes: readonly WorkspaceRouteItem[];
  readonly collapsed: boolean;
}

export function SidebarNavigation({
  routes,
  sections,
  bottomRoutes,
  collapsed,
}: SidebarNavigationProps) {
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const handleTooltip = (next: TooltipState | null) => {
    setTooltip(next);
  };

  return (
    <>
      <div
        ref={scrollRef}
        onScroll={() => {
          if (tooltip) setTooltip(null);
        }}
        className={cn(
          'flex-1 overflow-y-auto px-2.5 py-2',
          collapsed ? 'space-y-2' : 'space-y-0.5',
        )}
      >
        <nav aria-label="Workspace navigation">
          {sections.map((section, index) => {
            const items = routes.filter((route) => route.group === section.id);
            return (
              <div
                key={section.id}
                className={cn(
                  collapsed && index > 0 ? 'border-border/70 mt-2 border-t pt-2' : undefined,
                )}
              >
                <SidebarNavGroup
                  label={section.label}
                  items={items}
                  collapsed={collapsed}
                  onHoverCollapsedItem={handleTooltip}
                />
              </div>
            );
          })}
        </nav>
      </div>

      <div className="border-border shrink-0 border-t px-2.5 py-2.5">
        <nav aria-label="Workspace utilities">
          <SidebarNavGroup
            items={bottomRoutes}
            collapsed={collapsed}
            onHoverCollapsedItem={handleTooltip}
          />
        </nav>
      </div>

      {collapsed && tooltip ? (
        <div
          role="tooltip"
          style={{ top: tooltip.top, left: tooltip.left }}
          className="bg-text-primary text-bg-main pointer-events-none fixed z-50 -translate-y-1/2 rounded-[var(--radius-sm)] px-2 py-1 text-xs font-medium"
        >
          {tooltip.label}
        </div>
      ) : null}
    </>
  );
}
