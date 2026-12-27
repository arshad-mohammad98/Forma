# Development Roadmap — Forma

This roadmap defines the 21-phase build sequence for Forma (Phases 0 through 20). Each phase builds incrementally on verified data and existing architecture without placeholder metrics or premature abstractions.

---

## Phase 0 — Foundation and architecture (**Current — Complete**)

**Scope:**

- Initialize React, TypeScript strict mode, Vite, Tailwind CSS, ESLint, Prettier, Vitest, and React Testing Library inside the repository.
- Establish `DESIGN_GUIDELINES.md`, `AGENTS.md`, and architecture, product, database, security, storage, and learning log documentation.
- Configure CSS variable design tokens and locally hosted typography (`Geist`, `Source Serif 4`, `JetBrains Mono`).
- Ship a minimal responsive foundation shell confirming rendering, styling, accessibility, and automated checks.

**Acceptance Criteria:**

- `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm run test`, and `npm run build` all pass cleanly.
- No default Vite boilerplate or Phase 1+ product features are included prematurely.

---

## Phase 1 — Visual identity, design system and navigation

**Scope:**

- Refine the Forma token architecture, typography scale, spacing primitives, and accessible UI components in `src/components/ui/` (`Button`, `Input`, `Checkbox`, `LinearProgress`, `Skeleton`, `Toast`, `Modal`/`Sheet`).
- Introduce `react-router` route scaffolding and build the persistent responsive navigation shell (collapsible desktop rail, tablet adaptation, independent mobile header + drawer/bottom navigation, `44px` touch targets, `Escape`/keyboard support).
- Build consistent empty-state and error-boundary patterns strictly compliant with `DESIGN_GUIDELINES.md`.

**Planned Dependencies:** `react-router`

**Acceptance Criteria:**

- All base UI primitives meet WCAG 2.1 AA contrast and keyboard navigation requirements.
- Desktop (`>= 1024px`), tablet (`768px`), and mobile (`360px–390px`) layouts transition cleanly with zero horizontal overflow.

---

## Phase 2 — Authentication and database

**Scope:**

- Apply initial PostgreSQL schema migrations (`profiles`, `user_settings`) with Row-Level Security (`auth.uid() = user_id`), UTC `timestamptz` handling, and soft-delete conventions.
- Integrate Supabase Auth (private account signup, login, sign-out, session persistence, protected workspace routes).
- Implement User Settings (timezone, daily study target, storage threshold) and initial workspace JSON data export.

**Planned Dependencies:** `@supabase/supabase-js`, `zod`

**Acceptance Criteria:**

- Unauthenticated requests cannot read or write any user rows (verified via RLS tests).
- No service-role key or sensitive credentials exist in client bundles or `localStorage`.

---

## Phase 3 — Quick capture and learning inbox

**Modules:** **Module 02 (Learning Inbox)**  
**Planned Dependencies:** `@tanstack/react-query`, `react-hook-form`, `@hookform/resolvers`

**Scope:**

- Instant uncategorized text capture, pasted website/YouTube URL capture with metadata extraction, file/image/screenshot capture, and browser-supported voice-to-text input.
- Content-hash duplicate detection, "Remind me later" snoozing, bulk import, and conversion workflows into tasks, goals, notes, or library resources.

**Acceptance Criteria:**

- Capturing an idea requires no upfront category and completes in `<= 2` interactions.
- Duplicate URLs or text captures surface a clear non-destructive notice.

---

## Phase 4 — Folder and file management

**Modules:** **Module 04 (Folders and File Management)**  
**Planned Dependencies:** `dnd-kit`

**Scope:**

- Hierarchical `folders` and `files` tables (with PostgreSQL recursive cycle-prevention triggers) operating independently of learning goals.
- Private Supabase Storage bucket (`forma-user-files`) with client/server MIME & size validation, ephemeral signed URLs, and orphan cleanup tracking.
- List/grid views, breadcrumbs, pin/favourite, multi-select, drag-and-drop move, logical copy (`resource_locations`), preview/download, archive/soft-delete/restore, and storage consumption indicator.
- Contextual folder **Add** menu (`Take Photo`, `Scan Document`, `Upload Files`, `Choose from Gallery`, `Add Link`, `Create Note`, `New Folder`; `Add from Google Drive` enabled in Phase 15).

**Acceptance Criteria:**

- Circular folder moves are rejected at both UI and PostgreSQL trigger levels.
- Deleting or moving a resource reference across folders never duplicates or breaks underlying `files` records.

---

## Phase 5 — Camera and document scanner

**Modules:** **Module 05 (Camera and Document Scanner)**  
**Planned Dependencies:** `pdf-lib`, `tesseract.js`, lazy-loaded `opencv.js`

**Scope:**

