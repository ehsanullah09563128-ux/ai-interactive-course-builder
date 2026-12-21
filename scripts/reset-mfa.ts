import "dotenv/config";
import { Pool } from "pg";

/** Trusted operator only; verify identity separately before removing a factor. */
async function main() {
  const { DATABASE_URL, RESET_MFA_EMAIL } = process.env;
  const email = RESET_MFA_EMAIL?.trim().toLowerCase();
  if (!DATABASE_URL || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Set DATABASE_URL and RESET_MFA_EMAIL.");
  const pool = new Pool({ connectionString: DATABASE_URL });
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const updated = await client.query("UPDATE users SET auth_version = auth_version + 1 WHERE email = $1 RETURNING id", [email]);
    if (updated.rowCount !== 1) throw new Error("Account not found.");
    await client.query("DELETE FROM user_mfa WHERE user_id = $1", [updated.rows[0].id]);
    await client.query("DELETE FROM auth_sessions WHERE user_id = $1", [updated.rows[0].id]);
    await client.query("INSERT INTO audit_events (actor_id, action, target) VALUES (NULL, 'account.operator_mfa_reset', $1)", [updated.rows[0].id]);
    await client.query("COMMIT");
    console.log("Authenticator removed and sessions invalidated. Ask the account holder to set up MFA again.");
  } catch (error) { await client.query("ROLLBACK"); throw error; }
  finally { client.release(); await pool.end(); }
}
main().catch(error => { console.error(error instanceof Error ? error.message : "MFA reset failed"); process.exitCode = 1; });
