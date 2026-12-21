-- Apply after 0003. Existing self-reported practice is preserved separately.
BEGIN;
CREATE TABLE quiz_submissions (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), lesson_id uuid NOT NULL REFERENCES lessons(id) ON DELETE CASCADE, learner_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE, section_id text NOT NULL, score integer NOT NULL, total integer NOT NULL, content_hash text NOT NULL, lesson_updated_at timestamptz NOT NULL, submitted_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX quiz_submissions_latest_idx ON quiz_submissions(lesson_id, learner_id, submitted_at DESC);
COMMIT;
