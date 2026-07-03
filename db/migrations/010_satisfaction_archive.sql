-- Archivage des liens satisfaction (migration 010)
ALTER TABLE survey_invitation ADD COLUMN IF NOT EXISTS archived_at TIMESTAMPTZ;
