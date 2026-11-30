import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { checkDbHealth, getSiteSettings } from "@/lib/db";
import { checkStorageHealth } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET() {
  const [session, db, storage] = await Promise.all([
    getAdminSession(),
    checkDbHealth(),
    checkStorageHealth(),
  ]);

  const ok = db.ok && storage.ok;
  if (!session) {
    return NextResponse.json(
      {
        ok,
        db: { ok: db.ok, driver: db.driver },
        storage: { ok: storage.ok, driver: storage.driver },
      },
      { status: db.ok ? 200 : 500 }
    );
  }

  let currentLogoUrl: string | null = null;
  if (db.ok) {
    try {
      const settings = await getSiteSettings();
      currentLogoUrl = settings.logoUrl;
    } catch {
      currentLogoUrl = null;
    }
  }

  return NextResponse.json(
    {
      ok,
      db,
      storage,
      currentLogoUrl,
      env: {
        hasPgEnv: Boolean(
          process.env.DATABASE_URL ||
            process.env.POSTGRES_URL ||
            process.env.POSTGRES_PRISMA_URL ||
            process.env.POSTGRES_URL_NON_POOLING
        ),
        hasSupabaseStorage: Boolean(
          (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL) &&
            process.env.SUPABASE_SERVICE_ROLE_KEY
        ),
        hasAdminPassword: Boolean(process.env.ADMIN_PASSWORD),
        hasAuthSecret: Boolean(process.env.AUTH_SECRET),
      },
    },
    { status: db.ok ? 200 : 500 }
  );
}
