"use client";

import { useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import type { MediaAsset, SiteSettings, WebsiteShowcaseItem } from "@/types/cms";
import { ImageUploadField } from "./ImageUploadField";

interface WebsitesPanelProps {
  settings: SiteSettings;
  onSettingsChange: (s: SiteSettings) => void;
  onSaveSettings: (p: Partial<SiteSettings>) => Promise<void>;
  websites: WebsiteShowcaseItem[];
  onWebsitesChange: (next: WebsiteShowcaseItem[]) => void;
  mediaLibrary: MediaAsset[];
  onMediaUploaded: (asset: MediaAsset) => void;
  notify: (msg: string, isError?: boolean) => void;
}

export function WebsitesPanel({
  settings,
  onSettingsChange,
  onSaveSettings,
  websites,
  onWebsitesChange,
  mediaLibrary,
  onMediaUploaded,
  notify,
}: WebsitesPanelProps) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Custom Website");
  const [description, setDescription] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [liveUrl, setLiveUrl] = useState("");
  const [buttonText, setButtonText] = useState("Live Preview");
  const [openMode, setOpenMode] = useState<"modal" | "new_tab">("modal");
  const [busy, setBusy] = useState(false);

  async function addWebsite(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !thumbnailUrl.trim() || !liveUrl.trim()) return;
    setBusy(true);
    try {
      const res = await fetch("/api/admin/websites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          category,
          description,
          thumbnailUrl,
          liveUrl,
          buttonText,
          openMode,
          sortOrder: websites.length + 1,
        }),
      });
      const data = (await res.json()) as { item?: WebsiteShowcaseItem; error?: string };
      if (!res.ok || !data.item) {
        notify(data.error || "Failed to add website.", true);
        return;
      }
      onWebsitesChange([...websites, data.item]);
      setTitle("");
      setDescription("");
      setThumbnailUrl("");
      setLiveUrl("");
      notify("Live website added!");
    } finally {
      setBusy(false);
    }
  }

  async function saveWebsite(item: WebsiteShowcaseItem) {
    const res = await fetch("/api/admin/websites", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(item),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      notify(data.error || "Failed to update website.", true);
      return;
    }
    notify("Website project updated!");
  }

  async function removeWebsite(id: number) {
    const res = await fetch(`/api/admin/websites?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      onWebsitesChange(websites.filter((w) => w.id !== id));
      notify("Website project deleted.");
    }
  }

  return (
    <div className="space-y-6">
      {/* Section Visibility & Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-extrabold text-[#0C1844]">
              Live Websites Showcase Section
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Displays website thumbnails with Live Preview modal or direct new-tab links.
            </p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-slate-100 px-3.5 py-2 text-xs font-bold text-slate-700">
            <input
              type="checkbox"
              checked={settings.websitesEnabled}
              onChange={(e) =>
                onSettingsChange({ ...settings, websitesEnabled: e.target.checked })
              }
              className="h-4 w-4 rounded border-slate-300 text-[#1D63FF] focus:ring-[#1D63FF]"
            />
            <span>{settings.websitesEnabled ? "Section Visible" : "Section Hidden"}</span>
          </label>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          <input
            type="text"
            value={settings.websitesHeading}
            onChange={(e) =>
              onSettingsChange({ ...settings, websitesHeading: e.target.value })
            }
            placeholder="Section Heading"
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1D63FF]"
          />
          <input
            type="text"
            value={settings.websitesSubheading}
            onChange={(e) =>
              onSettingsChange({ ...settings, websitesSubheading: e.target.value })
            }
            placeholder="Section Subheading"
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1D63FF]"
          />
          <select
            value={settings.websitesPosition}
            onChange={(e) =>
              onSettingsChange({
                ...settings,
                websitesPosition: e.target.value as
                  | "before_services"
                  | "before_portfolio"
                  | "after_portfolio",
              })
            }
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold outline-none focus:border-[#1D63FF]"
          >
            <option value="before_portfolio">Position: After Stats / Before Portfolio</option>
            <option value="before_services">Position: After About / Before Services</option>
            <option value="after_portfolio">Position: After Portfolio / Before Team</option>
          </select>
        </div>
        <button
          type="button"
          onClick={() =>
            void onSaveSettings({
              websitesEnabled: settings.websitesEnabled,
              websitesHeading: settings.websitesHeading,
              websitesSubheading: settings.websitesSubheading,
              websitesPosition: settings.websitesPosition,
            })
          }
          className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#1D63FF] px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
        >
          <Save className="h-3.5 w-3.5" /> Save Section Header
        </button>
      </div>

      {/* Add New Website */}
      <form
        onSubmit={addWebsite}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <h3 className="text-sm font-extrabold text-[#0C1844]">Add New Built Website</h3>
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          <input
            type="text"
            required
            placeholder="Website Title (e.g. Apex Coaching Funnel)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1D63FF]"
          />
          <input
            type="text"
            required
            placeholder="Category Tag (e.g. E-Commerce / SaaS)"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1D63FF]"
          />
          <input
            type="url"
            required
            placeholder="Live Website URL (https://...)"
            value={liveUrl}
            onChange={(e) => setLiveUrl(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1D63FF]"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              placeholder="Button Text"
              value={buttonText}
              onChange={(e) => setButtonText(e.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1D63FF]"
            />
            <select
              value={openMode}
              onChange={(e) => setOpenMode(e.target.value as "modal" | "new_tab")}
              className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-semibold outline-none focus:border-[#1D63FF]"
            >
              <option value="modal">In-Site Modal Preview</option>
              <option value="new_tab">Open Direct New Tab</option>
            </select>
          </div>
          <textarea
            rows={2}
            placeholder="Short description of the website"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1D63FF] md:col-span-2"
          />
          <div className="md:col-span-2">
            <ImageUploadField
              label="Website Thumbnail Screenshot"
              value={thumbnailUrl}
              onChange={setThumbnailUrl}
              mediaLibrary={mediaLibrary}
              onMediaUploaded={onMediaUploaded}
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={busy || !thumbnailUrl}
          className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#1D63FF] px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          <Plus className="h-4 w-4" /> {busy ? "Adding..." : "Add Website Project"}
        </button>
      </form>

      {/* Existing Websites */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {websites.map((item) => (
          <div key={item.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={item.title}
                onChange={(e) =>
                  onWebsitesChange(
                    websites.map((w) => (w.id === item.id ? { ...w, title: e.target.value } : w))
                  )
                }
                className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm font-semibold"
              />
              <input
                type="text"
                value={item.category}
                onChange={(e) =>
                  onWebsitesChange(
                    websites.map((w) =>
                      w.id === item.id ? { ...w, category: e.target.value } : w
                    )
                  )
                }
                className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
              />
              <input
                type="url"
                value={item.liveUrl}
                onChange={(e) =>
                  onWebsitesChange(
                    websites.map((w) =>
                      w.id === item.id ? { ...w, liveUrl: e.target.value } : w
                    )
                  )
                }
                placeholder="https://..."
                className="col-span-2 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
              />
              <input
                type="text"
                value={item.buttonText}
                onChange={(e) =>
                  onWebsitesChange(
                    websites.map((w) =>
                      w.id === item.id ? { ...w, buttonText: e.target.value } : w
                    )
                  )
                }
                placeholder="Button label"
                className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
              />
              <select
                value={item.openMode}
                onChange={(e) =>
                  onWebsitesChange(
                    websites.map((w) =>
                      w.id === item.id
                        ? { ...w, openMode: e.target.value as "modal" | "new_tab" }
                        : w
                    )
                  )
                }
                className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
              >
                <option value="modal">In-Site Modal</option>
                <option value="new_tab">New Tab</option>
              </select>
            </div>
            <textarea
              rows={2}
              value={item.description}
              onChange={(e) =>
                onWebsitesChange(
                  websites.map((w) =>
                    w.id === item.id ? { ...w, description: e.target.value } : w
                  )
                )
              }
              className="mt-2 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
            />
            <div className="mt-2">
              <ImageUploadField
                label="Thumbnail"
                value={item.thumbnailUrl}
                onChange={(url) =>
                  onWebsitesChange(
                    websites.map((w) =>
                      w.id === item.id ? { ...w, thumbnailUrl: url } : w
                    )
                  )
                }
                mediaLibrary={mediaLibrary}
                onMediaUploaded={onMediaUploaded}
              />
            </div>
            <div className="mt-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => saveWebsite(item)}
                className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-bold text-[#1D63FF] hover:bg-blue-100"
              >
                <Save className="h-3.5 w-3.5" /> Update
              </button>
              <button
                type="button"
                onClick={() => removeWebsite(item.id)}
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
