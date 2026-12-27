# Database Design — Forma

**Status:** Planned Architecture (Phase 0 — Design Only; no live database created or modified)  
**Target Engine:** PostgreSQL 15+ (via Supabase PostgreSQL free tier)

---

## 1. Design Principles & Entity Consolidation

1. **Single Source of Truth for Files & Resources:** Physical blobs live in `files`; logical educational items live in `resources`. Placing a file in multiple folders (`resource_locations`) or linking it to multiple goals (`goal_resources`) never duplicates the underlying file or resource row.
2. **Domain Independence:** Folders (`folders`) exist independently of learning goals (`goals`) and learning spaces (`learning_spaces`), so academic hierarchies (e.g., semester folders) never force rigid goal coupling.
3. **Consolidated Progress Tracking:** Instead of maintaining separate `reading_progress` and `video_progress` tables with near-identical columns, both are consolidated into `resource_progress` keyed by `(user_id, resource_id)` with `progress_kind` (`'document' | 'video' | 'audio' | 'course'`) and numeric `current_position` (page index or seconds).
4. **Denormalized Ownership for Fast RLS:** Every user-owned table carries `user_id uuid NOT NULL` referencing `profiles(id)` so Row-Level Security evaluates `auth.uid() = user_id` directly in O(1) without multi-hop joins.
5. **Offline-Ready Identity & Sync:** All primary keys are `uuid` (`DEFAULT gen_random_uuid()`, safely overridable by client-generated UUIDs during offline capture) paired with `updated_at`, `client_updated_at`, `sync_version`, and soft-delete tombstones (`deleted_at`).

---

## 2. Core Entities & Schema Specification

### 2.1 Identity & Preferences

| Table           | Primary Key                               | Key Columns & Constraints                                                                                                                                                                                                                                                           | Ownership & Lifecycle                                                                           |
| --------------- | ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `profiles`      | `id uuid` (FK -> `auth.users(id)`)        | `display_name text NOT NULL`, `avatar_file_id uuid`, `created_at`, `updated_at`                                                                                                                                                                                                     | Created via auth signup trigger; `ON DELETE CASCADE` from `auth.users`.                         |
| `user_settings` | `user_id uuid` (PK, FK -> `profiles(id)`) | `timezone text NOT NULL DEFAULT 'UTC'`, `daily_study_target_mins int CHECK (daily_study_target_mins >= 0)`, `week_starts_on smallint CHECK (week_starts_on BETWEEN 0 AND 6)`, `default_pomodoro_mins int DEFAULT 25`, `storage_quota_warning_pct smallint DEFAULT 80`, `updated_at` | 1:1 with `profiles`; non-sensitive preferences mirror to `localStorage` for instant shell boot. |

### 2.2 Learning Spaces & Topics

| Table             | Primary Key | Key Columns & Constraints                                                                                                                                                                                                                                             | Relationships                                                                                                |
| ----------------- | ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `learning_spaces` | `id uuid`   | `user_id uuid NOT NULL`, `name text NOT NULL CHECK (char_length(trim(name)) > 0)`, `description text`, `icon_name text`, `sort_order int DEFAULT 0`, `archived_at timestamptz`, `deleted_at timestamptz`, `sync_version bigint DEFAULT 1`, `created_at`, `updated_at` | Unique active name per user (`UNIQUE (user_id, lower(name)) WHERE deleted_at IS NULL`).                      |
| `topics`          | `id uuid`   | `user_id uuid NOT NULL`, `space_id uuid NOT NULL`, `parent_topic_id uuid`, `name text NOT NULL`, `sort_order int DEFAULT 0`, `archived_at`, `deleted_at`, `sync_version`, `created_at`, `updated_at`                                                                  | `space_id -> learning_spaces(id)`; self-FK `parent_topic_id -> topics(id)`; `CHECK (parent_topic_id <> id)`. |

### 2.3 File & Resource Separation (Modules 04, 05, 06)

