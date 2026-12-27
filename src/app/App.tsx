import { useState } from 'react';
import { WorkspaceShell, type WorkspaceNavItem } from '@/components/layout/WorkspaceShell';
import { StatusIndicator } from '@/components/ui/StatusIndicator';
import { getClientEnv } from '@/lib/env';
import type { DesignTokenEntry, FoundationCheck, TypographySample } from '@/types/foundation';
import { cn } from '@/utils/cn';

const NAV_ITEMS: readonly WorkspaceNavItem[] = [
  { id: 'all', label: 'All Foundation' },
  { id: 'checks', label: 'Verification Checks' },
  { id: 'typography', label: 'Typography' },
  { id: 'tokens', label: 'Design Tokens' },
];

const FOUNDATION_CHECKS: readonly FoundationCheck[] = [
  {
    id: 'react-vite',
    label: 'React 19 + Vite runtime',
    detail: 'Mounted strictly inside TypeScript with clean module boundaries.',
    status: 'completed',
  },
  {
    id: 'strict-ts',
    label: 'TypeScript strict mode & path aliases',
    detail: 'Configured with @/* aliases, indexed access safety, and zero suppressions.',
    status: 'completed',
  },
  {
    id: 'tailwind-tokens',
    label: 'Tailwind CSS v4 & CSS variable tokens',
    detail: 'Neutral warm-paper surfaces, restrained accent, and semantic status tokens.',
    status: 'completed',
  },
  {
    id: 'local-fonts',
    label: 'Locally hosted typography',
    detail: 'Geist for UI, Source Serif 4 for editorial headings, JetBrains Mono for code.',
    status: 'completed',
  },
  {
    id: 'test-harness',
    label: 'Vitest + React Testing Library',
    detail: 'Non-interactive component and utility verification in jsdom.',
    status: 'completed',
  },
  {
    id: 'phase-1-next',
    label: 'Visual Identity, Design System & Navigation',
    detail: 'Scheduled next in Phase 1 after Phase 0.5 verification and sign-off.',
    status: 'planned',
  },
];

const TYPOGRAPHY_SAMPLES: readonly TypographySample[] = [
  {
    id: 'ui-sans',
    label: 'UI Sans — Geist',
    familyVariable: '--font-sans',
    sampleText: 'Structured capture, calm organization, and measurable learning focus.',
    roleClass: 'font-sans',
  },
  {
    id: 'editorial-serif',
    label: 'Editorial Serif — Source Serif 4',
    familyVariable: '--font-serif',
    sampleText: 'Long-form study notes and personal reference essays.',
    roleClass: 'font-serif',
  },
  {
    id: 'code-mono',
    label: 'Code & Metadata — JetBrains Mono',
    familyVariable: '--font-mono',
    sampleText: 'src/styles/tokens.css · tabular-nums 2026-12-27 · ctrl+k',
    roleClass: 'font-mono',
  },
];

const DESIGN_TOKENS: readonly DesignTokenEntry[] = [
  { token: '--color-bg-main', hex: '#FAFAF8', role: 'Main workspace background' },
  { token: '--color-bg-sidebar', hex: '#F2F2EF', role: 'Sidebar and navigation chrome' },
  { token: '--color-bg-surface', hex: '#FFFFFF', role: 'Elevated primary surface' },
  { token: '--color-text-primary', hex: '#242522', role: 'Primary ink and headings' },
  { token: '--color-text-secondary', hex: '#6B6D68', role: 'Secondary metadata and captions' },
  { token: '--color-accent-primary', hex: '#3459B7', role: 'Primary interactive accent' },
  { token: '--color-status-completed', hex: '#397354', role: 'Completed status' },
  { token: '--color-status-pending', hex: '#996515', role: 'Pending or next-phase status' },
  { token: '--color-status-overdue', hex: '#B2473E', role: 'Overdue deadlines and errors' },
  { token: '--color-border', hex: '#E5E5E0', role: 'Structural hairline borders' },
];

interface TokenValueSwatchProps {
  readonly token: string;
  readonly hex: string;
}

function TokenValueSwatch({ token, hex }: TokenValueSwatchProps) {
  return (
    <span className="text-text-primary inline-flex shrink-0 items-center gap-1.5 font-mono text-xs whitespace-nowrap">
      <span
        className="border-border-strong inline-block h-3.5 w-3.5 shrink-0 rounded-[2px] border"
        style={{ backgroundColor: `var(${token})` }}
        aria-hidden="true"
      />
      {hex}
    </span>
  );
}

