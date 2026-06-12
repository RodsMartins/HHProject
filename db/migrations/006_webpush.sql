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
