import { NextResponse } from "next/server";
import { AUTH_COOKIE, revokeCurrentSession } from "@/lib/auth";

export async function POST() {
  try {
    await revokeCurrentSession();
  } catch {
    return NextResponse.json({ error: "Unable to sign out. Please try again." }, { status: 503 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(AUTH_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}
