-- Couleur personnalisable par tâche (teintes naturelles). Idempotent.
ALTER TABLE participant_task ADD COLUMN IF NOT EXISTS color TEXT;
