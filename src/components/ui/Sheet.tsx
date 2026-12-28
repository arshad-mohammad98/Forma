import { X } from 'lucide-react';
import { useId, useRef, type ReactNode, type RefObject } from 'react';
import { useModalOverlay } from '@/hooks/useModalOverlay';
import { cn } from '@/utils/cn';

export type SheetSide = 'bottom' | 'right' | 'left';
export type SheetSurface = 'sidebar' | 'raised';

interface SheetProps {
  readonly open: boolean;
  readonly id?: string;
  readonly title: string;
  readonly srOnlyTitle?: boolean;
  readonly side?: SheetSide;
  readonly surface?: SheetSurface;
  readonly headerSlot?: ReactNode;
  readonly initialFocusRef?: RefObject<HTMLElement | null>;
  readonly returnFocusRef?: RefObject<HTMLElement | null>;
  readonly onClose: (restoreFocus: boolean) => void;
  readonly className?: string;
  readonly children: ReactNode;
}

const SIDE_LAYOUT: Record<SheetSide, { wrapper: string; panel: string }> = {
  bottom: {
    wrapper: 'items-end justify-center',
    panel:
      'w-full max-h-[85vh] rounded-t-[var(--radius-lg)] border-t border-border pb-[env(safe-area-inset-bottom)]',
  },
  right: {
    wrapper: 'justify-end',
    panel: 'h-full w-[min(320px,86vw)] border-l border-border',
  },
  left: {
    wrapper: 'justify-start',
    panel: 'h-full w-[min(320px,86vw)] border-r border-border',
  },
};

export function Sheet({
  open,
  id,
  title,
  srOnlyTitle = false,
  side = 'bottom',
  surface = 'sidebar',
  headerSlot,
  initialFocusRef,
  returnFocusRef,
  onClose,
  className,
  children,
}: SheetProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const titleId = useId();

  useModalOverlay({
    open,
    containerRef: panelRef,
    initialFocusRef: initialFocusRef ?? closeButtonRef,
    returnFocusRef,
    onClose,
  });

  if (!open) {
    return null;
  }

  const layout = SIDE_LAYOUT[side];

  return (
    <div className={cn('fixed inset-0 z-40 flex', layout.wrapper)}>
      <div
        aria-hidden="true"
        onClick={() => onClose(true)}
        className="fixed inset-0 bg-[#222320]/25 transition-opacity duration-150"
      />

      <div
        ref={panelRef}
        id={id}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={cn(
          surface === 'raised' ? 'bg-bg-surface' : 'bg-bg-sidebar',
          'relative z-10 flex flex-col transition-transform duration-150',
          layout.panel,
          className,
        )}
      >
        <div className="border-border flex h-12 shrink-0 items-center justify-between border-b px-4">
          {srOnlyTitle ? (
            <>
              <h2 id={titleId} className="sr-only">
                {title}
              </h2>
              {headerSlot}
            </>
          ) : (
            <h2 id={titleId} className="text-text-primary text-sm font-semibold">
              {title}
            </h2>
          )}
          <button
            ref={closeButtonRef}
            type="button"
            aria-label={`Close ${title}`}
            onClick={() => onClose(true)}
            className="text-text-secondary hover:bg-bg-hover hover:text-text-primary focus-visible:ring-accent-primary inline-flex min-h-11 min-w-11 items-center justify-center rounded-[var(--radius-md)] transition-colors duration-150 focus-visible:ring-2 focus-visible:outline-none"
          >
            <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>

        {children}
      </div>
    </div>
  );
}