- Mobile-first **Take Photo** workflow inside any active folder: `MediaDevices.getUserMedia` live rear camera, front/rear switch, native `<input capture="environment">` fallback, consecutive multi-shot capture, timestamped filenames, Canvas compression + EXIF orientation fix, immediate preview/retake/undo, retryable upload, and zero mandatory forms.
- Lazy-loaded **Document Scanner**: automatic boundary detection (`OpenCV.js`), manual corner crop, perspective correction, rotation, brightness/contrast & B&W modes, multi-page reorder, `PDF-lib` PDF assembly, Web Worker `Tesseract.js` OCR indexing into `document_pages`, and optional original preservation.

**Acceptance Criteria:**

- Opening a folder on mobile, capturing photos, and retrying failed uploads saves directly into that folder without naming prompts.
- Heavy vision/OCR libraries code-split dynamically and are never downloaded during normal navigation.

---

## Phase 6 — Learning spaces and goals

**Modules:** **Module 03 (Learning Spaces)**, **Module 07 (Goal Management)**

**Scope:**

- Unlimited dynamic `learning_spaces` and nested `topics` with custom names, icons, space-level views, archive, and restore.
- Short-term and long-term `goals`, `milestones`, subgoals, `goal_dependencies` (with DAG cycle prevention), priorities, recurring `tasks` (`RRULE`), progress calculation, estimated completion, pause/resume, Someday list, forgotten-goal detection, and proof-of-learning attachments.

**Acceptance Criteria:**

- Users can create arbitrary subjects without source-code edits.
- Goal dependencies reject cycles, and forgotten goals surface deterministically from `last_activity_at`.

---

## Phase 7 — Universal resource library

**Modules:** **Module 06 (Universal Resource Library)**, **Module 01 (Dashboard — Core)**

**Scope:**

- Unified `resources` library across all 15 supported resource types, `tags`, `resource_tags`, collections/locations, favourites, ratings, resource relationships, and multi-goal associations (`goal_resources`) without duplicating stored files.
- Initial real-data Dashboard with personal greeting, quick capture entry, continue learning, recently accessed resources, active goals, and forgotten-goal reminders.

**Acceptance Criteria:**

- Attaching one file to 3 different goals creates 1 `files` row and 3 `goal_resources` associations.
- Dashboard renders strictly persisted user data with zero hardcoded placeholder numbers.

---

## Phase 8 — PDF and video study workspace

**Modules:** **Module 09 (Study Workspace)**  
**Planned Dependencies:** `pdfjs-dist`

**Scope:**

- Side-by-side PDF Reader (`PDF.js`) with page navigation, zoom, text search, highlights, annotations, bookmarks, resume last page (`resource_progress`), and paired study notes.
- YouTube IFrame study player with resume timestamp, timestamped notes, important moment bookmarks, video progress tracking, and external playback fallback when embedding is disabled.

**Acceptance Criteria:**

- Reopening any PDF or video resumes the last saved page or playback timestamp accurately.

---

## Phase 9 — Notes and knowledge management

**Modules:** **Module 10 (Notes)**  
**Planned Dependencies:** `@tiptap/react`, `@tiptap/starter-kit`, KaTeX / code-block extensions

**Scope:**

- Tiptap rich-text editor with Markdown shortcuts, headings, lists, tables, embedded images, `JetBrains Mono` code blocks, mathematical equations, and task checkboxes.
- Reliable autosave, `[[internal links]]`, backlinks (`note_links`), version snapshots (`note_versions`), reusable templates, and `.md` export.

**Acceptance Criteria:**

- Notes export cleanly to standard Markdown and restore accurately from saved snapshots.

---

## Phase 10 — Interactive roadmaps

**Modules:** **Module 08 (Roadmap Builder)**  
**Planned Dependencies:** `@xyflow/react`

**Scope:**

- Interactive node-based learning canvas (`React Flow`) with drag-and-drop nodes, prerequisite DAG edges (`roadmap_edges` with cycle prevention), learning objectives, attached resources, estimated duration, and completion state.
- Synchronized checklist view, timeline view, and reusable learning path templates.

**Acceptance Criteria:**

- Circular prerequisite edges are prevented both in the canvas and PostgreSQL triggers.

---

## Phase 11 — Calendar and scheduling

**Modules:** **Module 11 (Learning Planner)**

**Scope:**

- Daily, weekly, and monthly calendar (`scheduled_sessions`) respecting configured available study hours.
- Priority-based and deadline-aware deterministic rule-based scheduling suggestions (zero AI required), drag-and-drop rescheduling, reminders, and `.ics` calendar export.

**Acceptance Criteria:**

- Scheduling suggestions respond strictly to task priority, deadlines, and available hours without external AI APIs.

---

## Phase 12 — Focus and study tracking

**Modules:** **Module 12 (Focus Mode)**

**Scope:**

- Pomodoro timer, custom countdown timer, open stopwatch, break reminders, pause/resume, session notes, end-of-session reflections, and accurate `study_sessions` logging linked to spaces, goals, and resources.
- Expand Dashboard with Today's Learning Plan and Weekly Study Activity.

