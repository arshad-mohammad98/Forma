# Learning Log — Forma

A running engineering journal documenting technologies, tooling patterns, and architectural trade-offs introduced in each phase.

---

## Phase 0 — Project Foundation, Tooling & Architecture (2026-12-27)

### Technologies Introduced

1. **Vite (`vite` 8.x + `@vitejs/plugin-react`)**
   - Learned how native ES modules power near-instant dev server startup and Hot Module Replacement (HMR) without bundling the entire dependency graph on every edit, contrasting with Next.js full-stack SSR/RSC routing.
   - Configured `@/*` path resolution in `vite.config.ts` alongside `tsconfig.app.json`.

2. **TypeScript Strict Mode (`typescript` ~6.0.3)**
   - Enabled `strict`, `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`, `noUncheckedIndexedAccess`, and `erasableSyntaxOnly`.
   - Practiced checking peer-dependency ranges before picking versions: `typescript-eslint` 8.77.0 requires `typescript >=4.8.4 <6.1.0`, so `~6.0.3` was selected instead of `7.1.2`.

3. **Tailwind CSS v4 (`tailwindcss` + `@tailwindcss/vite`) & CSS Custom Properties**
   - Adopted Tailwind v4's CSS-first configuration (`@import 'tailwindcss';` + `@theme inline`) instead of a legacy JavaScript `tailwind.config.js`.
   - Separated visual values into semantic CSS custom properties (`src/styles/tokens.css`) so colours, fonts, and radii have one source of truth.

4. **Locally Hosted Variable Fonts (`@fontsource-variable/*`)**
   - Bundled `Geist Variable`, `Source Serif 4 Variable`, and `JetBrains Mono Variable` locally via npm so the app makes zero external font CDN calls, improves privacy, and stays typography-ready for future offline PWA usage.

5. **ESLint 10 Flat Config & Prettier 3**
   - Configured `eslint.config.js` (code correctness, TypeScript checks, React Hooks rules, React Refresh) paired with `eslint-config-prettier` so ESLint and Prettier never fight over formatting.
   - Configured Prettier with `prettier-plugin-tailwindcss` for consistent Tailwind class ordering.

6. **Vitest 5 & React Testing Library (`jsdom`)**
   - Configured `vitest.config.ts` merging `vite.config.ts` with `jsdom` environment and `@testing-library/jest-dom/vitest` matchers, running non-interactively via `vitest run`.

7. **System & Database Architecture Foundations**
   - Designed normalized PostgreSQL entity boundaries separating physical `files` from logical `resources`, `resource_locations`, and `goal_resources` so files attach to multiple folders and goals without blob duplication.
   - Consolidated reading and video progress into `resource_progress` and designed DAG cycle-prevention and RLS ownership strategies ahead of Phase 2 database implementation.

---

## Phase 0.5 — Foundation Verification & Roadmap Alignment (2026-12-27)

- Verified remote synchronization (`origin/main`) and audited all transitive `engines.node` requirements in `package-lock.json` against Node `v22.16.0` and official Node.js LTS timelines.
- Expanded `docs/DEVELOPMENT_ROADMAP.md` to the full 21-phase sequence (Phases 0–20) and aligned cross-document phase references across `docs/`, `.env.example`, and the Phase 0 verification shell.

---

## Phase 1A — Visual Identity and Application Layout (2026-12-28)

### Technologies & Patterns Introduced

1. **React Router (`react-router` 7.18.8)**
   - Configured declarative nested routes (`BrowserRouter`, `Routes`, `Route`, `Outlet`) so the persistent `AppShell` mounts once while child route pages swap cleanly and browser Back/Forward history works natively.
   - Separated `<AppRoutes />` from `<BrowserRouter>` so Vitest component tests can wrap `<AppRoutes />` in `<MemoryRouter>` cleanly.

2. **Original Geometric SVG Mark & Adaptive Favicon (`FormaMark`, `public/favicon.svg`)**
   - Built a two-path geometric folded-paper `F` silhouette on a `24x24` coordinate grid using negative space instead of shadows, gradients, or rounded-square frames, paired with `prefers-color-scheme: dark` adaptation inside `public/favicon.svg`.

3. **Persistent Desktop & Independent Mobile Layout Architecture**
   - Implemented an expandable/collapsible desktop sidebar (`240px` / `64px`) backed by a safe `localStorage` hook (`useLocalStorageBoolean`), paired with a separate mobile sticky header, `5`-slot fixed bottom bar (`Home`, `Inbox`, `Library`, `Folders`, `More`), and accessible modal `MobileDrawer`.
   - Built `NavigationSearch` (`Ctrl + K` / `Cmd + K`) using accessible `role="dialog"` / `role="combobox"` semantics, `Escape` closing, and explicit `ref`-based focus restoration.

