-- Participant accounts (password auth) + sessions + sub-objectives + admin push.
-- Idempotent. Applied manually (no migration runner).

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
