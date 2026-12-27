import { describe, expect, it } from 'vitest';
import { cn } from '@/utils/cn';

describe('cn', () => {
  it('joins truthy class names and skips falsy entries', () => {
    const isHidden = false;
    expect(cn('px-4', isHidden && 'hidden', undefined, null, 'py-2')).toBe('px-4 py-2');
  });
});
