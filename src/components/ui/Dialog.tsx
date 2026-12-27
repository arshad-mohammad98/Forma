import { X } from 'lucide-react';
import { useId, useRef, type ReactNode, type RefObject } from 'react';
import { useModalOverlay } from '@/hooks/useModalOverlay';
import { cn } from '@/utils/cn';

interface DialogProps {
  readonly open: boolean;
  readonly title: string;
  readonly srOnlyTitle?: boolean;
  readonly description?: string;
  readonly size?: 'sm' | 'md' | 'lg';
  readonly initialFocusRef?: RefObject<HTMLElement | null>;
  readonly returnFocusRef?: RefObject<HTMLElement | null>;
  readonly onClose: (restoreFocus: boolean) => void;
  readonly children: ReactNode;
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'max-w-sm',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
};

export function Dialog({
  open,
  title,
  srOnlyTitle = false,
  description,
  size = 'md',
  initialFocusRef,
  returnFocusRef,
  onClose,
  children,
}: DialogProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const titleId = useId();
  const descriptionId = useId();

  useModalOverlay({
    open,
    containerRef: panelRef,
    initialFocusRef,
    returnFocusRef,
    onClose,
  });

  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh] pb-6">
      <div
        aria-hidden="true"
        onClick={() => onClose(true)}
        className="fixed inset-0 bg-[#222320]/25 transition-opacity duration-150"
      />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        className={cn(
          'border-border bg-bg-surface relative z-10 w-full overflow-hidden rounded-[var(--radius-lg)] border',
          SIZE_CLASSES[size],
        )}
      >
        {srOnlyTitle ? (
          <h2 id={titleId} className="sr-only">
            {title}
          </h2>
        ) : (
          <div className="border-border flex items-start justify-between gap-4 border-b px-5 py-4">
            <div className="min-w-0">
              <h2 id={titleId} className="text-text-primary text-base font-semibold">
                {title}
              </h2>
              {description ? (
                <p id={descriptionId} className="text-text-secondary mt-1 text-xs leading-relaxed">
                  {description}
                </p>
              ) : null}
            </div>
            <button
              type="button"
              aria-label={`Close ${title}`}
              onClick={() => onClose(true)}
              className="text-text-secondary hover:bg-bg-hover hover:text-text-primary focus-visible:ring-accent-primary inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-sm)] transition-colors duration-150 focus-visible:ring-2 focus-visible:outline-none"
            >
              <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        )}

        {srOnlyTitle && description ? (
          <p id={descriptionId} className="sr-only">
            {description}
          </p>
        ) : null}

        {children}
      </div>
    </div>
  );
}
