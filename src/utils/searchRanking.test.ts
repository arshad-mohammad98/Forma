import { describe, expect, it } from 'vitest';
import { WORKSPACE_ROUTES } from '@/app/navigation';
import type { WorkspaceRouteItem } from '@/types/navigation';
import { rankWorkspaceRoutes } from '@/utils/searchRanking';

function makeTestRoute(overrides: Partial<WorkspaceRouteItem>): WorkspaceRouteItem {
  const base = WORKSPACE_ROUTES[0];
  if (!base) {
    throw new Error('Expected base workspace route');
  }
  return { ...base, ...overrides };
}

describe('rankWorkspaceRoutes', () => {
  it('ranks exact label matches ahead of prefix, substring, path, group, and description matches', () => {
    const customRoutes: WorkspaceRouteItem[] = [
      makeTestRoute({
        id: 'd',
        label: 'Archive',
        path: '/archive',
        groupLabel: 'System',
        description: 'Contains notes reference',
      }),
      makeTestRoute({
        id: 'g',
        label: 'Catalog',
        path: '/catalog',
        groupLabel: 'NotesGroup',
        description: 'No match',
      }),
      makeTestRoute({
        id: 'p',
        label: 'Outline',
        path: '/notes-draft',
        groupLabel: 'Misc',
        description: 'No match',
      }),
      makeTestRoute({
        id: 'c',
        label: 'QuickNotes',
        path: '/quick',
        groupLabel: 'Misc',
        description: 'No match',
      }),
      makeTestRoute({
        id: 's',
        label: 'Notespace',
        path: '/nb',
        groupLabel: 'Misc',
        description: 'No match',
      }),
      makeTestRoute({
        id: 'e',
        label: 'Notes',
        path: '/notes',
        groupLabel: 'Knowledge',
        description: 'Markdown',
      }),
    ];

    const ranked = rankWorkspaceRoutes(customRoutes, 'notes');
    expect(ranked.map((r) => r.id)).toEqual(['e', 's', 'c', 'p', 'g', 'd']);
  });

  it('orders startsWith ahead of substring matches for label queries', () => {
    const ranked = rankWorkspaceRoutes(WORKSPACE_ROUTES, 'fo');
    const labels = ranked.map((r) => r.label);
    expect(labels.slice(0, 2)).toEqual(['Folders', 'Focus']);
  });

  it('returns empty array when no route matches query', () => {
    expect(rankWorkspaceRoutes(WORKSPACE_ROUTES, 'zzzz-nonexistent')).toEqual([]);
  });
});
