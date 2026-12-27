# Storage Strategy — Forma

**Status:** Planned Architecture (Phase 0 — Design Only)  
**Target Operating Cost:** ₹0 / month

---

## 1. Hybrid Storage Architecture

Because a single free-tier cloud bucket cannot hold years of textbooks, lecture recordings, and scanned notes without overflowing, Forma separates data by size, mutability, and query requirements across five complementary storage tiers:

| Tier                              | Technology                                           | Stored Data                                                                                                                                                    | Rationale                                                                                                                                    |
| --------------------------------- | ---------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| **Structured Metadata & Content** | Supabase PostgreSQL                                  | Profiles, spaces, folders, resource metadata, goals, tasks, roadmaps, notes, flashcards, study sessions, OCR text                                              | Relational integrity, full-text search, Row-Level Security, ~500 MB free-tier database limit (very generous for text & metadata).            |
| **Primary Small-File Storage**    | Private Supabase Storage                             | Camera captures, compressed handwritten notes, scanned PDFs, small docs, thumbnails                                                                            | Fast signed-URL access, native RLS alignment with Supabase Auth, conserved within ~1 GB free storage & ~5 GB monthly egress.                 |
| **Large-File User Storage**       | Google Drive API (user's own Drive)                  | Large textbooks/PDFs, course videos, large presentations, heavy attachments                                                                                    | Offloads multi-megabyte binaries to the user's personal 15 GB Google Drive quota; Forma stores the Drive file ID and metadata in PostgreSQL. |
| **External Web References**       | URLs + Metadata in PostgreSQL                        | Websites, YouTube videos/playlists, GitHub repositories, online courses                                                                                        | Zero binary storage cost; embedded playback or external links with local progress/bookmarks.                                                 |
| **Client Offline Cache & Queue**  | IndexedDB (`Dexie.js`, later phase) + `localStorage` | Pending camera captures, offline notes/inbox items, cached PDFs/decks (`IndexedDB`); non-sensitive UI preferences like sidebar collapse state (`localStorage`) | Enables instant UI load and offline capture without storing secrets or sensitive auth tokens in `localStorage`.                              |

---

## 2. File Validation, Size Limits & Compression

- **Pre-Upload Client Validation:** Check file extension, MIME type, and maximum per-tier size before initiating upload.
- **Server/Storage Policy Enforcement:** Bucket MIME allowlist and max object size limits configured on the Supabase bucket; reject executable scripts/binaries (`exe`, `bat`, `sh`, `msi`, untrusted `svg` served inline).
- **Camera & Scanner Compression:**
  - Photographs from Module 05 are resized/compressed via Canvas (`WebP`/`JPEG` quality ~0.82, max long-edge e.g. `2048px`) and stripped of unnecessary EXIF bloat while normalizing orientation first.
  - Scanned multi-page documents default to high-contrast grayscale/B&W mode and compressed PDF assembly (`PDF-lib`), keeping lecture scans under a few hundred KB per page.
  - Original uncropped images are preserved only when the user opts in (and routed to Google Drive if size warrants).

---

## 3. Private Access & Lifecycle Rules

1. **Zero Public Buckets:** All Supabase buckets are private (`public = false`).
2. **Scoped Object Keys:** Objects are stored under `<user_id>/<file_id>/<sanitized_filename>` so path prefixes map directly to ownership policies.
3. **Ephemeral Signed URLs:** Files are previewed or downloaded using short-lived signed URLs (`60–300s` TTL) generated for the authenticated owner session—never permanent CDN URLs.
4. **Two-Phase Upload & Orphan Handling:**
   - Insert `files` metadata row with `upload_status = 'pending'`.
   - Upload binary to Supabase Storage / Google Drive.
   - Mark `upload_status = 'ready'` on confirmation; if upload fails, mark `'failed'` so the UI offers one-tap retry.
   - A periodic cleanup pass removes `'pending'`/`'failed'` storage objects older than a safe grace window (e.g., 24h) and purges storage blobs after soft-deleted records expire.

---

## 4. Free-Tier Quotas, Monitoring & Export

- **Free-Tier Awareness:**
  - Supabase Free Plan (subject to provider terms): ~500 MB database, ~1 GB file storage, ~5 GB egress/month, projects pause after prolonged inactivity.
  - Cloudflare Pages Free Plan: unlimited static asset bandwidth, 500 builds/month.
  - Google Drive Free Personal Plan: 15 GB shared across Google account.
- **Storage Consumption Telemetry (In-App):** Sum `files.size_bytes` per `storage_provider` inside PostgreSQL so the user sees exact local/Supabase usage vs. soft warning thresholds (e.g., 80%) and can migrate large folders to Google Drive early.
- **Full Data Portability:** Export tool generates a downloadable archive containing all PostgreSQL records (JSON), all Notes (`.md`), and links/manifests for Drive/Supabase files so the user retains 100% ownership.
