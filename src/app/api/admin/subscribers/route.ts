import { NextResponse } from "next/server";
import { badRequest, requireAdmin } from "@/lib/api-helpers";
import { deleteSubscriber, getWhatsAppClickSummary, listSubscribers } from "@/lib/db";

export async function GET() {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const [subscribers, clicks] = await Promise.all([
    listSubscribers(),
    getWhatsAppClickSummary(),
  ]);

  return NextResponse.json({
    subscribers,
    clicks,
  });
}

export async function DELETE(req: Request) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const id = Number(new URL(req.url).searchParams.get("id"));
  if (!Number.isInteger(id) || id <= 0) return badRequest("Invalid subscriber id.");

  await deleteSubscriber(id);
  return NextResponse.json({ ok: true });
}
