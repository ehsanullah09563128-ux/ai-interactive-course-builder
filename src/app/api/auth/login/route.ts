import { NextResponse } from "next/server";
import { and, eq, lt } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { db } from "@/db";
import { userMfa, users } from "@/db/schema";
import { decryptMfaSecret, verifyMfaCode } from "@/lib/mfa";
import { allowAuthenticationAttempt } from "@/lib/auth-rate-limit";
import { ensureSeeded } from "@/db/seed";
import { AUTH_COOKIE, authCookieOptions, signUserToken } from "@/lib/auth";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(4),
  mfaCode: z.string().regex(/^\d{6}$/).optional(),
});

export async function POST(req: Request) {
  try {
    await ensureSeeded();
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please provide a valid email address and password." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.trim().toLowerCase();
    if (!(await allowAuthenticationAttempt("login", email))) return NextResponse.json({ error: "Too many attempts. Please try again later." }, { status: 429, headers: { "Retry-After": "900" } });
    const [found] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (!found || !found.active) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    const valid = await bcrypt.compare(parsed.data.password, found.passwordHash);
    if (!valid) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    const [mfa] = await db.select().from(userMfa).where(eq(userMfa.userId, found.id)).limit(1);
    if (mfa?.enabled) {
      const step = parsed.data.mfaCode ? verifyMfaCode(decryptMfaSecret(mfa.secret), parsed.data.mfaCode) : null;
      if (step === null) return NextResponse.json({ error: "Invalid credentials or authenticator code." }, { status: 401 });
      const updated = await db.update(userMfa).set({ lastUsedStep: step }).where(and(eq(userMfa.userId, found.id), eq(userMfa.enabled, true), eq(userMfa.secret, mfa.secret), lt(userMfa.lastUsedStep, step))).returning({ userId: userMfa.userId });
      if (!updated.length) return NextResponse.json({ error: "Invalid credentials or authenticator code." }, { status: 401 });
    }

    const user = {
      id: found.id,
      name: found.name,
      email: found.email,
      role: found.role,
      organisation: found.organisation,
    };

    const token = await signUserToken(user, found.authVersion);
    const res = NextResponse.json({ user });
    res.cookies.set(AUTH_COOKIE, token, authCookieOptions());
    return res;
  } catch (error) {
    console.error("POST /api/auth/login error:", error);
    return NextResponse.json({ error: "Unable to sign in right now." }, { status: 500 });
  }
}
