import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseAdminClient } from "@/lib/supabase";

const BUCKET_NAME = process.env.SUPABASE_STORAGE_BUCKET || "media";

const ALLOWED_MIME_TYPES = new Map<string, string>([
  ["image/jpeg", ".jpg"],
  ["image/jpg", ".jpg"],
  ["image/png", ".png"],
  ["image/webp", ".webp"],
  ["image/gif", ".gif"],
  ["image/svg+xml", ".svg"],
  ["image/avif", ".avif"],
]);

const EXT_TO_MIME: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".avif": "image/avif",
};

const ALLOWED_EXTENSIONS = new Set(Object.keys(EXT_TO_MIME));

export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024; // 8 MB

function randomHex(byteCount: number): string {
  const bytes = new Uint8Array(byteCount);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function getFileExt(name: string): string {
  const idx = name.lastIndexOf(".");
  return idx >= 0 ? name.slice(idx).toLowerCase() : "";
}

let bucketReadyPromise: Promise<void> | null = null;

async function ensurePublicBucket(supabase: SupabaseClient): Promise<void> {
  if (bucketReadyPromise) return bucketReadyPromise;

  bucketReadyPromise = (async () => {
    const { data, error: getErr } = await supabase.storage.getBucket(BUCKET_NAME);
    if (getErr && !getErr.message.toLowerCase().includes("not found")) {
      throw new Error(`Supabase bucket check error: ${getErr.message}`);
    }
    if (!data) {
      const { error } = await supabase.storage.createBucket(BUCKET_NAME, {
        public: true,
        fileSizeLimit: MAX_UPLOAD_BYTES,
      });
      if (error && !error.message.toLowerCase().includes("already exists")) {
        throw new Error(`Supabase bucket error: ${error.message}`);
      }
    }
  })().catch((err) => {
    bucketReadyPromise = null;
    throw err;
  });

  return bucketReadyPromise;
}

export async function checkStorageHealth(): Promise<{
  ok: boolean;
  driver: "supabase" | "local";
  bucket?: string;
  error?: string;
}> {
  const supabase = getSupabaseAdminClient();
  if (!supabase) {
    if (process.env.VERCEL || process.env.CF_PAGES) {
      return {
        ok: false,
        driver: "local",
        error: "SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is missing.",
      };
    }
    return { ok: true, driver: "local" };
  }

  try {
    await ensurePublicBucket(supabase);
    return { ok: true, driver: "supabase", bucket: BUCKET_NAME };
  } catch (err) {
    return {
      ok: false,
      driver: "supabase",
      bucket: BUCKET_NAME,
      error: err instanceof Error ? err.message : "Unknown storage error",
    };
  }
}

export async function saveUploadedImage(file: File): Promise<{
  filename: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  url: string;
}> {
  const rawExt = getFileExt(file.name);
  const ext =
    ALLOWED_MIME_TYPES.get(file.type.toLowerCase()) ??
    (ALLOWED_EXTENSIONS.has(rawExt) ? (rawExt === ".jpeg" ? ".jpg" : rawExt) : undefined);

  if (!ext) {
    throw new Error("Unsupported image format. Use JPG, PNG, WebP, GIF, AVIF, or SVG.");
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error("Image exceeds 8 MB maximum size.");
  }

  const safeSlug =
    file.name
      .replace(/\.[^/.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, "-")
      .slice(0, 32) || "image";
  const filename = `${Date.now()}-${randomHex(4)}-${safeSlug}${ext}`;
  const mimeType = file.type || EXT_TO_MIME[ext] || "application/octet-stream";
  const bytes = new Uint8Array(await file.arrayBuffer());

  if (ext === ".svg") {
    const svgText = new TextDecoder().decode(bytes);
    if (/<script\b|<foreignObject\b|javascript:|on[a-z]+\s*=/i.test(svgText)) {
      throw new Error("SVG contains disallowed active content.");
    }
  }

  const supabase = getSupabaseAdminClient();
  if (supabase) {
    await ensurePublicBucket(supabase);
    const { error } = await supabase.storage.from(BUCKET_NAME).upload(filename, bytes, {
      contentType: mimeType,
      cacheControl: "31536000",
      upsert: false,
    });
    if (error) {
      throw new Error(`Supabase upload failed: ${error.message}`);
    }
    const { data } = supabase.storage.from(BUCKET_NAME).getPublicUrl(filename);
    return {
      filename,
      originalName: file.name,
      mimeType,
      sizeBytes: file.size,
      url: data.publicUrl,
    };
  }

  if (process.env.VERCEL || process.env.CF_PAGES) {
    throw new Error("Supabase Storage env vars are missing.");
  }

  const fs = await import("node:fs");
  const path = await import("node:path");
  const uploadDir = path.join(process.cwd(), "storage", "uploads");
  fs.mkdirSync(uploadDir, { recursive: true });
  fs.writeFileSync(path.join(uploadDir, filename), bytes);

  return {
    filename,
    originalName: file.name,
    mimeType,
    sizeBytes: file.size,
    url: `/api/media/${filename}`,
  };
}

export async function readUploadedImage(
  filename: string
): Promise<{ buffer: Uint8Array; mimeType: string } | null> {
  if (!/^[a-zA-Z0-9._-]+$/.test(filename)) return null;
  try {
    const fs = await import("node:fs");
    const path = await import("node:path");
    const fullPath = path.join(process.cwd(), "storage", "uploads", filename);
    if (!fs.existsSync(fullPath)) return null;
    const ext = getFileExt(filename);
    return {
      buffer: fs.readFileSync(fullPath),
      mimeType: EXT_TO_MIME[ext] ?? "application/octet-stream",
    };
  } catch {
    return null;
  }
}

export async function removeUploadedImage(filename: string): Promise<void> {
  if (!/^[a-zA-Z0-9._-]+$/.test(filename)) return;

  const supabase = getSupabaseAdminClient();
  if (supabase) {
    await supabase.storage.from(BUCKET_NAME).remove([filename]);
    return;
  }

  try {
    const fs = await import("node:fs");
    const path = await import("node:path");
    const fullPath = path.join(process.cwd(), "storage", "uploads", filename);
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
    }
  } catch {
    // Ignore on read-only runtimes
  }
}