| Table                  | Primary Key             | Key Columns & Constraints                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | Notes                                                                                                                                                     |
| ---------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `files`                | `id uuid`               | `user_id uuid NOT NULL`, `storage_provider text NOT NULL CHECK (storage_provider IN ('supabase', 'gdrive', 'local_pending'))`, `storage_bucket text`, `storage_path text`, `gdrive_file_id text`, `original_filename text NOT NULL`, `mime_type text NOT NULL`, `size_bytes bigint NOT NULL CHECK (size_bytes >= 0)`, `sha256 text`, `upload_status text NOT NULL CHECK (upload_status IN ('pending', 'uploading', 'ready', 'failed'))`, `captured_at timestamptz`, `deleted_at timestamptz`, `created_at`, `updated_at` | Stores physical blob metadata only; `UNIQUE (user_id, storage_path) WHERE storage_path IS NOT NULL`.                                                      |
| `folders`              | `id uuid`               | `user_id uuid NOT NULL`, `parent_folder_id uuid`, `space_id uuid` (optional FK), `name text NOT NULL CHECK (char_length(trim(name)) > 0)`, `is_pinned boolean DEFAULT false`, `sort_order int DEFAULT 0`, `archived_at`, `deleted_at`, `sync_version`, `created_at`, `updated_at`                                                                                                                                                                                                                                        | Independent of goals; `UNIQUE (user_id, COALESCE(parent_folder_id, '00000000-0000-0000-0000-000000000000'::uuid), lower(name)) WHERE deleted_at IS NULL`. |
| `resources`            | `id uuid`               | `user_id uuid NOT NULL`, `resource_type text NOT NULL`, `title text NOT NULL`, `description text`, `external_url text`, `primary_file_id uuid` (FK -> `files(id)`), `rating smallint CHECK (rating BETWEEN 1 AND 5)`, `is_favorite boolean DEFAULT false`, `metadata jsonb DEFAULT '{}'::jsonb`, `search_vector tsvector`, `archived_at`, `deleted_at`, `sync_version`, `created_at`, `updated_at`                                                                                                                       | Supports PDF, website, YouTube video/playlist, image, docx, pptx, xlsx, GitHub repo, GDrive file, audio, course, book, snippet, attachment.               |
| `resource_locations`   | `id uuid`               | `user_id uuid NOT NULL`, `resource_id uuid NOT NULL`, `folder_id uuid`, `space_id uuid`, `topic_id uuid`, `is_primary boolean DEFAULT false`, `is_pinned boolean DEFAULT false`, `sort_order int DEFAULT 0`, `deleted_at`, `created_at`                                                                                                                                                                                                                                                                                  | Maps one resource to zero or more folders/spaces/topics without duplicating `files` or `resources`.                                                       |
| `resource_attachments` | `id uuid`               | `user_id uuid NOT NULL`, `resource_id uuid NOT NULL`, `file_id uuid NOT NULL`, `attachment_role text NOT NULL`, `sort_order int DEFAULT 0`, `created_at`                                                                                                                                                                                                                                                                                                                                                                 | Links secondary files (e.g., original uncropped camera frames or companion archives) to a resource; `UNIQUE (resource_id, file_id)`.                      |
| `tags`                 | `id uuid`               | `user_id uuid NOT NULL`, `name text NOT NULL`, `normalized_name text NOT NULL`, `created_at`                                                                                                                                                                                                                                                                                                                                                                                                                             | `UNIQUE (user_id, normalized_name)`.                                                                                                                      |
| `resource_tags`        | `(resource_id, tag_id)` | `user_id uuid NOT NULL`, `resource_id uuid NOT NULL`, `tag_id uuid NOT NULL`, `created_at`                                                                                                                                                                                                                                                                                                                                                                                                                               | Composite PK prevents duplicate tagging.                                                                                                                  |
| `scanned_documents`    | `id uuid`               | `user_id uuid NOT NULL`, `resource_id uuid NOT NULL`, `compiled_file_id uuid` (FK -> `files(id)`), `page_count int NOT NULL DEFAULT 0`, `ocr_status text NOT NULL DEFAULT 'pending'`, `preserve_originals boolean DEFAULT false`, `created_at`, `updated_at`                                                                                                                                                                                                                                                             | Tracks multi-page document scan compilation & OCR pipeline state.                                                                                         |
| `document_pages`       | `id uuid`               | `user_id uuid NOT NULL`, `scanned_document_id uuid NOT NULL`, `page_order int NOT NULL CHECK (page_order >= 1)`, `processed_file_id uuid`, `original_file_id uuid`, `crop_quad jsonb`, `rotation_deg smallint CHECK (rotation_deg IN (0, 90, 180, 270))`, `filter_mode text DEFAULT 'color'`, `ocr_text text`, `ocr_vector tsvector`, `created_at`                                                                                                                                                                       | `UNIQUE (scanned_document_id, page_order)`. Enables reordering, re-cropping, and OCR full-text search.                                                    |

