import { useEffect, useState } from 'react';

/**
 * Persists simple non-sensitive UI preferences in localStorage with safe fallbacks.
 */
export function useLocalStorageBoolean(
  key: string,
  initialValue: boolean,
): [boolean, (next: boolean | ((prev: boolean) => boolean)) => void] {
  const [value, setValue] = useState<boolean>(() => {
    try {
      const stored = window.localStorage.getItem(key);
      if (stored === 'true') return true;
      if (stored === 'false') return false;
    } catch {
      // Ignore storage access errors in restricted browsing contexts.
    }
    return initialValue;
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, String(value));
    } catch {
      // Ignore storage write errors.
    }
  }, [key, value]);

  return [value, setValue];
}
