import { NextResponse } from "next/server";
import { and, eq, sql } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { db } from "@/db";
import { auditEvents, authSessions, userMfa, users } from "@/db/schema";
import { getAuthenticatedUser } from "@/lib/authorization";
import { allowAuthenticationAttempt } from "@/lib/auth-rate-limit";
import { decryptMfaSecret, encryptMfaSecret, mfaProvisioningUri, newMfaSecret, verifyMfaCode } from "@/lib/mfa";

export const dynamic = "force-dynamic";
const noStore = { "Cache-Control": "no-store" };
const input = z.object({ action: z.enum(["start", "confirm", "disable"]), password: z.string().min(1).max(72), code: z.string().regex(/^\d{6}$/).optional() }).strict();
class InvalidMfaAction extends Error {}

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  const [mfa] = await db.select({ enabled: userMfa.enabled }).from(userMfa).where(eq(userMfa.userId, user.id));
  return NextResponse.json({ enabled: !!mfa?.enabled }, { headers: noStore });
}
export async function POST(req: Request) {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  try {
    const parsed = input.safeParse(await req.json());
    if (!parsed.success) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    if (!(await allowAuthenticationAttempt("mfa-settings", user.id))) return NextResponse.json({ error: "Too many attempts. Try later." }, { status: 429 });
    const result = await db.transaction(async tx => {
      const [account] = await tx.select().from(users).where(and(eq(users.id, user.id), eq(users.active, true))).for("update");
      if (!account || !(await bcrypt.compare(parsed.data.password, account.passwordHash))) throw new InvalidMfaAction("Incorrect password or code.");
      const [mfa] = await tx.select().from(userMfa).where(eq(userMfa.userId, user.id)).for("update");
      if (parsed.data.action === "start") {
        if (mfa?.enabled) throw new InvalidMfaAction("MFA is already enabled.");
        const secret = newMfaSecret();
        const encrypted = encryptMfaSecret(secret);
        await tx.insert(userMfa).values({ userId: user.id, secret: encrypted, enabled: false, pendingExpiresAt: new Date(Date.now() + 10 * 60000) }).onConflictDoUpdate({ target: userMfa.userId, set: { secret: encrypted, enabled: false, pendingExpiresAt: new Date(Date.now() + 10 * 60000), lastUsedStep: 0 } });
        return { secret, uri: mfaProvisioningUri(secret, user.email), enabled: false };
      }
      if (!mfa || (parsed.data.action === "confirm" && (mfa.enabled || !mfa.pendingExpiresAt || mfa.pendingExpiresAt < new Date())) || (parsed.data.action === "disable" && !mfa.enabled)) throw new InvalidMfaAction("Authenticator setup is unavailable or expired.");
      const step = parsed.data.code ? verifyMfaCode(decryptMfaSecret(mfa.secret), parsed.data.code) : null;
      if (step === null || step <= mfa.lastUsedStep) throw new InvalidMfaAction("Incorrect or already used authenticator code.");
      if (parsed.data.action === "confirm") await tx.update(userMfa).set({ enabled: true, pendingExpiresAt: null, lastUsedStep: step }).where(eq(userMfa.userId, user.id));
      else await tx.delete(userMfa).where(eq(userMfa.userId, user.id));
      await tx.update(users).set({ authVersion: sql`${users.authVersion} + 1` }).where(eq(users.id, user.id));
      await tx.delete(authSessions).where(eq(authSessions.userId, user.id));
      await tx.insert(auditEvents).values({ actorId: user.id, action: `account.mfa_${parsed.data.action}`, target: user.id });
      return { enabled: parsed.data.action === "confirm", signedOut: true };
    });
    return NextResponse.json(result, { headers: noStore });
  } catch (error) {
    if (error instanceof InvalidMfaAction) return NextResponse.json({ error: error.message }, { status: 400, headers: noStore });
    console.error("MFA settings error", error);
    return NextResponse.json({ error: "Unable to update authenticator settings." }, { status: 503, headers: noStore });
  }
}
