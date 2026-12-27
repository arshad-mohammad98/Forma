import { AlertTriangle, RotateCw } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/Button';
import { cn } from '@/utils/cn';

interface ErrorStateProps {
  readonly title?: string;
  readonly message: string;
  readonly onRetry?: () => void;
  readonly retryLabel?: string;
  readonly actions?: ReactNode;
  readonly className?: string;
}

export function ErrorState({
  title = 'Something went wrong',
  message,
  onRetry,
  retryLabel = 'Try again',
  actions,
  className,
}: ErrorStateProps) {
  return (
    <section
      role="alert"
      className={cn(
        'border-border bg-bg-surface rounded-[var(--radius-md)] border px-6 py-6 sm:px-7',
        className,
      )}
    >
      <div className="max-w-lg">
        <AlertTriangle
          className="text-status-overdue h-5 w-5"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <h2 className="text-text-primary mt-3 text-[17px] leading-[1.35] font-medium">{title}</h2>
        <p className="text-text-secondary mt-1.5 text-sm leading-relaxed">{message}</p>

        {onRetry || actions ? (
          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            {onRetry ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={onRetry}
                leftIcon={
                  <RotateCw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                }
              >
                {retryLabel}
              </Button>
            ) : null}
            {actions}
          </div>
        ) : null}
      </div>
    </section>
  );
}
