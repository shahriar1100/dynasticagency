import { createSupabaseDbRepo } from "@/lib/db-supabase";
import {
  DEFAULT_PORTFOLIO,
  DEFAULT_SERVICES,
  DEFAULT_SETTINGS,
  DEFAULT_SLIDES,
  DEFAULT_STATS,
  DEFAULT_TEAM,
  DEFAULT_WEBSITES,
} from "@/lib/default-content";
import { getSupabaseAdminClient } from "@/lib/supabase";
import type {
  CapiEventLog,
  ClickSummary,
  LandingPageData,
  MediaAsset,
  NewsletterSubscriber,
  PortfolioItem,
  ServiceItem,
  ShowcaseSlide,
  SiteSettings,
  StatItem,
  TeamMember,
  WebsiteShowcaseItem,
} from "@/types/cms";

interface DbAdapter {
  isPg: boolean;
  all<T>(sql: string, params?: unknown[]): Promise<T[]>;
  get<T>(sql: string, params?: unknown[]): Promise<T | undefined>;
  run(sql: string, params?: unknown[]): Promise<void>;
  insert(sql: string, params?: unknown[]): Promise<number>;
  replaceStatsRows(stats: Omit<StatItem, "id">[]): Promise<void>;
}

function getPostgresConnectionString(): string | undefined {
  const candidates = [
    process.env.DATABASE_URL,
    process.env.POSTGRES_URL,
    process.env.POSTGRES_PRISMA_URL,
    process.env.POSTGRES_URL_NON_POOLING,
  ];
  for (const raw of candidates) {
    const trimmed = raw?.trim();
    if (trimmed) return trimmed;
  }
  return undefined;
}

function sanitizePgConnectionString(raw: string): { connectionString: string; isLocal: boolean } {
  const isLocal = raw.includes("localhost") || raw.includes("127.0.0.1");
  try {
    const parsed = new URL(raw);
    if (!isLocal) {
      parsed.searchParams.delete("sslmode");
      parsed.searchParams.delete("uselibpqcompat");
    }
    return { connectionString: parsed.toString(), isLocal };
  } catch {
    return { connectionString: raw, isLocal };
  }
}

function toPgParams(sql: string): string {
  let idx = 0;
  return sql.replace(/\?/g, () => `$${++idx}`);
}

let pgPoolPromise: Promise<import("pg").Pool> | null = null;
async function getPgPool(): Promise<import("pg").Pool> {
  if (pgPoolPromise) return pgPoolPromise;
  pgPoolPromise = (async () => {
    const raw = getPostgresConnectionString();
    if (!raw) {
      throw new Error("PostgreSQL connection string is not set.");
    }
    const { Pool } = await import("pg");
    const { connectionString, isLocal } = sanitizePgConnectionString(raw);
    return new Pool({
      connectionString,
      ssl: isLocal ? false : { rejectUnauthorized: false },
      max: 5,
      connectionTimeoutMillis: 8000,
    });
  })();
  return pgPoolPromise;
}

const pgAdapter: DbAdapter = {
  isPg: true,
  async all<T>(sql: string, params: unknown[] = []) {
    const pool = await getPgPool();
    const res = await pool.query(toPgParams(sql), params);
    return res.rows as T[];
  },
  async get<T>(sql: string, params: unknown[] = []) {
    const pool = await getPgPool();
    const res = await pool.query(toPgParams(sql), params);
    return res.rows[0] as T | undefined;
  },
  async run(sql: string, params: unknown[] = []) {
    const pool = await getPgPool();
    await pool.query(toPgParams(sql), params);
  },
  async insert(sql: string, params: unknown[] = []) {
    const pool = await getPgPool();
    const res = await pool.query(`${toPgParams(sql)} RETURNING id`, params);
    return Number((res.rows[0] as { id: number }).id);
  },
  async replaceStatsRows(stats: Omit<StatItem, "id">[]) {
    const pool = await getPgPool();
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await client.query("DELETE FROM stats");
      for (let i = 0; i < stats.length; i++) {
        const st = stats[i];
        await client.query(
          "INSERT INTO stats (value, label, theme, icon_name, sort_order) VALUES ($1, $2, $3, $4, $5)",
          [st.value, st.label, st.theme, st.iconName, st.sortOrder ?? i + 1]
        );
      }
      await client.query("COMMIT");
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  },
};

type SqliteDb = import("node:sqlite").DatabaseSync;
let sqliteDb: SqliteDb | null = null;

async function getSqliteDb(): Promise<SqliteDb> {
  if (sqliteDb) return sqliteDb;
  const fs = await import("node:fs");
  const path = await import("node:path");
  const storageDir = path.join(process.cwd(), "storage");
  fs.mkdirSync(storageDir, { recursive: true });
  const { DatabaseSync } = await import("node:sqlite");
  const db = new DatabaseSync(path.join(storageDir, "dynastic.db"));
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");
  sqliteDb = db;
  return db;
}

