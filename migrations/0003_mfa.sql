-- Apply after 0002. MFA is optional until each account enables it.
BEGIN;
CREATE TABLE user_mfa (user_id uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, secret text NOT NULL, enabled boolean NOT NULL DEFAULT false, pending_expires_at timestamptz, last_used_step integer NOT NULL DEFAULT 0);
COMMIT;
