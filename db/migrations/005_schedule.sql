CREATE TABLE IF NOT EXISTS practice_schedule (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_id  UUID NOT NULL REFERENCES participant(id) ON DELETE CASCADE,
  exercise_key    TEXT NOT NULL,
  frequency       TEXT NOT NULL CHECK (frequency IN ('daily', 'every_2_days', 'twice_weekly', 'custom')),
  time_of_day     TEXT NOT NULL,   -- 'HH:MM' format
  days_of_week    INT[] DEFAULT '{}'::int[],  -- 0=Sunday..6=Saturday, used for twice_weekly/custom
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