**Acceptance Criteria:**

- Completed and paused focus sessions persist exact `active_seconds` into `study_sessions`.

---

## Phase 13 — Revision and flashcards

**Modules:** **Module 13 (Revision)**  
**Planned Dependencies:** `ts-fsrs` (or deterministic FSRS module)

**Scope:**

- Flashcard creation linked to spaces, topics, notes, and resources; daily review queue, confidence tracking, weak-topic identification, and immutable `review_history`.
- Adaptive spaced repetition powered by FSRS scheduling.
- Complete Dashboard with Pending Revisions.

**Acceptance Criteria:**

- Reviewing cards updates FSRS memory state deterministically and logs every review event.

---

## Phase 14 — Analytics and global search

**Modules:** **Module 14 (Analytics)**, **Module 15 (Global Search)**, **Module 01 (Dashboard — Complete)**  
**Planned Dependencies:** `recharts`

**Scope:**

- Analytics views computed solely from real persisted activity: study hours, activity heatmap, weekly/monthly trends, subject distribution, goal/resource completion, revision performance, learning backlog, estimated vs. actual time, and yearly learning summary.
- `Ctrl + K` global command palette searching across goals, notes, files, folders, resources, topics, tags, tasks, and OCR-extracted document text, plus quick actions and recent searches.

**Acceptance Criteria:**

- `Ctrl + K` locates words extracted from scanned PDFs via OCR `tsvector` indexes.
- All charts degrade gracefully when no study records exist yet (zero fake metrics).

---

## Phase 15 — Google Drive integration

**Modules:** **Module 04 (Add from Google Drive)**, **Module 16 (Hybrid Large-File Storage)**

**Scope:**

- Google OAuth integration requesting minimal `drive.file` scope so Forma accesses only user-selected/created files.
- Upload, link, preview, and organize large textbooks, videos, and presentations in the user's 15 GB personal Google Drive while keeping metadata, folders, tags, and goal associations in PostgreSQL.

**Acceptance Criteria:**

- Large files routed to Google Drive consume zero Supabase Storage quota while appearing seamlessly inside Forma folders and goals.

---

## Phase 16 — PWA and offline synchronisation

**Modules:** **Module 16 (PWA & Offline Sync)**, **Module 02 & 05 (Offline Capture Queues)**  
**Planned Dependencies:** `dexie`, `vite-plugin-pwa`, Workbox

**Scope:**

- Installable Progressive Web Application manifest and Service Worker asset caching.
- `Dexie.js` IndexedDB local cache and outbox queue for offline quick capture, notes, study logs, and mobile camera photos with conflict-safe reconciliation via `sync_version` and `client_updated_at`.

**Acceptance Criteria:**

- Capturing notes or folder photos while offline persists locally and syncs automatically upon reconnect without duplicate rows.

---

## Phase 17 — Testing, privacy and deployment

**Planned Dependencies:** `@playwright/test`

**Scope:**

- Cross-browser Playwright end-to-end tests covering auth, RLS isolation, mobile camera/folder flows, search, and offline sync.
- Full workspace export/backup & restoration verification, zero-telemetry privacy verification, dependency vulnerability audit, GitHub Actions CI pipeline, and zero-cost production deployment on Cloudflare Pages + Supabase Free Tier.

**Acceptance Criteria:**

- Production deployment runs at ₹0/month with zero exposed secrets and full data export verified end-to-end.

---

## Phase 18 — Browser extension

**Modules:** **Module 16 (Browser Extension)**

**Scope:**

- Lightweight Manifest V3 browser extension for one-click capture of active tabs, highlighted excerpts, and YouTube links (including current timestamp) straight into Forma's Learning Inbox or Resource Library.

**Acceptance Criteria:**

- Extension authenticates securely against the user's Forma account with zero third-party tracking.

---

## Phase 19 — Local AI integration

**Modules:** **Module 16 (Optional Local AI)**

**Scope:**

- Strictly opt-in local AI bridge connecting to Ollama on the user's own machine (zero paid API fees), optional local/pgvector embeddings, semantic search augmentation, and Retrieval-Augmented Generation (RAG) over personal notes and OCR documents.
- Knowledge graph exploration and forgotten-resource resurfacing enhancements.

**Acceptance Criteria:**

- Disabling or disconnecting Ollama leaves 100% of Phases 0–18 functional with zero degraded core workflows.

---

## Phase 20 — Final audit and documentation

**Scope:**

- Comprehensive security, RLS, accessibility (WCAG AA + keyboard/touch), performance bundle, and `DESIGN_GUIDELINES.md` compliance audit across every module.
- Final schema/migration review, backup/recovery drill, and complete user & technical documentation reconciliation (including `LEARNING_LOG.md`).

**Acceptance Criteria:**

- All lint, typecheck, unit, integration, and E2E checks pass with zero critical issues and up-to-date documentation.
