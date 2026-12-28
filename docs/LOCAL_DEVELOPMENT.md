# Local Backend Development — Forma

This guide describes Forma's local-first backend workflow built with **Docker Desktop** and the project-local **Supabase CLI** (`supabase` `^3.8.0`). All development backend services run locally on `127.0.0.1` inside isolated Docker containers at ₹0/month.

---

## 1. Prerequisites

- **Windows 10 / 11** with **Docker Desktop** installed (WSL 2 backend recommended; ~1.5–2.5 GB available RAM when running the stack).
- **Node.js `24.24.0`** and **npm `11.21.3`**.
- **Project-local Supabase CLI** installed in `devDependencies` (`npm install`). Do not install Supabase globally.
- Clean local ports for Forma (`forma-local`): `54320`, `54321`, `54322`, `54323`, `54324`, `54327`, `54329`, `8083`.

> **Isolation Rule:** Never link this repository to or reuse credentials from any unrelated project (such as CampusGuard). When cloud deployment begins later, Forma uses one dedicated Forma Supabase production project only.

---

## 2. Starting Docker Desktop & Local Supabase

### Step 1: Start Docker Desktop

Launch **Docker Desktop** from the Windows Start Menu and wait until the engine status shows **Running**. Verify in PowerShell:

```powershell
docker info --format "{{.ServerVersion}}"
```

If Docker Engine is stopped, Docker returns a pipe connection error (`//./pipe/dockerDesktopLinuxEngine`). Start Docker Desktop before starting Supabase.

### Step 2: Start Forma Local Services

Run from `C:\Users\mdars\OneDrive\Desktop\Forma\Forma`:

```powershell
npm run db:start
```

(Equivalent to `npx supabase start`.) On first launch, Docker pulls PostgreSQL 17, Auth (GoTrue), Storage API, PostgREST, Realtime, Edge Runtime, Mailpit, and Supabase Studio images. Subsequent startups take only a few seconds.

---

## 3. Local Service URLs (Configured Without Credentials)

Configured in [supabase/config.jsonc](../supabase/config.jsonc) (`"project_id": "forma-local"`):

| Service                                    | Local Address            | Purpose                                                           |
| ------------------------------------------ | ------------------------ | ----------------------------------------------------------------- |
| Supabase API Gateway (REST, Auth, Storage) | `http://127.0.0.1:54321` | `VITE_SUPABASE_URL` endpoint (`PostgREST` + `GoTrue` + `Storage`) |
| PostgreSQL 17 Database                     | `127.0.0.1:54322`        | Direct local Postgres connection (and `54320` shadow DB)          |
| Supabase Studio                            | `http://127.0.0.1:54323` | Visual table, SQL editor, Auth users, and Storage inspector       |
| Mailpit (Local Email Testing UI)           | `http://127.0.0.1:54324` | Captures signup, confirmation, and password reset emails locally  |
| Analytics / Logflare                       | `127.0.0.1:54327`        | Local container logs backend                                      |
| Edge Runtime Inspector                     | `127.0.0.1:8083`         | Local Deno inspector port (when running Edge Functions)           |

Run `npm run db:status` (`npx supabase status`) locally to inspect live URLs and retrieve the local **publishable key** (`sb_publishable_...`) or legacy **anon key**. Never paste keys, JWT secrets, service-role keys, or database passwords into documentation, screenshots, or Git commits.

---

## 4. Supabase Studio & Starting the Frontend

1. Open Supabase Studio in your browser at `http://127.0.0.1:54323` while the stack is running.
2. Start the React + Vite frontend in another PowerShell terminal:

```powershell
npm run dev
```

3. Open `http://127.0.0.1:5173/` (configured in `auth.site_url` and `auth.additional_redirect_urls` inside [supabase/config.jsonc](../supabase/config.jsonc)).

---

## 5. Stopping Services Safely & Data Persistence

- **Safe Stop (Preserves Local Data):**

```powershell
npm run db:stop
```

This runs `npx supabase stop` for `forma-local`, stopping containers while preserving Docker named volumes so PostgreSQL tables, auth test users, and storage objects remain intact for your next session.

- **Avoid `--no-backup` and global prune:** Running `supabase stop --no-backup` deletes local Docker volumes, and `docker system prune` can affect other projects. Keep volumes isolated per `project_id`.
- **No Unrelated Container Interference:** Do not run `supabase stop --all` unless you intend to stop every local Supabase project across the machine.

