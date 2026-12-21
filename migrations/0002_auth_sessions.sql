-- Apply after 0001. Existing sessions are invalidated; users must sign in again.
BEGIN;
ALTER TABLE users ADD COLUMN auth_version integer NOT NULL DEFAULT 0;
CREATE TABLE auth_sessions (id uuid PRIMARY KEY, user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE, auth_version integer NOT NULL, expires_at timestamptz NOT NULL);
CREATE INDEX auth_sessions_expires_at_idx ON auth_sessions(expires_at);
CREATE TABLE auth_rate_limits (key text PRIMARY KEY, count integer NOT NULL, window_start timestamptz NOT NULL);
COMMIT;
