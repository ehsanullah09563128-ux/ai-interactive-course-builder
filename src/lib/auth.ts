
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { randomUUID } from "crypto";
import { and, eq, gt } from "drizzle-orm";
import { db } from "@/db";
import { authSessions, users } from "@/db/schema";
import type { UserSummary } from "@/types/lesson";

export const AUTH_COOKIE = "qualcraft_auth";
export const LEARNER_COOKIE = "qualcraft_learner_session";

const rawSecret = process.env.SESSION_SECRET;

if (!rawSecret || rawSecret.length < 32) {
  throw new Error(
    "SESSION_SECRET must be set in environment variables and contain at least 32 characters."
  );
}

const secretKey = new TextEncoder().encode(rawSecret);

export async function signUserToken(user: UserSummary, authVersion: number): Promise<string> {
  const id = randomUUID();
  await db.insert(authSessions).values({ id, userId: user.id, authVersion, expiresAt: new Date(Date.now() + 7 * 86400000) });
  return new SignJWT({
    sub: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    organisation: user.organisation,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setJti(id)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secretKey);
}

export async function verifyUserToken(token: string): Promise<UserSummary | null> {
  try {
    const { payload } = await jwtVerify(token, secretKey);
    if (!payload.sub || !payload.email || !payload.name || !payload.jti || !/^[0-9a-f-]{36}$/i.test(payload.jti)) return null;
    const [session] = await db.select({ id: authSessions.id }).from(authSessions).innerJoin(users, and(eq(authSessions.userId, users.id), eq(authSessions.authVersion, users.authVersion))).where(and(eq(authSessions.id, payload.jti), eq(authSessions.userId, payload.sub), gt(authSessions.expiresAt, new Date()))).limit(1);
    if (!session) return null;
    if (payload.role !== "learner" && payload.role !== "tutor" && payload.role !== "admin") return null;
    const role = payload.role;
    return {
      id: String(payload.sub),
      name: String(payload.name),
      email: String(payload.email),
      role,
      organisation: String(payload.organisation ?? "QualCraft UK College"),
    };
  } catch {
    return null;
  }
}

export async function getCurrentUser(): Promise<UserSummary | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE)?.value;
  if (!token) return null;
  return verifyUserToken(token);
}

export async function resolveLearnerSession(): Promise<{
  sessionKey: string;
  userId: string | null;
  shouldSetCookie?: string;
}> {
  const user = await getCurrentUser();
  if (user) {
    return {
      sessionKey: `user:${user.id}`,
      userId: user.id,
    };
  }
  const cookieStore = await cookies();
  const existing = cookieStore.get(LEARNER_COOKIE)?.value;
  if (existing && /^[a-zA-Z0-9_-]{8,80}$/.test(existing)) {
    return {
      sessionKey: `guest:${existing}`,
      userId: null,
    };
  }
  const fresh = randomUUID().replace(/-/g, "");
  return {
    sessionKey: `guest:${fresh}`,
    userId: null,
    shouldSetCookie: fresh,
  };
}

export function authCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  };
}

export function learnerCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 90,
  };
}

/** Invalidate only the current browser session, including copied tokens. */
export async function revokeCurrentSession(): Promise<void> {
  const token = (await cookies()).get(AUTH_COOKIE)?.value;
  if (!token) return;
  let sessionId: string | undefined;
  try {
    const { payload } = await jwtVerify(token, secretKey);
    sessionId = payload.jti;
  } catch {
    return; // Invalid or expired tokens need no revocation.
  }
  if (sessionId && /^[0-9a-f-]{36}$/i.test(sessionId)) {
    await db.delete(authSessions).where(eq(authSessions.id, sessionId));
  }
}
