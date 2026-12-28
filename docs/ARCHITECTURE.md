# System Architecture — Forma

**Status:** Phase 1C Frontend Foundation Complete & Phase 2A Local CLI Initialised; Phases 2B–20 Planned  
**Hosting & Runtime Budget:** ₹0 / month (Local Docker + Supabase CLI for Dev -> Static SPA on Cloudflare Pages + Single Forma Supabase Free-Tier Project for Prod + User Google Drive)

---

## 1. Architectural Overview

Forma is structured as a client-heavy, modular Single-Page Application (SPA) backed by Supabase (PostgreSQL, Auth, Private Storage) and optional user-owned Google Drive storage.

```text
+-------------------------------------------------------------------+
|                        Browser / PWA Client                       |
|  React 19 + TypeScript (Strict) + Vite 8 + Tailwind CSS v4        |
|                                                                   |
|  App Shell & Features   |  Local Cache / Offline (Later Phases)   |
|  - CSS Token System     |  - IndexedDB / Dexie.js (offline queue) |
|  - Modular Features     |  - Web Workers (Tesseract OCR, OpenCV)  |
|  - TanStack Query       |  - Service Worker (PWA assets)          |
+----------------------------+--------------------------------------+
                             | HTTPS / RLS-Scoped JWT
          +------------------+------------------+
          |                                     |
          v                                     v
+------------------------+            +-----------------------------+
|   Supabase Platform    |            |  User's Personal Storage    |
|  - Auth (JWT)          |            |  - Google Drive API         |
|  - PostgreSQL + RLS    |            |    (drive.file scope for    |
|  - Private Storage     |            |     large books/videos)     |
|    (signed URLs only)  |            +-----------------------------+
+------------------------+
```

Static assets deploy to **Cloudflare Pages** (unlimited bandwidth on the free tier). **Cloudflare Workers** are excluded unless a narrow stateless task later genuinely requires a server boundary that PostgreSQL RLS and Supabase Edge/Auth cannot satisfy cleanly.

---

## 2. Technology Stack & Compatibility Decisions

### 2.1 Installed in Phase 0

| Package Group                             | Version Strategy             | Role                                                           | Compatibility Decision                                                                                                                                                  |
| ----------------------------------------- | ---------------------------- | -------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `react`, `react-dom`                      | `^19.3.1`                    | UI runtime                                                     | Verified compatible with `@testing-library/react@16.3.3`, `lucide-react@1.96.0`, `react-router@7.18.8`, and planned libraries (`@tiptap/react@3`, `@xyflow/react`).     |
| `react-router`                            | `^7.18.8`                    | Client-side routing                                            | Installed in Phase 1A; supports React 19 nested `Outlet` layouts and declarative route matching.                                                                        |
| `vite`, `@vitejs/plugin-react`            | `^8.4.6`, `^6.4.0`           | Dev server & bundler                                           | Native ESM dev server with fast HMR; plugin v6 matches Vite 8.                                                                                                          |
| `typescript`                              | `~6.0.3`                     | Static type checker                                            | **Pinned below 6.1** instead of `7.1.2` because `typescript-eslint@8.77.0` requires `typescript >=4.8.4 <6.1.0`. Enables strict checking with clean ESLint integration. |
| `tailwindcss`, `@tailwindcss/vite`        | `^4.3.5`                     | Utility CSS engine                                             | Tailwind v4 integrates directly as a Vite plugin and maps `@theme` tokens cleanly to CSS custom properties in `src/styles/tokens.css`.                                  |
| `@fontsource-variable/*`                  | `^6.0.1`                     | Local typography (`Geist`, `Source Serif 4`, `JetBrains Mono`) | Bundles WOFF2 font assets locally so zero external Google Fonts requests occur (better privacy, deterministic offline support).                                         |
| `lucide-react`                            | `^1.96.0`                    | Monochrome iconography                                         | Tree-shakeable SVG icons matching restrained indicator rules.                                                                                                           |
| `vitest`, `jsdom`, `@testing-library/*`   | `Vitest 5.1.x`, `RTL 16.3.x` | Unit & component testing                                       | Vitest v5 supports Vite 8; `@testing-library/jest-dom@8.0.0` targets Vitest 5 cleanly.                                                                                  |
| `eslint`, `typescript-eslint`, `prettier` | `ESLint 10`, `Prettier 3.10` | Linting & formatting                                           | Flat config (`eslint.config.js`) + `eslint-config-prettier` prevents lint/format rule conflicts.                                                                        |

