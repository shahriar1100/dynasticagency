import { NextResponse } from "next/server";
import { z } from "zod";
import { addSubscriber } from "@/lib/db";

const newsletterSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
});

export async function POST(req: Request) {
  try {
    const parsed = newsletterSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid email." },
        { status: 400 }
      );
    }

    const result = await addSubscriber(parsed.data.email);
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