---

## 6. Environment Variables

Copy `.env.example` to `.env.local` (already ignored by `.gitignore`):

```powershell
Copy-Item .env.example .env.local
```

Populate client-safe variables only:

- `VITE_APP_NAME=Forma`
- `VITE_APP_ENV=development`
- `VITE_SUPABASE_URL` — local API gateway (`http://127.0.0.1:54321`)
- `VITE_SUPABASE_PUBLISHABLE_KEY` — local publishable key from `supabase status` (or fallback `VITE_SUPABASE_ANON_KEY` if only a JWT anon key is used)

**Security Rules:**

- Only `VITE_*` variables are bundled by Vite into client JavaScript.
- Never place `SUPABASE_SECRET_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, database passwords, JWT secrets, or OAuth secrets inside `.env.local` `VITE_*` keys or frontend code.

---

## 7. Migration & Project Directory Structure

Supabase CLI `v3.8.0` uses the following layout under `supabase/`:

- **`supabase/config.jsonc`** _(supersedes legacy `config.toml` in CLI v3.x)_: Project ID (`forma-local`), local ports, Postgres 17 settings, Auth redirect URLs, Storage file limits, and Studio/SMTP config. Committed to Git.
- **`supabase/migrations/`**: Timestamped, forward-only `.sql` schema migration files defining tables, constraints, triggers, indexes, and RLS policies cleanly. Committed to Git.
- **`supabase/seed.sql`**: Optional deterministic local test seed script run on explicit local reset. Never put production user data or real credentials here. Committed to Git.
- **`supabase/tests/`**: pgTAP SQL database tests (e.g., verifying RLS policies and DAG cycle prevention triggers). Committed to Git.
- **Generated TypeScript Types** _(Phase 2B+ once schema tables exist)_: Generated from the running local database via:

```powershell
npx supabase gen types typescript --local > src/types/database.types.ts
```

### Standard Schema Workflow (Phase 2B+)

1. Create a migration locally (`npx supabase migration new <name>`).
2. Review and refine the SQL carefully (constraints, indexes, `ENABLE ROW LEVEL SECURITY`).
3. Apply and test locally against Docker Postgres (`npx supabase migration up` / local tests).
4. Regenerate TypeScript types cleanly and run frontend checks.
5. Commit reviewed migration files to Git.
6. Apply migrations to Forma's single production cloud project only after explicit approval (`supabase link` / `supabase db push` in a later deployment phase).

---

## 8. Local vs. Production Cloud Environments

| Aspect         | Local Development (Now)                         | Forma Cloud Production (Later Phase)                           |
| -------------- | ----------------------------------------------- | -------------------------------------------------------------- |
| Hosting        | Local Docker Desktop (`127.0.0.1`)              | One dedicated Forma Supabase project + Cloudflare Pages        |
| Monthly Cost   | ₹0 (runs offline on your PC)                    | ₹0 (Supabase & Cloudflare free tiers)                          |
| Email Delivery | Captured locally in Mailpit (`127.0.0.1:54324`) | Real confirmation & recovery emails via Auth/SMTP              |
| Public Signups | `enable_signup = true` locally for testing      | Single-owner access locked down (allowlist / signups disabled) |
| Data Ownership | Local Docker volumes (`forma-local`)            | Cloud Postgres + periodic JSON/Markdown/pg_dump exports        |

---

## 9. Troubleshooting

### Docker Engine Not Running

- **Symptom:** `failed to connect to the docker API at npipe:////./pipe/dockerDesktopLinuxEngine`
- **Fix:** Start Docker Desktop, wait for the whale icon/engine to show Running, verify with `docker ps`, then retry `npm run db:start`.

### WSL 2 Memory Usage

- Forma's local machine has 16 GB RAM. Closing unused heavy browser tabs before starting Docker Desktop helps keep WSL 2 memory comfortable. Stop Forma containers with `npm run db:stop` when focusing strictly on offline UI tasks.

### Port Conflicts

- Inspect currently bound ports in PowerShell:

```powershell
Get-NetTCPConnection -State Listen | Where-Object { $_.LocalPort -in 54320..54329, 8083 } | Sort-Object LocalPort
```

- If another local project uses `54321–54324`, either stop that project cleanly or change the conflicting port numbers only inside Forma's `supabase/config.jsonc` (`project_id: "forma-local"`).