---

## Phase 1B — Product Design Refinement, Components & Interaction System (2026-12-28)

### Technologies & Patterns Introduced

1. **Reusable UI Primitive Library (`src/components/ui/`)**
   - Implemented accessible native-HTML-first primitives: `Button`, `TextField`, `Textarea`, `Checkbox` (with `indeterminate` DOM sync), `LinearProgress` (`role="progressbar"`), `Dialog`, `Sheet`, `Toast` (`aria-live`), `Skeleton`, `EmptyState`, and `ErrorState`.
   - Built a shared `useModalOverlay` hook managing an active overlay stack so only the topmost dialog/sheet handles `Escape`, alongside `Tab`/`Shift+Tab` focus trapping, body scroll locking, and focus restoration.

2. **React Error Boundary (`src/components/shared/ErrorBoundary.tsx`)**
   - Implemented a route-aware class `ErrorBoundary` wrapping `Outlet` so unexpected view rendering failures remain contained inside the workspace shell with clean recovery actions and zero raw stack traces in UI.

3. **Real Local Navigation History, Pinned Destinations & Search Ranking**
   - Added `src/lib/storage.ts` (corrupted-JSON safe wrappers + account-scoped key builders), `useNavigationHistory` (deduplicated, ordered, capped at 5 eligible routes), `usePinnedDestinations`, and multi-tier `rankWorkspaceRoutes` for predictable `Ctrl + K` command-palette ranking.
   - Replaced Phase 1A placeholder documentation on `HomePage` with a time-aware greeting (`Good morning` / `Good afternoon` / `Good evening`), local date, quick shortcuts, real recent visits, and pinned routes.

---

## Phase 1C — Visual Refinement, Accessibility & Production Audit (2026-12-28)

### Technologies & Patterns Introduced

1. **Unified Personalised Quick Access & Non-Destructive `localStorage` Migration**
   - Consolidated `Quick access` and `Pinned` into a single editable shortcut collection (`forma.quick-access.<scope>`) supporting add, remove, reorder, and `Restore defaults`.
   - Added automatic one-time migration from Phase 1B `forma.pinned-routes.<scope>` while distinguishing a new user (`customized: false`) from an intentionally cleared state (`customized: true, routeIds: []`).

2. **Contextual Zero-Shift Actions & Borderless Lists**
   - Replaced permanent row pin icons on `HomePage` with contextual desktop hover/focus-within controls inside a fixed-width slot (`w-9`) to prevent layout shifts, paired with an accessible Dialog/Bottom Sheet editor for mobile and keyboard users.
   - Styled `Recently visited` as a borderless divider-separated list directly on `#FCFCFA` to avoid card fatigue.

3. **WCAG 2.2 AA Accessibility & Production Bundle Verification**
   - Installed `axe-core` (`devDependency`) and verified automated accessibility scans across desktop, mobile, and dialog overlays alongside `200%` zoom, `320px` reflow, and `vite preview` production verification (`/__preview` excluded and returning `Page not found` in production).
   - Documented authentication, RLS, storage, and account-scoping prerequisites in `docs/PHASE_2_READINESS.md`.

---

## Phase 2A — Local Backend Infrastructure & Supabase CLI (2026-12-28)

### Technologies & Concepts Introduced

1. **Docker Images, Containers, Volumes & Isolated Networks**
   - Adopted a local-first Docker architecture (`forma-local`) where Supabase services (Postgres 17, PostgREST, GoTrue Auth, Storage, Realtime, Studio, Mailpit) run inside reproducible containers wired over a project-isolated bridge network with persistent volumes rather than polluting the Windows host OS.

2. **Project-Local Supabase CLI (`supabase` `devDependency`)**
   - Installed `supabase` locally in `devDependencies` (not globally) and initialized `supabase/config.jsonc`, `supabase/migrations/`, `supabase/tests/`, and `supabase/seed.sql` using `npx supabase init`, keeping port mappings bound to `127.0.0.1` without touching any unrelated project.

3. **Client-Safe vs. Server-Only Keys & Environment Separation**
   - Configured `.env.example` with `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` (with compatibility notes for `VITE_SUPABASE_ANON_KEY`), strictly segregating client-safe keys from secret keys (`SUPABASE_SECRET_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, DB credentials) and separating local Docker development from a future single cloud production project.

4. **Developer Experience & Safety Documentation**
   - Added `db:start`, `db:stop`, and `db:status` scripts in `package.json`, created `docs/LOCAL_DEVELOPMENT.md`, and updated `docs/PHASE_2_READINESS.md` and `docs/ARCHITECTURE.md`.
