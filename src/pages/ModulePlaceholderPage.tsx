import { ArrowLeft, Search } from 'lucide-react';
import { Link, useOutletContext } from 'react-router';
import type { WorkspaceOutletContext } from '@/components/layout/AppShell';
import { EmptyState } from '@/components/ui/EmptyState';
import { PageHeader } from '@/components/ui/PageHeader';
import type { WorkspaceRouteItem } from '@/types/navigation';

interface ModulePlaceholderPageProps {
  readonly route: WorkspaceRouteItem;
}

export function ModulePlaceholderPage({ route }: ModulePlaceholderPageProps) {
  const { openNavigationSearch } = useOutletContext<WorkspaceOutletContext>();

  return (
    <div>
      <PageHeader title={route.label} subtitle={route.description} />

      <div className="mt-6">
        <EmptyState
          icon={route.icon}
          title={`${route.label} is ready for future data`}
          description={route.emptyNote}
          actions={
            <>
              <Link
                to="/"
                className="border-border bg-bg-surface text-text-primary hover:border-border-strong hover:bg-bg-hover focus-visible:ring-accent-primary inline-flex min-h-10 items-center gap-2 rounded-[var(--radius-md)] border px-3.5 py-2 text-sm font-medium transition-colors duration-150 focus-visible:ring-2 focus-visible:outline-none"
              >
                <ArrowLeft
                  className="text-text-secondary h-4 w-4"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span>Back to Home</span>
              </Link>
              <button
                type="button"
                onClick={(event) => openNavigationSearch(event.currentTarget)}
                className="text-accent-primary hover:bg-nav-selected focus-visible:ring-accent-primary inline-flex min-h-10 items-center gap-2 rounded-[var(--radius-md)] border border-transparent px-3 py-2 text-sm font-medium transition-colors duration-150 focus-visible:ring-2 focus-visible:outline-none"
              >
                <Search className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Jump to page</span>
              </button>
            </>
          }
        />
      </div>
    </div>
  );
}
