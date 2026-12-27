# Development Roadmap — Forma

This roadmap breaks Forma into incremental, verifiable phases so every module builds on real persisted data without placeholder statistics or bloated abstractions.

---

## Phase 0 — Project Foundation, Architecture & Design Governance (**Current — Complete**)

**Scope:**

- Repository setup with React, TypeScript strict mode, Vite, Tailwind CSS, ESLint, Prettier, Vitest, and React Testing Library.
- Permanent `DESIGN_GUIDELINES.md`, `AGENTS.md`, and complete architecture/database/storage/security documentation.
- CSS variable design tokens and locally hosted typography (`Geist`, `Source Serif 4`, `JetBrains Mono`).
- Minimal responsive verification shell confirming rendering, styling, accessibility, and test/build tooling.

**Acceptance Criteria:**

- `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm run test`, and `npm run build` all pass cleanly.
- No default Vite boilerplate remains; no Phase 1+ modules or fake statistics are implemented prematurely.
- Zero runtime errors in browser verification across desktop and mobile viewports.

---

## Phase 1 — Authentication, App Shell, Settings & Learning Spaces

**Modules:** Auth foundation, Profile & Settings, **Module 03 (Learning Spaces)**  
**New Dependencies (Planned):** `@supabase/supabase-js`, `react-router`, `@tanstack/react-query`, `react-hook-form`, `zod`, `@hookform/resolvers`

**Scope:**

- Initial PostgreSQL migrations (`profiles`, `user_settings`, `learning_spaces`, `topics`) with strict RLS enabled.
- Private email/password authentication and protected workspace routes.
- Responsive navigation shell: desktop collapsible sidebar + mobile drawer/bottom navigation.
- User settings (timezone, daily study target, storage warning threshold) and initial workspace JSON export.
- Unlimited Learning Spaces & nested Topics CRUD, custom icons, archive/restore.

**Acceptance Criteria:**

- Unauthenticated users cannot query or mutate workspace data (verified via RLS tests).
- Users can create, nest, archive, and restore arbitrary custom learning spaces without source-code edits.
- Mobile and desktop navigation meet touch-target (`>= 44px`) and keyboard-focus guidelines.

---

## Phase 2 — Folders, Private File Storage, Camera & Document Scanner

**Modules:** **Module 04 (Folders & File Management)**, **Module 05 (Camera & Document Scanner)**  
**New Dependencies (Planned):** `dnd-kit`, `pdf-lib`, `tesseract.js`, lazy-loaded `opencv.js` (or `@techstark/opencv-js`)

**Scope:**

- Folder hierarchy (`folders`, `files`, `resource_locations`, `resource_attachments`) with Postgres cycle prevention.
- Private Supabase Storage bucket (`forma-user-files`), upload validation, ephemeral signed URLs, list/grid views, breadcrumbs, multi-select, pin/favourite, soft delete/restore, and storage quota meter.
- Contextual folder **Add** menu (`Take Photo`, `Scan Document`, `Upload Files`, `Choose from Gallery`, `Add Link`, `Create Note`, `New Folder`; `Add from Google Drive` wired in Phase 7).
- Mobile-first **Take Photo** flow: `getUserMedia` live rear camera, front/rear switch, native file input fallback, Canvas compression & EXIF orientation fix, immediate preview, consecutive capture, retryable upload straight into the active folder with zero mandatory forms.
- **Document Scanner:** lazy-loaded edge detection, manual crop, perspective correction, rotation, brightness/contrast/B&W filters, multi-page reorder, `PDF-lib` assembly, Web Worker `Tesseract.js` OCR, optional original preservation.

**Acceptance Criteria:**

- Opening a folder on mobile, capturing photos, and retrying a failed upload saves cleanly into that folder without naming prompts.
- Circular folder moves are blocked at both UI and PostgreSQL trigger levels.
- Heavy OCR/CV bundles are code-split and never downloaded during normal workspace browsing.

---

## Phase 3 — Learning Inbox, Universal Resource Library, Global Search & Core Dashboard

**Modules:** **Module 02 (Learning Inbox)**, **Module 06 (Universal Resource Library)**, **Module 15 (Global Search)**, **Module 01 (Dashboard — Part 1)**  
**New Dependencies (Planned):** None or lightweight URL/metadata helpers as needed

**Scope:**

- Instant Inbox capture (text, links, files, images, voice-to-text where supported), duplicate detection via `content_hash`, snooze/remind-me-later, bulk import, and conversion into resources/tasks/goals.
- Universal Resource Library supporting all 15 resource types, tags, ratings, favourites, archive/restore, resource relationships, and multi-folder placement.
- `Ctrl + K` global command palette backed by PostgreSQL `tsvector` GIN full-text search across resources, folders, topics, tags, and OCR text.
- Core Dashboard showing real personal greeting, quick capture, continue learning, and recently accessed resources.

**Acceptance Criteria:**