type SqlParam = string | number | bigint | Uint8Array | null;
function toSqlParams(params: unknown[]): SqlParam[] {
  return params.map((p) => (p === undefined ? null : (p as SqlParam)));
}

const sqliteAdapter: DbAdapter = {
  isPg: false,
  async all<T>(sql: string, params: unknown[] = []) {
    const db = await getSqliteDb();
    return db.prepare(sql).all(...toSqlParams(params)) as T[];
  },
  async get<T>(sql: string, params: unknown[] = []) {
    const db = await getSqliteDb();
    return db.prepare(sql).get(...toSqlParams(params)) as T | undefined;
  },
  async run(sql: string, params: unknown[] = []) {
    const db = await getSqliteDb();
    db.prepare(sql).run(...toSqlParams(params));
  },
  async insert(sql: string, params: unknown[] = []) {
    const db = await getSqliteDb();
    const res = db.prepare(sql).run(...toSqlParams(params));
    return Number(res.lastInsertRowid);
  },
  async replaceStatsRows(stats: Omit<StatItem, "id">[]) {
    const db = await getSqliteDb();
    db.exec("BEGIN;");
    try {
      db.prepare("DELETE FROM stats").run();
      const stmt = db.prepare(
        "INSERT INTO stats (value, label, theme, icon_name, sort_order) VALUES (?, ?, ?, ?, ?)"
      );
      stats.forEach((st, idx) => {
        stmt.run(st.value, st.label, st.theme, st.iconName, st.sortOrder ?? idx + 1);
      });
      db.exec("COMMIT;");
    } catch (err) {
      db.exec("ROLLBACK;");
      throw err;
    }
  },
};

let initPromise: Promise<DbAdapter> | null = null;

async function ensureSqlDb(): Promise<DbAdapter> {
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const hasPg = Boolean(getPostgresConnectionString());
    if (!hasPg && (process.env.VERCEL || process.env.CF_PAGES)) {
      throw new Error("Missing SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY or DATABASE_URL.");
    }
    const adapter = hasPg ? pgAdapter : sqliteAdapter;
    const idCol = adapter.isPg
      ? "SERIAL PRIMARY KEY"
      : "INTEGER PRIMARY KEY AUTOINCREMENT";

    const statements = [
      `CREATE TABLE IF NOT EXISTS site_settings (key TEXT PRIMARY KEY, value TEXT NOT NULL)`,
      `CREATE TABLE IF NOT EXISTS showcase_slides (id ${idCol}, title TEXT NOT NULL, image_url TEXT NOT NULL, sort_order INTEGER NOT NULL DEFAULT 0)`,
      `CREATE TABLE IF NOT EXISTS services (id ${idCol}, title TEXT NOT NULL, description TEXT NOT NULL, icon_name TEXT NOT NULL DEFAULT 'sparkles', icon_image_url TEXT NOT NULL DEFAULT '', sort_order INTEGER NOT NULL DEFAULT 0)`,
      `CREATE TABLE IF NOT EXISTS stats (id ${idCol}, value TEXT NOT NULL, label TEXT NOT NULL, theme TEXT NOT NULL DEFAULT 'cream', icon_name TEXT NOT NULL DEFAULT 'users', sort_order INTEGER NOT NULL DEFAULT 0)`,
      `CREATE TABLE IF NOT EXISTS portfolio_items (id ${idCol}, title TEXT NOT NULL, category TEXT NOT NULL, image_url TEXT NOT NULL, sort_order INTEGER NOT NULL DEFAULT 0)`,
      `CREATE TABLE IF NOT EXISTS website_projects (id ${idCol}, title TEXT NOT NULL, category TEXT NOT NULL, description TEXT NOT NULL DEFAULT '', thumbnail_url TEXT NOT NULL, live_url TEXT NOT NULL, button_text TEXT NOT NULL DEFAULT 'Live Preview', open_mode TEXT NOT NULL DEFAULT 'modal', sort_order INTEGER NOT NULL DEFAULT 0)`,
      `CREATE TABLE IF NOT EXISTS team_members (id ${idCol}, name TEXT NOT NULL, role TEXT NOT NULL, image_url TEXT NOT NULL, sort_order INTEGER NOT NULL DEFAULT 0)`,
      `CREATE TABLE IF NOT EXISTS newsletter_subscribers (id ${idCol}, email TEXT NOT NULL UNIQUE, created_at TEXT NOT NULL)`,
      `CREATE TABLE IF NOT EXISTS whatsapp_clicks (id ${idCol}, source_button TEXT NOT NULL, created_at TEXT NOT NULL)`,
      `CREATE TABLE IF NOT EXISTS media_files (id ${idCol}, filename TEXT NOT NULL UNIQUE, original_name TEXT NOT NULL, mime_type TEXT NOT NULL, size_bytes INTEGER NOT NULL, url TEXT NOT NULL, created_at TEXT NOT NULL)`,
      `CREATE TABLE IF NOT EXISTS capi_event_logs (id ${idCol}, event_name TEXT NOT NULL, event_id TEXT NOT NULL, status TEXT NOT NULL, http_status INTEGER NOT NULL, detail TEXT NOT NULL, created_at TEXT NOT NULL)`,
    ];

    for (const stmt of statements) {
      await adapter.run(stmt);
    }
    await seedSqlInitialData(adapter);
    return adapter;
  })().catch((err) => {
    initPromise = null;
    throw err;
  });

  return initPromise;
}

