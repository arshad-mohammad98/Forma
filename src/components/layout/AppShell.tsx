import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router';
import { findRouteByPath } from '@/app/navigation';
import { MobileDrawer } from '@/components/layout/MobileDrawer';
import { MobileNavigation } from '@/components/layout/MobileNavigation';
import { NavigationSearch } from '@/components/layout/NavigationSearch';
import { Sidebar } from '@/components/layout/Sidebar';
import { WorkspaceHeader } from '@/components/layout/WorkspaceHeader';
import { useLocalStorageBoolean } from '@/hooks/useLocalStorageState';
import { cn } from '@/utils/cn';

const SIDEBAR_COLLAPSED_STORAGE_KEY = 'forma.sidebar.collapsed';

export interface WorkspaceOutletContext {
  readonly openNavigationSearch: (trigger?: HTMLElement | null) => void;
}

export function AppShell() {
  const location = useLocation();
  const currentRoute = findRouteByPath(location.pathname);
  const isNotFound = !currentRoute;

  const [sidebarCollapsed, setSidebarCollapsed] = useLocalStorageBoolean(
    SIDEBAR_COLLAPSED_STORAGE_KEY,
    false,
  );

  const [searchOpen, setSearchOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const searchTriggerRef = useRef<HTMLButtonElement | null>(null);
  const searchReturnFocusRef = useRef<HTMLElement | null>(null);
  const mobileMenuTriggerRef = useRef<HTMLButtonElement | null>(null);
  const moreButtonRef = useRef<HTMLButtonElement | null>(null);
  const drawerReturnFocusRef = useRef<HTMLElement | null>(null);
  const mobileDrawerId = useId();

  useEffect(() => {
    const title = currentRoute ? `${currentRoute.label} — Forma` : 'Page not found — Forma';
    document.title = title;
  }, [currentRoute]);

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

      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <WorkspaceHeader
          currentRoute={currentRoute}
          isNotFound={isNotFound}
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
          className="min-w-0 flex-1 pb-20 focus:outline-none md:pb-10"
        >
          <div
            className={cn(
              'mx-auto w-full px-4 py-6 sm:px-6 lg:px-10 lg:py-8',
              isReadingWidth ? 'max-w-4xl' : 'max-w-[1360px]',
            )}
          >
            <Outlet context={{ openNavigationSearch } satisfies WorkspaceOutletContext} />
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
        returnFocusRef={searchReturnFocusRef}
        onClose={closeNavigationSearch}
      />
    </div>
  );
}
