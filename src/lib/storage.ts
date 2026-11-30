import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export const UPLOAD_DIR = path.join(process.cwd(), "storage", "uploads");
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

function normalizeSupabaseUrl(raw: string | undefined): string | null {
  const trimmed = raw?.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.hostname === "supabase.com" && parsed.pathname.includes("/project/")) {
      const match = parsed.pathname.match(/\/project\/([a-z0-9]+)/i);
      if (match?.[1]) return `https://${match[1]}.supabase.co`;
    }
    return parsed.origin;
  } catch {
    return trimmed.replace(/\/+$/, "");
  }
}

function getSupabaseClient(): SupabaseClient | null {
  const url = normalizeSupabaseUrl(
    process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  );
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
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
  const supabase = getSupabaseClient();
  if (!supabase) {
    if (process.env.VERCEL) {
      return {
        ok: false,
        driver: "local",
        error: "SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is missing on Vercel.",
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
  const rawExt = path.extname(file.name).toLowerCase();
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
  const filename = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}-${safeSlug}${ext}`;
  const mimeType = file.type || EXT_TO_MIME[ext] || "application/octet-stream";
  const buffer = Buffer.from(await file.arrayBuffer());

  if (ext === ".svg") {
    const svgText = buffer.toString("utf8");
    if (/<script\b|<foreignObject\b|javascript:|on[a-z]+\s*=/i.test(svgText)) {
      throw new Error("SVG contains disallowed active content.");
    }
  }

  const supabase = getSupabaseClient();
  if (supabase) {
    await ensurePublicBucket(supabase);
    const { error } = await supabase.storage.from(BUCKET_NAME).upload(filename, buffer, {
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

  if (process.env.VERCEL) {
    throw new Error("Supabase Storage env vars are missing on Vercel.");
  }

  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  fs.writeFileSync(path.join(UPLOAD_DIR, filename), buffer);

  return {
    filename,
    originalName: file.name,
    mimeType,
    sizeBytes: file.size,
    url: `/api/media/${filename}`,
  };
}

export function readUploadedImage(filename: string): { buffer: Buffer; mimeType: string } | null {
  if (!/^[a-zA-Z0-9._-]+$/.test(filename)) return null;
  const fullPath = path.join(UPLOAD_DIR, filename);
  if (!fs.existsSync(fullPath)) return null;

  const ext = path.extname(filename).toLowerCase();
  return {
    buffer: fs.readFileSync(fullPath),
    mimeType: EXT_TO_MIME[ext] ?? "application/octet-stream",
  };
}

export async function removeUploadedImage(filename: string): Promise<void> {
  if (!/^[a-zA-Z0-9._-]+$/.test(filename)) return;

  const supabase = getSupabaseClient();
  if (supabase) {
    await supabase.storage.from(BUCKET_NAME).remove([filename]);
    return;
  }

  const fullPath = path.join(UPLOAD_DIR, filename);
  if (fs.existsSync(fullPath)) {
    fs.unlinkSync(fullPath);
  }
}