async function seedSqlInitialData(db: DbAdapter): Promise<void> {
  const settingsRow = await db.get<{ value: string }>(
    "SELECT value FROM site_settings WHERE key = ?",
    ["main"]
  );
  if (!settingsRow) {
    await db.run("INSERT INTO site_settings (key, value) VALUES (?, ?)", [
      "main",
      JSON.stringify(DEFAULT_SETTINGS),
    ]);
  }

  const count = async (table: string) =>
    Number((await db.get<{ cnt: number | string }>(`SELECT COUNT(*) as cnt FROM ${table}`))?.cnt ?? 0);

  if ((await count("showcase_slides")) === 0) {
    for (const s of DEFAULT_SLIDES) {
      await db.run("INSERT INTO showcase_slides (title, image_url, sort_order) VALUES (?, ?, ?)", [
        s.title,
        s.imageUrl,
        s.sortOrder,
      ]);
    }
  }

  if ((await count("services")) === 0) {
    for (const svc of DEFAULT_SERVICES) {
      await db.run(
        "INSERT INTO services (title, description, icon_name, icon_image_url, sort_order) VALUES (?, ?, ?, ?, ?)",
        [svc.title, svc.description, svc.iconName, svc.iconImageUrl, svc.sortOrder]
      );
    }
  }

  if ((await count("stats")) === 0) {
    for (const st of DEFAULT_STATS) {
      await db.run(
        "INSERT INTO stats (value, label, theme, icon_name, sort_order) VALUES (?, ?, ?, ?, ?)",
        [st.value, st.label, st.theme, st.iconName, st.sortOrder]
      );
    }
  }

  if ((await count("portfolio_items")) === 0) {
    for (const p of DEFAULT_PORTFOLIO) {
      await db.run(
        "INSERT INTO portfolio_items (title, category, image_url, sort_order) VALUES (?, ?, ?, ?)",
        [p.title, p.category, p.imageUrl, p.sortOrder]
      );
    }
  }

  if ((await count("website_projects")) === 0) {
    for (const w of DEFAULT_WEBSITES) {
      await db.run(
        "INSERT INTO website_projects (title, category, description, thumbnail_url, live_url, button_text, open_mode, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        [w.title, w.category, w.description, w.thumbnailUrl, w.liveUrl, w.buttonText, w.openMode, w.sortOrder]
      );
    }
  }

  if ((await count("team_members")) === 0) {
    for (const tm of DEFAULT_TEAM) {
      await db.run("INSERT INTO team_members (name, role, image_url, sort_order) VALUES (?, ?, ?, ?)", [
        tm.name,
        tm.role,
        tm.imageUrl,
        tm.sortOrder,
      ]);
    }
  }
}

let cachedSupabaseClient: ReturnType<typeof getSupabaseAdminClient> = null;
let cachedSupabaseRepo: ReturnType<typeof createSupabaseDbRepo> | null = null;

function getSupabaseRepo() {
  const client = getSupabaseAdminClient();
  if (!client) return null;
  if (cachedSupabaseRepo && cachedSupabaseClient === client) {
    return cachedSupabaseRepo;
  }
  cachedSupabaseClient = client;
  cachedSupabaseRepo = createSupabaseDbRepo(client);
  return cachedSupabaseRepo;
}

