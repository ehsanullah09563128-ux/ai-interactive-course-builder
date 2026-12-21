import "dotenv/config";
import bcrypt from "bcryptjs";
import { Pool } from "pg";

// Run manually, once, against the intended database. Do not put credentials in arguments.
async function main() {
const { DATABASE_URL, BOOTSTRAP_ADMIN_EMAIL, BOOTSTRAP_ADMIN_PASSWORD, BOOTSTRAP_ADMIN_NAME } = process.env;
if (!DATABASE_URL || !BOOTSTRAP_ADMIN_EMAIL || !BOOTSTRAP_ADMIN_PASSWORD || BOOTSTRAP_ADMIN_PASSWORD.length < 12 || Buffer.byteLength(BOOTSTRAP_ADMIN_PASSWORD) > 72) {
  throw new Error("Set DATABASE_URL, BOOTSTRAP_ADMIN_EMAIL and a 12–72 byte BOOTSTRAP_ADMIN_PASSWORD in the environment.");
}
const email = BOOTSTRAP_ADMIN_EMAIL.trim().toLowerCase();
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Invalid administrator email.");
const pool = new Pool({ connectionString: DATABASE_URL });
const client = await pool.connect();
try {
  await client.query("BEGIN");
  await client.query("SELECT pg_advisory_xact_lock(845192034)");
  const admins = await client.query("SELECT id FROM users WHERE role = 'admin' LIMIT 1");
  if (admins.rowCount) throw new Error("An administrator already exists. Bootstrap cannot be repeated.");
  const hash = await bcrypt.hash(BOOTSTRAP_ADMIN_PASSWORD, 12);
  const created = await client.query("INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, 'admin') RETURNING id", [BOOTSTRAP_ADMIN_NAME?.trim() || "Administrator", email, hash]);
  await client.query("INSERT INTO audit_events (actor_id, action, target) VALUES ($1, $2, $3)", [created.rows[0].id, "admin.bootstrap", created.rows[0].id]);
  await client.query("COMMIT");
  console.log("Administrator created. Remove bootstrap secrets from the environment now.");
} catch (error) { await client.query("ROLLBACK"); throw error; }
finally { client.release(); await pool.end(); }

}
main().catch(error => { console.error(error instanceof Error ? error.message : "Bootstrap failed"); process.exitCode = 1; });
