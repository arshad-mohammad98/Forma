import { useCallback, useState } from 'react';
import { WORKSPACE_ROUTES } from '@/app/navigation';
import { buildScopedStorageKey, readJsonStorage, writeJsonStorage } from '@/lib/storage';

const PINNED_ROUTES_BASE_KEY = 'forma.pinned-routes';
const VALID_PINNABLE_IDS = new Set(
  WORKSPACE_ROUTES.filter((route) => route.id !== 'home').map((route) => route.id),
);

export function validatePinnedRouteIds(raw: unknown): string[] | null {
  if (!Array.isArray(raw)) {
    return null;
  }

  const unique: string[] = [];
  for (const item of raw) {
    if (typeof item === 'string' && VALID_PINNABLE_IDS.has(item) && !unique.includes(item)) {
      unique.push(item);
    }
  }
  return unique;
}

export function togglePinnedId(current: readonly string[], routeId: string): string[] {
  if (!VALID_PINNABLE_IDS.has(routeId)) {
    return [...current];
  }
  return current.includes(routeId) ? current.filter((id) => id !== routeId) : [...current, routeId];
}

export function usePinnedDestinations(accountScope = 'local') {
  const storageKey = buildScopedStorageKey(PINNED_ROUTES_BASE_KEY, accountScope);

  const [pinnedIds, setPinnedIds] = useState<string[]>(() =>
    readJsonStorage<string[]>(storageKey, validatePinnedRouteIds, []),
  );

  const togglePin = useCallback(
    (routeId: string) => {
      setPinnedIds((prev) => {
        const next = togglePinnedId(prev, routeId);
        writeJsonStorage(storageKey, next);
        return next;
      });
    },
    [storageKey],
  );

  const isPinned = useCallback((routeId: string) => pinnedIds.includes(routeId), [pinnedIds]);

  return {
    pinnedIds,
    isPinned,
    togglePin,
  };
}
