import { ArrowLeft, Compass } from 'lucide-react';
import { Link } from 'react-router';
import { EmptyState } from '@/components/ui/EmptyState';
import { PageHeader } from '@/components/ui/PageHeader';

export function NotFoundPage() {
  return (
    <div>
      <PageHeader
        title="Page not found"
        subtitle="The requested route does not exist in this workspace."
      />

      <div className="mt-6">
        <EmptyState
          icon={Compass}
          title="Nothing exists at this path"
          description="Check the URL or return to Home to continue navigating Forma."
          actions={
            <Link
              to="/"
              className="border-border bg-bg-surface text-text-primary hover:border-border-strong hover:bg-bg-hover focus-visible:ring-accent-primary inline-flex min-h-10 items-center gap-2 rounded-[var(--radius-md)] border px-3.5 py-2 text-sm font-medium transition-colors duration-150 focus-visible:ring-2 focus-visible:outline-none"
            >
              <ArrowLeft
                className="text-text-secondary h-4 w-4"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>Return to Home</span>
            </Link>
          }
        />
      </div>
    </div>
  );
}
