import { NextResponse } from "next/server";
import { z } from "zod";
import { recordWhatsAppClick } from "@/lib/db";

const clickSchema = z.object({
  sourceButton: z.string().min(1).max(60),
});

export async function POST(req: Request) {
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