export async function getSiteSettings(): Promise<SiteSettings> {
  const sb = getSupabaseRepo();
  if (sb) return sb.getSiteSettings();

  const db = await ensureSqlDb();
  const row = await db.get<{ value: string }>("SELECT value FROM site_settings WHERE key = ?", [
    "main",
  ]);
  if (!row) return DEFAULT_SETTINGS;
  try {
    return { ...DEFAULT_SETTINGS, ...JSON.parse(row.value) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

const LANDING_CACHE_TTL_MS = 10_000;
let landingCache: { data: LandingPageData; expiresAt: number } | null = null;
let lastKnownGoodLanding: LandingPageData | null = null;
let landingInFlight: Promise<LandingPageData> | null = null;

function invalidateLandingCache() {
  landingCache = null;
}

export async function updateSiteSettings(partial: Partial<SiteSettings>): Promise<SiteSettings> {
  invalidateLandingCache();
  const sb = getSupabaseRepo();
  if (sb) return sb.updateSiteSettings(partial);

  const db = await ensureSqlDb();
  const merged = { ...(await getSiteSettings()), ...partial };
  await db.run(
    "INSERT INTO site_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
    ["main", JSON.stringify(merged)]
  );
  return merged;
}

export async function listSlides(): Promise<ShowcaseSlide[]> {
  const sb = getSupabaseRepo();
  if (sb) return sb.listSlides();

  const db = await ensureSqlDb();
  const rows = await db.all<{ id: number; title: string; image_url: string; sort_order: number }>(
    "SELECT id, title, image_url, sort_order FROM showcase_slides ORDER BY sort_order ASC, id ASC"
  );
  return rows.map((r) => ({ id: r.id, title: r.title, imageUrl: r.image_url, sortOrder: r.sort_order }));
}

export async function createSlide(input: Omit<ShowcaseSlide, "id">): Promise<ShowcaseSlide> {
  invalidateLandingCache();
  const sb = getSupabaseRepo();
  if (sb) return sb.createSlide(input);

  const db = await ensureSqlDb();
  const id = await db.insert(
    "INSERT INTO showcase_slides (title, image_url, sort_order) VALUES (?, ?, ?)",
    [input.title, input.imageUrl, input.sortOrder]
  );
  return { id, ...input };
}

export async function updateSlide(id: number, input: Partial<Omit<ShowcaseSlide, "id">>): Promise<void> {
  invalidateLandingCache();
  const sb = getSupabaseRepo();
  if (sb) return sb.updateSlide(id, input);

  const db = await ensureSqlDb();
  const cur = await db.get<{ title: string; image_url: string; sort_order: number }>(
    "SELECT title, image_url, sort_order FROM showcase_slides WHERE id = ?",
    [id]
  );
  if (!cur) return;
  await db.run("UPDATE showcase_slides SET title = ?, image_url = ?, sort_order = ? WHERE id = ?", [
    input.title ?? cur.title,
    input.imageUrl ?? cur.image_url,
    input.sortOrder ?? cur.sort_order,
    id,
  ]);
}

export async function deleteSlide(id: number): Promise<void> {
  invalidateLandingCache();
  const sb = getSupabaseRepo();
  if (sb) return sb.deleteSlide(id);
  const db = await ensureSqlDb();
  await db.run("DELETE FROM showcase_slides WHERE id = ?", [id]);
}

export async function listServices(): Promise<ServiceItem[]> {
  const sb = getSupabaseRepo();
  if (sb) return sb.listServices();

  const db = await ensureSqlDb();
  const rows = await db.all<{
    id: number;
    title: string;
    description: string;
    icon_name: string;
    icon_image_url: string;
    sort_order: number;
  }>("SELECT id, title, description, icon_name, icon_image_url, sort_order FROM services ORDER BY sort_order ASC, id ASC");
  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    description: r.description,
    iconName: r.icon_name,
    iconImageUrl: r.icon_image_url,
    sortOrder: r.sort_order,
  }));
}

export async function createService(input: Omit<ServiceItem, "id">): Promise<ServiceItem> {
  invalidateLandingCache();
  const sb = getSupabaseRepo();
  if (sb) return sb.createService(input);

  const db = await ensureSqlDb();
  const id = await db.insert(
    "INSERT INTO services (title, description, icon_name, icon_image_url, sort_order) VALUES (?, ?, ?, ?, ?)",
    [input.title, input.description, input.iconName, input.iconImageUrl, input.sortOrder]
  );
  return { id, ...input };
}

export async function updateService(id: number, input: Partial<Omit<ServiceItem, "id">>): Promise<void> {
  invalidateLandingCache();
  const sb = getSupabaseRepo();
  if (sb) return sb.updateService(id, input);

  const db = await ensureSqlDb();
  const cur = await db.get<{
    title: string;
    description: string;
    icon_name: string;
    icon_image_url: string;
    sort_order: number;
  }>("SELECT title, description, icon_name, icon_image_url, sort_order FROM services WHERE id = ?", [id]);
  if (!cur) return;
  await db.run(
    "UPDATE services SET title = ?, description = ?, icon_name = ?, icon_image_url = ?, sort_order = ? WHERE id = ?",
    [
      input.title ?? cur.title,
      input.description ?? cur.description,
      input.iconName ?? cur.icon_name,
      input.iconImageUrl ?? cur.icon_image_url,
      input.sortOrder ?? cur.sort_order,
      id,
    ]
  );
}

