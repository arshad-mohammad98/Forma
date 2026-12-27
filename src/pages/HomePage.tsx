import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import { PageHeader } from '@/components/ui/PageHeader';
import { findRouteByPath } from '@/app/navigation';

interface PlannedHomeSection {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly targetPath: string;
  readonly targetLabel: string;
}

const HOME_WORKSPACE_SECTIONS: readonly PlannedHomeSection[] = [
  {
    id: 'today-plan',
    title: "Today's study plan",
    description: 'Scheduled study blocks and due tasks for the current day.',
    targetPath: '/today',
    targetLabel: 'Today',
  },
  {
    id: 'continue-learning',
    title: 'Continue learning',
    description: 'Pick up where you left off in books, PDFs, and recorded lectures.',
    targetPath: '/library',
    targetLabel: 'Library',
  },
  {
    id: 'active-goals',
    title: 'Active goals',
    description: 'Current learning targets, upcoming milestones, and deadlines.',
    targetPath: '/goals',
    targetLabel: 'Goals',
  },
  {
    id: 'recent-resources',
    title: 'Recently saved resources',
    description: 'Newly captured articles, documents, and folder additions.',
    targetPath: '/folders',
    targetLabel: 'Folders',
  },
  {
    id: 'upcoming-revisions',
    title: 'Upcoming revisions',
    description: 'Flashcard decks and topics scheduled for spaced repetition.',
    targetPath: '/revision',
    targetLabel: 'Revision',
  },
];

const QUICK_DESTINATION_PATHS = ['/inbox', '/spaces', '/folders', '/notes'] as const;

function formatLocalDate(date: Date): string {
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function HomePage() {
  const todayLabel = formatLocalDate(new Date());

  return (
    <div>
      <PageHeader title="Home" subtitle={todayLabel} tone="editorial" />

      <p className="text-text-secondary mt-5 max-w-2xl text-[15px] leading-relaxed">
        Your personal learning workspace is ready. As capture, storage, and study tracking modules
        are connected in upcoming phases, your active work will gather here automatically.
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1.55fr)_minmax(280px,1fr)] lg:items-start">
        <section aria-labelledby="home-overview-heading">
          <div className="mb-3 flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
            <h2
              id="home-overview-heading"
              className="text-text-primary text-[17px] leading-[1.35] font-medium"
            >
              Workspace overview
            </h2>
            <span className="text-text-secondary text-xs">Ready for upcoming data modules</span>
          </div>

          <div className="border-border bg-bg-surface overflow-hidden rounded-[var(--radius-md)] border">
            <ul className="divide-border divide-y">
              {HOME_WORKSPACE_SECTIONS.map((section) => (
                <li
                  key={section.id}
                  className="flex flex-col gap-2 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-text-primary text-sm font-medium">{section.title}</p>
                    <p className="text-text-secondary mt-0.5 text-xs leading-relaxed">
                      {section.description}
                    </p>
                  </div>
                  <Link
                    to={section.targetPath}
                    className="text-accent-primary hover:bg-nav-selected focus-visible:ring-accent-primary inline-flex shrink-0 items-center gap-1 self-start rounded-[var(--radius-sm)] px-2 py-1 text-xs font-medium transition-colors duration-150 focus-visible:ring-2 focus-visible:outline-none sm:self-center"
                  >
                    <span>{section.targetLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section aria-labelledby="home-destinations-heading">
          <div className="mb-3">
            <h2
              id="home-destinations-heading"
              className="text-text-primary text-[17px] leading-[1.35] font-medium"
            >
              Explore destinations
            </h2>
          </div>

          <div className="border-border bg-bg-surface overflow-hidden rounded-[var(--radius-md)] border">
            <ul className="divide-border divide-y">
              {QUICK_DESTINATION_PATHS.map((path) => {
                const route = findRouteByPath(path);
                if (!route) return null;
                const Icon = route.icon;
                return (
                  <li key={route.id}>
                    <Link
                      to={route.path}
                      className="hover:bg-bg-hover focus-visible:ring-accent-primary flex min-h-11 items-start gap-3 px-4 py-3 transition-colors duration-150 focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset"
                    >
                      <Icon
                        className="text-text-secondary mt-0.5 h-4 w-4 shrink-0"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                      <span className="min-w-0">
                        <span className="text-text-primary block text-sm font-medium">
                          {route.label}
                        </span>
                        <span className="text-text-secondary mt-0.5 block text-xs leading-relaxed">
                          {route.description}
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
}
