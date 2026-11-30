import { NextResponse } from "next/server";
import { z } from "zod";
import {
  clearAdminSessionCookie,
  getAdminCredentials,
  setAdminSessionCookie,
} from "@/lib/auth";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid email or password format." }, { status: 400 });
    }

    const expected = getAdminCredentials();
    if (
      parsed.data.email.trim().toLowerCase() !== expected.email.toLowerCase() ||
      parsed.data.password !== expected.password
    ) {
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
