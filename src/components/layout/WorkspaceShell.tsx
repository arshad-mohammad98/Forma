import { Menu, X } from 'lucide-react';
import { useId, useState, type ReactNode } from 'react';
import { cn } from '@/utils/cn';

export interface WorkspaceNavItem {
  readonly id: string;
  readonly label: string;
}

interface WorkspaceShellProps {
  readonly appName: string;
  readonly environment: string;
  readonly navItems: readonly WorkspaceNavItem[];
  readonly activeNavId: string;
  readonly onSelectNav: (id: string) => void;
  readonly children: ReactNode;
}

function FormaMark() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect
        x="0.5"
        y="0.5"
        width="23"
        height="23"
        rx="4.5"
        fill="var(--color-bg-surface)"
        stroke="var(--color-border)"
      />
      <path d="M7 7h10v2.5H9.5v2.5H15v2.5H9.5V18H7V7z" fill="var(--color-text-primary)" />
      <rect x="15.5" y="15.5" width="2.5" height="2.5" fill="var(--color-accent-primary)" />
    </svg>
  );
}

export function WorkspaceShell({
  appName,
  environment,
  navItems,
  activeNavId,
  onSelectNav,
  children,
}: WorkspaceShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mobileNavId = useId();

  const handleSelect = (id: string) => {
    onSelectNav(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="bg-bg-main text-text-primary min-h-screen md:flex">
      <a
        href="#main-content"
        className="focus:bg-bg-surface focus:text-text-primary focus:ring-accent-primary sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-[var(--radius-sm)] focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:ring-2 focus:outline-none"
      >
        Skip to workspace content
      </a>

      {/* Mobile Top Header */}
      <header className="border-border bg-bg-sidebar sticky top-0 z-30 flex items-center justify-between border-b px-4 py-2 md:hidden">
        <div className="flex items-center gap-2.5">
          <FormaMark />
          <div className="flex items-baseline gap-2">
            <span className="text-text-primary text-sm font-semibold tracking-tight">
              {appName}
            </span>
            <span className="text-text-secondary font-mono text-xs">Phase 0</span>
          </div>
        </div>

        <button
          type="button"
          aria-expanded={mobileMenuOpen}
          aria-controls={mobileNavId}
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => setMobileMenuOpen((open) => !open)}
          className="border-border bg-bg-surface text-text-primary hover:bg-bg-subtle-hover focus-visible:ring-accent-primary inline-flex min-h-11 min-w-11 items-center justify-center rounded-[var(--radius-md)] border transition-colors focus-visible:ring-2 focus-visible:outline-none"
        >
          {mobileMenuOpen ? (
            <X className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Menu className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </header>

      {/* Mobile Navigation Sheet */}
      {mobileMenuOpen ? (
        <nav
          id={mobileNavId}
          aria-label="Workspace sections"
          className="border-border bg-bg-sidebar border-b px-4 py-3 md:hidden"
        >
          <ul className="space-y-1">
            {navItems.map((item) => {
              const isActive = item.id === activeNavId;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => handleSelect(item.id)}
                    className={cn(
                      'focus-visible:ring-accent-primary flex min-h-11 w-full items-center justify-between rounded-[var(--radius-md)] px-3 text-left text-sm transition-colors focus-visible:ring-2 focus-visible:outline-none',
                      isActive
                        ? 'border-border bg-bg-surface text-text-primary border font-medium'
                        : 'text-text-secondary hover:bg-bg-subtle-hover hover:text-text-primary',
                    )}
                  >
                    <span>{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="border-border text-text-secondary mt-3 border-t pt-2.5 font-mono text-xs">
            env: {environment}
          </p>
        </nav>
      ) : null}

      {/* Desktop Navigation Rail */}
      <aside className="border-border bg-bg-sidebar hidden w-60 shrink-0 flex-col justify-between border-r px-3 py-5 md:flex">
        <div>
          <div className="flex items-center gap-2.5 px-2.5 pb-5">
            <FormaMark />
            <div className="min-w-0">
              <p className="text-text-primary text-sm font-semibold tracking-tight">{appName}</p>
              <p className="text-text-secondary text-xs">Personal Workspace</p>
            </div>
          </div>

          <nav aria-label="Workspace sections">
            <p className="text-text-secondary px-2.5 pb-1.5 text-[11px] font-medium tracking-wider uppercase">
              Foundation
            </p>
            <ul className="space-y-0.5">
              {navItems.map((item) => {
                const isActive = item.id === activeNavId;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      aria-current={isActive ? 'page' : undefined}
                      onClick={() => handleSelect(item.id)}
                      className={cn(
                        'focus-visible:ring-accent-primary flex w-full items-center rounded-[var(--radius-md)] px-2.5 py-2 text-left text-sm transition-colors focus-visible:ring-2 focus-visible:outline-none',
                        isActive
                          ? 'border-border bg-bg-surface text-text-primary border font-medium'
                          : 'text-text-secondary hover:bg-bg-subtle-hover hover:text-text-primary border border-transparent',
                      )}
                    >
                      {item.label}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>

        <div className="border-border border-t px-2.5 pt-3">
          <div className="text-text-secondary flex items-center justify-between text-xs">
            <span>Phase</span>
            <span className="text-text-primary font-mono">0 / 20</span>
          </div>
          <div className="text-text-secondary mt-1 flex items-center justify-between text-xs">
            <span>Environment</span>
            <span className="text-text-primary font-mono">{environment}</span>
          </div>
        </div>
      </aside>

      {/* Primary Workspace Canvas */}
      <main id="main-content" className="min-w-0 flex-1">
        <div className="mx-auto max-w-4xl px-4 py-6 sm:px-8 sm:py-8">{children}</div>
      </main>
    </div>
  );
}
