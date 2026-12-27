import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { Link } from 'react-router';
import { SIDEBAR_SECTION_GROUPS, WORKSPACE_ROUTES } from '@/app/navigation';
import { SidebarNavigation } from '@/components/layout/SidebarNavigation';
import { FormaLogo, FormaMark } from '@/components/ui/FormaMark';
import { cn } from '@/utils/cn';

interface SidebarProps {
  readonly collapsed: boolean;
  readonly onToggleCollapse: () => void;
}

const BOTTOM_ROUTES = WORKSPACE_ROUTES.filter((route) => route.group === 'bottom');
const MAIN_ROUTES = WORKSPACE_ROUTES.filter((route) => route.group !== 'bottom');

export function Sidebar({ collapsed, onToggleCollapse }: SidebarProps) {
  return (
    <aside
      aria-label="Sidebar"
      className={cn(
        'border-border bg-bg-sidebar sticky top-0 hidden h-screen shrink-0 flex-col border-r transition-[width] duration-150 ease-out md:flex',
        collapsed ? 'w-[64px]' : 'w-[240px]',
      )}
    >
      <div
        className={cn(
          'shrink-0 px-3',
          collapsed
            ? 'flex flex-col items-center gap-2 pt-3.5 pb-2'
            : 'flex h-12 items-center justify-between gap-2',
        )}
      >
        <Link
          to="/"
          aria-label="Forma Home"
          className="focus-visible:ring-accent-primary rounded-[var(--radius-sm)] px-1 py-1 focus-visible:ring-2 focus-visible:outline-none"
        >
          {collapsed ? <FormaMark size={24} /> : <FormaLogo markSize={24} />}
        </Link>

        <button
          type="button"
          onClick={onToggleCollapse}
          aria-expanded={!collapsed}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="text-text-secondary hover:bg-bg-hover hover:text-text-primary focus-visible:ring-accent-primary inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-md)] transition-colors duration-150 focus-visible:ring-2 focus-visible:outline-none"
        >
          {collapsed ? (
            <PanelLeftOpen className="h-[17px] w-[17px]" strokeWidth={1.65} aria-hidden="true" />
          ) : (
            <PanelLeftClose className="h-[17px] w-[17px]" strokeWidth={1.65} aria-hidden="true" />
          )}
        </button>
      </div>

      <SidebarNavigation
        routes={MAIN_ROUTES}
        sections={SIDEBAR_SECTION_GROUPS}
        bottomRoutes={BOTTOM_ROUTES}
        collapsed={collapsed}
      />
    </aside>
  );
}
