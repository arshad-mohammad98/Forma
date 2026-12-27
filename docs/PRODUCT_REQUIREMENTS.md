# Product Requirements Document — Forma

**Status:** Phase 0 (Foundation & Documentation Complete; Product Modules Planned)  
**Target Operating Cost:** ₹0 / month (within verified free-tier limits)

---

## 1. Product Vision & Objectives

Forma is a private, long-term personal learning and knowledge management workspace designed for continuous use across university coursework and a professional engineering career.

It enables a single authenticated learner to capture incoming ideas, organize educational files and references, plan structured learning goals and roadmaps, study PDFs/videos/notes in a dedicated workspace, retain knowledge through spaced repetition, and monitor personal study progress.

### Supported Learning Areas (Dynamic, Not Hardcoded)

Forma supports arbitrary user-created subjects and learning spaces without modifying source code, including areas such as:

- Finance, Trading, and Investing
- Technology, Artificial Intelligence, Machine Learning, Software Development, and iOS Development
- University Subjects
- Business and Entrepreneurship
- Video Editing
- Personal Development
- Any custom subject created by the user

---

## 2. Non-Negotiable Project Requirements

1. **Zero Operating Budget:** ₹0/month within free-tier constraints; no mandatory paid APIs, subscriptions, or unapproved billing activation.
2. **Private Account-Based Ownership:** Single-user private workspace per account; no cross-user sharing or public data exposure.
3. **Cross-Device Responsiveness:** Purposeful desktop, tablet, and mobile layouts with accessible keyboard and touch interactions.
4. **Progressive Offline & PWA Roadmap:** Installable PWA and IndexedDB offline capture/sync in designated future phases.
5. **Real Functionality Only:** Zero decorative fake stats, mock live indicators, or placeholder vanity metrics.
6. **Data Ownership & Portability:** Full data export and recovery without vendor lock-in.
7. **Minimal Footprint:** No unnecessary dependencies, premature abstractions, or hidden third-party analytics/tracking.
8. **AI-Optional Architecture:** Every core workflow functions reliably without AI.

---

## 3. Implementation Status Summary

| Scope                                                                                             | Phase Status              |
| ------------------------------------------------------------------------------------------------- | ------------------------- |
| Project foundation, design tokens, strict TypeScript, testing/linting, minimal verification shell | **Implemented (Phase 0)** |
| Modules 01–16 (Application features)                                                              | **Planned (Phases 1–20)** |

---

## 4. Planned Functional Modules (Modules 01–16)

### Module 01 — Dashboard (Planned)

- Personal greeting.
- Today's learning plan.
- Continue learning (quick resume for recent study items).
- Active goals and upcoming deadlines.
- Pending revisions.
- Recently accessed resources.
- Weekly study activity.
- Quick capture entry point.
- Forgotten goal reminders.
- Personal learning insights derived strictly from recorded user activity.

### Module 02 — Learning Inbox (Planned)

- Instant text capture without requiring upfront categorization.
- Paste website and YouTube links with metadata resolution.
- File uploads, image capture, and screenshot capture.
- Voice-to-text capture where supported by browser APIs.
- "Remind me later" scheduling.
- Content-based duplicate detection.
- Conversion of inbox captures into goals, tasks, notes, or library resources.
- Bulk import.
- Offline capture queue (deferred to PWA/offline phase).

### Module 03 — Learning Spaces (Planned)

- Unlimited logical learning spaces within storage and performance constraints.
- Custom names, icons, and restrained semantic/neutral identifiers.
- Nested topics (`parent_topic_id`).
- Associated resources, goals, notes, and roadmaps.
- Space-level analytics computed from real activity.
- Archive and restore workflows.

### Module 04 — Folders and File Management (Planned)

- Familiar hierarchical file manager operating independently of learning goals (folders may mirror academic semesters, subject trees, or project archives without hardcoded categories).
- Create folders and nested subfolders (with hierarchy cycle prevention).
- Rename folders and files; move and copy logical references.
- Drag-and-drop file/folder organization (`dnd-kit`).
- Multi-item selection.
- Pin folders and mark favourites.
- Breadcrumb navigation, list/grid view switching, sorting, and filtering.
- In-app file preview for supported formats and file downloads.
- Archive files, soft-delete, and restore deleted items.
- Storage consumption visibility against free-tier limits.
- Associate existing files/resources with multiple goals without duplicating underlying storage blobs.
- **Contextual "Add" Menu inside every folder:**
  - Take Photo
  - Scan Document
  - Upload Files
  - Choose from Gallery
  - Add Link
  - Create Note
  - New Folder
  - Add from Google Drive

### Module 05 — Camera and Document Scanner (Planned — Core Requirement)

A streamlined mobile-first capture workflow allowing the user to open any folder, tap **Take Photo**, and save automatically into the active folder with minimal friction:

**Photo Capture Requirements:**

