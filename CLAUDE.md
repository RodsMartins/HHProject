# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A French-language web app delivering a procrastination intervention for a psychology master's research study. Participants are reached by a personal 8-char code in the URL (`/s/[code]`) and set a **password on first visit** (account + session cookie); researchers use a separate admin console. It's a PWA with service-worker push notifications (for participants and, optionally, admins). UI text, exercise content, and profiles are all in French — keep new user-facing strings in French.

## Layout & deployment

Three Docker services (`docker-compose.yml`), networked over `hh-internal`:
- **`app/`** — the Next.js 15 (App Router) / React 19 application, the only code you normally edit.
- **`cron/`** — a tiny Alpine container running `run.sh`: a `while` loop that `curl`s `app:3000/api/internal/run-reminders` every minute, aligned to the minute boundary. Authenticates with `CRON_SECRET`.
- **`postgres`** — Postgres 16. On first boot it runs `db/schema.sql` (mounted into `docker-entrypoint-initdb.d`). Host port is **5434**; the app is exposed at **127.0.0.1:3001**.

The app builds as a Next standalone server (`output: "standalone"` in `next.config.ts`). `pg`, `pgpass`, `bcryptjs` are marked `serverExternalPackages`.

## Commands

All app commands run from `app/`:
```bash
cd app
npm install
npm run dev      # next dev (local, expects DATABASE_URL etc. in env)
npm run build    # next build (standalone)
npm run lint     # next lint
```
There is **no test framework** in this project.

Full stack:
```bash
docker compose up -d --build     # postgres + app + cron
```
Requires a `.env` (see `.env.example`): `DB_PASSWORD`, `SESSION_SECRET`, `SEED_ADMIN_EMAIL`/`SEED_ADMIN_PASSWORD`, `PUBLIC_URL`, `VAPID_*`, `CRON_SECRET`, `TZ` (default `Europe/Zurich`).

## Database

**`db/schema.sql` is the source of truth** — it's idempotent (`CREATE ... IF NOT EXISTS`) and runs on container init. `app/lib/schema.ts` is the Drizzle ORM mirror used by the app (Drizzle is the query layer; `drizzle.config.ts` points at it). Migrations in `db/migrations/` (`002_`…`007_`) are **applied manually** as numbered SQL — there is no automated migration runner (apply with `docker exec -i hh-postgres psql -U hh -d hh < db/migrations/00X.sql`). When changing the schema, update `db/schema.sql`, add a migration file, update `lib/schema.ts`, **and apply it to the running DB** together.

`lib/db.ts` exports a singleton `pg` Pool (cached on `global` in dev) and the Drizzle `db`. Server TZ matters: reminder matching compares local `HH:MM` against `TZ`.

## Two surfaces, two auth models

- **Participant** (`app/s/[code]/...`): **password auth**. `app/s/[code]/layout.tsx` is the gate for every participant page: it loads the participant by `code`, then renders `ParticipantAuth` instead of the page when there's no `passwordHash` (signup), no valid session for this participant (login), or `mustChangePassword` is set after an admin reset (forced change). Sessions = `participant_session` table + cookie `hh_p` (90-day sliding), managed in `lib/participant-auth.ts`; auth itself is the route handler `s/[code]/api/auth` (actions `signup`/`login`/`change`/`logout`). NB: the gate is page-level — the other `s/[code]/api/*` route handlers (`attempt`, `response`, `contract`, `schedule`, `sous-objectif`, `task`) do **not** re-check the session. The landing page (`s/[code]/page.tsx`) routes through the flow stages by timestamp columns: `consentAt` → `baselineDoneAt` → `subObjectivesDoneAt` → `profileKey`; once `profileKey` is set it shows the "welcome-back" check-in (objective reminder + 1–10 self-rating) instead of the intro landing.
- **Admin** (`app/admin/...`): cookie session. `middleware.ts` gates everything under `/admin` (except `/admin/login` and `/admin/api/audio`) on the `hh_admin` cookie. `lib/session.ts` handles create/destroy/validate with sliding 30-day expiry. Admin mutations are mostly **Next server actions** (`"use server"` inside the page files); the exceptions are **route handlers** for large/multipart or client-driven cases: `admin/api/audio` (audio upload — see Gotchas) and `admin/api/push-subscribe` (admin device opt-in). The first admin is seeded from `SEED_ADMIN_*` on boot (`lib/seed.ts`).

  **Why `middleware.ts` excludes `/admin/api/audio`:** routes that pass through middleware have their request body capped at 10 MB, which truncates large audio uploads (`Unexpected end of form`). The matcher is a negative-lookahead so that route skips middleware; it enforces auth itself via `getSession`. The reverse proxy must also allow a large body for it — see `nginx/proc.conf` `location ^/admin/api/audio` (50m).

