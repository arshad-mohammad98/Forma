import { Check, Minus } from 'lucide-react';
import { forwardRef, useEffect, useId, useRef, type InputHTMLAttributes } from 'react';
import { cn } from '@/utils/cn';

export interface CheckboxProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'size'
> {
  readonly label: string;
  readonly description?: string;
  readonly indeterminate?: boolean;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  {
    id,
    label,
    description,
    checked,
    defaultChecked,
    indeterminate = false,
    disabled = false,
    className,
    ...props
  },
  forwardedRef,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const descriptionId = description ? `${inputId}-description` : undefined;
  const localRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (localRef.current) {
      localRef.current.indeterminate = indeterminate;
    }
  }, [indeterminate]);

  const setRefs = (node: HTMLInputElement | null) => {
    localRef.current = node;
    if (typeof forwardedRef === 'function') {
      forwardedRef(node);
    } else if (forwardedRef) {
      forwardedRef.current = node;
    }
  };

  const isVisualActive = Boolean(checked || indeterminate);

  return (
    <label
      htmlFor={inputId}
      className={cn(
        'group flex min-h-9 w-fit items-start gap-2.5 select-none',
        disabled ? 'cursor-not-allowed opacity-55' : 'cursor-pointer',
        className,
      )}
    >
      <span className="relative mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center">
        <input
          ref={setRefs}
          id={inputId}
          type="checkbox"
          checked={checked}
          defaultChecked={defaultChecked}
          disabled={disabled}
          aria-checked={indeterminate ? 'mixed' : checked}
          aria-describedby={descriptionId}
          className="peer sr-only"
          {...props}
        />
        <span
          aria-hidden="true"
          className={cn(
            'peer-focus-visible:ring-accent-primary flex h-4 w-4 items-center justify-center rounded-[var(--radius-sm)] border transition-colors duration-150 peer-focus-visible:ring-2 peer-focus-visible:ring-offset-1',
            isVisualActive
              ? 'border-accent-primary bg-accent-primary text-white'
              : 'border-border-strong bg-bg-surface group-hover:border-text-secondary',
          )}
        >
          {indeterminate ? (
            <Minus className="h-3 w-3" strokeWidth={2.25} />
          ) : checked ? (
            <Check className="h-3 w-3" strokeWidth={2.25} />
          ) : null}
        </span>
      </span>

      <span className="min-w-0">
        <span className="text-text-primary block text-sm leading-snug">{label}</span>
        {description ? (
          <span id={descriptionId} className="text-text-secondary mt-0.5 block text-xs">
            {description}
          </span>
        ) : null}
      </span>
    </label>
  );
});
