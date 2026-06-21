-- Procrastination intervention DB schema (v1)
-- Idempotent: safe to re-run.

CREATE EXTENSION IF NOT EXISTS citext;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS admin_user (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email         CITEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at    TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS admin_session (
  id            TEXT PRIMARY KEY,
  admin_user_id UUID NOT NULL REFERENCES admin_user(id) ON DELETE CASCADE,
  expires_at    TIMESTAMPTZ NOT NULL,
  created_at    TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS admin_session_user_idx ON admin_session(admin_user_id);

CREATE TABLE IF NOT EXISTS participant (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code              TEXT UNIQUE NOT NULL,
  label             TEXT,
  profile_key       TEXT,
  consent_at        TIMESTAMPTZ,
  baseline_done_at  TIMESTAMPTZ,
  finished_at       TIMESTAMPTZ,
  created_at        TIMESTAMPTZ DEFAULT now(),
  last_seen_at      TIMESTAMPTZ DEFAULT now(),
  archived_at       TIMESTAMPTZ,
  notes             TEXT
);

CREATE INDEX IF NOT EXISTS participant_code_idx ON participant(code);
CREATE INDEX IF NOT EXISTS participant_active_idx
  ON participant (created_at DESC) WHERE archived_at IS NULL;

CREATE TABLE IF NOT EXISTS content_override (
  id          BIGSERIAL PRIMARY KEY,
  scope       TEXT NOT NULL,
  scope_key   TEXT NOT NULL,
  field       TEXT NOT NULL,
  value       TEXT NOT NULL,
  updated_at  TIMESTAMPTZ DEFAULT now(),
  updated_by  UUID REFERENCES admin_user(id) ON DELETE SET NULL,
  UNIQUE (scope, scope_key, field)
);

CREATE INDEX IF NOT EXISTS content_override_lookup_idx
  ON content_override (scope, scope_key);

CREATE TABLE IF NOT EXISTS response (
  id              BIGSERIAL PRIMARY KEY,
  participant_id  UUID NOT NULL REFERENCES participant(id) ON DELETE CASCADE,
  question_key    TEXT NOT NULL,
  module_key      TEXT,
  attempt_n       INT NOT NULL DEFAULT 1,
  answer          JSONB NOT NULL,
  created_at      TIMESTAMPTZ DEFAULT now(),
  UNIQUE (participant_id, question_key, attempt_n)
);

CREATE INDEX IF NOT EXISTS response_participant_idx ON response(participant_id, question_key);
CREATE INDEX IF NOT EXISTS response_module_idx ON response(module_key);

CREATE TABLE IF NOT EXISTS exercise_attempt (
  id              BIGSERIAL PRIMARY KEY,
  participant_id  UUID NOT NULL REFERENCES participant(id) ON DELETE CASCADE,
  module_key      TEXT NOT NULL,
  exercise_key    TEXT NOT NULL,
  payload         JSONB NOT NULL,
  created_at      TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS attempt_participant_idx ON exercise_attempt(participant_id, created_at DESC);
CREATE INDEX IF NOT EXISTS attempt_exercise_idx ON exercise_attempt(exercise_key);

CREATE TABLE IF NOT EXISTS audio_asset (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key         TEXT UNIQUE NOT NULL,
  filename    TEXT NOT NULL,
  mime        TEXT NOT NULL,
  size_bytes  INT NOT NULL,
  uploaded_by UUID REFERENCES admin_user(id) ON DELETE SET NULL,
  created_at  TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS event_log (
  id              BIGSERIAL PRIMARY KEY,
  participant_id  UUID REFERENCES participant(id) ON DELETE CASCADE,
  kind            TEXT NOT NULL,
  meta            JSONB DEFAULT '{}'::jsonb,
  created_at      TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS event_log_participant_idx ON event_log(participant_id, created_at DESC);

-- Participant accounts + sessions + sub-objectives + admin push (migration 007)
ALTER TABLE participant ADD COLUMN IF NOT EXISTS password_hash TEXT;
ALTER TABLE participant ADD COLUMN IF NOT EXISTS must_change_password BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE participant ADD COLUMN IF NOT EXISTS sub_objectives_done_at TIMESTAMPTZ;

CREATE TABLE IF NOT EXISTS participant_session (
  id             TEXT PRIMARY KEY,
  participant_id UUID NOT NULL REFERENCES participant(id) ON DELETE CASCADE,
  expires_at     TIMESTAMPTZ NOT NULL,
  created_at     TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS participant_session_pid_idx ON participant_session(participant_id);

CREATE TABLE IF NOT EXISTS admin_push_subscription (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_user_id UUID NOT NULL REFERENCES admin_user(id) ON DELETE CASCADE,
  endpoint      TEXT NOT NULL,
  keys          JSONB NOT NULL,
  user_agent    TEXT,
  created_at    TIMESTAMPTZ DEFAULT now(),
  last_ok_at    TIMESTAMPTZ,
  failed_at     TIMESTAMPTZ,
  UNIQUE (admin_user_id, endpoint)
);

-- Couleur de tâche (migration 008)
ALTER TABLE participant_task ADD COLUMN IF NOT EXISTS color TEXT;