## Content & the override layer (important)

Exercise/profile/baseline content lives as hardcoded TypeScript in `app/content/`:
- `content/exercises/*.ts` — eight exercises, registered in `content/index.ts` (both a map and an ordered list).
- `content/profiles.ts` — participant personas (Camille, Alex, Sarah, Julien, …), each listing which exercise keys it includes.
- `content/baseline.ts` — the intake questionnaire sections.
- `content/types.ts` — the `Item` union (`likert`, `checkbox`, `radio`, `text`, `audio`, `info`, `two_axis`, `pomodoro_timer`, `contract_form`, `task_list`). Each exercise has `introItems` + `coreItems`.

**Do not treat the hardcoded content as the rendered content.** At runtime, `lib/resolve-content.ts` (`getResolvedContent`, React-`cache`d per request) layers three sources:
1. hardcoded defaults,
2. the `content_override` table — per-field admin edits keyed by `scope|scopeKey|field` (`lib/overrides.ts`), edited from `/admin/content/*`,
3. the `custom_exercise` table — admin-authored exercises (`lib/custom-exercises.ts`), merged into the exercise list and into profiles by `profileKeys`.

Always read content through `getResolvedContent` / `getResolvedExercise` / `getExercisesForProfileResolved`, never directly from `content/`, when rendering or exporting participant-facing data. When adding a new `Item` kind, update the switch in **both** `resolveItem` (resolve-content.ts) and `question-registry.ts`, plus the renderers in `components/student/`.

## Data model notes

- Participant work is split: structured questionnaire answers → `response` (keyed `questionKey`/`attemptN`, unique per participant+question+attempt; the first baseline section is now demographics, keys `demo_*`); exercise practice → `exercise_attempt` (keyed `moduleKey`/`sectionKey` = `intro`/`core` — `sectionKey` **must** be sent by clients and persisted, it drives "tested vs not", intro-skip and self-practice); free-form artifacts → `participant_artifact` keyed by `kind` + `archivedAt`: `contract` (Alex, emotions), `contract_pensee` (Julien, thoughts), `sous_objectif` (sub-objective with `payload.score` 0–10), `objectif_checkin` (per-login 1–10 self-rating). `lib/participant-state.ts` aggregates these into progress and exposes the per-kind getters.
- Accounts/auth tables: `participant.password_hash` / `must_change_password` / `sub_objectives_done_at` columns; `participant_session`; `admin_push_subscription` (admin web-push devices, notified by `notifyAdmins` in `lib/push.ts` when a participant creates a `practice_schedule`).
- `lib/question-registry.ts` builds the canonical question list from resolved content; CSV export (`lib/csv.ts`, `app/admin/export/`) and the admin responses view rely on it.
- Push: `push_subscription` (devices), `notification_log` (one row per schedule per day — this is the dedup key in `run-reminders`), `practice_schedule` (recurring reminders, `lib/schedule.ts`). When a participant has no device, the reminder is logged with `status: "no_device"` so the admin can follow up manually (e.g. WhatsApp). Subscriptions returning 404/410 are deleted.

## Conventions

- Path alias `@/*` → `app/`.
- Route handlers and the reminders endpoint set `runtime = "nodejs"` (Drizzle/`pg` need Node, not Edge); middleware is the only Edge code.
- IDs: participant codes and session IDs come from `lib/codes.ts` (nanoid, ambiguity-free alphabet for codes).
- Styling is Tailwind v4 (`@tailwindcss/postcss`); shared student UI primitives live in `components/student/Shell.tsx`.
