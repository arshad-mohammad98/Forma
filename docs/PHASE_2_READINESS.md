# Phase 2 Readiness — Authentication & Database Plan

**Status:** Phase 2A Local Tooling Initialised (Phase 2B Auth & Schema Next)  
**Target Stack:** Local Docker + Supabase CLI (Dev) -> One Separate Forma Supabase Cloud Project (Prod, ₹0/month Free Tier)

---

## 1. Personal-Use Access Model & Project Isolation

Forma is a private single-owner personal learning workspace—not an open public multi-tenant SaaS product. Unrestricted public registration is **inappropriate** for production:

- **One Dedicated Production Cloud Project:** Forma uses **Docker + Supabase CLI locally** for all daily backend engineering and **one separate Forma Supabase Cloud project** in production later. Never create multiple unnecessary cloud projects and never connect to or reuse environment credentials from unrelated projects (such as CampusGuard).
- **Single-Owner Restriction in Production:** Disable arbitrary self-signup (`Enable sign ups = OFF` in Supabase Auth settings after initial owner account creation, or restrict signups with an explicit email allowlist / Postgres `before_user_created` Auth hook).
- Require confirmed email verification (`Confirm email = ON`) in production before granting workspace sessions (while local Mailpit captures confirmation links at `http://127.0.0.1:54324` during development).

---

## 2. Environment Setup Overview

1. **Local Development (Phase 2A+):** Run the isolated Docker stack (`project_id: "forma-local"`) via `npm run db:start` (`127.0.0.1:54321–54324`, Postgres 17). No cloud quotas or billing are touched during schema iteration.
2. **Production Cloud Project (Later Deployment Phase):** Create **one** dedicated Forma Supabase project (`forma-prod`), configure **Site URL** and **Redirect URLs** to the Cloudflare Pages domain (`https://<your-pages-domain>/**`), enforce strict RLS on all `public` tables, and configure the private storage bucket `forma-user-files` (`Public = false`).

---

## 3. Environment Variables & Secrets Separation

| Variable                                    | Visibility                                   | Environment                                 | Purpose                                                                      |
| ------------------------------------------- | -------------------------------------------- | ------------------------------------------- | ---------------------------------------------------------------------------- |
| `VITE_SUPABASE_URL`                         | Public-safe client config                    | `.env.local` (dev), Cloudflare Pages (prod) | Local API gateway (`http://127.0.0.1:54321`) or production project URL       |
| `VITE_SUPABASE_PUBLISHABLE_KEY`             | Public-safe client config (protected by RLS) | `.env.local` (dev), Cloudflare Pages (prod) | Modern Supabase browser publishable key (`sb_publishable_...`)               |
| `VITE_SUPABASE_ANON_KEY`                    | Public-safe compatibility fallback           | `.env.local` if environment emits JWT anon  | Legacy browser anon key compatibility when publishable key is not emitted    |
| `SUPABASE_SECRET_KEY` / `_SERVICE_ROLE_KEY` | **Strictly server/CLI only**                 | Local CLI / private CI only                 | Never prefixed with `VITE_`; never shipped to browser or `.env.local` client |

---

## 4. Recommended Authentication & Session Flow

1. **Client Adapter (`src/lib/supabase.ts`):** Single typed `@supabase/supabase-js` client configured with `persistSession: true`, `autoRefreshToken: true`, and `detectSessionInUrl: true` (PKCE flow).
2. **Auth Context / Session Hydration:** Subscribe to `supabase.auth.onAuthStateChange` inside the app root, rendering a restrained `Skeleton` state until initial session check resolves so protected routes never flash unauthenticated data.
3. **Route Protection:** Wrap workspace routes inside `<RequireAuth>` redirecting unauthenticated requests to `/login` (with post-login return path preservation).
4. **Password Recovery:** Provide a dedicated `/forgot-password` and `/reset-password` route handling Supabase recovery tokens (`PASSWORD_RECOVERY` auth event).
5. **Logout Behaviour:** Call `supabase.auth.signOut()`, clear remote query caches (e.g., TanStack Query `queryClient.clear()`), reset active in-memory workspace state, and avoid leaving cached sensitive learning records behind. Non-sensitive UI preferences (`forma.sidebar.collapsed`) can remain intact.

---

## 5. Google OAuth Considerations

- Keep primary authentication (Email/Password) independent of Google Drive permissions so logging in never forces broad Google account scopes.
- If Google Sign-In is enabled later, enforce the same single-owner email allowlist so random Google accounts cannot sign in and provision new workspaces.
- Reserve Google Drive permissions (`drive.file` minimal scope) strictly for Phase 15 file storage integration.

---

## 6. Database Schema, Profile Provisioning & Migrations

1. **Migrations (`supabase/migrations/`):** Manage all schema changes as numbered, forward-only SQL migrations (`0001_initial_profiles_and_settings.sql`, etc.) tested locally before remote push.
2. **Automatic Profile Creation:** Attach an `AFTER INSERT ON auth.users` trigger (`SECURITY DEFINER`, pinned `search_path = public`) creating matching `profiles` and default `user_settings` rows atomically on account creation.
3. **Row-Level Security Strategy:**
   - Enable RLS on 100% of tables (`ALTER TABLE ... ENABLE ROW LEVEL SECURITY`).
   - Apply explicit `SELECT`, `INSERT`, `UPDATE`, `DELETE` policies enforcing `(SELECT auth.uid()) = user_id` (`WITH CHECK` on writes).
   - Never rely solely on frontend filtering to enforce ownership.

---

## 7. Private File Storage Strategy

- Store user uploads inside private bucket `forma-user-files` keyed as `<user_id>/<file_id>/<sanitized_filename>`.
- Enforce Storage RLS policies verifying `(storage.foldername(name))[1] = (SELECT auth.uid())::text`.
- Issue short-lived signed URLs (`60–300s`) for previews and downloads—never expose permanent public URLs.

---

## 8. Account-Scoped Local Preferences & Free-Tier Constraints

- **Account-Scoped `localStorage`:** [storage.ts](file:///C:/Users/mdars/OneDrive/Desktop/Forma/Forma/src/lib/storage.ts) already generates keys via `buildScopedStorageKey(baseKey, accountScope)`. In Phase 2:
  - Pass `user.id` once authenticated (`forma.quick-access.<userId>`, `forma.recent-routes.<userId>`).
  - Optionally offer a one-time import of pre-auth `.local` shortcuts/recents on initial login, or keep `.local` isolated so multiple accounts on one browser stay strictly separated.
  - Never store auth tokens manually or place credentials/notes in `localStorage`.
- **Supabase Free-Tier Limits:**
  - ~500 MB PostgreSQL database, ~1 GB file storage, ~5 GB monthly egress, 50,000 monthly active users.
  - Projects pause after 7 days of zero database traffic; regular daily study usage keeps it warm, and full in-app JSON/Markdown export protects data ownership.

---

## 9. Setup Sequence for Phase 2B+

1. Ensure Docker Desktop is running and run `npm run db:start` inside Forma (`project_id: "forma-local"`).
2. Copy `.env.example` to `.env.local` and populate `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` from `npm run db:status`.
3. Install `@supabase/supabase-js` and `zod` cleanly in Phase 2B and write reviewed SQL migrations inside `supabase/migrations/`.
4. Create **one** separate Forma Supabase Cloud project (`forma-prod`) only when preparing remote deployment, never touching unrelated projects.
