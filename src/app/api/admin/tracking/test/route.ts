import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-helpers";
import { listCapiEventLogs } from "@/lib/db";
import { sendMetaCapiEvent } from "@/lib/meta-capi";

export async function GET() {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;
  return NextResponse.json({ logs: await listCapiEventLogs() });
}

export async function POST(req: Request) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const eventId = `test-${crypto.randomUUID()}`;
  const origin = new URL(req.url).origin;
  const result = await sendMetaCapiEvent({
    eventName: "PageView",
    eventId,
    eventSourceUrl: origin,
    contentName: "Admin CAPI Test",
  });

  const logs = await listCapiEventLogs();
  return NextResponse.json({ result, logs }, { status: result.sent ? 200 : 400 });
}
