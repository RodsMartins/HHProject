-- Phase 2 migrations: participant archival + content overrides

ALTER TABLE participant
  ADD COLUMN IF NOT EXISTS archived_at TIMESTAMPTZ;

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