export async function deleteService(id: number): Promise<void> {
  invalidateLandingCache();
  const sb = getSupabaseRepo();
  if (sb) return sb.deleteService(id);
  const db = await ensureSqlDb();
  await db.run("DELETE FROM services WHERE id = ?", [id]);
}

export async function listStats(): Promise<StatItem[]> {
  const sb = getSupabaseRepo();
  if (sb) return sb.listStats();

  const db = await ensureSqlDb();
  const rows = await db.all<{
    id: number;
    value: string;
    label: string;
    theme: StatItem["theme"];
    icon_name: string;
    sort_order: number;
  }>("SELECT id, value, label, theme, icon_name, sort_order FROM stats ORDER BY sort_order ASC, id ASC");
  return rows.map((r) => ({
    id: r.id,
    value: r.value,
    label: r.label,
    theme: r.theme,
    iconName: r.icon_name,
    sortOrder: r.sort_order,
  }));
}

export async function replaceStats(stats: Omit<StatItem, "id">[]): Promise<StatItem[]> {
  invalidateLandingCache();
  const sb = getSupabaseRepo();
  if (sb) return sb.replaceStats(stats);

  const db = await ensureSqlDb();
  await db.replaceStatsRows(stats);
  return listStats();
}

export async function listPortfolio(): Promise<PortfolioItem[]> {
  const sb = getSupabaseRepo();
  if (sb) return sb.listPortfolio();

  const db = await ensureSqlDb();
  const rows = await db.all<{
    id: number;
    title: string;
    category: string;
    image_url: string;
    sort_order: number;
  }>("SELECT id, title, category, image_url, sort_order FROM portfolio_items ORDER BY sort_order ASC, id DESC");
  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    category: r.category,
    imageUrl: r.image_url,
    sortOrder: r.sort_order,
  }));
}

export async function createPortfolioItem(input: Omit<PortfolioItem, "id">): Promise<PortfolioItem> {
  invalidateLandingCache();
  const sb = getSupabaseRepo();
  if (sb) return sb.createPortfolioItem(input);

  const db = await ensureSqlDb();
  const id = await db.insert(
    "INSERT INTO portfolio_items (title, category, image_url, sort_order) VALUES (?, ?, ?, ?)",
    [input.title, input.category, input.imageUrl, input.sortOrder]
  );
  return { id, ...input };
}

export async function updatePortfolioItem(
  id: number,
  input: Partial<Omit<PortfolioItem, "id">>
): Promise<void> {
  invalidateLandingCache();
  const sb = getSupabaseRepo();
  if (sb) return sb.updatePortfolioItem(id, input);

  const db = await ensureSqlDb();
  const cur = await db.get<{
    title: string;
    category: string;
    image_url: string;
    sort_order: number;
  }>("SELECT title, category, image_url, sort_order FROM portfolio_items WHERE id = ?", [id]);
  if (!cur) return;
  await db.run(
    "UPDATE portfolio_items SET title = ?, category = ?, image_url = ?, sort_order = ? WHERE id = ?",
    [
      input.title ?? cur.title,
      input.category ?? cur.category,
      input.imageUrl ?? cur.image_url,
      input.sortOrder ?? cur.sort_order,
      id,
    ]
  );
}

export async function deletePortfolioItem(id: number): Promise<void> {
  invalidateLandingCache();
  const sb = getSupabaseRepo();
  if (sb) return sb.deletePortfolioItem(id);
  const db = await ensureSqlDb();
  await db.run("DELETE FROM portfolio_items WHERE id = ?", [id]);
}

export async function reorderPortfolioItems(orderedIds: number[]): Promise<void> {
  invalidateLandingCache();
  const sb = getSupabaseRepo();
  if (sb) return sb.reorderPortfolioItems(orderedIds);

  const db = await ensureSqlDb();
  for (let i = 0; i < orderedIds.length; i++) {
    await db.run("UPDATE portfolio_items SET sort_order = ? WHERE id = ?", [i + 1, orderedIds[i]]);
  }
}

export async function listWebsites(): Promise<WebsiteShowcaseItem[]> {
  const sb = getSupabaseRepo();
  if (sb) return sb.listWebsites();

  const db = await ensureSqlDb();
  const rows = await db.all<{
    id: number;
    title: string;
    category: string;
    description: string;
    thumbnail_url: string;
    live_url: string;
    button_text: string;
    open_mode: "modal" | "new_tab";
    sort_order: number;
  }>(
    "SELECT id, title, category, description, thumbnail_url, live_url, button_text, open_mode, sort_order FROM website_projects ORDER BY sort_order ASC, id DESC"
  );
  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    category: r.category,
    description: r.description,
    thumbnailUrl: r.thumbnail_url,
    liveUrl: r.live_url,
    buttonText: r.button_text,
    openMode: r.open_mode === "new_tab" ? "new_tab" : "modal",
    sortOrder: r.sort_order,
  }));
}

