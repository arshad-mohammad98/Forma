import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  appendRecentVisit,
  MAX_RECENT_VISITS,
  useNavigationHistory,
  validateRecentVisits,
} from '@/hooks/useNavigationHistory';
import {
  togglePinnedId,
  usePinnedDestinations,
  validatePinnedRouteIds,
} from '@/hooks/usePinnedDestinations';

describe('navigation history and pinned destination persistence', () => {
  beforeEach(() => {
    window.localStorage.clear();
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

  it('pins, unpins, persists, and recovers from corrupted pinned localStorage', () => {
    window.localStorage.setItem('forma.pinned-routes.local', '["home","invalid",123,"library"]');
    expect(validatePinnedRouteIds({ broken: true })).toBeNull();
    expect(togglePinnedId([], 'home')).toEqual([]);

    const { result, unmount } = renderHook(() => usePinnedDestinations());
    expect(result.current.pinnedIds).toEqual(['library']);

    act(() => {
      result.current.togglePin('folders');
    });
    expect(result.current.pinnedIds).toEqual(['library', 'folders']);

    unmount();
    const reloaded = renderHook(() => usePinnedDestinations());
    expect(reloaded.result.current.pinnedIds).toEqual(['library', 'folders']);

    act(() => {
      reloaded.result.current.togglePin('library');
    });
    expect(reloaded.result.current.pinnedIds).toEqual(['folders']);
  });
});
