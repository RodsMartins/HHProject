# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A French-language web app delivering a procrastination intervention for a psychology master's research study. Participants are anonymous (identified by an 8-char code, no login); researchers use an admin console. It's a PWA with service-worker push notifications. UI text, exercise content, and profiles are all in French — keep new user-facing strings in French.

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

**`db/schema.sql` is the source of truth** — it's idempotent (`CREATE ... IF NOT EXISTS`) and runs on container init. `app/lib/schema.ts` is the Drizzle ORM mirror used by the app (Drizzle is the query layer; `drizzle.config.ts` points at it). Migrations in `db/migrations/` (`002_`…`006_`) are **applied manually** as numbered SQL — there is no automated migration runner. When changing the schema, update `db/schema.sql`, add a migration file, and update `lib/schema.ts` together.

`lib/db.ts` exports a singleton `pg` Pool (cached on `global` in dev) and the Drizzle `db`. Server TZ matters: reminder matching compares local `HH:MM` against `TZ`.

## Two surfaces, two auth models

- **Participant** (`app/s/[code]/...`): no auth. A participant is looked up by `code` via `findParticipantByCode`. Mutations go through **route handlers** under `app/s/[code]/api/*/route.ts` (e.g. `attempt`, `response`, `contract`, `schedule`, `task`). The landing page (`s/[code]/page.tsx`) routes the participant through the flow stages by checking timestamp columns: `consentAt` → `baselineDoneAt` → `profileKey` → `accueil`.
- **Admin** (`app/admin/...`): cookie session. `middleware.ts` gates everything under `/admin` (except `/admin/login`) on the `hh_admin` cookie. `lib/session.ts` handles create/destroy/validate with sliding 30-day expiry. Admin mutations are **Next server actions** (`"use server"` inside the page files), not route handlers. The first admin is seeded from `SEED_ADMIN_*` on boot (`lib/seed.ts`).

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

- Participant work is split: structured questionnaire answers → `response` (keyed `questionKey`/`attemptN`, unique per participant+question+attempt); exercise practice → `exercise_attempt` (keyed `moduleKey`/`sectionKey` = `intro`/`core`); free-form artifacts (contracts, etc.) → `participant_artifact` (with `kind` + `archivedAt`). `lib/participant-state.ts` aggregates these into progress.
- `lib/question-registry.ts` builds the canonical question list from resolved content; CSV export (`lib/csv.ts`, `app/admin/export/`) and the admin responses view rely on it.
- Push: `push_subscription` (devices), `notification_log` (one row per schedule per day — this is the dedup key in `run-reminders`), `practice_schedule` (recurring reminders, `lib/schedule.ts`). When a participant has no device, the reminder is logged with `status: "no_device"` so the admin can follow up manually (e.g. WhatsApp). Subscriptions returning 404/410 are deleted.

## Conventions

- Path alias `@/*` → `app/`.
- Route handlers and the reminders endpoint set `runtime = "nodejs"` (Drizzle/`pg` need Node, not Edge); middleware is the only Edge code.
- IDs: participant codes and session IDs come from `lib/codes.ts` (nanoid, ambiguity-free alphabet for codes).
- Styling is Tailwind v4 (`@tailwindcss/postcss`); shared student UI primitives live in `components/student/Shell.tsx`.