export async function createWebsiteProject(
  input: Omit<WebsiteShowcaseItem, "id">
): Promise<WebsiteShowcaseItem> {
  invalidateLandingCache();
  const sb = getSupabaseRepo();
  if (sb) return sb.createWebsiteProject(input);

  const db = await ensureSqlDb();
  const id = await db.insert(
    "INSERT INTO website_projects (title, category, description, thumbnail_url, live_url, button_text, open_mode, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    [input.title, input.category, input.description, input.thumbnailUrl, input.liveUrl, input.buttonText, input.openMode, input.sortOrder]
  );
  return { id, ...input };
}

export async function updateWebsiteProject(
  id: number,
  input: Partial<Omit<WebsiteShowcaseItem, "id">>
): Promise<void> {
  invalidateLandingCache();
  const sb = getSupabaseRepo();
  if (sb) return sb.updateWebsiteProject(id, input);

  const db = await ensureSqlDb();
  const cur = await db.get<{
    title: string;
    category: string;
    description: string;
    thumbnail_url: string;
    live_url: string;
    button_text: string;
    open_mode: "modal" | "new_tab";
    sort_order: number;
  }>(
    "SELECT title, category, description, thumbnail_url, live_url, button_text, open_mode, sort_order FROM website_projects WHERE id = ?",
    [id]
  );
  if (!cur) return;
  await db.run(
    "UPDATE website_projects SET title = ?, category = ?, description = ?, thumbnail_url = ?, live_url = ?, button_text = ?, open_mode = ?, sort_order = ? WHERE id = ?",
    [
      input.title ?? cur.title,
      input.category ?? cur.category,
      input.description ?? cur.description,
      input.thumbnailUrl ?? cur.thumbnail_url,
      input.liveUrl ?? cur.live_url,
      input.buttonText ?? cur.button_text,
      input.openMode ?? cur.open_mode,
      input.sortOrder ?? cur.sort_order,
      id,
    ]
  );
}

export async function deleteWebsiteProject(id: number): Promise<void> {
  invalidateLandingCache();
  const sb = getSupabaseRepo();
  if (sb) return sb.deleteWebsiteProject(id);
  const db = await ensureSqlDb();
  await db.run("DELETE FROM website_projects WHERE id = ?", [id]);
}

export async function listTeam(): Promise<TeamMember[]> {
  const sb = getSupabaseRepo();
  if (sb) return sb.listTeam();

  const db = await ensureSqlDb();
  const rows = await db.all<{
    id: number;
    name: string;
    role: string;
    image_url: string;
    sort_order: number;
  }>("SELECT id, name, role, image_url, sort_order FROM team_members ORDER BY sort_order ASC, id ASC");
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    role: r.role,
    imageUrl: r.image_url,
    sortOrder: r.sort_order,
  }));
}

export async function createTeamMember(input: Omit<TeamMember, "id">): Promise<TeamMember> {
  invalidateLandingCache();
  const sb = getSupabaseRepo();
  if (sb) return sb.createTeamMember(input);

  const db = await ensureSqlDb();
  const id = await db.insert(
    "INSERT INTO team_members (name, role, image_url, sort_order) VALUES (?, ?, ?, ?)",
    [input.name, input.role, input.imageUrl, input.sortOrder]
  );
  return { id, ...input };
}

export async function updateTeamMember(id: number, input: Partial<Omit<TeamMember, "id">>): Promise<void> {
  invalidateLandingCache();
  const sb = getSupabaseRepo();
  if (sb) return sb.updateTeamMember(id, input);

  const db = await ensureSqlDb();
  const cur = await db.get<{ name: string; role: string; image_url: string; sort_order: number }>(
    "SELECT name, role, image_url, sort_order FROM team_members WHERE id = ?",
    [id]
  );
  if (!cur) return;
  await db.run("UPDATE team_members SET name = ?, role = ?, image_url = ?, sort_order = ? WHERE id = ?", [
    input.name ?? cur.name,
    input.role ?? cur.role,
    input.imageUrl ?? cur.image_url,
    input.sortOrder ?? cur.sort_order,
    id,
  ]);
}

export async function deleteTeamMember(id: number): Promise<void> {
  invalidateLandingCache();
  const sb = getSupabaseRepo();
  if (sb) return sb.deleteTeamMember(id);
  const db = await ensureSqlDb();
  await db.run("DELETE FROM team_members WHERE id = ?", [id]);
}

