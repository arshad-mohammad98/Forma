/**
 * Builds an account-scoped localStorage key so future authenticated accounts
 * stay isolated on shared devices without migrating data shapes.
 */
export function buildScopedStorageKey(baseKey: string, accountScope = 'local'): string {
  return `${baseKey}.${accountScope}`;
}

/**
 * Safely reads and validates JSON from localStorage, returning fallback when
 * storage is unavailable or contains malformed/invalid data.
 */
export function readJsonStorage<T>(
  key: string,
  validate: (raw: unknown) => T | null,
  fallback: T,
): T {
  try {
    const rawText = window.localStorage.getItem(key);
    if (rawText === null) {
      return fallback;
    }
    const parsed: unknown = JSON.parse(rawText);
    const validated = validate(parsed);
    return validated ?? fallback;
  } catch {
    return fallback;
  }
}

/**
 * Safely serializes JSON to localStorage without throwing in restricted contexts.
 */
export function writeJsonStorage<T>(key: string, value: T): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function removeStorageKey(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore restricted storage errors.
  }
}
