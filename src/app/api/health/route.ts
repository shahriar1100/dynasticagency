import { NextResponse } from "next/server";
import { checkDbHealth } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = await checkDbHealth();
  const hasPgEnv = Boolean(
    process.env.DATABASE_URL ||
      process.env.POSTGRES_URL ||
      process.env.POSTGRES_PRISMA_URL ||
      process.env.POSTGRES_URL_NON_POOLING
  );
  const hasSupabaseStorage = Boolean(
    (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL) &&
      process.env.SUPABASE_SERVICE_ROLE_KEY
  );

  return NextResponse.json(
    {
      ok: db.ok,
      db,
      env: {
        hasPgEnv,
        hasSupabaseStorage,
        hasAdminPassword: Boolean(process.env.ADMIN_PASSWORD),
        hasAuthSecret: Boolean(process.env.AUTH_SECRET),
      },
    },
    { status: db.ok ? 200 : 500 }
  );
}