export async function addSubscriber(email: string): Promise<{ created: boolean }> {
  const sb = getSupabaseRepo();
  if (sb) return sb.addSubscriber(email);

  const db = await ensureSqlDb();
  const normalized = email.trim().toLowerCase();
  const existing = await db.get<{ id: number }>(
    "SELECT id FROM newsletter_subscribers WHERE email = ?",
    [normalized]
  );
  if (existing) return { created: false };
  await db.run("INSERT INTO newsletter_subscribers (email, created_at) VALUES (?, ?)", [
    normalized,
    new Date().toISOString(),
  ]);
  return { created: true };
}

export async function listSubscribers(): Promise<NewsletterSubscriber[]> {
  const sb = getSupabaseRepo();
  if (sb) return sb.listSubscribers();

  const db = await ensureSqlDb();
  const rows = await db.all<{ id: number; email: string; created_at: string }>(
    "SELECT id, email, created_at FROM newsletter_subscribers ORDER BY id DESC"
  );
  return rows.map((r) => ({ id: r.id, email: r.email, createdAt: r.created_at }));
}

export async function deleteSubscriber(id: number): Promise<void> {
  const sb = getSupabaseRepo();
  if (sb) return sb.deleteSubscriber(id);
  const db = await ensureSqlDb();
  await db.run("DELETE FROM newsletter_subscribers WHERE id = ?", [id]);
}

export async function recordWhatsAppClick(sourceButton: string): Promise<void> {
  const sb = getSupabaseRepo();
  if (sb) return sb.recordWhatsAppClick(sourceButton);

  const db = await ensureSqlDb();
  await db.run("INSERT INTO whatsapp_clicks (source_button, created_at) VALUES (?, ?)", [
    sourceButton,
    new Date().toISOString(),
  ]);
}

export async function getWhatsAppClickSummary(): Promise<{ total: number; byButton: ClickSummary[] }> {
  const sb = getSupabaseRepo();
  if (sb) return sb.getWhatsAppClickSummary();

  const db = await ensureSqlDb();
  const totalRow = await db.get<{ cnt: number | string }>("SELECT COUNT(*) as cnt FROM whatsapp_clicks");
  const rows = await db.all<{ source_button: string; cnt: number | string }>(
    "SELECT source_button, COUNT(*) as cnt FROM whatsapp_clicks GROUP BY source_button ORDER BY cnt DESC"
  );
  return {
    total: Number(totalRow?.cnt ?? 0),
    byButton: rows.map((r) => ({ sourceButton: r.source_button, count: Number(r.cnt) })),
  };
}

export async function addMediaRecord(asset: Omit<MediaAsset, "id" | "createdAt">): Promise<MediaAsset> {
  const sb = getSupabaseRepo();
  if (sb) return sb.addMediaRecord(asset);

  const db = await ensureSqlDb();
  const createdAt = new Date().toISOString();
  const id = await db.insert(
    "INSERT INTO media_files (filename, original_name, mime_type, size_bytes, url, created_at) VALUES (?, ?, ?, ?, ?, ?)",
    [asset.filename, asset.originalName, asset.mimeType, asset.sizeBytes, asset.url, createdAt]
  );
  return { id, ...asset, createdAt };
}

export async function listMediaRecords(): Promise<MediaAsset[]> {
  const sb = getSupabaseRepo();
  if (sb) return sb.listMediaRecords();

  const db = await ensureSqlDb();
  const rows = await db.all<{
    id: number;
    filename: string;
    original_name: string;
    mime_type: string;
    size_bytes: number;
    url: string;
    created_at: string;
  }>("SELECT id, filename, original_name, mime_type, size_bytes, url, created_at FROM media_files ORDER BY id DESC");
  return rows.map((r) => ({
    id: r.id,
    filename: r.filename,
    originalName: r.original_name,
    mimeType: r.mime_type,
    sizeBytes: r.size_bytes,
    url: r.url,
    createdAt: r.created_at,
  }));
}

export async function deleteMediaRecord(id: number): Promise<MediaAsset | null> {
  const sb = getSupabaseRepo();
  if (sb) return sb.deleteMediaRecord(id);

  const db = await ensureSqlDb();
  const row = await db.get<{
    id: number;
    filename: string;
    original_name: string;
    mime_type: string;
    size_bytes: number;
    url: string;
    created_at: string;
  }>("SELECT id, filename, original_name, mime_type, size_bytes, url, created_at FROM media_files WHERE id = ?", [
    id,
  ]);
  if (!row) return null;
  await db.run("DELETE FROM media_files WHERE id = ?", [id]);
  return {
    id: row.id,
    filename: row.filename,
    originalName: row.original_name,
    mimeType: row.mime_type,
    sizeBytes: row.size_bytes,
    url: row.url,
    createdAt: row.created_at,
  };
}

