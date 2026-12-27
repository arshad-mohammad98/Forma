import { cn } from '@/utils/cn';

export type ProgressTone = 'accent' | 'completed' | 'pending' | 'overdue';

interface LinearProgressProps {
  readonly value: number;
  readonly max?: number;
  readonly label: string;
  readonly showValue?: boolean;
  readonly tone?: ProgressTone;
  readonly className?: string;
}

const TONE_CLASSES: Record<ProgressTone, string> = {
  accent: 'bg-accent-primary',
  completed: 'bg-status-completed',
  pending: 'bg-status-pending',
  overdue: 'bg-status-overdue',
};

export function LinearProgress({
  value,
  max = 100,
  label,
  showValue = false,
  tone = 'accent',
  className,
}: LinearProgressProps) {
  const safeMax = max > 0 ? max : 100;
  const clampedValue = Math.min(Math.max(value, 0), safeMax);
  const percent = Math.round((clampedValue / safeMax) * 100);

  return (
    <div className={cn('space-y-1.5', className)}>
      {showValue ? (
        <div className="flex items-baseline justify-between gap-2 text-xs">
          <span className="text-text-secondary">{label}</span>
          <span className="text-text-primary font-mono tabular-nums">{percent}%</span>
        </div>
      ) : null}

      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={clampedValue}
        className="bg-bg-hover h-1.5 w-full overflow-hidden rounded-full"
      >
        <div
          className={cn(
            'h-full rounded-full transition-[width] duration-150 ease-out',
            TONE_CLASSES[tone],
          )}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
