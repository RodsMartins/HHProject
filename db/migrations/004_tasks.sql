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
