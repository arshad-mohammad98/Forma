# AGENTS.md — Forma Coding Agent Instructions

This file defines mandatory rules for AI coding agents and contributors working in the **Forma** repository.

---

## 1. Required Reading Before Coding

Before implementing UI components, layouts, database queries, storage flows, or new features, read:

1. [DESIGN_GUIDELINES.md](./DESIGN_GUIDELINES.md) — permanent visual identity, tokens, typography, forbidden patterns, indicator rules, and layout standards.
2. [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) — frontend structure, state management boundaries, routing, and phase boundaries.
3. [docs/PRODUCT_REQUIREMENTS.md](./docs/PRODUCT_REQUIREMENTS.md) — module specifications and clear distinction between implemented and planned features.
4. [docs/DATABASE_DESIGN.md](./docs/DATABASE_DESIGN.md) — normalized PostgreSQL schema, ownership, RLS, offline sync IDs, and hierarchy rules.
5. [docs/STORAGE_STRATEGY.md](./docs/STORAGE_STRATEGY.md) and [docs/SECURITY_AND_PRIVACY.md](./docs/SECURITY_AND_PRIVACY.md) — hybrid zero-cost storage, private buckets, and data ownership rules.
6. [docs/DEVELOPMENT_ROADMAP.md](./docs/DEVELOPMENT_ROADMAP.md) — current phase scope and acceptance criteria.

---

## 2. Scope & Phase Discipline

- **Stay within the current phase.** Do not implement future-phase modules prematurely or add speculative placeholder pages, fake analytics, or hardcoded demo data.
- **Zero-rupee operating budget:** Never introduce mandatory paid APIs, paid SaaS dependencies, or hidden tracking/telemetry.
- **No hardcoded domains or user content:** Support dynamic user-created learning areas, spaces, folders, tags, and goals without modifying source code.
- **Core utility without AI:** All core features must work deterministically without requiring AI or external LLM APIs.

---

## 3. UI & Design Enforcement

- Follow [DESIGN_GUIDELINES.md](./DESIGN_GUIDELINES.md) strictly on every screen and component.
- Use CSS custom properties (design tokens) defined in `src/styles/tokens.css` rather than scattering raw hex values across components.
- Never add purple/blue AI gradients, glassmorphism, neon glows, decorative sparkles, random emojis, fake counters, or card-wrapped grids where lists/tables belong.
- Use locally hosted fonts (`Geist`, `Source Serif 4`, `JetBrains Mono`) — do not add third-party font CDN links.
- Design mobile and touch interactions intentionally (`>= 44px` tap targets), test keyboard accessibility, and honour `prefers-reduced-motion`.

---

## 4. Code Quality & Architecture Rules

- **Clarity over cleverness:** Write clean, readable code that a CS student can follow and maintain.
- **Strict TypeScript:** Never suppress TypeScript errors (`@ts-ignore`, `@ts-expect-error`) or use `any` without a concrete, documented justification.
- **Small, cohesive files:** Keep components and utilities focused; compose small building blocks instead of building over-engineered abstractions.
- **No duplicated logic:** Reuse shared helpers, hooks, and UI primitives in `src/components/ui/` and `src/utils/`.
- **Minimal dependencies:** Do not install new npm packages unless required by the active phase and compatible with existing React/TypeScript/Vite versions.
- **Preserve existing documentation and comments** unless directly superseded by a code change.

---

## 5. Security, Git & Environment Rules

- Never commit `.env`, API keys, service-role keys, or personal credentials.
- Never perform destructive Git commands or automatically commit/push unless explicitly instructed by the user.
- Update [docs/LEARNING_LOG.md](./docs/LEARNING_LOG.md) whenever new tools, architectural patterns, or libraries are introduced in a phase.

---

## 6. Required Verification Before Completing Any Task

Run the project checks inside the repository root and confirm they pass without warnings or errors:

```bash
npm run lint
npm run format:check
npm run typecheck
npm run test
npm run build
```

Do not claim a check passed unless you ran it after your final edit and observed the passing output.
