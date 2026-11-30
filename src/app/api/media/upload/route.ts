import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-helpers";
import { addMediaRecord, deleteMediaRecord, listMediaRecords } from "@/lib/db";
import { removeUploadedImage, saveUploadedImage } from "@/lib/storage";

export async function GET() {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;
  return NextResponse.json({ items: await listMediaRecords() });
}

export async function POST(req: Request) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No image file provided." }, { status: 400 });
    }

    const saved = await saveUploadedImage(file);
    const record = await addMediaRecord(saved);
    return NextResponse.json({ item: record });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Upload failed.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(req.url);
  const id = Number(searchParams.get("id"));
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Invalid media ID." }, { status: 400 });
  }

  const deleted = await deleteMediaRecord(id);
  if (deleted) {
    await removeUploadedImage(deleted.filename);
  }
  return NextResponse.json({ ok: true });
}
