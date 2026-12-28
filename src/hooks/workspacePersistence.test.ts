import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  appendRecentVisit,
  MAX_RECENT_VISITS,
  useNavigationHistory,
  validateRecentVisits,
} from '@/hooks/useNavigationHistory';
import {
  DEFAULT_QUICK_ACCESS_IDS,
  usePinnedDestinations,
  validatePinnedRouteIds,
} from '@/hooks/usePinnedDestinations';

describe('navigation history and quick access shortcut persistence', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  it('deduplicates, orders most-recent-first, excludes disallowed routes, and caps at 5 items', () => {
    let list = appendRecentVisit([], 'home', 100);
    expect(list).toEqual([]);

    list = appendRecentVisit(list, 'settings', 101);
    list = appendRecentVisit(list, 'trash', 102);
    list = appendRecentVisit(list, 'unknown-route', 103);
    expect(list).toEqual([]);

    const routes = ['inbox', 'folders', 'library', 'goals', 'notes', 'focus'];
    routes.forEach((id, idx) => {
      list = appendRecentVisit(list, id, 1000 + idx);
    });

    expect(list).toHaveLength(MAX_RECENT_VISITS);
    expect(list.map((r) => r.routeId)).toEqual(['focus', 'notes', 'goals', 'library', 'folders']);

    // Visiting library again moves it to the top without duplicating
    list = appendRecentVisit(list, 'library', 2000);
    expect(list).toHaveLength(MAX_RECENT_VISITS);
    expect(list.map((r) => r.routeId)).toEqual(['library', 'focus', 'notes', 'goals', 'folders']);
  });

  it('persists and clears recent history safely even with corrupted localStorage', () => {
    window.localStorage.setItem('forma.recent-routes.local', '{corrupted-json');
    expect(validateRecentVisits('not-an-array')).toBeNull();

    const { result, unmount } = renderHook(() => useNavigationHistory());
    expect(result.current.recentVisits).toEqual([]);

    act(() => {
      result.current.recordRouteVisit('library');
      result.current.recordRouteVisit('folders');
    });

    unmount();

    const reloaded = renderHook(() => useNavigationHistory());
    expect(reloaded.result.current.recentVisits.map((r) => r.routeId)).toEqual([
      'folders',
      'library',
    ]);

    act(() => {
      reloaded.result.current.clearHistory();
    });
    expect(reloaded.result.current.recentVisits).toEqual([]);
    expect(window.localStorage.getItem('forma.recent-routes.local')).toBeNull();
  });

  it('provides defaults when uncustomized and migrates legacy pinned routes cleanly', () => {
    const fresh = renderHook(() => usePinnedDestinations());
    expect(fresh.result.current.pinnedIds).toEqual([...DEFAULT_QUICK_ACCESS_IDS]);
    expect(fresh.result.current.isCustomized).toBe(false);
    fresh.unmount();

    window.localStorage.clear();
    window.localStorage.setItem(
      'forma.pinned-routes.local',
      '["home","invalid",123,"library","notes"]',
    );
    expect(validatePinnedRouteIds({ broken: true })).toBeNull();

    const migrated = renderHook(() => usePinnedDestinations());
    expect(migrated.result.current.pinnedIds).toEqual(['library', 'notes']);
    expect(migrated.result.current.isCustomized).toBe(true);
    expect(window.localStorage.getItem('forma.quick-access.local')).toContain('"library","notes"');
  });

  it('supports adding, reordering, removing all shortcuts, and restoring defaults', () => {
    const { result, unmount } = renderHook(() => usePinnedDestinations());

    act(() => {
      result.current.addShortcut('notes');
    });
    expect(result.current.pinnedIds).toEqual(['inbox', 'folders', 'library', 'goals', 'notes']);
    expect(result.current.isCustomized).toBe(true);

    act(() => {
      result.current.moveShortcut('notes', 'up');
    });
    expect(result.current.pinnedIds).toEqual(['inbox', 'folders', 'library', 'notes', 'goals']);

    act(() => {
      result.current.moveShortcut('inbox', 'down');
    });
    expect(result.current.pinnedIds).toEqual(['folders', 'inbox', 'library', 'notes', 'goals']);

    // Remove every shortcut intentionally
    act(() => {
      for (const id of [...result.current.pinnedIds]) {
        result.current.removeShortcut(id);
      }
    });
    expect(result.current.pinnedIds).toEqual([]);
    expect(result.current.isCustomized).toBe(true);
    unmount();

    // Reloading preserves intentionally empty state instead of resetting to defaults
    const reloaded = renderHook(() => usePinnedDestinations());
    expect(reloaded.result.current.pinnedIds).toEqual([]);
    expect(reloaded.result.current.isCustomized).toBe(true);

    act(() => {
      reloaded.result.current.restoreDefaults();
    });
    expect(reloaded.result.current.pinnedIds).toEqual([...DEFAULT_QUICK_ACCESS_IDS]);
    expect(reloaded.result.current.isCustomized).toBe(false);
  });

  it('does not crash when localStorage throws SecurityError or returns corrupted v2 JSON', () => {
    window.localStorage.setItem('forma.quick-access.local', '{corrupted-v2');
    const corrupted = renderHook(() => usePinnedDestinations());
    expect(corrupted.result.current.pinnedIds).toEqual([...DEFAULT_QUICK_ACCESS_IDS]);
    corrupted.unmount();

    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('Storage disabled');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Storage disabled');
    });

    const locked = renderHook(() => usePinnedDestinations());
    expect(locked.result.current.pinnedIds).toEqual([...DEFAULT_QUICK_ACCESS_IDS]);
    act(() => {
      locked.result.current.togglePin('notes');
    });
    expect(locked.result.current.pinnedIds).toContain('notes');
  });
});
