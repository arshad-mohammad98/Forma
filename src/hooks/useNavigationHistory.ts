import { useCallback, useState } from 'react';
import { WORKSPACE_ROUTES } from '@/app/navigation';
import {
  buildScopedStorageKey,
  readJsonStorage,
  removeStorageKey,
  writeJsonStorage,
} from '@/lib/storage';

export interface RecentVisitRecord {
  readonly routeId: string;
  readonly visitedAt: number;
}

export const MAX_RECENT_VISITS = 5;
const RECENT_ROUTES_BASE_KEY = 'forma.recent-routes';
const EXCLUDED_ROUTE_IDS = new Set(['home', 'settings', 'trash']);
const VALID_ROUTE_IDS = new Set(WORKSPACE_ROUTES.map((route) => route.id));

export function isEligibleRecentRoute(routeId: string): boolean {
  return VALID_ROUTE_IDS.has(routeId) && !EXCLUDED_ROUTE_IDS.has(routeId);
}

export function validateRecentVisits(raw: unknown): RecentVisitRecord[] | null {
  if (!Array.isArray(raw)) {
    return null;
  }

  const deduped = new Map<string, RecentVisitRecord>();
  for (const entry of raw) {
    if (typeof entry !== 'object' || entry === null) continue;
    const candidate = entry as { routeId?: unknown; visitedAt?: unknown };
    if (
      typeof candidate.routeId === 'string' &&
      typeof candidate.visitedAt === 'number' &&
      Number.isFinite(candidate.visitedAt) &&
      isEligibleRecentRoute(candidate.routeId)
    ) {
      const existing = deduped.get(candidate.routeId);
      if (!existing || candidate.visitedAt > existing.visitedAt) {
        deduped.set(candidate.routeId, {
          routeId: candidate.routeId,
          visitedAt: candidate.visitedAt,
        });
      }
    }
  }

  return Array.from(deduped.values())
    .sort((a, b) => b.visitedAt - a.visitedAt)
    .slice(0, MAX_RECENT_VISITS);
}

export function appendRecentVisit(
  current: readonly RecentVisitRecord[],
  routeId: string,
  visitedAt: number = Date.now(),
): RecentVisitRecord[] {
  if (!isEligibleRecentRoute(routeId)) {
    return [...current];
  }

  const filtered = current.filter((item) => item.routeId !== routeId);
  return [{ routeId, visitedAt }, ...filtered].slice(0, MAX_RECENT_VISITS);
}

export function useNavigationHistory(accountScope = 'local') {
  const storageKey = buildScopedStorageKey(RECENT_ROUTES_BASE_KEY, accountScope);

  const [recentVisits, setRecentVisits] = useState<RecentVisitRecord[]>(() =>
    readJsonStorage<RecentVisitRecord[]>(storageKey, validateRecentVisits, []),
  );

  const recordRouteVisit = useCallback(
    (routeId: string) => {
      if (!isEligibleRecentRoute(routeId)) return;
      setRecentVisits((prev) => {
        const next = appendRecentVisit(prev, routeId, Date.now());
        writeJsonStorage(storageKey, next);
        return next;
      });
    },
    [storageKey],
  );

  const clearHistory = useCallback(() => {
    setRecentVisits([]);
    removeStorageKey(storageKey);
  }, [storageKey]);

  return {
    recentVisits,
    recordRouteVisit,
    clearHistory,
  };
}
