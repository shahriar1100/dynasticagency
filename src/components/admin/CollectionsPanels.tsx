"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Download, GripVertical, Plus, Save, Trash2 } from "lucide-react";
import type {
  MediaAsset,
  NewsletterSubscriber,
  PortfolioItem,
  ServiceItem,
  ShowcaseSlide,
  SiteSettings,
  StatItem,
  TeamMember,
} from "@/types/cms";
import { ImageUploadField } from "./ImageUploadField";

interface CommonProps {
  mediaLibrary: MediaAsset[];
  onMediaUploaded: (asset: MediaAsset) => void;
  notify: (msg: string) => void;
}

export function SlidesPanel({
  settings,
  onSettingsChange,
  onSaveSettings,
  slides,
  onSlidesChange,
  mediaLibrary,
  onMediaUploaded,
  notify,
}: CommonProps & {
  settings: SiteSettings;
  onSettingsChange: (s: SiteSettings) => void;
  onSaveSettings: (p: Partial<SiteSettings>) => Promise<void>;
  slides: ShowcaseSlide[];
  onSlidesChange: (next: ShowcaseSlide[]) => void;
}) {
  const [title, setTitle] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [busy, setBusy] = useState(false);

  async function addSlide(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !imageUrl.trim()) return;
    setBusy(true);
    try {
      const res = await fetch("/api/admin/slides", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, imageUrl, sortOrder: slides.length + 1 }),
      });
      const data = (await res.json()) as { item?: ShowcaseSlide };
      if (res.ok && data.item) {
        onSlidesChange([...slides, data.item]);
        setTitle("");
        setImageUrl("");
        notify("Showcase slide added.");
      }
    } finally {
      setBusy(false);
    }
  }

  async function updateSlideItem(slide: ShowcaseSlide) {
    const res = await fetch("/api/admin/slides", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(slide),
    });
    if (res.ok) notify("Slide updated.");
  }

  async function removeSlide(id: number) {
    const res = await fetch(`/api/admin/slides?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      onSlidesChange(slides.filter((s) => s.id !== id));
      notify("Slide deleted.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-extrabold text-[#0C1844]">Carousel Section Heading</h2>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={settings.showcaseHeading}
            onChange={(e) => onSettingsChange({ ...settings, showcaseHeading: e.target.value })}
            className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1D63FF]"
          />
          <button
            type="button"
            onClick={() => onSaveSettings({ showcaseHeading: settings.showcaseHeading })}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#1D63FF] px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
          >
            <Save className="h-3.5 w-3.5" /> Save Heading
          </button>
        </div>
      </div>

      <form
        onSubmit={addSlide}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <h3 className="text-sm font-extrabold text-[#0C1844]">Add New Carousel Slide</h3>
        <div className="mt-4 space-y-4">
          <input
            type="text"
            required
            placeholder="e.g. $120+ Facebook Ads Project"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1D63FF]"
          />
          <ImageUploadField
            label="Slide Screenshot Image"
            value={imageUrl}
            onChange={setImageUrl}
            mediaLibrary={mediaLibrary}
            onMediaUploaded={onMediaUploaded}
          />
          <button
            type="submit"
            disabled={busy || !imageUrl}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1D63FF] px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <Plus className="h-4 w-4" /> Add Slide
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {slides.map((slide) => (
          <div key={slide.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <input
              type="text"
              value={slide.title}
              onChange={(e) =>
                onSlidesChange(
                  slides.map((s) => (s.id === slide.id ? { ...s, title: e.target.value } : s))
                )
              }
              className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-semibold outline-none focus:border-[#1D63FF]"
            />
            <ImageUploadField
              label="Image"
              value={slide.imageUrl}
              onChange={(url) =>
                onSlidesChange(
                  slides.map((s) => (s.id === slide.id ? { ...s, imageUrl: url } : s))
                )
              }
              mediaLibrary={mediaLibrary}
              onMediaUploaded={onMediaUploaded}
            />
            <div className="mt-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => updateSlideItem(slide)}
                className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-bold text-[#1D63FF] hover:bg-blue-100"
              >
                <Save className="h-3.5 w-3.5" /> Update
              </button>
              <button
                type="button"
                onClick={() => removeSlide(slide.id)}
                className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-100"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const ICON_OPTIONS = [
  "meta",
  "google",
  "globe",
  "youtube",
  "megaphone",
  "tracking",
  "lightbulb",
  "growth",
  "sparkles",
];

export function ServicesStatsPanel({
  settings,
  onSettingsChange,
  onSaveSettings,
  services,
  onServicesChange,
  stats,
  onStatsChange,
  mediaLibrary,
  onMediaUploaded,
  notify,
}: CommonProps & {
  settings: SiteSettings;
  onSettingsChange: (s: SiteSettings) => void;
  onSaveSettings: (p: Partial<SiteSettings>) => Promise<void>;
  services: ServiceItem[];
  onServicesChange: (next: ServiceItem[]) => void;
  stats: StatItem[];
  onStatsChange: (next: StatItem[]) => void;
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [iconName, setIconName] = useState("sparkles");
  const [iconImageUrl, setIconImageUrl] = useState("");

  async function addService(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    const res = await fetch("/api/admin/services", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        description,
        iconName,
        iconImageUrl,
        sortOrder: services.length + 1,
      }),
    });
    const data = (await res.json()) as { item?: ServiceItem };
    if (res.ok && data.item) {
      onServicesChange([...services, data.item]);
      setTitle("");
      setDescription("");
      setIconImageUrl("");
      notify("Service added.");
    }
  }

  async function saveService(svc: ServiceItem) {
    const res = await fetch("/api/admin/services", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(svc),
    });
    if (res.ok) notify("Service updated.");
  }

  async function deleteServiceItem(id: number) {
    const res = await fetch(`/api/admin/services?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      onServicesChange(services.filter((s) => s.id !== id));
      notify("Service deleted.");
    }
  }

  async function saveAllStats() {
    const res = await fetch("/api/admin/stats", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: stats.map((st, idx) => ({
          value: st.value,
          label: st.label,
          theme: st.theme,
          iconName: st.iconName,
          sortOrder: idx + 1,
        })),
      }),
    });
    const data = (await res.json()) as { items?: StatItem[] };
    if (res.ok && data.items) {
      onStatsChange(data.items);
      notify("Stats updated.");
    }
  }

  return (
    <div className="space-y-6">
      {/* Services Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-extrabold text-[#0C1844]">Services Section Header</h2>
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
          <input
            type="text"
            value={settings.servicesHeading}
            onChange={(e) => onSettingsChange({ ...settings, servicesHeading: e.target.value })}
            placeholder="Heading"
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1D63FF]"
          />
          <input
            type="text"
            value={settings.servicesSubheading}
            onChange={(e) => onSettingsChange({ ...settings, servicesSubheading: e.target.value })}
            placeholder="Subheading"
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1D63FF]"
          />
          <input
            type="text"
            value={settings.servicesCtaText}
            onChange={(e) => onSettingsChange({ ...settings, servicesCtaText: e.target.value })}
            placeholder="CTA Button Text"
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1D63FF]"
          />
        </div>
        <button
          type="button"
          onClick={() =>
            onSaveSettings({
              servicesHeading: settings.servicesHeading,
              servicesSubheading: settings.servicesSubheading,
              servicesCtaText: settings.servicesCtaText,
            })
          }
          className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#1D63FF] px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
        >
          <Save className="h-3.5 w-3.5" /> Save Header
        </button>
      </div>

      {/* Add Service */}
      <form
        onSubmit={addService}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <h3 className="text-sm font-extrabold text-[#0C1844]">Add New Service</h3>
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
          <input
            type="text"
            required
            placeholder="Service Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1D63FF]"
          />
          <select
            value={iconName}
            onChange={(e) => setIconName(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1D63FF]"
          >
            {ICON_OPTIONS.map((ic) => (
              <option key={ic} value={ic}>
                Built-in Icon: {ic}
              </option>
            ))}
          </select>
          <textarea
            rows={2}
            required
            placeholder="Short description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1D63FF] md:col-span-2"
          />
          <div className="md:col-span-2">
            <ImageUploadField
              label="Custom Icon Image (optional — overrides built-in icon)"
              value={iconImageUrl}
              onChange={setIconImageUrl}
              mediaLibrary={mediaLibrary}
              onMediaUploaded={onMediaUploaded}
              allowClear
            />
          </div>
        </div>
        <button
          type="submit"
          className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#1D63FF] px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" /> Add Service
        </button>
      </form>

      {/* Services List */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {services.map((svc) => (
          <div key={svc.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={svc.title}
                onChange={(e) =>
                  onServicesChange(
                    services.map((s) => (s.id === svc.id ? { ...s, title: e.target.value } : s))
                  )
                }
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-semibold"
              />
              <select
                value={svc.iconName}
                onChange={(e) =>
                  onServicesChange(
                    services.map((s) => (s.id === svc.id ? { ...s, iconName: e.target.value } : s))
                  )
                }
                className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm"
              >
                {ICON_OPTIONS.map((ic) => (
                  <option key={ic} value={ic}>
                    {ic}
                  </option>
                ))}
              </select>
            </div>
            <textarea
              rows={2}
              value={svc.description}
              onChange={(e) =>
                onServicesChange(
                  services.map((s) =>
                    s.id === svc.id ? { ...s, description: e.target.value } : s
                  )
                )
              }
              className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
            />
            <div className="mt-2">
              <ImageUploadField
                label="Custom Icon Image"
                value={svc.iconImageUrl}
                onChange={(url) =>
                  onServicesChange(
                    services.map((s) => (s.id === svc.id ? { ...s, iconImageUrl: url } : s))
                  )
                }
                mediaLibrary={mediaLibrary}
                onMediaUploaded={onMediaUploaded}
                allowClear
              />
            </div>
            <div className="mt-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => saveService(svc)}
                className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-bold text-[#1D63FF] hover:bg-blue-100"
              >
                <Save className="h-3.5 w-3.5" /> Update
              </button>
              <button
                type="button"
                onClick={() => deleteServiceItem(svc.id)}
                className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-100"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Stats Counters */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-extrabold text-[#0C1844]">Stats Counter Cards</h2>
          <button
            type="button"
            onClick={saveAllStats}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1D63FF] px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
          >
            <Save className="h-3.5 w-3.5" /> Save Stats
          </button>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((st, idx) => (
            <div key={st.id} className="space-y-2 rounded-xl border border-slate-200 p-3">
              <input
                type="text"
                value={st.value}
                onChange={(e) =>
                  onStatsChange(
                    stats.map((item, i) => (i === idx ? { ...item, value: e.target.value } : item))
                  )
                }
                placeholder="156+"
                className="w-full rounded border border-slate-200 px-2.5 py-1.5 text-sm font-bold"
              />
              <input
                type="text"
                value={st.label}
                onChange={(e) =>
                  onStatsChange(
                    stats.map((item, i) => (i === idx ? { ...item, label: e.target.value } : item))
                  )
                }
                placeholder="Active Clients"
                className="w-full rounded border border-slate-200 px-2.5 py-1.5 text-xs"
              />
              <select
                value={st.theme}
                onChange={(e) =>
                  onStatsChange(
                    stats.map((item, i) =>
                      i === idx ? { ...item, theme: e.target.value as StatItem["theme"] } : item
                    )
                  )
                }
                className="w-full rounded border border-slate-200 px-2 py-1 text-xs"
              >
                <option value="cream">Cream</option>
                <option value="blue">Blue</option>
                <option value="pink">Pink</option>
                <option value="lavender">Lavender</option>
              </select>
              <select
                value={st.iconName}
                onChange={(e) =>
                  onStatsChange(
                    stats.map((item, i) =>
                      i === idx ? { ...item, iconName: e.target.value } : item
                    )
                  )
                }
                className="w-full rounded border border-slate-200 px-2 py-1 text-xs"
              >
                <option value="users">Icon: Users</option>
                <option value="briefcase">Icon: Briefcase</option>
                <option value="award">Icon: Check / Award</option>
                <option value="trophy">Icon: Trophy</option>
                <option value="badge">Icon: Ribbon Badge</option>
              </select>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function PortfolioPanel({
  settings,
  onSettingsChange,
  onSaveSettings,
  items,
  onItemsChange,
  mediaLibrary,
  onMediaUploaded,
  notify,
}: CommonProps & {
  settings: SiteSettings;
  onSettingsChange: (s: SiteSettings) => void;
  onSaveSettings: (p: Partial<SiteSettings>) => Promise<void>;
  items: PortfolioItem[];
  onItemsChange: (next: PortfolioItem[]) => void;
}) {
  const [newCategory, setNewCategory] = useState("");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(settings.portfolioCategories[0] || "Digital Marketing");
  const [imageUrl, setImageUrl] = useState("");
  const [draggedId, setDraggedId] = useState<number | null>(null);
  const [dragOverId, setDragOverId] = useState<number | null>(null);
  const [savingOrder, setSavingOrder] = useState(false);

  const activeNewCategory = settings.portfolioCategories.includes(category)
    ? category
    : settings.portfolioCategories[0] || category;

  async function persistPortfolioOrder(nextItems: PortfolioItem[]) {
    const previous = items;
    const normalized = nextItems.map((item, idx) => ({ ...item, sortOrder: idx + 1 }));
    onItemsChange(normalized);
    setSavingOrder(true);
    try {
      const res = await fetch("/api/admin/portfolio", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderedIds: normalized.map((i) => i.id) }),
      });
      if (res.ok) {
        notify("Portfolio order updated.");
      } else {
        onItemsChange(previous);
        notify("Failed to save portfolio order.");
      }
    } catch {
      onItemsChange(previous);
      notify("Network error while saving order.");
    } finally {
      setSavingOrder(false);
    }
  }

  function movePortfolioByIndex(fromIndex: number, toIndex: number) {
    if (
      fromIndex === toIndex ||
      fromIndex < 0 ||
      toIndex < 0 ||
      fromIndex >= items.length ||
      toIndex >= items.length
    ) {
      return;
    }
    const next = [...items];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    void persistPortfolioOrder(next);
  }

  function handleDropOnItem(targetId: number) {
    if (draggedId === null || draggedId === targetId) {
      setDraggedId(null);
      setDragOverId(null);
      return;
    }
    const fromIndex = items.findIndex((i) => i.id === draggedId);
    const toIndex = items.findIndex((i) => i.id === targetId);
    setDraggedId(null);
    setDragOverId(null);
    movePortfolioByIndex(fromIndex, toIndex);
  }

  async function addCategory() {
    const clean = newCategory.trim();
    if (
      !clean ||
      settings.portfolioCategories.some((c) => c.trim().toLowerCase() === clean.toLowerCase())
    ) {
      return;
    }
    const updated = [...settings.portfolioCategories, clean];
    onSettingsChange({ ...settings, portfolioCategories: updated });
    await onSaveSettings({ portfolioCategories: updated });
    setNewCategory("");
  }

  async function removeCategory(cat: string) {
    if (settings.portfolioCategories.length <= 1) return;
    const updated = settings.portfolioCategories.filter((c) => c !== cat);
    onSettingsChange({ ...settings, portfolioCategories: updated });
    await onSaveSettings({ portfolioCategories: updated });
  }

  async function addPortfolio(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !imageUrl.trim() || !activeNewCategory.trim()) return;
    const res = await fetch("/api/admin/portfolio", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: title.trim(),
        category: activeNewCategory.trim(),
        imageUrl: imageUrl.trim(),
        sortOrder: 1,
      }),
    });
    const data = (await res.json()) as { item?: PortfolioItem; error?: string };
    if (res.ok && data.item) {
      onItemsChange([data.item, ...items]);
      setTitle("");
      setImageUrl("");
      notify("Portfolio item added.");
    } else {
      notify(data.error || "Failed to add portfolio item.");
    }
  }

  async function savePortfolio(item: PortfolioItem) {
    const res = await fetch("/api/admin/portfolio", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...item,
        title: item.title.trim(),
        category: item.category.trim(),
      }),
    });
    if (res.ok) {
      notify("Portfolio item updated.");
    } else {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      notify(data.error || "Failed to update portfolio item.");
    }
  }

  async function removePortfolio(id: number) {
    const res = await fetch(`/api/admin/portfolio?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      onItemsChange(items.filter((i) => i.id !== id));
      notify("Portfolio item deleted.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-extrabold text-[#0C1844]">Portfolio Filter Categories</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {settings.portfolioCategories.map((cat) => (
            <span
              key={cat}
              className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-[#1D63FF]"
            >
              {cat}
              <button
                type="button"
                onClick={() => removeCategory(cat)}
                className="text-blue-400 hover:text-red-600"
              >
                ×
              </button>
            </span>
          ))}
        </div>
        <div className="mt-3 flex gap-2">
          <input
            type="text"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            placeholder="New category name (e.g. Google Ads)"
            className="max-w-xs flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm outline-none focus:border-[#1D63FF]"
          />
          <button
            type="button"
            onClick={addCategory}
            className="rounded-lg bg-[#1D63FF] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-blue-700"
          >
            Add Category
          </button>
        </div>
      </div>

      <form
        onSubmit={addPortfolio}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <h3 className="text-sm font-extrabold text-[#0C1844]">Upload New Portfolio Proof</h3>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <input
            type="text"
            required
            placeholder="Title (e.g. 4.8x ROAS Dashboard)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1D63FF]"
          />
          <select
            value={activeNewCategory}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1D63FF]"
          >
            {settings.portfolioCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <div className="md:col-span-2">
            <ImageUploadField
              label="Proof Screenshot Image"
              value={imageUrl}
              onChange={setImageUrl}
              mediaLibrary={mediaLibrary}
              onMediaUploaded={onMediaUploaded}
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={!imageUrl}
          className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#1D63FF] px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          <Plus className="h-4 w-4" /> Add Portfolio Item
        </button>
      </form>

      <div className="flex items-center justify-between px-1">
        <p className="text-xs font-semibold text-slate-500">
          Drag cards (or use arrows) to change front-end gallery display order
        </p>
        {savingOrder && (
          <span className="text-xs font-semibold text-[#1D63FF]">Saving order...</span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {items.map((item, idx) => {
          const isDragging = draggedId === item.id;
          const isDropTarget = dragOverId === item.id && draggedId !== item.id;

          return (
          <div
            key={item.id}
            draggable
            onDragStart={(e) => {
              const targetEl = e.target as HTMLElement | null;
              if (targetEl?.closest("input, select, textarea, button, a")) {
                e.preventDefault();
                return;
              }
              setDraggedId(item.id);
              e.dataTransfer.effectAllowed = "move";
              e.dataTransfer.setData("text/plain", String(item.id));
            }}
            onDragOver={(e) => {
              e.preventDefault();
              e.dataTransfer.dropEffect = "move";
              if (dragOverId !== item.id) setDragOverId(item.id);
            }}
            onDragLeave={() => {
              if (dragOverId === item.id) setDragOverId(null);
            }}
            onDrop={(e) => {
              e.preventDefault();
              handleDropOnItem(item.id);
            }}
            onDragEnd={() => {
              setDraggedId(null);
              setDragOverId(null);
            }}
            className={`rounded-2xl border bg-white p-4 shadow-sm transition ${
              isDragging
                ? "border-[#1D63FF] opacity-50 ring-2 ring-[#1D63FF]/30"
                : isDropTarget
                  ? "border-[#1D63FF] bg-blue-50/40 ring-2 ring-[#1D63FF]"
                  : "border-slate-200"
            }`}
          >
            <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2">
              <div className="flex cursor-grab items-center gap-1.5 text-xs font-bold text-slate-500 active:cursor-grabbing">
                <GripVertical className="h-4 w-4 text-slate-400" />
                <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-[#0C1844]">
                  #{idx + 1}
                </span>
                <span className="text-[11px] font-medium text-slate-400">Drag to reorder</span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={idx === 0 || savingOrder}
                  onClick={() => movePortfolioByIndex(idx, idx - 1)}
                  aria-label="Move item earlier"
                  className="rounded border border-slate-200 p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-35"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === items.length - 1 || savingOrder}
                  onClick={() => movePortfolioByIndex(idx, idx + 1)}
                  aria-label="Move item later"
                  className="rounded border border-slate-200 p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-35"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={item.title}
                onChange={(e) =>
                  onItemsChange(
                    items.map((p) => (p.id === item.id ? { ...p, title: e.target.value } : p))
                  )
                }
                className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm font-semibold"
              />
              <select
                value={item.category}
                onChange={(e) =>
                  onItemsChange(
                    items.map((p) => (p.id === item.id ? { ...p, category: e.target.value } : p))
                  )
                }
                className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
              >
                {!settings.portfolioCategories.includes(item.category) && (
                  <option value={item.category}>
                    {item.category} (Hidden — not in filter tabs)
                  </option>
                )}
                {settings.portfolioCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div className="mt-3">
              <ImageUploadField
                label="Image"
                value={item.imageUrl}
                onChange={(url) =>
                  onItemsChange(
                    items.map((p) => (p.id === item.id ? { ...p, imageUrl: url } : p))
                  )
                }
                mediaLibrary={mediaLibrary}
                onMediaUploaded={onMediaUploaded}
              />
            </div>
            <div className="mt-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => savePortfolio(item)}
                className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-bold text-[#1D63FF] hover:bg-blue-100"
              >
                <Save className="h-3.5 w-3.5" /> Update
              </button>
              <button
                type="button"
                onClick={() => removePortfolio(item.id)}
                className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-100"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            </div>
          </div>
          );
        })}
      </div>
    </div>
  );
}

export function TeamPanel({
  settings,
  onSettingsChange,
  onSaveSettings,
  team,
  onTeamChange,
  mediaLibrary,
  onMediaUploaded,
  notify,
}: CommonProps & {
  settings: SiteSettings;
  onSettingsChange: (s: SiteSettings) => void;
  onSaveSettings: (p: Partial<SiteSettings>) => Promise<void>;
  team: TeamMember[];
  onTeamChange: (next: TeamMember[]) => void;
}) {
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  async function addMember(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !role.trim() || !imageUrl.trim()) return;
    const res = await fetch("/api/admin/team", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, role, imageUrl, sortOrder: team.length + 1 }),
    });
    const data = (await res.json()) as { item?: TeamMember };
    if (res.ok && data.item) {
      onTeamChange([...team, data.item]);
      setName("");
      setRole("");
      setImageUrl("");
      notify("Team member added.");
    }
  }

  async function saveMember(member: TeamMember) {
    const res = await fetch("/api/admin/team", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(member),
    });
    if (res.ok) notify("Team member updated.");
  }

  async function removeMember(id: number) {
    const res = await fetch(`/api/admin/team?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      onTeamChange(team.filter((m) => m.id !== id));
      notify("Team member removed.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-extrabold text-[#0C1844]">Team Section Header</h2>
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
          <input
            type="text"
            value={settings.teamHeading}
            onChange={(e) => onSettingsChange({ ...settings, teamHeading: e.target.value })}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
          />
          <input
            type="text"
            value={settings.teamSubheading}
            onChange={(e) => onSettingsChange({ ...settings, teamSubheading: e.target.value })}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
          />
        </div>
        <button
          type="button"
          onClick={() =>
            onSaveSettings({
              teamHeading: settings.teamHeading,
              teamSubheading: settings.teamSubheading,
            })
          }
          className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#1D63FF] px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
        >
          <Save className="h-3.5 w-3.5" /> Save Header
        </button>
      </div>

      <form
        onSubmit={addMember}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <h3 className="text-sm font-extrabold text-[#0C1844]">Add Team Member</h3>
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          <input
            type="text"
            required
            placeholder="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
          />
          <input
            type="text"
            required
            placeholder="Role / Title"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
          />
          <div className="md:col-span-2">
            <ImageUploadField
              label="Member Portrait Photo"
              value={imageUrl}
              onChange={setImageUrl}
              mediaLibrary={mediaLibrary}
              onMediaUploaded={onMediaUploaded}
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={!imageUrl}
          className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#1D63FF] px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          <Plus className="h-4 w-4" /> Add Member
        </button>
      </form>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {team.map((member) => (
          <div key={member.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={member.name}
                onChange={(e) =>
                  onTeamChange(
                    team.map((m) => (m.id === member.id ? { ...m, name: e.target.value } : m))
                  )
                }
                className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm font-semibold"
              />
              <input
                type="text"
                value={member.role}
                onChange={(e) =>
                  onTeamChange(
                    team.map((m) => (m.id === member.id ? { ...m, role: e.target.value } : m))
                  )
                }
                className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
              />
            </div>
            <div className="mt-3">
              <ImageUploadField
                label="Photo"
                value={member.imageUrl}
                onChange={(url) =>
                  onTeamChange(
                    team.map((m) => (m.id === member.id ? { ...m, imageUrl: url } : m))
                  )
                }
                mediaLibrary={mediaLibrary}
                onMediaUploaded={onMediaUploaded}
              />
            </div>
            <div className="mt-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => saveMember(member)}
                className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-bold text-[#1D63FF] hover:bg-blue-100"
              >
                <Save className="h-3.5 w-3.5" /> Update
              </button>
              <button
                type="button"
                onClick={() => removeMember(member.id)}
                className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-100"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function MediaAndSubscribersPanel({
  mediaLibrary,
  onMediaChange,
  subscribers,
  onSubscribersChange,
  notify,
}: {
  mediaLibrary: MediaAsset[];
  onMediaChange: (next: MediaAsset[]) => void;
  subscribers: NewsletterSubscriber[];
  onSubscribersChange: (next: NewsletterSubscriber[]) => void;
  notify: (msg: string) => void;
}) {
  async function deleteMedia(id: number) {
    const res = await fetch(`/api/media/upload?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      onMediaChange(mediaLibrary.filter((m) => m.id !== id));
      notify("Image deleted from storage.");
    }
  }

  async function deleteSub(id: number) {
    const res = await fetch(`/api/admin/subscribers?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      onSubscribersChange(subscribers.filter((s) => s.id !== id));
      notify("Subscriber removed.");
    }
  }

  function exportCsv() {
    const csv = ["email,subscribed_at", ...subscribers.map((s) => `${s.email},${s.createdAt}`)].join(
      "\n"
    );
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "newsletter-subscribers.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-extrabold text-[#0C1844]">
          Uploaded Media Library ({mediaLibrary.length})
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Every image uploaded in any section is stored locally in <code>storage/uploads</code> and listed here.
        </p>

        {mediaLibrary.length === 0 ? (
          <p className="py-8 text-center text-xs text-slate-400">
            No custom uploaded images yet. Upload from any section to see them here.
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-5">
            {mediaLibrary.map((asset) => (
              <div
                key={asset.id}
                className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
              >
                <div className="aspect-square bg-white p-1.5">
                  <img
                    src={asset.url}
                    alt={asset.originalName}
                    className="h-full w-full object-contain"
                  />
                </div>
                <div className="p-2">
                  <p className="truncate text-[11px] font-semibold text-slate-700">
                    {asset.originalName}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(asset.url);
                        notify("Copied URL!");
                      }}
                      className="text-[10px] font-bold text-[#1D63FF] hover:underline"
                    >
                      Copy URL
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteMedia(asset.id)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-extrabold text-[#0C1844]">
            Newsletter Subscribers ({subscribers.length})
          </h2>
          {subscribers.length > 0 && (
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5" /> Export CSV
            </button>
          )}
        </div>

        {subscribers.length === 0 ? (
          <p className="py-8 text-center text-xs text-slate-400">
            No newsletter subscribers yet.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-slate-500">
                  <th className="py-2 font-bold">Email</th>
                  <th className="py-2 font-bold">Subscribed At</th>
                  <th className="py-2 text-right font-bold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {subscribers.map((sub) => (
                  <tr key={sub.id}>
                    <td className="py-2.5 font-semibold text-[#0C1844]">{sub.email}</td>
                    <td className="py-2.5 text-slate-500">
                      {new Date(sub.createdAt).toLocaleString()}
                    </td>
                    <td className="py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => deleteSub(sub.id)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="inline h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