export function App() {
  const { appName, appEnv } = getClientEnv();
  const [activeNavId, setActiveNavId] = useState<string>('all');

  const showChecks = activeNavId === 'all' || activeNavId === 'checks';
  const showTypography = activeNavId === 'all' || activeNavId === 'typography';
  const showTokens = activeNavId === 'all' || activeNavId === 'tokens';

  return (
    <WorkspaceShell
      appName={appName}
      environment={appEnv}
      navItems={NAV_ITEMS}
      activeNavId={activeNavId}
      onSelectNav={setActiveNavId}
    >
      <header className="border-border border-b pb-5">
        <p className="text-text-secondary font-mono text-xs">
          PHASE 0 · ARCHITECTURE &amp; DESIGN GOVERNANCE
        </p>
        <h1 className="text-text-primary mt-1.5 font-serif text-2xl font-semibold tracking-tight sm:text-[28px]">
          Forma Workspace Foundation
        </h1>
        <p className="text-text-secondary mt-2 max-w-2xl text-sm leading-relaxed">
          Minimal application shell verifying TypeScript strict mode, Tailwind CSS utility mapping,
          local typography, responsive layout boundaries, and design token contrast before Phase 1
          design system and navigation modules begin.
        </p>
      </header>

      <div className="mt-6 space-y-8">
        {showChecks ? (
          <section aria-labelledby="checks-heading">
            <div className="mb-3 flex items-baseline justify-between gap-4">
              <h2 id="checks-heading" className="text-text-primary text-sm font-semibold">
                Phase 0 Verification
              </h2>
              <span className="text-text-secondary font-mono text-xs">
                {FOUNDATION_CHECKS.filter((item) => item.status === 'completed').length}/
                {FOUNDATION_CHECKS.length} items ready
              </span>
            </div>

            <div className="border-border bg-bg-surface overflow-hidden rounded-[var(--radius-md)] border">
              <ul className="divide-border divide-y">
                {FOUNDATION_CHECKS.map((check) => (
                  <li
                    key={check.id}
                    className="flex flex-col gap-1.5 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                  >
                    <div className="min-w-0">
                      <p className="text-text-primary text-sm font-medium">{check.label}</p>
                      <p className="text-text-secondary text-xs">{check.detail}</p>
                    </div>
                    <StatusIndicator status={check.status} />
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ) : null}

        {showTypography ? (
          <section aria-labelledby="typography-heading">
            <div className="mb-3">
              <h2 id="typography-heading" className="text-text-primary text-sm font-semibold">
                Configured Typography
              </h2>
            </div>

            <div className="border-border bg-bg-surface overflow-hidden rounded-[var(--radius-md)] border">
              <ul className="divide-border divide-y">
                {TYPOGRAPHY_SAMPLES.map((sample) => (
                  <li key={sample.id} className="px-4 py-3.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-text-secondary text-xs font-medium">
                        {sample.label}
                      </span>
                      <code className="text-text-secondary font-mono text-xs">
                        {sample.familyVariable}
                      </code>
                    </div>
                    <p
                      className={cn(
                        'text-text-primary mt-1.5 text-base leading-relaxed',
                        sample.roleClass,
                      )}
                    >
                      {sample.sampleText}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ) : null}

        {showTokens ? (
          <section aria-labelledby="tokens-heading">
            <div className="mb-3 flex items-baseline justify-between gap-4">
              <h2 id="tokens-heading" className="text-text-primary text-sm font-semibold">
                Light Theme Tokens
              </h2>
              <code className="text-text-secondary font-mono text-xs">src/styles/tokens.css</code>
            </div>

            {/* Mobile stacked token list */}
            <div className="border-border bg-bg-surface overflow-hidden rounded-[var(--radius-md)] border sm:hidden">
              <ul className="divide-border divide-y">
                {DESIGN_TOKENS.map((entry) => (
                  <li key={entry.token} className="px-4 py-3">
                    <div className="flex items-center justify-between gap-3">
                      <code className="text-text-primary min-w-0 font-mono text-xs break-all">
                        {entry.token}
                      </code>
                      <TokenValueSwatch token={entry.token} hex={entry.hex} />
                    </div>
                    <p className="text-text-secondary mt-1 text-xs">{entry.role}</p>
                  </li>
                ))}
              </ul>
            </div>

            {/* Tablet & desktop token table */}
            <div className="border-border bg-bg-surface hidden overflow-x-auto rounded-[var(--radius-md)] border sm:block">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-border bg-bg-sidebar text-text-secondary border-b text-xs font-medium">
                    <th scope="col" className="px-4 py-2.5">
                      Token
                    </th>
                    <th scope="col" className="px-4 py-2.5">
                      Value
                    </th>
                    <th scope="col" className="px-4 py-2.5">
                      Role
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-border divide-y">
                  {DESIGN_TOKENS.map((entry) => (
                    <tr key={entry.token}>
                      <td className="text-text-primary px-4 py-2.5 font-mono text-xs whitespace-nowrap">
                        {entry.token}
                      </td>
                      <td className="px-4 py-2.5 whitespace-nowrap">
                        <TokenValueSwatch token={entry.token} hex={entry.hex} />
                      </td>
                      <td className="text-text-secondary px-4 py-2.5 text-xs">{entry.role}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : null}
      </div>
    </WorkspaceShell>
  );
}
export default App;
