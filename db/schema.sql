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

-- Exercises restructure: profile choice, intro/core sections, artifacts, custom exercises (migration 003)
ALTER TABLE participant ADD COLUMN IF NOT EXISTS profile_chosen_at TIMESTAMPTZ;
ALTER TABLE exercise_attempt ADD COLUMN IF NOT EXISTS section_key TEXT;

CREATE TABLE IF NOT EXISTS participant_artifact (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_id  UUID NOT NULL REFERENCES participant(id) ON DELETE CASCADE,
  kind            TEXT NOT NULL,
  payload         JSONB NOT NULL,
  created_at      TIMESTAMPTZ DEFAULT now(),
  archived_at     TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS artifact_participant_kind_idx
  ON participant_artifact (participant_id, kind, created_at DESC) WHERE archived_at IS NULL;

CREATE TABLE IF NOT EXISTS custom_exercise (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key             TEXT UNIQUE NOT NULL,
  spec            JSONB NOT NULL,
  profile_keys    TEXT[] DEFAULT '{}'::text[],
  featured        BOOLEAN DEFAULT false,
  ordering        INT DEFAULT 0,
  enabled         BOOLEAN DEFAULT true,
  created_at      TIMESTAMPTZ DEFAULT now(),
  updated_at      TIMESTAMPTZ DEFAULT now()
);

-- Participant to-do list (migration 004)
CREATE TABLE IF NOT EXISTS participant_task (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_id  UUID NOT NULL REFERENCES participant(id) ON DELETE CASCADE,
  text            TEXT NOT NULL,
  priority        TEXT NOT NULL DEFAULT 'P2' CHECK (priority IN ('P1', 'P2', 'P3')),
  due_date        DATE,
  done_at         TIMESTAMPTZ,
  created_at      TIMESTAMPTZ DEFAULT now(),
  updated_at      TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS task_participant_active_idx
  ON participant_task (participant_id, priority, created_at DESC)
  WHERE done_at IS NULL;

CREATE INDEX IF NOT EXISTS task_participant_all_idx
  ON participant_task (participant_id, created_at DESC);

-- Recurring practice reminders (migration 005)
CREATE TABLE IF NOT EXISTS practice_schedule (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_id  UUID NOT NULL REFERENCES participant(id) ON DELETE CASCADE,
  exercise_key    TEXT NOT NULL,
  frequency       TEXT NOT NULL CHECK (frequency IN ('daily', 'every_2_days', 'twice_weekly', 'custom')),
  time_of_day     TEXT NOT NULL,   -- 'HH:MM'
  days_of_week    INT[] DEFAULT '{}'::int[],  -- 0=Sunday..6=Saturday (twice_weekly/custom)
  starts_at       DATE,
  notes           TEXT,
  paused_at       TIMESTAMPTZ,
  created_at      TIMESTAMPTZ DEFAULT now(),
  updated_at      TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS schedule_participant_idx
  ON practice_schedule (participant_id, exercise_key);

CREATE INDEX IF NOT EXISTS schedule_active_idx
  ON practice_schedule (time_of_day) WHERE paused_at IS NULL;

-- Web push devices + reminder log (migration 006)
CREATE TABLE IF NOT EXISTS push_subscription (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_id  UUID NOT NULL REFERENCES participant(id) ON DELETE CASCADE,
  endpoint        TEXT NOT NULL,
  keys            JSONB NOT NULL,
  user_agent      TEXT,
  created_at      TIMESTAMPTZ DEFAULT now(),
  last_ok_at      TIMESTAMPTZ,
  failed_at       TIMESTAMPTZ,
  UNIQUE (participant_id, endpoint)
);

CREATE INDEX IF NOT EXISTS push_sub_participant_idx ON push_subscription (participant_id);

CREATE TABLE IF NOT EXISTS notification_log (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_id  UUID NOT NULL REFERENCES participant(id) ON DELETE CASCADE,
  schedule_id     UUID REFERENCES practice_schedule(id) ON DELETE SET NULL,
  exercise_key    TEXT,
  for_date        DATE NOT NULL,
  sent_at         TIMESTAMPTZ DEFAULT now(),
  delivered       BOOLEAN DEFAULT false,
  clicked_at      TIMESTAMPTZ,
  status          TEXT DEFAULT 'sent',
  UNIQUE (schedule_id, for_date)
);

CREATE INDEX IF NOT EXISTS notif_participant_idx ON notification_log (participant_id, sent_at DESC);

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

-- Enquête de satisfaction uMARS (migration 009)

CREATE TABLE IF NOT EXISTS survey_invitation (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  token        TEXT UNIQUE NOT NULL,
  label        TEXT,
  created_at   TIMESTAMPTZ DEFAULT now(),
  completed_at TIMESTAMPTZ,
  revoked_at   TIMESTAMPTZ,
  archived_at  TIMESTAMPTZ  -- migration 010
);

CREATE TABLE IF NOT EXISTS survey_response (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_id       UUID UNIQUE NOT NULL REFERENCES survey_invitation(id) ON DELETE CASCADE,
  submitted_at        TIMESTAMPTZ DEFAULT now(),
  prelim_used_similar BOOLEAN NOT NULL,
  prelim_functions    TEXT,
  prelim_helped       TEXT,
  q1  INT NOT NULL CHECK (q1  BETWEEN 1 AND 5),
  q2  INT NOT NULL CHECK (q2  BETWEEN 1 AND 5),
  q3  INT NOT NULL CHECK (q3  BETWEEN 1 AND 5),
  q4  INT NOT NULL CHECK (q4  BETWEEN 1 AND 5),
  q5  INT NOT NULL CHECK (q5  BETWEEN 1 AND 5),
  q6  INT NOT NULL CHECK (q6  BETWEEN 1 AND 5),
  q7  INT NOT NULL CHECK (q7  BETWEEN 1 AND 5),
  q8  INT NOT NULL CHECK (q8  BETWEEN 1 AND 5),
  q9  INT NOT NULL CHECK (q9  BETWEEN 1 AND 5),
  q10 INT NOT NULL CHECK (q10 BETWEEN 1 AND 5),
  q11 INT NOT NULL CHECK (q11 BETWEEN 1 AND 5),
  q12 INT NOT NULL CHECK (q12 BETWEEN 1 AND 5),
  q13 INT NOT NULL CHECK (q13 BETWEEN 1 AND 5),
  q14 INT NOT NULL CHECK (q14 BETWEEN 1 AND 5),
  q15 INT NOT NULL CHECK (q15 BETWEEN 1 AND 5),
  q16 INT NOT NULL CHECK (q16 BETWEEN 1 AND 5),
  q17 INT NOT NULL CHECK (q17 BETWEEN 1 AND 5),
  q18 INT NOT NULL CHECK (q18 BETWEEN 1 AND 5),
  q19 INT NOT NULL CHECK (q19 BETWEEN 1 AND 5),
  q20 INT NOT NULL CHECK (q20 BETWEEN 1 AND 5),
  q7_comment          TEXT,
  q13_comment         TEXT,
  f1  INT NOT NULL CHECK (f1  BETWEEN 1 AND 5),
  f2  INT NOT NULL CHECK (f2  BETWEEN 1 AND 5),
  f3  INT NOT NULL CHECK (f3  BETWEEN 1 AND 5),
  f4  INT NOT NULL CHECK (f4  BETWEEN 1 AND 5),
  f5  INT NOT NULL CHECK (f5  BETWEEN 1 AND 5),
  f6  INT NOT NULL CHECK (f6  BETWEEN 1 AND 5),
  f_comment           TEXT,
  q21_suggestions     TEXT,
  comments            JSONB NOT NULL DEFAULT '{}'::jsonb  -- migration 011 : commentaires par question
);
