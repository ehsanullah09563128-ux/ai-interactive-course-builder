# QualCraft interactive lesson builder

A single-college prototype with private, enrolment-based lesson access. Content generation is rule-based; tutors must review every lesson and answer before publication. This project still requires security and integration testing before production use.

## Account and content workflow

1. An operator bootstraps the first administrator **once** using the CLI below. There is no public administrator signup.
2. The administrator signs in and opens **Administration**. Create a tutor or learner invitation and securely send the one-time code to the specified email recipient. Codes expire after seven days; there is no automatic email delivery. Never post codes in public channels.
3. The recipient chooses **Register**, enters that same email, the code, their name and a password. The invitation determines the role and cannot be reused.
4. A tutor creates and reviews lessons. The administrator creates a course for that tutor, assigns the tutor's lessons to it and enrols learners. Only enrolled learners can view the course's **published** lessons. Drafts remain visible only to their owner and the administrator.
5. A tutor's **Learners** page shows practice progress only for current enrolments on that tutor's courses. Learner progress endpoints return only the signed-in user's records.

Admins can suspend/reactivate users, change eligible tutor/learner roles, revoke invitations and remove enrolments. Existing tutor-owned courses or lessons prevent a tutor role change; ownership transfer is not implemented. Changes are written to `audit_events`, which is currently accessible only through the database. Session authentication checks the current account status and role on each protected request. Signing out invalidates that session server-side. Migrating to server-side sessions invalidates existing sessions; users must sign in again.

## Database and first admin

Requirements: Node.js 20.9+, npm, PostgreSQL. Configure `DATABASE_URL`, a random stable `SESSION_SECRET` of at least 32 characters, and a separate `MFA_ENCRYPTION_KEY` containing 32 random bytes encoded in base64; see `.env.example`. Do not commit secrets.

- **New empty development database:** `npm ci`, then `npx drizzle-kit push`. This changes the database schema; do not use this command blindly on an existing database.
- **Existing installation:** take and verify a backup, then review and apply `migrations/0001_private_accounts.sql`, followed by `migrations/0002_auth_sessions.sql`, `migrations/0003_mfa.sql` and `migrations/0004_quiz_submissions.sql`, exactly once using your PostgreSQL migration tooling. This migration assumes the previous schema. All existing lessons become private and unavailable to learners until an administrator assigns them to courses and enrols learners. Existing tutor and learner accounts remain; review and suspend any untrusted accounts before reopening access. Existing guest progress is not migrated.
- No demo accounts or sample lessons are created automatically.

Create the first admin from a trusted local or administrative environment, with database access and `DATABASE_URL`, `BOOTSTRAP_ADMIN_EMAIL`, `BOOTSTRAP_ADMIN_PASSWORD` (12–72 UTF-8 bytes) and optionally `BOOTSTRAP_ADMIN_NAME` set as environment variables, then run `npm run bootstrap-admin`. Avoid putting passwords in commands, shell history, source files or chat. Remove bootstrap variables afterward. The command refuses to run if an administrator already exists or the email is taken. It never runs automatically in the web app. Secure database access; no web-based admin recovery is included.

For **operator-assisted password recovery**, verify the account holder through a separate trusted process. On a trusted machine with database access, temporarily set `DATABASE_URL`, `RESET_ACCOUNT_EMAIL` and `RESET_ACCOUNT_PASSWORD` (12–72 UTF-8 bytes), then run `npm run reset-password`. It updates the password, invalidates existing sessions and records an audit event. Deliver the replacement password securely and remove the environment variables immediately. This is not a self-service email reset.

Users can enable authenticator-app MFA in **Security**. Setup requires their password and a fresh six-digit code; enabling or disabling MFA signs out every session. MFA is optional and is not enforced for all users. The MFA encryption key must be backed up securely and kept stable; losing it prevents users with MFA enabled from signing in. Codes cannot be reused. After enabling MFA, wait for the next code before signing in. Recovery for a lost authenticator requires a trusted operator to verify identity out of band, temporarily set `DATABASE_URL` and `RESET_MFA_EMAIL` in a secure environment, and run `npm run reset-mfa`. This removes the authenticator, invalidates sessions and records an audit event. The account holder should then enroll a new authenticator. There are no self-service recovery codes.

Run `npm run dev` for local development.

## Deploying

Configure `DATABASE_URL`, `SESSION_SECRET`, and `MFA_ENCRYPTION_KEY` as server-side environment variables in Vercel. Use separate databases and secrets for preview and production. Back up and migrate the target database **before** deploying the new code; coordinate deployment downtime because the old app does not enforce enrolments. Bootstrap an admin manually against the intended database; do not configure bootstrap passwords as permanent Vercel variables. After deployment verify `/api/health`, admin login, invite acceptance, course assignment, learner isolation, suspension and tutor reports with separate test accounts.

## Checks and limitations

Run `npm test`, `npm run typecheck`, `npm run lint` and `npm run build`. Unit tests do not replace database integration, concurrency, browser and security tests.

- Login and registration are limited to ten attempts per account in a 15-minute window using shared database state. This can be used to temporarily block an account and does not prevent distributed attacks across accounts; use edge-level IP/device controls as well. The service still has no self-service password reset, email delivery, public course option, course ordering or ownership-transfer workflow. Add these and perform an independent security review before exposing it to untrusted users.
- Quiz selections are graded and stored by the server separately from older browser-submitted practice results; the tutor report shows the latest graded quiz for the current lesson version. Quiz retries are unlimited and learning content may reveal answers. Other activity scores and completion remain browser-submitted. None of these results are a secure examination or certification evidence.
- Section validation checks the renderer-required fields for all activity subtypes, but does not ensure factual correctness or cover every optional field; accessibility and full end-to-end testing remain necessary.
- Invitations are manually distributed and audit events have no admin viewer yet. Existing shared registration codes are no longer used.