### 2.4 Capture, Goals, Tasks & Roadmaps (Modules 02, 07, 08)

| Table               | Primary Key                       | Key Columns & Constraints                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | Notes                                                                        |
| ------------------- | --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `inbox_items`       | `id uuid`                         | `user_id uuid NOT NULL`, `capture_type text NOT NULL CHECK (capture_type IN ('text', 'link', 'file', 'image', 'voice'))`, `raw_text text`, `source_url text`, `file_id uuid`, `content_hash text`, `status text NOT NULL DEFAULT 'unprocessed' CHECK (status IN ('unprocessed', 'snoozed', 'converted', 'archived'))`, `remind_at timestamptz`, `converted_entity_type text`, `converted_entity_id uuid`, `deleted_at`, `sync_version`, `created_at`, `updated_at`                                                                                                                            | `content_hash` supports fast duplicate detection on paste/upload.            |
| `goals`             | `id uuid`                         | `user_id uuid NOT NULL`, `space_id uuid`, `parent_goal_id uuid`, `title text NOT NULL`, `description text`, `horizon text NOT NULL CHECK (horizon IN ('short_term', 'long_term', 'someday'))`, `status text NOT NULL CHECK (status IN ('active', 'paused', 'completed', 'archived'))`, `priority smallint DEFAULT 2 CHECK (priority BETWEEN 1 AND 4)`, `target_metric_label text`, `target_value numeric`, `current_value numeric DEFAULT 0`, `deadline_at timestamptz`, `last_activity_at timestamptz`, `completed_at timestamptz`, `deleted_at`, `sync_version`, `created_at`, `updated_at` | `last_activity_at` enables deterministic forgotten-goal detection.           |
| `goal_dependencies` | `(goal_id, prerequisite_goal_id)` | `user_id uuid NOT NULL`, `goal_id uuid NOT NULL`, `prerequisite_goal_id uuid NOT NULL`, `CHECK (goal_id <> prerequisite_goal_id)`                                                                                                                                                                                                                                                                                                                                                                                                                                                             | Protected by DAG cycle-prevention trigger.                                   |
| `milestones`        | `id uuid`                         | `user_id uuid NOT NULL`, `goal_id uuid NOT NULL`, `title text NOT NULL`, `sort_order int DEFAULT 0`, `due_at timestamptz`, `completed_at timestamptz`, `proof_file_id uuid`, `deleted_at`, `created_at`, `updated_at`                                                                                                                                                                                                                                                                                                                                                                         | Supports proof-of-learning attachments (`proof_file_id`).                    |
| `goal_resources`    | `(goal_id, resource_id)`          | `user_id uuid NOT NULL`, `goal_id uuid NOT NULL`, `resource_id uuid NOT NULL`, `is_proof_of_learning boolean DEFAULT false`, `created_at`                                                                                                                                                                                                                                                                                                                                                                                                                                                     | Associates existing resources/files with multiple goals without duplication. |
| `tasks`             | `id uuid`                         | `user_id uuid NOT NULL`, `goal_id uuid`, `milestone_id uuid`, `space_id uuid`, `title text NOT NULL`, `priority smallint DEFAULT 2`, `status text NOT NULL DEFAULT 'todo' CHECK (status IN ('todo', 'in_progress', 'done', 'skipped'))`, `due_at timestamptz`, `recurrence_rule text`, `estimated_mins int`, `completed_at timestamptz`, `deleted_at`, `sync_version`, `created_at`, `updated_at`                                                                                                                                                                                             | Supports recurring tasks via standard `RRULE` strings.                       |
| `roadmaps`          | `id uuid`                         | `user_id uuid NOT NULL`, `space_id uuid`, `title text NOT NULL`, `description text`, `is_template boolean DEFAULT false`, `archived_at`, `deleted_at`, `sync_version`, `created_at`, `updated_at`                                                                                                                                                                                                                                                                                                                                                                                             | Graph container; supports reusable templates.                                |
| `roadmap_nodes`     | `id uuid`                         | `user_id uuid NOT NULL`, `roadmap_id uuid NOT NULL`, `resource_id uuid`, `goal_id uuid`, `title text NOT NULL`, `objective text`, `estimated_mins int`, `status text NOT NULL DEFAULT 'not_started'`, `position_x double precision DEFAULT 0`, `position_y double precision DEFAULT 0`, `sort_order int DEFAULT 0`, `deleted_at`, `updated_at`                                                                                                                                                                                                                                                | Backs node canvas, checklist view, and timeline view simultaneously.         |
| `roadmap_edges`     | `id uuid`                         | `user_id uuid NOT NULL`, `roadmap_id uuid NOT NULL`, `source_node_id uuid NOT NULL`, `target_node_id uuid NOT NULL`, `CHECK (source_node_id <> target_node_id)`, `UNIQUE (roadmap_id, source_node_id, target_node_id)`                                                                                                                                                                                                                                                                                                                                                                        | Protected by DAG cycle-prevention trigger.                                   |

