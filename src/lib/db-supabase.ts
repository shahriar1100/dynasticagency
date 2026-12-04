import type { SupabaseClient } from "@supabase/supabase-js";
import {
  DEFAULT_PORTFOLIO,
  DEFAULT_SERVICES,
  DEFAULT_SETTINGS,
  DEFAULT_SLIDES,
  DEFAULT_STATS,
  DEFAULT_TEAM,
  DEFAULT_WEBSITES,
} from "@/lib/default-content";
import type {
  CapiEventLog,
  ClickSummary,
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

function assertOk(error: { message: string } | null) {
  if (error) throw new Error(error.message);
}

export function createSupabaseDbRepo(supabase: SupabaseClient) {
  let seeded = false;
  let seedPromise: Promise<void> | null = null;

  async function ensureSeeded() {
    if (seeded) return;
    if (seedPromise) return seedPromise;

    seedPromise = (async () => {
      const { data: settingsRow, error: sErr } = await supabase
        .from("site_settings")
        .select("key")
        .eq("key", "main")
        .maybeSingle();
      assertOk(sErr);

      if (settingsRow) {
        seeded = true;
        return;
      }

      const { error } = await supabase
        .from("site_settings")
        .upsert({ key: "main", value: JSON.stringify(DEFAULT_SETTINGS) }, { onConflict: "key" });
      assertOk(error);

      const seedIfEmpty = async (
        table: string,
        rows: Record<string, unknown>[]
      ) => {
        const { count, error } = await supabase
          .from(table)
          .select("id", { count: "exact", head: true });
        assertOk(error);
        if ((count ?? 0) === 0 && rows.length > 0) {
          const { error: insErr } = await supabase.from(table).insert(rows);
          assertOk(insErr);
        }
      };

      await Promise.all([
        seedIfEmpty(
          "showcase_slides",
          DEFAULT_SLIDES.map((s) => ({
            title: s.title,
            image_url: s.imageUrl,
            sort_order: s.sortOrder,
          }))
        ),
        seedIfEmpty(
          "services",
          DEFAULT_SERVICES.map((svc) => ({
            title: svc.title,
            description: svc.description,
            icon_name: svc.iconName,
            icon_image_url: svc.iconImageUrl,
            sort_order: svc.sortOrder,
          }))
        ),
        seedIfEmpty(
          "stats",
          DEFAULT_STATS.map((st) => ({
            value: st.value,
            label: st.label,
            theme: st.theme,
            icon_name: st.iconName,
            sort_order: st.sortOrder,
          }))
        ),
        seedIfEmpty(
          "portfolio_items",
          DEFAULT_PORTFOLIO.map((p) => ({
            title: p.title,
            category: p.category,
            image_url: p.imageUrl,
            sort_order: p.sortOrder,
          }))
        ),
        seedIfEmpty(
          "website_projects",
          DEFAULT_WEBSITES.map((w) => ({
            title: w.title,
            category: w.category,
            description: w.description,
            thumbnail_url: w.thumbnailUrl,
            live_url: w.liveUrl,
            button_text: w.buttonText,
            open_mode: w.openMode,
            sort_order: w.sortOrder,
          }))
        ),
        seedIfEmpty(
          "team_members",
          DEFAULT_TEAM.map((t) => ({
            name: t.name,
            role: t.role,
            image_url: t.imageUrl,
            sort_order: t.sortOrder,
          }))
        ),
      ]);

      seeded = true;
    })().catch((err) => {
      seedPromise = null;
      throw err;
    });

    return seedPromise;
  }

  return {
    async checkHealth(): Promise<{ ok: boolean; error?: string }> {
      try {
        await ensureSeeded();
        const { error } = await supabase.from("site_settings").select("key").limit(1);
        assertOk(error);
        return { ok: true };
      } catch (err) {
        return { ok: false, error: err instanceof Error ? err.message : "Supabase error" };
      }
    },

    async getSiteSettings(): Promise<SiteSettings> {
      await ensureSeeded();
      const { data, error } = await supabase
        .from("site_settings")
        .select("value")
        .eq("key", "main")
        .maybeSingle();
      assertOk(error);
      if (!data?.value) return DEFAULT_SETTINGS;
      try {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(data.value) };
      } catch {
        return DEFAULT_SETTINGS;
      }
    },

    async updateSiteSettings(partial: Partial<SiteSettings>): Promise<SiteSettings> {
      const merged = { ...(await this.getSiteSettings()), ...partial };
      const { error } = await supabase
        .from("site_settings")
        .upsert({ key: "main", value: JSON.stringify(merged) }, { onConflict: "key" });
      assertOk(error);
      return merged;
    },

    async listSlides(): Promise<ShowcaseSlide[]> {
      await ensureSeeded();
      const { data, error } = await supabase
        .from("showcase_slides")
        .select("id, title, image_url, sort_order")
        .order("sort_order", { ascending: true })
        .order("id", { ascending: true });
      assertOk(error);
      return (data ?? []).map((r) => ({
        id: r.id,
        title: r.title,
        imageUrl: r.image_url,
        sortOrder: r.sort_order,
      }));
    },

    async createSlide(input: Omit<ShowcaseSlide, "id">): Promise<ShowcaseSlide> {
      const { data, error } = await supabase
        .from("showcase_slides")
        .insert({ title: input.title, image_url: input.imageUrl, sort_order: input.sortOrder })
        .select("id")
        .single();
      assertOk(error);
      return { id: data!.id, ...input };
    },

    async updateSlide(id: number, input: Partial<Omit<ShowcaseSlide, "id">>): Promise<void> {
      const patch: Record<string, unknown> = {};
      if (input.title !== undefined) patch.title = input.title;
      if (input.imageUrl !== undefined) patch.image_url = input.imageUrl;
      if (input.sortOrder !== undefined) patch.sort_order = input.sortOrder;
      if (Object.keys(patch).length === 0) return;
      const { error } = await supabase.from("showcase_slides").update(patch).eq("id", id);
      assertOk(error);
    },

    async deleteSlide(id: number): Promise<void> {
      const { error } = await supabase.from("showcase_slides").delete().eq("id", id);
      assertOk(error);
    },

    async listServices(): Promise<ServiceItem[]> {
      await ensureSeeded();
      const { data, error } = await supabase
        .from("services")
        .select("id, title, description, icon_name, icon_image_url, sort_order")
        .order("sort_order", { ascending: true })
        .order("id", { ascending: true });
      assertOk(error);
      return (data ?? []).map((r) => ({
        id: r.id,
        title: r.title,
        description: r.description,
        iconName: r.icon_name,
        iconImageUrl: r.icon_image_url,
        sortOrder: r.sort_order,
      }));
    },

    async createService(input: Omit<ServiceItem, "id">): Promise<ServiceItem> {
      const { data, error } = await supabase
        .from("services")
        .insert({
          title: input.title,
          description: input.description,
          icon_name: input.iconName,
          icon_image_url: input.iconImageUrl,
          sort_order: input.sortOrder,
        })
        .select("id")
        .single();
      assertOk(error);
      return { id: data!.id, ...input };
    },

    async updateService(id: number, input: Partial<Omit<ServiceItem, "id">>): Promise<void> {
      const patch: Record<string, unknown> = {};
      if (input.title !== undefined) patch.title = input.title;
      if (input.description !== undefined) patch.description = input.description;
      if (input.iconName !== undefined) patch.icon_name = input.iconName;
      if (input.iconImageUrl !== undefined) patch.icon_image_url = input.iconImageUrl;
      if (input.sortOrder !== undefined) patch.sort_order = input.sortOrder;
      if (Object.keys(patch).length === 0) return;
      const { error } = await supabase.from("services").update(patch).eq("id", id);
      assertOk(error);
    },

    async deleteService(id: number): Promise<void> {
      const { error } = await supabase.from("services").delete().eq("id", id);
      assertOk(error);
    },

    async listStats(): Promise<StatItem[]> {
      await ensureSeeded();
      const { data, error } = await supabase
        .from("stats")
        .select("id, value, label, theme, icon_name, sort_order")
        .order("sort_order", { ascending: true })
        .order("id", { ascending: true });
      assertOk(error);
      return (data ?? []).map((r) => ({
        id: r.id,
        value: r.value,
        label: r.label,
        theme: r.theme as StatItem["theme"],
        iconName: r.icon_name,
        sortOrder: r.sort_order,
      }));
    },

    async replaceStats(stats: Omit<StatItem, "id">[]): Promise<StatItem[]> {
      const { error: delErr } = await supabase.from("stats").delete().neq("id", 0);
      assertOk(delErr);
      const { error: insErr } = await supabase.from("stats").insert(
        stats.map((st, idx) => ({
          value: st.value,
          label: st.label,
          theme: st.theme,
          icon_name: st.iconName,
          sort_order: st.sortOrder ?? idx + 1,
        }))
      );
      assertOk(insErr);
      return this.listStats();
    },

    async listPortfolio(): Promise<PortfolioItem[]> {
      await ensureSeeded();
      const { data, error } = await supabase
        .from("portfolio_items")
        .select("id, title, category, image_url, sort_order")
        .order("sort_order", { ascending: true })
        .order("id", { ascending: false });
      assertOk(error);
      return (data ?? []).map((r) => ({
        id: r.id,
        title: r.title,
        category: r.category,
        imageUrl: r.image_url,
        sortOrder: r.sort_order,
      }));
    },

    async createPortfolioItem(input: Omit<PortfolioItem, "id">): Promise<PortfolioItem> {
      const { data, error } = await supabase
        .from("portfolio_items")
        .insert({
          title: input.title,
          category: input.category,
          image_url: input.imageUrl,
          sort_order: input.sortOrder,
        })
        .select("id")
        .single();
      assertOk(error);
      return { id: data!.id, ...input };
    },

    async updatePortfolioItem(
      id: number,
      input: Partial<Omit<PortfolioItem, "id">>
    ): Promise<void> {
      const patch: Record<string, unknown> = {};
      if (input.title !== undefined) patch.title = input.title;
      if (input.category !== undefined) patch.category = input.category;
      if (input.imageUrl !== undefined) patch.image_url = input.imageUrl;
      if (input.sortOrder !== undefined) patch.sort_order = input.sortOrder;
      if (Object.keys(patch).length === 0) return;
      const { error } = await supabase.from("portfolio_items").update(patch).eq("id", id);
      assertOk(error);
    },

    async deletePortfolioItem(id: number): Promise<void> {
      const { error } = await supabase.from("portfolio_items").delete().eq("id", id);
      assertOk(error);
    },

    async reorderPortfolioItems(orderedIds: number[]): Promise<void> {
      await Promise.all(
        orderedIds.map(async (id, index) => {
          const { error } = await supabase
            .from("portfolio_items")
            .update({ sort_order: index + 1 })
            .eq("id", id);
          assertOk(error);
        })
      );
    },

    async listWebsites(): Promise<WebsiteShowcaseItem[]> {
      await ensureSeeded();
      const { data, error } = await supabase
        .from("website_projects")
        .select(
          "id, title, category, description, thumbnail_url, live_url, button_text, open_mode, sort_order"
        )
        .order("sort_order", { ascending: true })
        .order("id", { ascending: false });
      assertOk(error);
      return (data ?? []).map((r) => ({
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
    },

    async createWebsiteProject(
      input: Omit<WebsiteShowcaseItem, "id">
    ): Promise<WebsiteShowcaseItem> {
      const { data, error } = await supabase
        .from("website_projects")
        .insert({
          title: input.title,
          category: input.category,
          description: input.description,
          thumbnail_url: input.thumbnailUrl,
          live_url: input.liveUrl,
          button_text: input.buttonText,
          open_mode: input.openMode,
          sort_order: input.sortOrder,
        })
        .select("id")
        .single();
      assertOk(error);
      return { id: data!.id, ...input };
    },

    async updateWebsiteProject(
      id: number,
      input: Partial<Omit<WebsiteShowcaseItem, "id">>
    ): Promise<void> {
      const patch: Record<string, unknown> = {};
      if (input.title !== undefined) patch.title = input.title;
      if (input.category !== undefined) patch.category = input.category;
      if (input.description !== undefined) patch.description = input.description;
      if (input.thumbnailUrl !== undefined) patch.thumbnail_url = input.thumbnailUrl;
      if (input.liveUrl !== undefined) patch.live_url = input.liveUrl;
      if (input.buttonText !== undefined) patch.button_text = input.buttonText;
      if (input.openMode !== undefined) patch.open_mode = input.openMode;
      if (input.sortOrder !== undefined) patch.sort_order = input.sortOrder;
      if (Object.keys(patch).length === 0) return;
      const { error } = await supabase.from("website_projects").update(patch).eq("id", id);
      assertOk(error);
    },

    async deleteWebsiteProject(id: number): Promise<void> {
      const { error } = await supabase.from("website_projects").delete().eq("id", id);
      assertOk(error);
    },

    async listTeam(): Promise<TeamMember[]> {
      await ensureSeeded();
      const { data, error } = await supabase
        .from("team_members")
        .select("id, name, role, image_url, sort_order")
        .order("sort_order", { ascending: true })
        .order("id", { ascending: true });
      assertOk(error);
      return (data ?? []).map((r) => ({
        id: r.id,
        name: r.name,
        role: r.role,
        imageUrl: r.image_url,
        sortOrder: r.sort_order,
      }));
    },

    async createTeamMember(input: Omit<TeamMember, "id">): Promise<TeamMember> {
      const { data, error } = await supabase
        .from("team_members")
        .insert({
          name: input.name,
          role: input.role,
          image_url: input.imageUrl,
          sort_order: input.sortOrder,
        })
        .select("id")
        .single();
      assertOk(error);
      return { id: data!.id, ...input };
    },

    async updateTeamMember(id: number, input: Partial<Omit<TeamMember, "id">>): Promise<void> {
      const patch: Record<string, unknown> = {};
      if (input.name !== undefined) patch.name = input.name;
      if (input.role !== undefined) patch.role = input.role;
      if (input.imageUrl !== undefined) patch.image_url = input.imageUrl;
      if (input.sortOrder !== undefined) patch.sort_order = input.sortOrder;
      if (Object.keys(patch).length === 0) return;
      const { error } = await supabase.from("team_members").update(patch).eq("id", id);
      assertOk(error);
    },

    async deleteTeamMember(id: number): Promise<void> {
      const { error } = await supabase.from("team_members").delete().eq("id", id);
      assertOk(error);
    },

    async addSubscriber(email: string): Promise<{ created: boolean }> {
      const normalized = email.trim().toLowerCase();
      const { data: existing, error: selErr } = await supabase
        .from("newsletter_subscribers")
        .select("id")
        .eq("email", normalized)
        .maybeSingle();
      assertOk(selErr);
      if (existing) return { created: false };

      const { error } = await supabase.from("newsletter_subscribers").insert({
        email: normalized,
        created_at: new Date().toISOString(),
      });
      assertOk(error);
      return { created: true };
    },

    async listSubscribers(): Promise<NewsletterSubscriber[]> {
      const { data, error } = await supabase
        .from("newsletter_subscribers")
        .select("id, email, created_at")
        .order("id", { ascending: false });
      assertOk(error);
      return (data ?? []).map((r) => ({
        id: r.id,
        email: r.email,
        createdAt: r.created_at,
      }));
    },

    async deleteSubscriber(id: number): Promise<void> {
      const { error } = await supabase.from("newsletter_subscribers").delete().eq("id", id);
      assertOk(error);
    },

    async recordWhatsAppClick(sourceButton: string): Promise<void> {
      const { error } = await supabase.from("whatsapp_clicks").insert({
        source_button: sourceButton,
        created_at: new Date().toISOString(),
      });
      assertOk(error);
    },

    async getWhatsAppClickSummary(): Promise<{ total: number; byButton: ClickSummary[] }> {
      const { data, error } = await supabase.from("whatsapp_clicks").select("source_button");
      assertOk(error);
      const counts = new Map<string, number>();
      for (const row of data ?? []) {
        counts.set(row.source_button, (counts.get(row.source_button) ?? 0) + 1);
      }
      const byButton = Array.from(counts.entries())
        .map(([sourceButton, count]) => ({ sourceButton, count }))
        .sort((a, b) => b.count - a.count);
      return { total: (data ?? []).length, byButton };
    },

    async addMediaRecord(asset: Omit<MediaAsset, "id" | "createdAt">): Promise<MediaAsset> {
      const createdAt = new Date().toISOString();
      const { data, error } = await supabase
        .from("media_files")
        .insert({
          filename: asset.filename,
          original_name: asset.originalName,
          mime_type: asset.mimeType,
          size_bytes: asset.sizeBytes,
          url: asset.url,
          created_at: createdAt,
        })
        .select("id")
        .single();
      assertOk(error);
      return { id: data!.id, ...asset, createdAt };
    },

    async listMediaRecords(): Promise<MediaAsset[]> {
      const { data, error } = await supabase
        .from("media_files")
        .select("id, filename, original_name, mime_type, size_bytes, url, created_at")
        .order("id", { ascending: false });
      assertOk(error);
      return (data ?? []).map((r) => ({
        id: r.id,
        filename: r.filename,
        originalName: r.original_name,
        mimeType: r.mime_type,
        sizeBytes: r.size_bytes,
        url: r.url,
        createdAt: r.created_at,
      }));
    },

    async deleteMediaRecord(id: number): Promise<MediaAsset | null> {
      const { data, error } = await supabase
        .from("media_files")
        .select("id, filename, original_name, mime_type, size_bytes, url, created_at")
        .eq("id", id)
        .maybeSingle();
      assertOk(error);
      if (!data) return null;
      const { error: delErr } = await supabase.from("media_files").delete().eq("id", id);
      assertOk(delErr);
      return {
        id: data.id,
        filename: data.filename,
        originalName: data.original_name,
        mimeType: data.mime_type,
        sizeBytes: data.size_bytes,
        url: data.url,
        createdAt: data.created_at,
      };
    },

    async addCapiEventLog(input: Omit<CapiEventLog, "id" | "createdAt">): Promise<void> {
      const { error } = await supabase.from("capi_event_logs").insert({
        event_name: input.eventName,
        event_id: input.eventId,
        status: input.status,
        http_status: input.httpStatus,
        detail: input.detail,
        created_at: new Date().toISOString(),
      });
      assertOk(error);
    },

    async listCapiEventLogs(): Promise<CapiEventLog[]> {
      const { data, error } = await supabase
        .from("capi_event_logs")
        .select("id, event_name, event_id, status, http_status, detail, created_at")
        .order("id", { ascending: false })
        .limit(30);
      assertOk(error);
      return (data ?? []).map((r) => ({
        id: r.id,
        eventName: r.event_name,
        eventId: r.event_id,
        status: r.status as "sent" | "failed",
        httpStatus: r.http_status,
        detail: r.detail,
        createdAt: r.created_at,
      }));
    },
  };
}
