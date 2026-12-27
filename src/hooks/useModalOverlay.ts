import { useEffect, useId, useRef, type RefObject } from 'react';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'textarea:not([disabled])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

const activeOverlayStack: string[] = [];

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (el) => !el.hasAttribute('disabled') && el.tabIndex !== -1,
  );
}

interface UseModalOverlayOptions {
  readonly open: boolean;
  readonly containerRef: RefObject<HTMLElement | null>;
  readonly initialFocusRef?: RefObject<HTMLElement | null>;
  readonly returnFocusRef?: RefObject<HTMLElement | null>;
  readonly onClose: (restoreFocus: boolean) => void;
}

/**
 * Coordinates Escape handling (for the topmost active overlay only),
 * Tab focus trapping, body scroll locking, and focus restoration.
 */
export function useModalOverlay({
  open,
  containerRef,
  initialFocusRef,
  returnFocusRef,
  onClose,
}: UseModalOverlayOptions) {
  const overlayId = useId();
  const wasOpenRef = useRef(false);
  const fallbackTriggerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (open) {
      wasOpenRef.current = true;
      fallbackTriggerRef.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;

      activeOverlayStack.push(overlayId);
      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';

      const target =
        initialFocusRef?.current ??
        (containerRef.current ? getFocusableElements(containerRef.current)[0] : null);
      target?.focus();

      const handleKeyDown = (event: KeyboardEvent) => {
        if (activeOverlayStack[activeOverlayStack.length - 1] !== overlayId) {
          return;
        }

        if (event.key === 'Escape') {
          event.preventDefault();
          event.stopPropagation();
          onClose(true);
          return;
        }

        if (event.key === 'Tab' && containerRef.current) {
          const focusables = getFocusableElements(containerRef.current);
          if (focusables.length === 0) {
            event.preventDefault();
            return;
          }

          const first = focusables[0];
          const last = focusables[focusables.length - 1];
          const active = document.activeElement;

          if (event.shiftKey) {
            if (!containerRef.current.contains(active) || active === first) {
              event.preventDefault();
              last?.focus();
            }
          } else if (!containerRef.current.contains(active) || active === last) {
            event.preventDefault();
            first?.focus();
          }
        }
      };

      document.addEventListener('keydown', handleKeyDown);
      return () => {
        const stackIndex = activeOverlayStack.lastIndexOf(overlayId);
        if (stackIndex !== -1) {
          activeOverlayStack.splice(stackIndex, 1);
        }
        document.body.style.overflow = previousOverflow;
        document.removeEventListener('keydown', handleKeyDown);
      };
    }

    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      const restoreTarget = returnFocusRef ? returnFocusRef.current : fallbackTriggerRef.current;
      restoreTarget?.focus();
      fallbackTriggerRef.current = null;
    }

    return undefined;
  }, [open, overlayId, containerRef, initialFocusRef, returnFocusRef, onClose]);
}