### 2.5 Notes, Study Workspace, Planning & Revision (Modules 09–13)

| Table                | Primary Key | Key Columns & Constraints                                                                                                                                                                                                                                                                                                                                                                                                                                                              | Notes                                                                                    |
| -------------------- | ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `notes`              | `id uuid`   | `user_id uuid NOT NULL`, `space_id uuid`, `folder_id uuid`, `title text NOT NULL`, `content_json jsonb NOT NULL`, `content_markdown text NOT NULL`, `search_vector tsvector`, `is_template boolean DEFAULT false`, `archived_at`, `deleted_at`, `sync_version`, `created_at`, `updated_at`                                                                                                                                                                                             | Stores Tiptap ProseMirror JSON + Markdown export text.                                   |
| `note_versions`      | `id uuid`   | `user_id uuid NOT NULL`, `note_id uuid NOT NULL`, `version_number int NOT NULL`, `content_json jsonb NOT NULL`, `content_markdown text NOT NULL`, `created_at`                                                                                                                                                                                                                                                                                                                         | `UNIQUE (note_id, version_number)`. Enables snapshot restore.                            |
| `note_links`         | `id uuid`   | `user_id uuid NOT NULL`, `source_note_id uuid NOT NULL`, `target_note_id uuid`, `target_resource_id uuid`, `CHECK ((target_note_id IS NOT NULL) <> (target_resource_id IS NOT NULL))`, `created_at`                                                                                                                                                                                                                                                                                    | Enables internal wiki-links and backlink queries.                                        |
| `resource_progress`  | `id uuid`   | `user_id uuid NOT NULL`, `resource_id uuid NOT NULL`, `progress_kind text NOT NULL CHECK (progress_kind IN ('document', 'video', 'audio', 'course'))`, `current_position numeric NOT NULL DEFAULT 0`, `total_extent numeric`, `percent_complete numeric(5,2) CHECK (percent_complete BETWEEN 0 AND 100)`, `last_opened_at timestamptz NOT NULL`, `updated_at`                                                                                                                          | `UNIQUE (user_id, resource_id)`. Consolidates reading and video resume state.            |
| `bookmarks`          | `id uuid`   | `user_id uuid NOT NULL`, `resource_id uuid NOT NULL`, `label text NOT NULL`, `position_value numeric NOT NULL`, `position_unit text NOT NULL CHECK (position_unit IN ('page', 'seconds'))`, `created_at`                                                                                                                                                                                                                                                                               | Supports PDF page bookmarks and YouTube moment bookmarks.                                |
| `annotations`        | `id uuid`   | `user_id uuid NOT NULL`, `resource_id uuid NOT NULL`, `annotation_kind text NOT NULL CHECK (annotation_kind IN ('highlight', 'note', 'timestamp_note'))`, `anchor jsonb NOT NULL`, `quote_text text`, `comment_text text`, `deleted_at`, `created_at`, `updated_at`                                                                                                                                                                                                                    | `anchor` stores normalized PDF coordinates/page or video timestamp range.                |
| `study_sessions`     | `id uuid`   | `user_id uuid NOT NULL`, `space_id uuid`, `goal_id uuid`, `resource_id uuid`, `mode text NOT NULL CHECK (mode IN ('pomodoro', 'custom_timer', 'stopwatch', 'manual'))`, `started_at timestamptz NOT NULL`, `ended_at timestamptz`, `active_seconds int NOT NULL DEFAULT 0 CHECK (active_seconds >= 0)`, `session_notes text`, `reflection text`, `sync_version`, `created_at`                                                                                                          | Powers Focus Mode logs and Analytics actual-time metrics.                                |
| `scheduled_sessions` | `id uuid`   | `user_id uuid NOT NULL`, `space_id uuid`, `goal_id uuid`, `task_id uuid`, `resource_id uuid`, `title text NOT NULL`, `starts_at timestamptz NOT NULL`, `ends_at timestamptz NOT NULL`, `CHECK (ends_at > starts_at)`, `status text NOT NULL DEFAULT 'planned'`, `deleted_at`, `sync_version`, `updated_at`                                                                                                                                                                             | Backs daily/weekly/monthly planner and `.ics` export.                                    |
| `flashcards`         | `id uuid`   | `user_id uuid NOT NULL`, `space_id uuid`, `topic_id uuid`, `resource_id uuid`, `note_id uuid`, `front text NOT NULL`, `back text NOT NULL`, `fsrs_state smallint NOT NULL DEFAULT 0`, `fsrs_stability double precision DEFAULT 0`, `fsrs_difficulty double precision DEFAULT 0`, `due_at timestamptz NOT NULL DEFAULT now()`, `reps int NOT NULL DEFAULT 0`, `lapses int NOT NULL DEFAULT 0`, `last_reviewed_at timestamptz`, `deleted_at`, `sync_version`, `created_at`, `updated_at` | Ready for deterministic SM-2 initially and FSRS in later phase without schema migration. |
| `review_history`     | `id uuid`   | `user_id uuid NOT NULL`, `flashcard_id uuid NOT NULL`, `rating smallint NOT NULL CHECK (rating BETWEEN 1 AND 4)`, `confidence smallint CHECK (confidence BETWEEN 1 AND 5)`, `elapsed_ms int`, `reviewed_at timestamptz NOT NULL DEFAULT now()`                                                                                                                                                                                                                                         | Append-only audit log for retention analytics and weak-topic identification.             |
| `reminders`          | `id uuid`   | `user_id uuid NOT NULL`, `entity_type text NOT NULL`, `entity_id uuid NOT NULL`, `remind_at timestamptz NOT NULL`, `status text NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'sent', 'dismissed', 'completed'))`, `created_at`, `updated_at`                                                                                                                                                                                                                            | Unified reminders for inbox snoozes, deadlines, and scheduled study blocks.              |

