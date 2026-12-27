import { forwardRef, useId, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/utils/cn';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  readonly label: string;
  readonly description?: string;
  readonly error?: string;
  readonly showCharacterCount?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  {
    id,
    label,
    description,
    error,
    showCharacterCount = false,
    disabled = false,
    maxLength,
    value,
    defaultValue,
    rows = 3,
    className,
    ...props
  },
  ref,
) {
  const generatedId = useId();
  const textareaId = id ?? generatedId;
  const descriptionId = description ? `${textareaId}-description` : undefined;
  const errorId = error ? `${textareaId}-error` : undefined;
  const describedBy = [descriptionId, errorId].filter(Boolean).join(' ') || undefined;

  const currentLength =
    typeof value === 'string'
      ? value.length
      : typeof defaultValue === 'string'
        ? defaultValue.length
        : 0;

  return (
    <div className={cn('space-y-1.5', className)}>
      <div className="flex items-baseline justify-between gap-2">
        <label
          htmlFor={textareaId}
          className={cn(
            'text-text-primary block text-sm font-medium',
            disabled ? 'opacity-60' : undefined,
          )}
        >
          {label}
        </label>
        {showCharacterCount ? (
          <span className="text-text-secondary font-mono text-xs tabular-nums">
            {maxLength !== undefined ? `${currentLength}/${maxLength}` : currentLength}
          </span>
        ) : null}
      </div>

      {description ? (
        <p id={descriptionId} className="text-text-secondary text-xs leading-relaxed">
          {description}
        </p>
      ) : null}

      <textarea
        ref={ref}
        id={textareaId}
        rows={rows}
        disabled={disabled}
        maxLength={maxLength}
        value={value}
        defaultValue={defaultValue}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(
          'bg-bg-surface text-text-primary placeholder:text-text-secondary focus-visible:ring-accent-primary disabled:bg-bg-sidebar w-full resize-y rounded-[var(--radius-md)] border px-3 py-2 text-sm leading-relaxed transition-colors duration-150 focus:outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-60',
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
