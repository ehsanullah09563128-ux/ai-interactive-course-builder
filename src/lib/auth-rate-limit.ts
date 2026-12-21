import { createHash } from "node:crypto";
import { sql } from "drizzle-orm";
import { db } from "@/db";

/** Shared database-backed fixed window, keyed by account rather than untrusted proxy headers. */
export async function allowAuthenticationAttempt(scope: string, email: string): Promise<boolean> {
  const key = createHash("sha256").update(`${scope}:${email.trim().toLowerCase()}`).digest("hex");
  const result = await db.execute<{ count: number }>(sql`
    INSERT INTO auth_rate_limits (key, count, window_start) VALUES (${key}, 1, now())
    ON CONFLICT (key) DO UPDATE SET
      count = CASE WHEN auth_rate_limits.window_start < now() - interval '15 minutes' THEN 1 ELSE auth_rate_limits.count + 1 END,
      window_start = CASE WHEN auth_rate_limits.window_start < now() - interval '15 minutes' THEN now() ELSE auth_rate_limits.window_start END
    RETURNING count
  `);
  return Number(result.rows[0].count) <= 10;
}