---

## 3. Mermaid Entity-Relationship Diagram

```mermaid
erDiagram
    profiles ||--|| user_settings : has
    profiles ||--o{ learning_spaces : owns
    profiles ||--o{ folders : owns
    profiles ||--o{ files : owns
    profiles ||--o{ resources : owns
    profiles ||--o{ goals : owns
    profiles ||--o{ inbox_items : captures
    profiles ||--o{ notes : authors
    profiles ||--o{ roadmaps : designs
    profiles ||--o{ study_sessions : logs
    profiles ||--o{ scheduled_sessions : plans
    profiles ||--o{ flashcards : studies
    profiles ||--o{ reminders : schedules

    learning_spaces ||--o{ topics : contains
    topics ||--o{ topics : nests
    folders ||--o{ folders : nests

    files ||--o{ resources : backs
    resources ||--o{ resource_locations : placed_in
    folders ||--o{ resource_locations : contains
    learning_spaces ||--o{ resource_locations : groups
    topics ||--o{ resource_locations : categorizes

    resources ||--o{ resource_attachments : attaches
    files ||--o{ resource_attachments : stored_as

    resources ||--o{ resource_tags : tagged_with
    tags ||--o{ resource_tags : labels

    resources ||--o| scanned_documents : compiles
    scanned_documents ||--o{ document_pages : contains

    goals ||--o{ milestones : defines
    goals ||--o{ tasks : tracks
    goals ||--o{ goal_resources : links
    resources ||--o{ goal_resources : supports
    goals ||--o{ goal_dependencies : depends_on

    roadmaps ||--o{ roadmap_nodes : contains
    roadmaps ||--o{ roadmap_edges : connects
    roadmap_nodes ||--o{ roadmap_edges : links

    notes ||--o{ note_versions : snapshots
    notes ||--o{ note_links : references
    resources ||--o{ resource_progress : tracks
    resources ||--o{ bookmarks : marks
    resources ||--o{ annotations : annotates

    flashcards ||--o{ review_history : records
```