- Native camera access (`MediaDevices.getUserMedia`) with live preview where supported.
- Rear camera preference on mobile plus front/rear camera switching.
- Graceful camera permission handling and native `<input type="file" capture="environment">` fallback for unsupported browsers.
- Consecutive multi-image capture.
- Automatic timestamped filenames and capture metadata.
- Client-side Canvas compression and EXIF orientation normalization.
- Immediate preview with retake and undo.
- No mandatory naming or tagging form before saving.
- Clear upload progress, error handling, retry for failed uploads, and IndexedDB offline queue in offline-enabled phase.

**Advanced Document Scanner Requirements:**

- Automatic document edge/boundary detection (`OpenCV.js` loaded lazily on demand).
- Manual crop corner adjustment and perspective warp correction.
- Rotation, brightness/contrast tuning, and black-and-white high-contrast document mode.
- Multi-page capture, page reordering, and PDF compilation (`PDF-lib`).
- Client-side OCR text extraction (`Tesseract.js` in Web Workers) stored for full-text search.
- Optional preservation of original uncropped images alongside the compiled PDF.
- Lazy loading of heavy vision/OCR bundles (`OpenCV.js`, `Tesseract.js`, `PDF-lib`) only when scanner features are invoked, backed by Web Workers and IndexedDB.

### Module 06 — Universal Resource Library (Planned)

- Unified resource registry supporting: PDFs, websites, YouTube videos and playlists, images, Word documents, presentations, spreadsheets, GitHub repositories, Google Drive files, audio files, online courses, books, code snippets, personal notes, and general file attachments.
- Tags, collections/locations, favourites, full-text search, structured filters, personal ratings.
- Reading and viewing progress tracking (`resource_progress`).
- Recently opened list, explicit resource relationships, multiple goal associations, archive and restore.

### Module 07 — Goal Management (Planned)

- Short-term and long-term goals with measurable targets and deadlines.
- Milestones, subgoals, prerequisite dependencies, priorities, and recurring tasks.
- Automatic progress calculation and estimated completion based on logged study velocity.
- Pause and resume lifecycle, "Someday" list, and forgotten-goal detection.
- Proof-of-learning attachments linked to goals/milestones.

### Module 08 — Roadmap Builder (Planned)

- Interactive node-based learning canvas (`React Flow`).
- Prerequisite edges with circular dependency prevention.
- Drag-and-drop nodes with learning objectives, attached resources, estimated duration, and completion status.
- Alternate checklist view and timeline view over the same roadmap data.
- Reusable learning path templates.

### Module 09 — Study Workspace (Planned)

- **PDF Reader (`PDF.js`):** page navigation, zoom, bookmarks, highlights, annotations, in-document text search, resume last page, reading progress tracking, and side-by-side notes.
- **YouTube Integration (`YouTube IFrame API`):** embedded playback where permitted, resume timestamp, timestamped notes, video progress, important moment bookmarks, and external link fallback when embedding is restricted.

### Module 10 — Notes (Planned)

- Rich-text & Markdown shortcut editor (`Tiptap`).
- Headings, lists, tables, embedded images, code blocks (`JetBrains Mono`), mathematical equations, and task checkboxes.
- Reliable autosave, internal wiki-linking, automatic backlinks, version history snapshots, reusable templates, and Markdown export.

### Module 11 — Learning Planner (Planned)

- Daily, weekly, and monthly study calendar.
- Configured available daily/weekly study hours.
- Priority-based and deadline-aware scheduling.
- Rule-based automatic scheduling suggestions (deterministic, zero AI required).
- Drag-and-drop scheduling, rescheduling, reminders, and `.ics` calendar export.

### Module 12 — Focus Mode (Planned)

- Pomodoro presets, custom countdown timer, and open stopwatch.
- Break reminders, pause/resume, session history, and accurate study duration tracking.
- In-session notes and end-of-session reflection prompts.

### Module 13 — Revision (Planned)

- Flashcards and daily review queue.
- Spaced repetition with confidence tracking, weak-topic identification, and full review history.
- Adaptive scheduling upgraded to FSRS in a dedicated phase.

### Module 14 — Analytics (Planned)

- Actual study hours, daily learning activity heatmap, weekly/monthly trends.
- Subject/space distribution, goal completion, resource completion, revision performance, learning backlog.
- Estimated vs. actual study time comparison and annual personal learning summary.

### Module 15 — Global Search (Planned)

- `Ctrl + K` command palette accessible across the workspace.
- Unified search across goals, notes, files, folders, resources, topics, tags, tasks, and OCR-extracted document text.
- Quick navigation/capture actions and recent search history.

### Module 16 — Advanced Features (Planned — Future Phases)

- Installable Progressive Web Application (Service Workers + manifest).
- Full offline capture and bi-directional IndexedDB synchronization (`Dexie.js`).
- Google Drive API integration for larger attachments.
- Companion browser extension for one-click web capture.
- Knowledge graph visualization, personal syllabus builder, learning journal, forgotten resource resurfacing.
- Complete data backup and restoration bundle.
- Optional local AI via Ollama, local/pgvector embeddings, and RAG-based personal knowledge assistant (strictly opt-in; never required).
