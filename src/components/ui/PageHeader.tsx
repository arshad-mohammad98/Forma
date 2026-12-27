import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

interface PageHeaderProps {
  readonly title: string;
  readonly subtitle?: string;
  readonly tone?: 'ui' | 'editorial';
  readonly actions?: ReactNode;
  readonly className?: string;
}

export function PageHeader({ title, subtitle, tone = 'ui', actions, className }: PageHeaderProps) {
  return (
    <header className={cn('border-border border-b pb-5', className)}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1
            className={cn(
              'text-text-primary text-[28px] leading-[1.2] font-semibold tracking-[-0.02em] sm:text-[30px]',
              tone === 'editorial' ? 'font-serif' : 'font-sans',
            )}
          >
            {title}
          </h1>
          {subtitle ? (
            <p className="text-text-secondary mt-1.5 text-sm leading-relaxed sm:text-[15px]">
              {subtitle}
            </p>
          ) : null}
        </div>
        {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
      </div>
    </header>
  );
}
