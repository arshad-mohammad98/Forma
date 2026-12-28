import { ArrowDown, ArrowUp, Plus, RotateCcw, X } from 'lucide-react';
import { useRef, type RefObject } from 'react';
import { WORKSPACE_ROUTES } from '@/app/navigation';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Sheet } from '@/components/ui/Sheet';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import type { WorkspaceRouteItem } from '@/types/navigation';

interface ShortcutManagerModalProps {
  readonly open: boolean;
  readonly shortcutRoutes: readonly WorkspaceRouteItem[];
  readonly isCustomized: boolean;
  readonly returnFocusRef: RefObject<HTMLElement | null>;
  readonly onAddShortcut: (routeId: string) => void;
  readonly onRemoveShortcut: (routeId: string) => void;
  readonly onMoveShortcut: (routeId: string, direction: 'up' | 'down') => void;
  readonly onRestoreDefaults: () => void;
  readonly onClose: (restoreFocus: boolean) => void;
}

export function ShortcutManagerModal({
  open,
  shortcutRoutes,
  isCustomized,
  returnFocusRef,
  onAddShortcut,
  onRemoveShortcut,
  onMoveShortcut,
  onRestoreDefaults,
  onClose,
}: ShortcutManagerModalProps) {
  const isTabletOrDesktop = useMediaQuery('(min-width: 768px)', true);
  const upButtonRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const downButtonRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  const activeIds = new Set(shortcutRoutes.map((route) => route.id));
  const availableRoutes = WORKSPACE_ROUTES.filter(
    (route) => route.id !== 'home' && !activeIds.has(route.id),
  );

  const handleMove = (routeId: string, index: number, direction: 'up' | 'down') => {
    onMoveShortcut(routeId, direction);

    // Keep keyboard focus from dropping if the clicked move button reaches a boundary and disables.
    if (direction === 'up' && index === 1) {
      queueMicrotask(() => downButtonRefs.current.get(routeId)?.focus());
    } else if (direction === 'down' && index === shortcutRoutes.length - 2) {
      queueMicrotask(() => upButtonRefs.current.get(routeId)?.focus());
    }
  };

  const content = (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
        <section aria-labelledby="shortcut-active-heading">
          <h3 id="shortcut-active-heading" className="text-text-secondary mb-2 text-xs font-medium">
            Shown in Quick access ({shortcutRoutes.length})
          </h3>

          {shortcutRoutes.length === 0 ? (
            <p className="text-text-secondary py-3 text-sm">
              No shortcuts selected. Add any destination below or restore defaults.
            </p>
          ) : (
            <ul className="divide-border border-border divide-y border-y">
              {shortcutRoutes.map((route, index) => {
                const Icon = route.icon;
                return (
                  <li
                    key={route.id}
                    className="flex min-h-11 items-center justify-between gap-2 py-1.5"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <Icon
                        className="text-text-secondary h-4 w-4 shrink-0"
                        strokeWidth={1.65}
                        aria-hidden="true"
                      />
                      <span className="text-text-primary truncate text-sm font-medium">
                        {route.label}
                      </span>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        ref={(el) => {
                          if (el) upButtonRefs.current.set(route.id, el);
                          else upButtonRefs.current.delete(route.id);
                        }}
                        type="button"
                        disabled={index === 0}
                        aria-label={`Move ${route.label} earlier`}
                        title="Move earlier"
                        onClick={() => handleMove(route.id, index, 'up')}
                        className="text-text-secondary hover:bg-bg-hover hover:text-text-primary focus-visible:ring-accent-primary inline-flex min-h-9 min-w-9 items-center justify-center rounded-[var(--radius-sm)] transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-35"
                      >
                        <ArrowUp className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                      </button>
                      <button
                        ref={(el) => {
                          if (el) downButtonRefs.current.set(route.id, el);
                          else downButtonRefs.current.delete(route.id);
                        }}
                        type="button"
                        disabled={index === shortcutRoutes.length - 1}
                        aria-label={`Move ${route.label} later`}
                        title="Move later"
                        onClick={() => handleMove(route.id, index, 'down')}
                        className="text-text-secondary hover:bg-bg-hover hover:text-text-primary focus-visible:ring-accent-primary inline-flex min-h-9 min-w-9 items-center justify-center rounded-[var(--radius-sm)] transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-35"
                      >
                        <ArrowDown className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Remove ${route.label}`}
                        title={`Remove ${route.label}`}
                        onClick={() => onRemoveShortcut(route.id)}
                        className="text-text-secondary hover:bg-bg-hover hover:text-status-overdue focus-visible:ring-accent-primary inline-flex min-h-9 min-w-9 items-center justify-center rounded-[var(--radius-sm)] transition-colors focus-visible:ring-2 focus-visible:outline-none"
                      >
                        <X className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {availableRoutes.length > 0 ? (
          <section aria-labelledby="shortcut-available-heading">
            <h3
              id="shortcut-available-heading"
              className="text-text-secondary mb-2 text-xs font-medium"
            >
              Add destination
            </h3>

            <ul className="divide-border border-border divide-y border-y">
              {availableRoutes.map((route) => {
                const Icon = route.icon;
                return (
                  <li
                    key={route.id}
                    className="flex min-h-11 items-center justify-between gap-2 py-1.5"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <Icon
                        className="text-text-secondary h-4 w-4 shrink-0"
                        strokeWidth={1.65}
                        aria-hidden="true"
                      />
                      <span className="text-text-primary truncate text-sm">{route.label}</span>
                      <span className="text-text-secondary text-xs">{route.groupLabel}</span>
                    </div>

                    <button
                      type="button"
                      aria-label={`Add ${route.label} to Quick access`}
                      onClick={() => onAddShortcut(route.id)}
                      className="text-accent-primary hover:bg-nav-selected focus-visible:ring-accent-primary inline-flex min-h-9 items-center gap-1 rounded-[var(--radius-sm)] px-2.5 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none"
                    >
                      <Plus className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                      <span>Add</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ) : null}
      </div>

      <div className="border-border bg-bg-sidebar flex shrink-0 items-center justify-between gap-3 border-t px-5 py-3">
        <Button
          variant="ghost"
          size="sm"
          disabled={!isCustomized}
          onClick={onRestoreDefaults}
          leftIcon={<RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />}
        >
          Restore defaults
        </Button>

        <Button variant="primary" size="sm" onClick={() => onClose(true)}>
          Done
        </Button>
      </div>
    </div>
  );

  if (isTabletOrDesktop) {
    return (
      <Dialog
        open={open}
        title="Customise Quick access"
        description="Choose which destinations appear on Home and adjust their order."
        returnFocusRef={returnFocusRef}
        onClose={onClose}
      >
        <div className="flex max-h-[70vh] flex-col overflow-hidden">{content}</div>
      </Dialog>
    );
  }

  return (
    <Sheet
      open={open}
      side="bottom"
      surface="raised"
      title="Customise Quick access"
      returnFocusRef={returnFocusRef}
      onClose={onClose}
    >
      {content}
    </Sheet>
  );
}
