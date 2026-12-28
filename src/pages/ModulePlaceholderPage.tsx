import { ArrowLeft, Pin, PinOff, Search } from 'lucide-react';
import { Link, useOutletContext } from 'react-router';
import type { WorkspaceOutletContext } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { PageHeader } from '@/components/ui/PageHeader';
import type { WorkspaceRouteItem } from '@/types/navigation';

interface ModulePlaceholderPageProps {
  readonly route: WorkspaceRouteItem;
}

export function ModulePlaceholderPage({ route }: ModulePlaceholderPageProps) {
  const { isPinned, togglePin, openNavigationSearch } = useOutletContext<WorkspaceOutletContext>();

  const canPin = route.id !== 'home';
  const pinned = canPin && isPinned(route.id);

  return (
    <div>
      <PageHeader
        title={route.label}
        subtitle={route.description}
        actions={
          canPin ? (
            <Button
              variant="ghost"
              size="sm"
              aria-pressed={pinned}
              onClick={() => togglePin(route.id)}
              leftIcon={
                pinned ? (
                  <PinOff
                    className="text-accent-primary h-3.5 w-3.5"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                ) : (
                  <Pin
                    className="text-text-secondary h-3.5 w-3.5"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                )
              }
            >
              {pinned ? 'In Quick access' : 'Pin to Quick access'}
            </Button>
          ) : null
        }
      />

      <div className="mt-6">
        <EmptyState
          icon={route.icon}
          title={`No items in ${route.label} yet`}
          description={route.emptyNote}
          actions={
            <>
              <Link
                to="/"
                className="border-border bg-bg-surface text-text-primary hover:border-border-strong hover:bg-bg-hover focus-visible:ring-accent-primary inline-flex min-h-9 items-center gap-2 rounded-[var(--radius-md)] border px-3.5 py-1.5 text-sm font-medium transition-colors duration-150 focus-visible:ring-2 focus-visible:outline-none"
              >
                <ArrowLeft
                  className="text-text-secondary h-4 w-4"
                  strokeWidth={1.65}
                  aria-hidden="true"
                />
                <span>Back to Home</span>
              </Link>
              <Button
                variant="ghost"
                onClick={(event) => openNavigationSearch(event.currentTarget)}
                leftIcon={<Search className="h-4 w-4" strokeWidth={1.65} aria-hidden="true" />}
              >
                Jump to page
              </Button>
            </>
          }
        />
      </div>
    </div>
  );
}
