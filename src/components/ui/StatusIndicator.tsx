import { Check, Clock } from 'lucide-react';
import type { CheckStatus } from '@/types/foundation';
import { cn } from '@/utils/cn';

interface StatusIndicatorProps {
  readonly status: CheckStatus;
  readonly label?: string;
}

const STATUS_META: Record<CheckStatus, { defaultLabel: string; className: string }> = {
  completed: {
    defaultLabel: 'Completed',
    className: 'text-status-completed',
  },
  planned: {
    defaultLabel: 'Next phase',
    className: 'text-status-pending',
  },
};

export function StatusIndicator({ status, label }: StatusIndicatorProps) {
  const meta = STATUS_META[status];
  const Icon = status === 'completed' ? Check : Clock;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap',
        meta.className,
      )}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{label ?? meta.defaultLabel}</span>
    </span>
  );
}