- Capturing an uncategorized thought or YouTube link takes <= 2 interactions and surfaces duplicate warnings accurately.
- `Ctrl + K` locates text extracted from scanned handwritten/printed PDFs.

---

## Phase 4 — Goal Management, Roadmap Builder & Rich Notes

**Modules:** **Module 07 (Goal Management)**, **Module 08 (Roadmap Builder)**, **Module 10 (Notes)**, **Module 01 (Dashboard — Part 2)**  
**New Dependencies (Planned):** `@xyflow/react`, `@tiptap/react`, `@tiptap/starter-kit`, KaTeX / Tiptap math & code extensions

**Scope:**

- Goals, milestones, subgoals, recurring tasks (`RRULE`), prerequisite dependencies, progress calculation, pause/resume, Someday list, forgotten-goal detection, and multi-goal resource attachment (`goal_resources`) without file duplication.
- Interactive node-based Roadmap Builder (`React Flow`) with checklist & timeline views, templates, and DAG cycle prevention.
- Tiptap rich-text/Markdown editor with tables, code blocks, math equations, checkboxes, autosave, `[[internal links]]`, backlinks, version snapshots, and Markdown export.
- Dashboard expanded with active goals, upcoming deadlines, and forgotten-goal reminders.

**Acceptance Criteria:**

- Attaching one file to 3 goals creates 1 `files` row and 3 `goal_resources` links.
- Roadmap DAG validation rejects circular prerequisite edges.
- Notes export cleanly to standard `.md` files and restore from saved version snapshots.

---

## Phase 5 — Study Workspace, Learning Planner & Focus Mode

**Modules:** **Module 09 (Study Workspace)**, **Module 11 (Learning Planner)**, **Module 12 (Focus Mode)**, **Module 01 (Dashboard — Part 3)**  
**New Dependencies (Planned):** `pdfjs-dist`

**Scope:**

- Side-by-side Study Workspace: `PDF.js` reader (zoom, text search, highlights, annotations, bookmarks, resume page) and YouTube IFrame player (timestamp notes, moment bookmarks, resume timestamp, external fallback).
- Daily/weekly/monthly Learning Planner with available study hours, priority/deadline-aware deterministic scheduling suggestions, drag-and-drop rescheduling, reminders, and `.ics` calendar export.
- Focus Mode (Pomodoro, custom timer, stopwatch, break alerts, session notes, reflection) logging to `study_sessions`.
- Dashboard expanded with Today's Learning Plan and Weekly Study Activity.

**Acceptance Criteria:**

- Closing a PDF or YouTube study session and reopening it resumes exact page/second progress.
- All scheduling recommendations work deterministically with zero external AI calls.

---

## Phase 6 — Spaced Repetition Revision & Learning Analytics

**Modules:** **Module 13 (Revision)**, **Module 14 (Analytics)**, **Module 01 (Dashboard — Complete)**  
**New Dependencies (Planned):** `recharts`, `ts-fsrs` (or clean FSRS scheduling module)

**Scope:**

- Flashcard decks linked to spaces/topics/notes/resources, daily review queue, confidence ratings, weak-topic detection, review history, and FSRS adaptive spaced repetition.
- Real Analytics views: study hours, activity heatmap, weekly/monthly trends, subject distribution, goal/resource completion rates, estimated vs. actual study time, backlog, and annual learning summary.
- Dashboard completed with Pending Revisions and activity-derived Personal Learning Insights.

**Acceptance Criteria:**

- Every chart and metric computes directly from persisted `study_sessions`, `review_history`, `goals`, and `resource_progress` rows.
- FSRS scheduling intervals update deterministically and persist review logs cleanly.

---

## Phase 7 — PWA, Offline Synchronisation, Google Drive & Optional Local AI

**Modules:** **Module 16 (Advanced Features)**  
**New Dependencies (Planned):** `dexie`, `vite-plugin-pwa`, Workbox, Google Identity/Drive REST client, Playwright E2E suite (or introduced earlier for regression coverage)

**Scope:**

- Installable PWA manifest and Service Worker asset caching.
- Full IndexedDB (`Dexie.js`) offline capture (notes, inbox, camera queue) and conflict-safe outbox synchronization using `client_updated_at` and `sync_version`.
- Google Drive API (`drive.file` scope) integration for storing and linking large books/videos inside folders without exhausting Supabase free-tier storage.
- Knowledge graph explorer, personal syllabus builder, learning journal, forgotten-resource resurfacing, full ZIP backup/restore, and optional browser extension capture.
- Strictly opt-in local AI bridge (Ollama + local/pgvector embeddings for semantic search and personal RAG) that leaves 100% of core workflows operational when disabled.

**Acceptance Criteria:**

- Capturing photos or notes offline queues safely in IndexedDB and syncs automatically upon reconnect without duplicate rows.
- Disabling AI integrations preserves full functionality of Modules 01–15.
