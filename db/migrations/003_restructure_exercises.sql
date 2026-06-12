-- Phase 3 migrations: exercises restructure (intro/core), profile_chosen_at, artifacts, custom exercises

ALTER TABLE participant
  ADD COLUMN IF NOT EXISTS profile_chosen_at TIMESTAMPTZ;

-- Backfill: any existing participant with profile_key gets chosen_at = baseline_done_at fallback created_at
UPDATE participant
  SET profile_chosen_at = COALESCE(baseline_done_at, created_at)
  WHERE profile_key IS NOT NULL AND profile_chosen_at IS NULL;

ALTER TABLE exercise_attempt
  ADD COLUMN IF NOT EXISTS section_key TEXT;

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

-- Track profile switches in event_log
-- (no migration needed; use existing event_log table with kind='profile_switch')
