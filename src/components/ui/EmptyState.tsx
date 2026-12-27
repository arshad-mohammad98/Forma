import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

interface EmptyStateProps {
  readonly icon: LucideIcon;
  readonly title: string;
  readonly description: string;
  readonly actions?: ReactNode;
  readonly className?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  actions,
  className,
}: EmptyStateProps) {
  return (
    <section
      aria-label={title}
      className={cn(
        'border-border bg-bg-surface rounded-[var(--radius-md)] border px-6 py-8 sm:px-8 sm:py-10',
        className,
      )}
    >
      <div className="max-w-lg">
        <Icon className="text-text-secondary h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
        <h2 className="text-text-primary mt-3 text-[17px] leading-[1.35] font-medium sm:text-[18px]">
          {title}
        </h2>
        <p className="text-text-secondary mt-1.5 text-sm leading-relaxed">{description}</p>
        {actions ? <div className="mt-5 flex flex-wrap items-center gap-2.5">{actions}</div> : null}
      </div>
    </section>
  );
}
