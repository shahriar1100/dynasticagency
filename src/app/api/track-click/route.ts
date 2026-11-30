import { NextResponse } from "next/server";
import { z } from "zod";
import { recordWhatsAppClick } from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const clickSchema = z.object({
  sourceButton: z.string().min(1).max(60),
});

export async function POST(req: Request) {
  const limit = checkRateLimit(`track-click:${getClientIp(req)}`, 60, 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json({ ok: false }, { status: 429 });
  }

  try {
    const parsed = clickSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }
    await recordWhatsAppClick(parsed.data.sourceButton);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
