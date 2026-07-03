-- Commentaire facultatif par question du formulaire satisfaction (migration 011)
ALTER TABLE survey_response ADD COLUMN IF NOT EXISTS comments JSONB NOT NULL DEFAULT '{}'::jsonb;
