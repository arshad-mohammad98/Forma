import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useEffect } from 'react';
import { cn } from '@/utils/cn';

export type ToastTone = 'success' | 'error' | 'info';

export interface ToastProps {
  readonly open: boolean;
  readonly tone?: ToastTone;
  readonly message: string;
  readonly actionLabel?: string;
  readonly onAction?: () => void;
  readonly onDismiss: () => void;
  readonly durationMs?: number;
  readonly className?: string;
}

const TONE_META: Record<ToastTone, { icon: typeof Info; iconClass: string }> = {
  success: {
    icon: CheckCircle2,
    iconClass: 'text-status-completed',
  },
  error: {
    icon: AlertCircle,
    iconClass: 'text-status-overdue',
  },
  info: {
    icon: Info,
    iconClass: 'text-accent-primary',
  },
};

export function Toast({
  open,
  tone = 'info',
  message,
  actionLabel,
  onAction,
  onDismiss,
  durationMs = 4500,
  className,
}: ToastProps) {
  useEffect(() => {
    if (!open || durationMs <= 0) {
      return undefined;
    }

    const timerId = window.setTimeout(onDismiss, durationMs);
    return () => window.clearTimeout(timerId);
  }, [open, durationMs, onDismiss]);

  if (!open) {
    return null;
  }

  const meta = TONE_META[tone];
  const Icon = meta.icon;

  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      aria-live={tone === 'error' ? 'assertive' : 'polite'}
      className={cn(
        'border-border bg-bg-surface text-text-primary flex items-center justify-between gap-3 rounded-[var(--radius-md)] border px-3.5 py-2.5 text-sm',
        className,
      )}
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <Icon
          className={cn('h-4 w-4 shrink-0', meta.iconClass)}
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <span className="truncate">{message}</span>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        {actionLabel && onAction ? (
          <button
            type="button"
            onClick={onAction}
            className="text-accent-primary hover:bg-nav-selected focus-visible:ring-accent-primary rounded-[var(--radius-sm)] px-2 py-1 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none"
          >
            {actionLabel}
          </button>
        ) : null}
        <button
          type="button"
          aria-label="Dismiss notification"
          onClick={onDismiss}
          className="text-text-secondary hover:bg-bg-hover hover:text-text-primary focus-visible:ring-accent-primary inline-flex h-7 w-7 items-center justify-center rounded-[var(--radius-sm)] transition-colors focus-visible:ring-2 focus-visible:outline-none"
        >
          <X className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
