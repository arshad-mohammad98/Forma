import type { WorkspaceRouteItem } from '@/types/navigation';

/**
 * Ranks navigation routes against a query string in predictable priority order:
 * 1. Exact label match
 * 2. Label starts with query
 * 3. Label contains query
 * 4. Path contains query
 * 5. Group label contains query
 * 6. Description contains query
 */
export function rankWorkspaceRoutes(
  routes: readonly WorkspaceRouteItem[],
  query: string,
): readonly WorkspaceRouteItem[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return routes;
  }

  const scored: Array<{ route: WorkspaceRouteItem; rank: number; index: number }> = [];

  for (let index = 0; index < routes.length; index++) {
    const route = routes[index];
    if (!route) continue;

    const label = route.label.toLowerCase();
    const path = route.path.toLowerCase();
    const groupLabel = route.groupLabel.toLowerCase();
    const description = route.description.toLowerCase();

    let rank = -1;
    if (label === normalized) {
      rank = 1;
    } else if (label.startsWith(normalized)) {
      rank = 2;
    } else if (label.includes(normalized)) {
      rank = 3;
    } else if (path.includes(normalized)) {
      rank = 4;
    } else if (groupLabel.includes(normalized)) {
      rank = 5;
    } else if (description.includes(normalized)) {
      rank = 6;
    }

    if (rank !== -1) {
      scored.push({ route, rank, index });
    }
  }

  scored.sort((a, b) => a.rank - b.rank || a.index - b.index);
  return scored.map((entry) => entry.route);
}
