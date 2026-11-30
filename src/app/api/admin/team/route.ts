import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { badRequest, requireAdmin } from "@/lib/api-helpers";
import { createTeamMember, deleteTeamMember, listTeam, updateTeamMember } from "@/lib/db";

const teamCreateSchema = z.object({
  name: z.string().min(1).max(100),
  role: z.string().min(1).max(120),
  imageUrl: z.string().min(1).max(500),
  sortOrder: z.number().int().min(0).default(0),
});

const teamUpdateSchema = teamCreateSchema.partial().extend({
  id: z.number().int().positive(),
});

export async function GET() {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;
  return NextResponse.json({ items: await listTeam() });
}

export async function POST(req: Request) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const parsed = teamCreateSchema.safeParse(await req.json());
  if (!parsed.success) return badRequest("Invalid team member payload.");

  const item = await createTeamMember(parsed.data);
  revalidatePath("/");
  return NextResponse.json({ item });
}

export async function PUT(req: Request) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const parsed = teamUpdateSchema.safeParse(await req.json());
  if (!parsed.success) return badRequest("Invalid team update payload.");

  const { id, ...rest } = parsed.data;
  await updateTeamMember(id, rest);
  revalidatePath("/");
  return NextResponse.json({ items: await listTeam() });
}

export async function DELETE(req: Request) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const id = Number(new URL(req.url).searchParams.get("id"));
  if (!Number.isInteger(id) || id <= 0) return badRequest("Invalid team member id.");

  await deleteTeamMember(id);
  revalidatePath("/");
  return NextResponse.json({ ok: true });
}
