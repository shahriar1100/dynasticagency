import { NextResponse } from "next/server";
import { z } from "zod";
import { addSubscriber } from "@/lib/db";
import { sendMetaCapiEvent } from "@/lib/meta-capi";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const newsletterSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
  eventId: z.string().max(120).optional(),
  eventSourceUrl: z.string().max(500).optional(),
  fbclid: z.string().max(200).optional(),
});

export async function POST(req: Request) {
  const limit = checkRateLimit(`newsletter:${getClientIp(req)}`, 20, 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json({ error: "Too many requests. Please wait a minute." }, { status: 429 });
  }

  try {
    const parsed = newsletterSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid email." },
        { status: 400 }
      );
    }

    const result = await addSubscriber(parsed.data.email);

    if (parsed.data.eventId) {
      void sendMetaCapiEvent({
        eventName: "Subscribe",
        eventId: parsed.data.eventId,
        eventSourceUrl: parsed.data.eventSourceUrl,
        contentName: "Footer Newsletter",
        email: parsed.data.email,
        fbclid: parsed.data.fbclid,
      });
    }

    return NextResponse.json({
      ok: true,
      alreadySubscribed: !result.created,
      message: result.created
        ? "Thanks for subscribing!"
        : "You're already subscribed to our newsletter.",
    });
  } catch {
    return NextResponse.json({ error: "Unable to subscribe right now." }, { status: 500 });
  }
}
