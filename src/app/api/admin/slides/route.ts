import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { badRequest, requireAdmin } from "@/lib/api-helpers";
import { createSlide, deleteSlide, listSlides, updateSlide } from "@/lib/db";

const slideCreateSchema = z.object({
  title: z.string().min(1).max(140),
  imageUrl: z.string().min(1).max(500),
  sortOrder: z.number().int().min(0).default(0),
});

const slideUpdateSchema = slideCreateSchema.partial().extend({
  id: z.number().int().positive(),
});

export async function GET() {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;
  return NextResponse.json({ items: await listSlides() });
}

export async function POST(req: Request) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const parsed = slideCreateSchema.safeParse(await req.json());
  if (!parsed.success) return badRequest("Invalid slide payload.");

  const item = await createSlide(parsed.data);
  revalidatePath("/");
  return NextResponse.json({ item });
}

export async function PUT(req: Request) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const parsed = slideUpdateSchema.safeParse(await req.json());
  if (!parsed.success) return badRequest("Invalid slide update payload.");

  const { id, ...rest } = parsed.data;
  await updateSlide(id, rest);
  revalidatePath("/");
  return NextResponse.json({ items: await listSlides() });
}

export async function DELETE(req: Request) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const id = Number(new URL(req.url).searchParams.get("id"));
  if (!Number.isInteger(id) || id <= 0) return badRequest("Invalid slide id.");

  await deleteSlide(id);
  revalidatePath("/");
  return NextResponse.json({ ok: true });
}
