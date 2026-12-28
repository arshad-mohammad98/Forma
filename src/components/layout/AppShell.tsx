import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { Outlet, useLocation, useNavigate, useNavigationType } from 'react-router';
import { findRouteById, findRouteByPath } from '@/app/navigation';
import { MobileDrawer } from '@/components/layout/MobileDrawer';
import { MobileNavigation } from '@/components/layout/MobileNavigation';
import { NavigationSearch } from '@/components/layout/NavigationSearch';
import { Sidebar } from '@/components/layout/Sidebar';
import { WorkspaceHeader } from '@/components/layout/WorkspaceHeader';
import { ErrorBoundary } from '@/components/shared/ErrorBoundary';
import { useLocalStorageBoolean } from '@/hooks/useLocalStorageState';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useNavigationHistory } from '@/hooks/useNavigationHistory';
import { usePinnedDestinations } from '@/hooks/usePinnedDestinations';
import type { WorkspaceRouteItem } from '@/types/navigation';
import { cn } from '@/utils/cn';

const SIDEBAR_COLLAPSED_STORAGE_KEY = 'forma.sidebar.collapsed';

export interface RecentWorkspaceDestination {
  readonly route: WorkspaceRouteItem;
  readonly visitedAt: number;
}

export interface WorkspaceOutletContext {
  readonly recentDestinations: readonly RecentWorkspaceDestination[];
  readonly clearRecentHistory: () => void;
  readonly pinnedRoutes: readonly WorkspaceRouteItem[];
  readonly isCustomized: boolean;
  readonly isPinned: (routeId: string) => boolean;
  readonly togglePin: (routeId: string) => void;
  readonly addShortcut: (routeId: string) => void;
  readonly removeShortcut: (routeId: string) => void;
  readonly moveShortcut: (routeId: string, direction: 'up' | 'down') => void;
  readonly restoreDefaultShortcuts: () => void;
  readonly openNavigationSearch: (trigger?: HTMLElement | null) => void;
}

