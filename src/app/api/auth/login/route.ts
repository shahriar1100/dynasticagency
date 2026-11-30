import { NextResponse } from "next/server";
import { z } from "zod";
import {
  clearAdminSessionCookie,
  getAdminCredentials,
  setAdminSessionCookie,
  verifyPasswordConstantTime,
} from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1).max(200),
});

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const limit = checkRateLimit(`login:${ip}`, 10, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Too many login attempts. Try again in ${limit.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid email or password format." }, { status: 400 });
    }

    const expected = getAdminCredentials();
    if (!expected) {
      return NextResponse.json(
        { error: "Admin credentials are not configured on the server." },
        { status: 500 }
      );
    }

    const emailMatch =
      parsed.data.email.trim().toLowerCase() === expected.email.toLowerCase();
    const passMatch = verifyPasswordConstantTime(parsed.data.password, expected.password);

    if (!emailMatch || !passMatch) {
      return NextResponse.json({ error: "Invalid credentials." }, { status: 401 });
    }

    await setAdminSessionCookie(expected.email);
    return NextResponse.json({ ok: true, email: expected.email });
  } catch {
    return NextResponse.json({ error: "Failed to process login." }, { status: 500 });
  }
}

export async function DELETE() {
  await clearAdminSessionCookie();
  return NextResponse.json({ ok: true });
}
