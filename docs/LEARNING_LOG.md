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
