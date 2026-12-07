import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { db } from "@/db";
import { users } from "@/db/schema";
import { AUTH_COOKIE, authCookieOptions, signUserToken } from "@/lib/auth";

const registerSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  password: z.string().min(6).max(120),
  role: z.enum(["tutor", "learner"]).default("tutor"),
  organisation: z.string().min(2).max(100).optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please complete all fields (password must be at least 6 characters)." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.trim().toLowerCase();
    const [existing] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    const [created] = await db
      .insert(users)
      .values({
        name: parsed.data.name.trim(),
        email,
        passwordHash,
        role: parsed.data.role,
        organisation: parsed.data.organisation?.trim() || "UK Training Provider",
      })
      .returning();

    const user = {
      id: created.id,
      name: created.name,
      email: created.email,
      role: created.role,
      organisation: created.organisation,
    };

    const token = await signUserToken(user);
    const res = NextResponse.json({ user }, { status: 201 });
    res.cookies.set(AUTH_COOKIE, token, authCookieOptions());
    return res;
  } catch (error) {
    console.error("POST /api/auth/register error:", error);
    return NextResponse.json({ error: "Unable to create account." }, { status: 500 });
  }
}
