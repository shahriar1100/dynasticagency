import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { badRequest, requireAdmin } from "@/lib/api-helpers";
import { createService, deleteService, listServices, updateService } from "@/lib/db";

const serviceCreateSchema = z.object({
  title: z.string().min(1).max(100),
  description: z.string().min(1).max(300),
  iconName: z.string().min(1).max(40).default("sparkles"),
  iconImageUrl: z.string().max(500).default(""),
  sortOrder: z.number().int().min(0).default(0),
});

const serviceUpdateSchema = serviceCreateSchema.partial().extend({
  id: z.number().int().positive(),
});

export async function GET() {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;
  return NextResponse.json({ items: await listServices() });
}

export async function POST(req: Request) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const parsed = serviceCreateSchema.safeParse(await req.json());
  if (!parsed.success) return badRequest("Invalid service payload.");

  const item = await createService(parsed.data);
  revalidatePath("/");
  return NextResponse.json({ item });
}

export async function PUT(req: Request) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const parsed = serviceUpdateSchema.safeParse(await req.json());
  if (!parsed.success) return badRequest("Invalid service update payload.");

  const { id, ...rest } = parsed.data;
  await updateService(id, rest);
  revalidatePath("/");
  return NextResponse.json({ items: await listServices() });
}

export async function DELETE(req: Request) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const id = Number(new URL(req.url).searchParams.get("id"));
  if (!Number.isInteger(id) || id <= 0) return badRequest("Invalid service id.");

  await deleteService(id);
  revalidatePath("/");
  return NextResponse.json({ ok: true });
}
