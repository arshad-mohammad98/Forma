import { cn } from '@/utils/cn';

interface FormaMarkProps {
  readonly size?: number;
  readonly className?: string;
}

/**
 * Original geometric folded-paper F brand mark for Forma.
 * Designed on a 24x24 grid without gradients, shadows, or enclosing boxes.
 */
export function FormaMark({ size = 22, className }: FormaMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn('shrink-0', className)}
    >
      <path d="M4.5 3.5H19.5L17.1 7.3H8.3V20.5H4.5V3.5Z" fill="var(--color-text-primary)" />
      <path d="M10.1 10.6H17.1L14.9 14.2H10.1V10.6Z" fill="var(--color-accent-primary)" />
    </svg>
  );
}

interface FormaLogoProps {
  readonly showWordmark?: boolean;
  readonly markSize?: number;
  readonly className?: string;
}

export function FormaLogo({ showWordmark = true, markSize = 22, className }: FormaLogoProps) {
  return (
    <span className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <FormaMark size={markSize} />
      {showWordmark ? (
        <span className="text-text-primary font-sans text-[15px] font-semibold tracking-[-0.015em]">
          Forma
        </span>
      ) : null}
    </span>
  );
}
