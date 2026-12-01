import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { badRequest, requireAdmin } from "@/lib/api-helpers";
import {
  createWebsiteProject,
  deleteWebsiteProject,
  listWebsites,
  updateWebsiteProject,
} from "@/lib/db";

const safeHttpUrl = z
  .string()
  .min(1)
  .max(500)
  .refine(
    (val) => /^https?:\/\//i.test(val.trim()),
    "Live Website URL must start with http:// or https://"
  );

const websiteCreateSchema = z.object({
  title: z.string().min(1).max(120),
  category: z.string().min(1).max(60),
  description: z.string().max(300).default(""),
  thumbnailUrl: z.string().min(1).max(500),
  liveUrl: safeHttpUrl,
  buttonText: z.string().min(1).max(40).default("Live Preview"),
  openMode: z.enum(["modal", "new_tab"]).default("modal"),
  sortOrder: z.number().int().min(0).default(0),
});

const websiteUpdateSchema = websiteCreateSchema.partial().extend({
  id: z.number().int().positive(),
});

export async function GET() {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;
  return NextResponse.json({ items: await listWebsites() });
}

export async function POST(req: Request) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const parsed = websiteCreateSchema.safeParse(await req.json());
  if (!parsed.success) {
    return badRequest(parsed.error.issues[0]?.message || "Invalid website project payload.");
  }

  const item = await createWebsiteProject(parsed.data);
  revalidatePath("/");
  return NextResponse.json({ item });
}

export async function PUT(req: Request) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const parsed = websiteUpdateSchema.safeParse(await req.json());
  if (!parsed.success) {
    return badRequest(parsed.error.issues[0]?.message || "Invalid website update payload.");
  }

  const { id, ...rest } = parsed.data;
  await updateWebsiteProject(id, rest);
  revalidatePath("/");
  return NextResponse.json({ items: await listWebsites() });
}

export async function DELETE(req: Request) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const id = Number(new URL(req.url).searchParams.get("id"));
  if (!Number.isInteger(id) || id <= 0) return badRequest("Invalid website project id.");

  await deleteWebsiteProject(id);
  revalidatePath("/");
  return NextResponse.json({ ok: true });
}