export function AppShell() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const navigate = useNavigate();

  const isPreviewRoute = import.meta.env.DEV && location.pathname === '/__preview';
  const currentRoute = findRouteByPath(location.pathname);
  const isNotFound = !currentRoute && !isPreviewRoute;

  const isDesktopViewport = useMediaQuery('(min-width: 1024px)', true);
  const [desktopCollapsed, setDesktopCollapsed] = useLocalStorageBoolean(
    SIDEBAR_COLLAPSED_STORAGE_KEY,
    false,
  );
  const [tabletExpanded, setTabletExpanded] = useState(false);

  const effectiveSidebarCollapsed = isDesktopViewport ? desktopCollapsed : !tabletExpanded;

  const handleToggleSidebar = () => {
    if (isDesktopViewport) {
      setDesktopCollapsed((prev) => !prev);
    } else {
      setTabletExpanded((prev) => !prev);
    }
  };

  const { recentVisits, recordRouteVisit, clearHistory } = useNavigationHistory();
  const {
    pinnedIds,
    isCustomized,
    isPinned,
    togglePin,
    addShortcut,
    removeShortcut,
    moveShortcut,
    restoreDefaults,
  } = usePinnedDestinations();

  const [searchOpen, setSearchOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const searchTriggerRef = useRef<HTMLButtonElement | null>(null);
  const searchReturnFocusRef = useRef<HTMLElement | null>(null);
  const mobileMenuTriggerRef = useRef<HTMLButtonElement | null>(null);
  const moreButtonRef = useRef<HTMLButtonElement | null>(null);
  const drawerReturnFocusRef = useRef<HTMLElement | null>(null);
  const mobileDrawerId = useId();

  useEffect(() => {
    const title = isPreviewRoute
      ? 'Components Preview — Forma'
      : currentRoute
        ? currentRoute.path === '/'
          ? 'Forma'
          : `${currentRoute.label} — Forma`
        : 'Page not found — Forma';
    document.title = title;
  }, [currentRoute, isPreviewRoute]);

  useEffect(() => {
    if (currentRoute) {
      recordRouteVisit(currentRoute.id);
    }
  }, [currentRoute, recordRouteVisit]);

  useEffect(() => {
    if (navigationType !== 'POP') {
      window.scrollTo(0, 0);
    }
  }, [location.pathname, navigationType]);

  const recentDestinations = useMemo<RecentWorkspaceDestination[]>(() => {
    const list: RecentWorkspaceDestination[] = [];
    for (const entry of recentVisits) {
      const route = findRouteById(entry.routeId);
      if (route) {
        list.push({ route, visitedAt: entry.visitedAt });
      }
    }
    return list;
  }, [recentVisits]);

  const recentRoutes = useMemo(
    () => recentDestinations.map((item) => item.route),
    [recentDestinations],
  );

  const pinnedRoutes = useMemo<WorkspaceRouteItem[]>(() => {
    const list: WorkspaceRouteItem[] = [];
    for (const id of pinnedIds) {
      const route = findRouteById(id);
      if (route) {
        list.push(route);
      }
    }
    return list;
  }, [pinnedIds]);

  const openNavigationSearch = useCallback((trigger?: HTMLElement | null) => {
    searchReturnFocusRef.current =
      trigger ??
      (document.activeElement instanceof HTMLElement ? document.activeElement : null) ??
      searchTriggerRef.current;
    setDrawerOpen(false);
    setSearchOpen(true);
  }, []);

  const closeNavigationSearch = useCallback((restoreFocus: boolean) => {
    if (!restoreFocus) {
      searchReturnFocusRef.current = null;
    }
    setSearchOpen(false);
  }, []);

  const openMobileDrawer = useCallback((trigger: HTMLButtonElement | null) => {
    drawerReturnFocusRef.current = trigger;
    setSearchOpen(false);
    setDrawerOpen(true);
  }, []);

  const closeMobileDrawer = useCallback((restoreFocus: boolean) => {
    if (!restoreFocus) {
      drawerReturnFocusRef.current = null;
    }
    setDrawerOpen(false);
  }, []);

  useEffect(() => {
    const handleGlobalKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (searchOpen) {
          closeNavigationSearch(true);
        } else {
          openNavigationSearch();
        }
      }
    };

    document.addEventListener('keydown', handleGlobalKeyDown);
    return () => document.removeEventListener('keydown', handleGlobalKeyDown);
  }, [searchOpen, openNavigationSearch, closeNavigationSearch]);

  const isReadingWidth = currentRoute?.contentWidth === 'reading';

  return (
    <div className="bg-bg-main text-text-primary min-h-screen md:flex">
      <a
        href="#main-content"
        className="focus:bg-bg-surface focus:text-text-primary focus:ring-accent-primary sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-[var(--radius-sm)] focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:ring-2 focus:outline-none"
      >
        Skip to content
      </a>

      <Sidebar collapsed={effectiveSidebarCollapsed} onToggleCollapse={handleToggleSidebar} />

      <div className="flex min-w-0 flex-1 flex-col">
        <WorkspaceHeader
          currentRoute={currentRoute}
          isNotFound={isNotFound}
          isPreviewRoute={isPreviewRoute}
          searchTriggerRef={searchTriggerRef}
          mobileMenuTriggerRef={mobileMenuTriggerRef}
          mobileDrawerOpen={drawerOpen}
          mobileDrawerId={mobileDrawerId}
          onOpenSearch={openNavigationSearch}
          onOpenMobileDrawer={openMobileDrawer}
        />

        <main
          id="main-content"
          tabIndex={-1}
          className="min-w-0 flex-1 pb-24 focus:outline-none md:pb-10"
        >
          <div
            className={cn(
              'mx-auto w-full px-4 py-5 sm:px-6 sm:py-6 lg:px-10 lg:py-8',
              isReadingWidth ? 'max-w-4xl' : 'max-w-[1360px]',
            )}
          >
            <ErrorBoundary resetKey={location.pathname} onReset={() => navigate('/')}>
              <Outlet
                context={
                  {
                    recentDestinations,
                    clearRecentHistory: clearHistory,
                    pinnedRoutes,
                    isCustomized,
                    isPinned,
                    togglePin,
                    addShortcut,
                    removeShortcut,
                    moveShortcut,
                    restoreDefaultShortcuts: restoreDefaults,
                    openNavigationSearch,
                  } satisfies WorkspaceOutletContext
                }
              />
            </ErrorBoundary>
          </div>
        </main>
      </div>

      <MobileNavigation
        currentPath={location.pathname}
        drawerOpen={drawerOpen}
        drawerId={mobileDrawerId}
        moreButtonRef={moreButtonRef}
        onOpenDrawer={openMobileDrawer}
      />

      <MobileDrawer
        open={drawerOpen}
        drawerId={mobileDrawerId}
        returnFocusRef={drawerReturnFocusRef}
        onClose={closeMobileDrawer}
      />

      <NavigationSearch
        open={searchOpen}
        recentRoutes={recentRoutes}
        returnFocusRef={searchReturnFocusRef}
        onClose={closeNavigationSearch}
      />
    </div>
  );
}
