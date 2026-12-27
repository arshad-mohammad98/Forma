# Security and Privacy — Forma

**Status:** Planned Controls & Phase 0 Guardrails  
**Scope:** Private personal learning workspace (single-owner accounts, zero third-party tracking)

---

## 1. Core Security & Privacy Commitments

1. **Private by Default:** Every record and file belongs strictly to a single authenticated account. There are no public profiles, public buckets, or unauthenticated workspace views.
2. **Zero Hidden Tracking:** No third-party analytics SDKs, ad trackers, session-replay scripts, or external font CDNs (`Google Fonts`) that leak user IP/reading activity. Fonts are bundled locally (`@fontsource`).
3. **Least-Privilege Keys:**
   - Client builds (Vite / Cloudflare Pages) only ever receive public-safe client variables (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`).
   - `SUPABASE_SERVICE_ROLE_KEY` must **never** exist in frontend code, `.env.example` client prefixes, browser storage, or client CI bundles.
4. **Minimal Personal Data:** Collect only the email/auth identifier and display name needed to operate the user's private account.

---

## 2. Authentication, Authorization & Isolation

- **Authentication:** Supabase Auth (email/password or magic link; optional Google OAuth only when user connects Google Drive).
- **Database Isolation:** PostgreSQL Row-Level Security (RLS) enforced on every user table with `auth.uid() = user_id`. Even direct REST/PostgREST requests with the anon key cannot access another user's rows.
- **Storage Isolation:** Private bucket policies restrict `INSERT`, `SELECT`, `UPDATE`, and `DELETE` to objects prefixed with the authenticated user's UID (`<user_id>/...`).
- **Google Drive Scope Minimization:** When Module 04/16 Google Drive integration is added, request the narrowest appropriate Drive scope (`drive.file` so Forma accesses only files created or explicitly opened with Forma, avoiding broad read access to unrelated personal Drive files).

---

## 3. Input Validation, Content Safety & XSS Prevention

- **Schema Validation:** All user inputs and API payloads validated via strict `Zod` schemas before persistence (introduced in Phase 1+).
- **Safe Rendering:**
  - Never inject unsanitized HTML (`dangerouslySetInnerHTML`) from notes, clipped web pages, or imported Markdown.
  - Notes serialize via structured Tiptap JSON / safe Markdown rendering; external links validate `http:`/`https:` schemes (rejecting `javascript:` or `data:` URLs).
  - Uploaded SVGs or HTML files must not be executed inline inside the app origin; downloadable attachments use `Content-Disposition: attachment` or sandboxed preview rendering.
- **MIME & File Verification:** Validate both file extension and magic bytes/MIME headers on upload; enforce strict size ceilings per file type.

---

## 4. Client Storage & Offline Hygiene

- **What goes in `localStorage`:** Only non-sensitive UI state (e.g., sidebar collapsed state, preferred list/grid density).
- **What stays out of `localStorage`:** Never store notes, file contents, OCR text, API keys, or custom secret tokens in `localStorage`.
- **IndexedDB (Future Offline Phase):** Stores local study queues and cached documents with explicit user-initiated "Clear local cache / Sign out & wipe offline data" controls for shared or borrowed devices.

---

## 5. Secrets & CI/CD Hygiene

- `.env` and `.env*.local` are gitignored; only `.env.example` with empty placeholder keys is committed.
- Future CI workflows include dependency vulnerability audits (`npm audit`), static lint checks, and secret-scanning guardrails before deployment.
- Security-sensitive changes (RLS policies, auth flows, signed-URL endpoints) require explicit verification tests before merging.
