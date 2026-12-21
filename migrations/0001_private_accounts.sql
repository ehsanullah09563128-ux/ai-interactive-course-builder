-- Apply once to an existing installation after backing up. All existing lessons
-- become private and must be assigned to a course before learners can see them.
BEGIN;
ALTER TABLE users ADD COLUMN active boolean NOT NULL DEFAULT true;
CREATE TABLE courses (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), title text NOT NULL, tutor_id uuid NOT NULL REFERENCES users(id), created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE enrollments (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), course_id uuid NOT NULL REFERENCES courses(id) ON DELETE CASCADE, learner_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE);
CREATE UNIQUE INDEX enrollments_course_learner_idx ON enrollments(course_id, learner_id);
CREATE TABLE invitations (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), email text NOT NULL, role text NOT NULL, token_hash text NOT NULL UNIQUE, created_by uuid NOT NULL REFERENCES users(id), expires_at timestamptz NOT NULL, used_at timestamptz, revoked_at timestamptz, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE audit_events (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), actor_id uuid REFERENCES users(id), action text NOT NULL, target text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
ALTER TABLE lessons ADD COLUMN course_id uuid REFERENCES courses(id) ON DELETE SET NULL;
ALTER TABLE lessons ALTER COLUMN status SET DEFAULT 'draft';
COMMIT;