---

## 4. Hierarchy & Cycle Prevention Rules

1. **Folder Hierarchy (`folders.parent_folder_id`):**
   - `CHECK (parent_folder_id <> id)` blocks trivial self-parenting.
   - A `BEFORE INSERT OR UPDATE OF parent_folder_id` PL/pgSQL trigger traverses ancestors via `WITH RECURSIVE` and raises an exception if `NEW.id` appears in the ancestor chain (or if depth exceeds a defensive bound such as `64`).
2. **Topic Hierarchy (`topics.parent_topic_id`):**
   - Enforces the same recursive cycle check plus `NEW.space_id = parent.space_id` so nested topics cannot cross spaces unexpectedly.
3. **Roadmap Edges & Goal Dependencies (`roadmap_edges`, `goal_dependencies`):**
   - A `BEFORE INSERT OR UPDATE` trigger runs a recursive reachability query from `target_node_id` (or `prerequisite_goal_id`) to ensure adding the edge never creates a cycle (`DAG` invariant).

---

## 5. Indexing, Search & Time Zone Strategy

- **Foreign-key & list indexes:** Every `(user_id, deleted_at, updated_at DESC)` and FK column is indexed for tenant-scoped queries.
- **Partial active indexes:** Indexes include `WHERE deleted_at IS NULL` on active workspaces, folders, goals, and tasks to keep index footprints small on free-tier Postgres.
- **Full-Text Search (FTS):** `GIN` indexes over generated/trigger-maintained `tsvector` columns on `resources(title, description)`, `notes(title, content_markdown)`, and `document_pages(ocr_text)` power `Ctrl + K` global search without external search SaaS.
- **Time Zone Handling:** All timestamps use `timestamptz` stored in UTC. `user_settings.timezone` stores an IANA identifier (e.g., `Asia/Kolkata`), and daily plan boundaries, streaks, and heatmap buckets are computed in the user's configured timezone.

---

## 6. Deletion, Restoration & Garbage Collection

- **Archive (`archived_at`):** Hides completed/paused spaces, resources, folders, or notes from active views while preserving full relationships and searchability on demand.
- **Soft Delete (`deleted_at`):** Moves items to Trash for a configurable recovery window (e.g., 30 days) with deterministic restore by clearing `deleted_at`.
- **Hard Purge & Orphan Cleanup:** After permanent deletion, referenced rows in `files` are only deleted once no `resources`, `resource_attachments`, `milestones`, or `document_pages` reference that `file_id`, followed by removing the object from private Supabase Storage.

---

## 7. Security, RLS, Migrations & Backup Strategy

- **Row-Level Security:** Enabled on **100% of tables** in `public`. Policies enforce `(SELECT auth.uid()) = user_id` on `SELECT`, `INSERT`, `UPDATE`, and `DELETE`, preventing cross-user read or mutation even if client code has a bug.
- **Private Storage Access:** All user files reside in a private Supabase bucket (`forma-user-files`) keyed as `<user_id>/<file_id>/<safe_filename>`. Storage RLS checks `(storage.foldername(name))[1] = (SELECT auth.uid())::text`; downloads use short-lived signed URLs (e.g., 60–300 seconds), never permanent public URLs.
- **Database Migrations:** Managed as numbered, forward-only SQL files in `supabase/migrations/`, validated against a local Postgres/Supabase instance before applying to production.
- **Backup & Recovery (Zero-Cost Tier):** Since Supabase's free tier does not include automated Point-in-Time Recovery (PITR), Forma combines:
  1. In-app **Full Workspace Export** (JSON schema dump + Markdown notes + metadata index) runnable anytime by the user.
  2. Scheduled logical `pg_dump --schema=public` export via a private GitHub Actions workflow or local CLI script.
