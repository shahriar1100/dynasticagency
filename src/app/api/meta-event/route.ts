import { NextResponse } from "next/server";
import { z } from "zod";
import { sendMetaCapiEvent } from "@/lib/meta-capi";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const metaEventSchema = z.object({
  eventName: z.enum(["PageView", "Lead", "Contact", "Subscribe", "ViewContent"]),
  eventId: z.string().min(4).max(120),
  eventSourceUrl: z.string().max(500).optional(),
  contentName: z.string().max(120).optional(),
  contentCategory: z.string().max(120).optional(),
  fbclid: z.string().max(200).optional(),
});

export async function POST(req: Request) {
  const limit = checkRateLimit(`meta-event:${getClientIp(req)}`, 60, 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json({ ok: false, error: "Rate limit exceeded." }, { status: 429 });
  }

  try {
    const parsed = metaEventSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: "Invalid event payload." }, { status: 400 });
    }

    const result = await sendMetaCapiEvent(parsed.data);
    return NextResponse.json({ ok: result.sent || Boolean(result.skipped), result });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
