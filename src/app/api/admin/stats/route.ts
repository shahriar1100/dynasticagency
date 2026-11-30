import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { badRequest, requireAdmin } from "@/lib/api-helpers";
import { listStats, replaceStats } from "@/lib/db";

const statsSchema = z.object({
  items: z
    .array(
      z.object({
        value: z.string().min(1).max(30),
        label: z.string().min(1).max(60),
        theme: z.enum(["cream", "blue", "pink", "lavender"]),
        iconName: z.string().min(1).max(40),
        sortOrder: z.number().int().min(0).default(0),
      })
    )
    .min(1)
    .max(8),
});

export async function GET() {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;
  return NextResponse.json({ items: await listStats() });
}

export async function PUT(req: Request) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const parsed = statsSchema.safeParse(await req.json());
  if (!parsed.success) return badRequest("Invalid stats payload.");

  const items = await replaceStats(parsed.data.items);
  revalidatePath("/");
  return NextResponse.json({ items });
}
