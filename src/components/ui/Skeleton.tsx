import { cn } from '@/utils/cn';

interface SkeletonProps {
  readonly className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'bg-bg-hover animate-pulse rounded-[var(--radius-sm)] motion-reduce:animate-none',
        className,
      )}
    />
  );
}
