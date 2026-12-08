
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { db } from "@/db";
import { users } from "@/db/schema";
import { AUTH_COOKIE, authCookieOptions, signUserToken } from "@/lib/auth";

const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
  password: z.string().min(8).max(120),
  role: z.enum(["tutor", "learner"]),
  code: z.string().length(6).regex(/^[A-Z0-9]{6}$/),
  organisation: z.string().trim().min(2).max(100).optional(),
});

function getRegistrationCodes(role: "tutor" | "learner"): Set<string> {
  const envValue =
    role === "tutor"
      ? process.env.TUTOR_REGISTRATION_CODES
      : process.env.LEARNER_REGISTRATION_CODES;

  return new Set(
    (envValue ?? "")
      .split(",")
      .map((code) => code.trim())
      .filter(Boolean)
  );
}

export async function POST(req: Request) {
  try {
    let body: unknown;

    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid request body." },
        { status: 400 }
      );
    }

    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please provide valid registration details and a 6-character invitation code." },
        { status: 400 }
      );
    }

    const {
      name,
      email,
      password,
      role,
      code,
      organisation,
    } = parsed.data;

    // Verify the invitation code against the selected account role.
    const validCodes = getRegistrationCodes(role);

    if (validCodes.size === 0) {
      console.error(`${role.toUpperCase()}_REGISTRATION_CODES is not configured.`);

      return NextResponse.json(
        { error: "Registration is temporarily unavailable." },
        { status: 503 }
      );
    }

    if (!validCodes.has(code)) {
      return NextResponse.json(
        { error: "Invalid invitation code for the selected account type." },
        { status: 403 }
      );
    }

    const [existing] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const [created] = await db
      .insert(users)
      .values({
        name,
        email,
        passwordHash,
        role,
        organisation: organisation || "UK Training Provider",
      })
      .returning({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
        organisation: users.organisation,
      });

    if (!created) {
      return NextResponse.json(
        { error: "Unable to create account." },
        { status: 500 }
      );
    }

    const token = await signUserToken(created);

    const res = NextResponse.json(
      { user: created },
      { status: 201 }
    );

    res.cookies.set(AUTH_COOKIE, token, authCookieOptions());

    return res;
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505"
    ) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    console.error("POST /api/auth/register error:", error);

    return NextResponse.json(
      { error: "Unable to create account." },
      { status: 500 }
    );
  }
}
