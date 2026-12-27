/**
 * Joins conditional CSS class names while omitting falsy entries.
 */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}
