import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { badRequest, requireAdmin } from "@/lib/api-helpers";
import {
  createPortfolioItem,
  deletePortfolioItem,
  listPortfolio,
  reorderPortfolioItems,
  updatePortfolioItem,
} from "@/lib/db";

const portfolioCreateSchema = z.object({
  title: z.string().min(1).max(140),
  category: z.string().min(1).max(60),
  imageUrl: z.string().min(1).max(500),
  sortOrder: z.number().int().min(0).default(0),
});

const portfolioUpdateSchema = portfolioCreateSchema.partial().extend({
  id: z.number().int().positive(),
});

const portfolioReorderSchema = z.object({
  orderedIds: z.array(z.number().int().positive()).min(1).max(200),
});

export async function GET() {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;
  return NextResponse.json({ items: await listPortfolio() });
}

export async function POST(req: Request) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const parsed = portfolioCreateSchema.safeParse(await req.json());
  if (!parsed.success) return badRequest("Invalid portfolio item payload.");

  const item = await createPortfolioItem(parsed.data);
  revalidatePath("/");
  return NextResponse.json({ item });
}

export async function PUT(req: Request) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const parsed = portfolioUpdateSchema.safeParse(await req.json());
  if (!parsed.success) return badRequest("Invalid portfolio update payload.");

  const { id, ...rest } = parsed.data;
  await updatePortfolioItem(id, rest);
  revalidatePath("/");
  return NextResponse.json({ items: await listPortfolio() });
}

export async function PATCH(req: Request) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const parsed = portfolioReorderSchema.safeParse(await req.json());
  if (!parsed.success) return badRequest("Invalid portfolio order payload.");

  await reorderPortfolioItems(parsed.data.orderedIds);
  revalidatePath("/");
  return NextResponse.json({ items: await listPortfolio() });
}

export async function DELETE(req: Request) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const id = Number(new URL(req.url).searchParams.get("id"));
  if (!Number.isInteger(id) || id <= 0) return badRequest("Invalid portfolio id.");

  await deletePortfolioItem(id);
  revalidatePath("/");
  return NextResponse.json({ ok: true });
}
