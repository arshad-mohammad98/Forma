import { useCallback, useState } from 'react';
import { WORKSPACE_ROUTES } from '@/app/navigation';
import { buildScopedStorageKey, readJsonStorage, writeJsonStorage } from '@/lib/storage';

export const DEFAULT_QUICK_ACCESS_IDS = ['inbox', 'folders', 'library', 'goals'] as const;

const QUICK_ACCESS_BASE_KEY = 'forma.quick-access';
const LEGACY_PINNED_BASE_KEY = 'forma.pinned-routes';

const VALID_SHORTCUT_IDS = new Set(
  WORKSPACE_ROUTES.filter((route) => route.id !== 'home').map((route) => route.id),
);

export interface QuickAccessPreferences {
  readonly version: 2;
  readonly customized: boolean;
  readonly routeIds: readonly string[];
}

export function validatePinnedRouteIds(raw: unknown): string[] | null {
  if (!Array.isArray(raw)) {
    return null;
  }

  const unique: string[] = [];
  for (const item of raw) {
    if (typeof item === 'string' && VALID_SHORTCUT_IDS.has(item) && !unique.includes(item)) {
      unique.push(item);
    }
  }
  return unique;
}

export function validateQuickAccessPreferences(raw: unknown): QuickAccessPreferences | null {
  if (typeof raw !== 'object' || raw === null) {
    return null;
  }

  const candidate = raw as {
    version?: unknown;
    customized?: unknown;
    routeIds?: unknown;
  };

  if (candidate.version !== 2 || typeof candidate.customized !== 'boolean') {
    return null;
  }

  const validIds = validatePinnedRouteIds(candidate.routeIds);
  if (validIds === null) {
    return null;
  }

  if (!candidate.customized) {
    return {
      version: 2,
      customized: false,
      routeIds: [...DEFAULT_QUICK_ACCESS_IDS],
    };
  }

  return {
    version: 2,
    customized: true,
    routeIds: validIds,
  };
}

export function loadQuickAccessPreferences(accountScope = 'local'): QuickAccessPreferences {
  const v2Key = buildScopedStorageKey(QUICK_ACCESS_BASE_KEY, accountScope);
  const existingV2 = readJsonStorage<QuickAccessPreferences | null>(
    v2Key,
    validateQuickAccessPreferences,
    null,
  );

  if (existingV2 !== null) {
    return existingV2;
  }

  const legacyKey = buildScopedStorageKey(LEGACY_PINNED_BASE_KEY, accountScope);
  const legacyIds = readJsonStorage<string[] | null>(legacyKey, validatePinnedRouteIds, null);

  if (legacyIds !== null && legacyIds.length > 0) {
    const migrated: QuickAccessPreferences = {
      version: 2,
      customized: true,
      routeIds: legacyIds,
    };
    writeJsonStorage(v2Key, migrated);
    return migrated;
  }

  return {
    version: 2,
    customized: false,
    routeIds: [...DEFAULT_QUICK_ACCESS_IDS],
  };
}

export function addShortcutId(
  prefs: QuickAccessPreferences,
  routeId: string,
): QuickAccessPreferences {
  if (!VALID_SHORTCUT_IDS.has(routeId) || prefs.routeIds.includes(routeId)) {
    return prefs;
  }
  return {
    version: 2,
    customized: true,
    routeIds: [...prefs.routeIds, routeId],
  };
}

export function removeShortcutId(
  prefs: QuickAccessPreferences,
  routeId: string,
): QuickAccessPreferences {
  if (!prefs.routeIds.includes(routeId)) {
    return prefs;
  }
  return {
    version: 2,
    customized: true,
    routeIds: prefs.routeIds.filter((id) => id !== routeId),
  };
}

export function moveShortcutId(
  prefs: QuickAccessPreferences,
  routeId: string,
  direction: 'up' | 'down',
): QuickAccessPreferences {
  const index = prefs.routeIds.indexOf(routeId);
  if (index === -1) {
    return prefs;
  }

  const targetIndex = direction === 'up' ? index - 1 : index + 1;
  if (targetIndex < 0 || targetIndex >= prefs.routeIds.length) {
    return prefs;
  }

  const nextIds = [...prefs.routeIds];
  const currentItem = nextIds[index];
  const swapItem = nextIds[targetIndex];
  if (!currentItem || !swapItem) {
    return prefs;
  }
  nextIds[index] = swapItem;
  nextIds[targetIndex] = currentItem;

  return {
    version: 2,
    customized: true,
    routeIds: nextIds,
  };
}

export function toggleShortcutId(
  prefs: QuickAccessPreferences,
  routeId: string,
): QuickAccessPreferences {
  if (!VALID_SHORTCUT_IDS.has(routeId)) {
    return prefs;
  }
  return prefs.routeIds.includes(routeId)
    ? removeShortcutId(prefs, routeId)
    : addShortcutId(prefs, routeId);
}

export function usePinnedDestinations(accountScope = 'local') {
  const storageKey = buildScopedStorageKey(QUICK_ACCESS_BASE_KEY, accountScope);

  const [prefs, setPrefs] = useState<QuickAccessPreferences>(() =>
    loadQuickAccessPreferences(accountScope),
  );

  const updatePrefs = useCallback(
    (updater: (prev: QuickAccessPreferences) => QuickAccessPreferences) => {
      setPrefs((prev) => {
        const next = updater(prev);
        if (next === prev) {
          return prev;
        }
        writeJsonStorage(storageKey, next);
        return next;
      });
    },
    [storageKey],
  );

  const togglePin = useCallback(
    (routeId: string) => updatePrefs((prev) => toggleShortcutId(prev, routeId)),
    [updatePrefs],
  );

  const addShortcut = useCallback(
    (routeId: string) => updatePrefs((prev) => addShortcutId(prev, routeId)),
    [updatePrefs],
  );

  const removeShortcut = useCallback(
    (routeId: string) => updatePrefs((prev) => removeShortcutId(prev, routeId)),
    [updatePrefs],
  );

  const moveShortcut = useCallback(
    (routeId: string, direction: 'up' | 'down') =>
      updatePrefs((prev) => moveShortcutId(prev, routeId, direction)),
    [updatePrefs],
  );

  const restoreDefaults = useCallback(
    () =>
      updatePrefs(() => ({
        version: 2,
        customized: false,
        routeIds: [...DEFAULT_QUICK_ACCESS_IDS],
      })),
    [updatePrefs],
  );

  const isPinned = useCallback(
    (routeId: string) => prefs.routeIds.includes(routeId),
    [prefs.routeIds],
  );

  return {
    pinnedIds: prefs.routeIds,
    isCustomized: prefs.customized,
    isPinned,
    togglePin,
    addShortcut,
    removeShortcut,
    moveShortcut,
    restoreDefaults,
  };
}
