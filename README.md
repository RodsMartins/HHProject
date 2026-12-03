# HH — Procrastination intervention app

French-language web app delivering a procrastination intervention for a psychology master's research study.

- **Participants** open a personal link (`/s/<code>`), set a password on first visit, then go through a baseline questionnaire, sub-objectives, a profile-based set of exercises, and recurring practice reminders (web push).
- **Researchers** use an admin console (`/admin`) to manage participants, edit exercise content, follow reminders, view responses and export CSV data.

## Stack

- Next.js 15 (App Router) / React 19, TypeScript, Tailwind CSS v4
- PostgreSQL 16 with Drizzle ORM
- Web Push (VAPID) via a service worker (PWA)
- Docker Compose: `postgres`, `app`, and a small `cron` container that triggers reminders every minute

## Project structure

```
app/            Next.js application
  app/s/[code]/   participant surface (pages + API routes)
  app/admin/      admin console
  content/        default exercise, profile and questionnaire content
  lib/            database, auth, content resolution, push, CSV export
  components/     UI components
cron/           reminder trigger loop
db/schema.sql   database schema (applied on first boot)
db/migrations/  incremental SQL migrations (applied manually)
```

Content shown to participants is resolved at runtime from three layers: the defaults in `app/content/`, per-field admin overrides, and admin-authored custom exercises.

## Running locally

1. Copy `.env.example` to `.env` and fill in the values.
2. The compose file attaches the app to an external `proxy-network` (used by a reverse proxy in production). Create it once with `docker network create proxy-network`, or remove it from `docker-compose.yml`.
3. Start the stack:

```bash
docker compose up -d --build
```

The app is served on `http://127.0.0.1:3001`. The first admin account is created from `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`.

For development without Docker:

```bash
cd app
npm install
npm run dev   # requires DATABASE_URL and the other variables in the environment
```

## Database

**Creating the database:** nothing to do manually. On its first start, the `postgres` container runs `db/schema.sql`, which creates the full schema (18 tables). The app then seeds the first admin account from `.env`. Without Docker, run it yourself on an empty database:

```bash
psql "$DATABASE_URL" -f db/schema.sql
```

The script is idempotent (`IF NOT EXISTS` everywhere), so re-running it is safe. `app/lib/schema.ts` mirrors it for the Drizzle query layer.

| Area | Tables |
|---|---|
| Admin | `admin_user`, `admin_session`, `admin_push_subscription` |
| Participants & auth | `participant`, `participant_session` |
| Study data | `response` (questionnaire answers), `exercise_attempt` (exercise practice), `participant_artifact` (contracts, sub-objectives, check-ins), `participant_task` (to-do list) |
| Reminders & push | `practice_schedule`, `push_subscription`, `notification_log` |
| Content | `content_override` (admin edits of default content), `custom_exercise`, `audio_asset` |
| Satisfaction survey (uMARS) | `survey_invitation`, `survey_response` |
| Analytics | `event_log` |

### Migrations

Only needed to upgrade a database created with an older version. Apply new files from `db/migrations/` in order:

```bash
docker exec -i hh-postgres psql -U hh -d hh < db/migrations/0XX_name.sql
```