export async function addCapiEventLog(input: Omit<CapiEventLog, "id" | "createdAt">): Promise<void> {
  const sb = getSupabaseRepo();
  if (sb) return sb.addCapiEventLog(input);

  const db = await ensureSqlDb();
  await db.run(
    "INSERT INTO capi_event_logs (event_name, event_id, status, http_status, detail, created_at) VALUES (?, ?, ?, ?, ?, ?)",
    [input.eventName, input.eventId, input.status, input.httpStatus, input.detail, new Date().toISOString()]
  );
  await db.run(
    "DELETE FROM capi_event_logs WHERE id NOT IN (SELECT id FROM capi_event_logs ORDER BY id DESC LIMIT 30)"
  );
}

export async function listCapiEventLogs(): Promise<CapiEventLog[]> {
  const sb = getSupabaseRepo();
  if (sb) return sb.listCapiEventLogs();

  const db = await ensureSqlDb();
  const rows = await db.all<{
    id: number;
    event_name: string;
    event_id: string;
    status: "sent" | "failed";
    http_status: number;
    detail: string;
    created_at: string;
  }>("SELECT id, event_name, event_id, status, http_status, detail, created_at FROM capi_event_logs ORDER BY id DESC LIMIT 30");
  return rows.map((r) => ({
    id: r.id,
    eventName: r.event_name,
    eventId: r.event_id,
    status: r.status,
    httpStatus: r.http_status,
    detail: r.detail,
    createdAt: r.created_at,
  }));
}

export function getDefaultLandingPageData(): LandingPageData {
  return {
    settings: DEFAULT_SETTINGS,
    slides: DEFAULT_SLIDES.map((s, idx) => ({ id: idx + 1, ...s })),
    services: DEFAULT_SERVICES.map((s, idx) => ({ id: idx + 1, ...s })),
    stats: DEFAULT_STATS.map((s, idx) => ({ id: idx + 1, ...s })),
    portfolio: DEFAULT_PORTFOLIO.map((p, idx) => ({ id: idx + 1, ...p })),
    websites: DEFAULT_WEBSITES.map((w, idx) => ({ id: idx + 1, ...w })),
    team: DEFAULT_TEAM.map((t, idx) => ({ id: idx + 1, ...t })),
  };
}

export async function checkDbHealth(): Promise<{
  ok: boolean;
  driver: "supabase-http" | "postgres" | "sqlite";
  error?: string;
}> {
  const sb = getSupabaseRepo();
  if (sb) {
    const res = await sb.checkHealth();
    return { ...res, driver: "supabase-http" };
  }

  const hasPg = Boolean(getPostgresConnectionString());
  try {
    const db = await ensureSqlDb();
    await db.get("SELECT 1 as ok");
    return { ok: true, driver: db.isPg ? "postgres" : "sqlite" };
  } catch (err) {
    return {
      ok: false,
      driver: hasPg ? "postgres" : "sqlite",
      error: err instanceof Error ? err.message : "Unknown database error",
    };
  }
}

async function fetchFreshLandingPageData(): Promise<LandingPageData> {
  const [settings, slides, services, stats, portfolio, websites, team] = await Promise.all([
    getSiteSettings(),
    listSlides(),
    listServices(),
    listStats(),
    listPortfolio(),
    listWebsites(),
    listTeam(),
  ]);
  return { settings, slides, services, stats, portfolio, websites, team };
}

export async function getLandingPageData(): Promise<LandingPageData> {
  if (landingCache && Date.now() < landingCache.expiresAt) {
    return landingCache.data;
  }

  if (landingInFlight) {
    return landingInFlight;
  }

  landingInFlight = (async () => {
    try {
      const data = await fetchFreshLandingPageData();
      lastKnownGoodLanding = data;
      landingCache = { data, expiresAt: Date.now() + LANDING_CACHE_TTL_MS };
      return data;
    } catch (firstErr) {
      try {
        const retryData = await fetchFreshLandingPageData();
        lastKnownGoodLanding = retryData;
        landingCache = { data: retryData, expiresAt: Date.now() + LANDING_CACHE_TTL_MS };
        return retryData;
      } catch (retryErr) {
        console.error(
          "[db] getLandingPageData failed after retry:",
          firstErr,
          retryErr
        );
        return lastKnownGoodLanding ?? getDefaultLandingPageData();
      }
    } finally {
      landingInFlight = null;
    }
  })();

  return landingInFlight;
}

export async function getPublicLandingPageData(): Promise<LandingPageData> {
  const data = await getLandingPageData();
  return {
    ...data,
    settings: {
      ...data.settings,
      metaCapiToken: "",
    },
  };
}
