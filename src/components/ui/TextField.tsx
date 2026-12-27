import { forwardRef, useId, type InputHTMLAttributes } from 'react';
import { cn } from '@/utils/cn';

export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  readonly label: string;
  readonly description?: string;
  readonly error?: string;
}

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  { id, label, description, error, disabled = false, className, ...props },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const descriptionId = description ? `${inputId}-description` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const describedBy = [descriptionId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={cn('space-y-1.5', className)}>
      <label
        htmlFor={inputId}
        className={cn(
          'text-text-primary block text-sm font-medium',
          disabled ? 'opacity-60' : undefined,
        )}
      >
        {label}
      </label>

      {description ? (
        <p id={descriptionId} className="text-text-secondary text-xs leading-relaxed">
          {description}
        </p>
      ) : null}

      <input
        ref={ref}
        id={inputId}
        disabled={disabled}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(
          'bg-bg-surface text-text-primary placeholder:text-text-secondary focus-visible:ring-accent-primary disabled:bg-bg-sidebar w-full rounded-[var(--radius-md)] border px-3 py-2 text-sm transition-colors duration-150 focus:outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-60',
          error
            ? 'border-status-overdue focus-visible:ring-status-overdue'
            : 'border-border-strong hover:border-text-secondary',
        )}
        {...props}
      />

      {error ? (
        <p id={errorId} role="alert" className="text-status-overdue text-xs">
          {error}
        </p>
      ) : null}
    </div>
  );
});