### 2.2 Added in Phase 2A & Deferred to Subsequent Phases

- **Phase 2A (Installed):** `supabase` (`^3.8.0` `devDependency`) — project-local CLI driving local PostgreSQL 17, Auth, Storage, Mailpit, and Studio inside isolated Docker containers (`project_id: "forma-local"`, configured in `supabase/config.jsonc`).
- **Phase 2B+ (Next):** `@supabase/supabase-js`, `zod` (frontend Supabase client, typed queries, Auth flows, and initial PostgreSQL schema migrations).
- **Phase 3–4:** `@tanstack/react-query`, `react-hook-form`, `@hookform/resolvers`, `dnd-kit`
- **Phase 5:** `pdf-lib`, `tesseract.js`, lazy-loaded `opencv.js`
- **Phase 8:** `pdfjs-dist`
- **Phase 9:** `@tiptap/react`, KaTeX
- **Phase 10:** `@xyflow/react`
- **Phase 13–14:** `ts-fsrs` (or FSRS scheduler), `recharts`
- **Phase 16–17:** `dexie`, `vite-plugin-pwa`, Playwright E2E suite

---

## 3. Source Directory Structure

Feature-based organization keeps UI primitives generic while encapsulating domain logic by module:

```text
src/
  app/          # Application root component, providers, and future router wiring
  components/
    ui/         # Reusable, domain-agnostic primitives (e.g., Button, StatusTag)
    layout/     # Structural shell components (Header, navigation rail, containers)
    shared/     # Cross-feature composition components (created when needed)
  features/     # Domain modules added incrementally across Phases 1-20
  hooks/        # Shared reusable React hooks
  lib/          # External client adapters (Supabase, logger/config validation)
  pages/        # Route-level page components rendered inside AppShell Outlet
  styles/       # CSS custom properties (tokens.css) and global Tailwind setup (index.css)
  types/        # Shared TypeScript interfaces and domain contracts
  utils/        # Pure helper functions (formatting, validation, class merging)
  test/         # Vitest setup and shared testing helpers
```

Empty directories are intentionally omitted until their corresponding phase introduces concrete modules.

---

## 4. State Management Boundaries (Planned)

1. **Server / Remote State (`TanStack Query`):** All PostgreSQL-backed resources, goals, folders, spaces, flashcards, and study logs live in Query caches keyed by entity and filter, avoiding duplicated Redux-style stores.
2. **Form State (`React Hook Form` + `Zod`):** Local to form components with shared schema validation.
3. **Ephemeral Global UI State (`Zustand` only where warranted):** Reserved for state spanning distant routes—specifically active Focus Timer ticking state, `Ctrl + K` search palette state, and offline upload queue status.
4. **Offline Persistence (`IndexedDB` via `Dexie.js`):** Outbox mutations and cached blobs live in IndexedDB in the offline phase rather than stuffing serialized data into `localStorage`.

---

## 5. Performance & Bundle Discipline (Camera, Scanner & Study Readers)

- Heavy browser modules (`OpenCV.js` WASM, `Tesseract.js` OCR workers, `PDF-lib`, `PDF.js`, `React Flow`, `Tiptap`) must be loaded via dynamic `import()` and `React.lazy()` only when the user opens the Scanner, Roadmap, Note editor, or PDF workspace.
- Computer vision preprocessing and OCR run off the main UI thread inside dedicated **Web Workers** so mobile scrolling and camera previews stay responsive.
- Camera capture uses `MediaDevices.getUserMedia` (preferring `facingMode: { ideal: "environment" }`) with an `<input type="file" accept="image/*" capture="environment">` fallback when live streams are unsupported or permissions are restricted.
