import "dotenv/config";
import bcrypt from "bcryptjs";
import { Pool } from "pg";

// Operator-assisted recovery. Secrets belong in a temporary environment, never CLI arguments.
async function main() {
  const { DATABASE_URL, RESET_ACCOUNT_EMAIL, RESET_ACCOUNT_PASSWORD } = process.env;
  const email = RESET_ACCOUNT_EMAIL?.trim().toLowerCase();
  if (!DATABASE_URL || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !RESET_ACCOUNT_PASSWORD || RESET_ACCOUNT_PASSWORD.length < 12 || Buffer.byteLength(RESET_ACCOUNT_PASSWORD, "utf8") > 72) {
    throw new Error("Set DATABASE_URL, RESET_ACCOUNT_EMAIL and RESET_ACCOUNT_PASSWORD (12–72 UTF-8 bytes).");
  }
  const passwordHash = await bcrypt.hash(RESET_ACCOUNT_PASSWORD, 12);
  const pool = new Pool({ connectionString: DATABASE_URL });
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await client.query("UPDATE users SET password_hash = $1, auth_version = auth_version + 1 WHERE email = $2 RETURNING id", [passwordHash, email]);
    if (result.rowCount !== 1) throw new Error("Account not found.");
    await client.query("DELETE FROM auth_sessions WHERE user_id = $1", [result.rows[0].id]);
    await client.query("INSERT INTO audit_events (actor_id, action, target) VALUES (NULL, 'account.operator_password_reset', $1)", [result.rows[0].id]);
    await client.query("COMMIT");
    console.log("Password reset and prior sessions invalidated. Remove reset secrets from the environment.");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}
main().catch((error) => { console.error(error instanceof Error ? error.message : "Password reset failed"); process.exitCode = 1; });
