import { NextResponse } from "next/server";
import { and, eq, gt, isNull } from "drizzle-orm";
import { createHash } from "crypto";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { db } from "@/db";
import { invitations, users, auditEvents } from "@/db/schema";
import { allowAuthenticationAttempt } from "@/lib/auth-rate-limit";
import { AUTH_COOKIE, authCookieOptions, signUserToken } from "@/lib/auth";

const schema = z.object({ name: z.string().trim().min(2).max(80), email: z.string().trim().email().max(254).transform(v => v.toLowerCase()), password: z.string().min(12).max(72), code: z.string().regex(/^[a-f0-9]{64}$/) }).strict();
export async function POST(req: Request) {
  try {
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) return NextResponse.json({ error: "Enter your name, invited email, invitation code and a password of 12–72 characters." }, { status: 400 });
    const { name, email, password, code } = parsed.data;
    if (!(await allowAuthenticationAttempt("register", email))) return NextResponse.json({ error: "Too many attempts. Please try again later." }, { status: 429, headers: { "Retry-After": "900" } });
    if (Buffer.byteLength(password, "utf8") > 72) return NextResponse.json({ error: "Password must be at most 72 UTF-8 bytes." }, { status: 400 });
    const hash = createHash("sha256").update(code).digest("hex");
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await db.transaction(async tx => {
      const [invite] = await tx.update(invitations).set({ usedAt: new Date() }).where(and(eq(invitations.tokenHash, hash), eq(invitations.email, email), isNull(invitations.usedAt), isNull(invitations.revokedAt), gt(invitations.expiresAt, new Date()))).returning();
      if (!invite) return null;
      const [created] = await tx.insert(users).values({ name, email, passwordHash, role: invite.role }).returning({ id: users.id, name: users.name, email: users.email, role: users.role, organisation: users.organisation, authVersion: users.authVersion });
      await tx.insert(auditEvents).values({ actorId: created.id, action: "invitation.accepted", target: invite.id });
      return created;
    });
    if (!user) return NextResponse.json({ error: "Invitation is invalid, expired or already used, or the email does not match." }, { status: 400 });
    const res = NextResponse.json({ user }, { status: 201 });
    res.cookies.set(AUTH_COOKIE, await signUserToken(user, user.authVersion), authCookieOptions());
    return res;
  } catch (error) {
    console.error("Registration failed", error);
    return NextResponse.json({ error: "Unable to create account. Check the invitation or contact your administrator." }, { status: 400 });
  }
}
