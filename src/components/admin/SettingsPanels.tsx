"use client";

import { Plus, Save, Trash2 } from "lucide-react";
import type { MediaAsset, SiteSettings, SkillBar } from "@/types/cms";
import { ImageUploadField } from "./ImageUploadField";

interface SettingsPanelProps {
  settings: SiteSettings;
  onChange: (next: SiteSettings) => void;
  onSave: (patch: Partial<SiteSettings>) => Promise<void>;
  saving: boolean;
  mediaLibrary: MediaAsset[];
  onMediaUploaded: (asset: MediaAsset) => void;
}

export function BrandWhatsAppPanel({
  settings,
  onChange,
  onSave,
  saving,
  mediaLibrary,
  onMediaUploaded,
}: SettingsPanelProps) {
  function setField<K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) {
    onChange({ ...settings, [key]: value });
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <button
          type="button"
          disabled={saving}
          onClick={() => onSave(settings)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#1D63FF] px-5 py-2 text-xs font-bold text-white shadow-sm hover:bg-blue-700 disabled:opacity-60"
        >
          <Save className="h-3.5 w-3.5" />
          <span>{saving ? "Saving..." : "Save Brand & WhatsApp"}</span>
        </button>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-extrabold text-[#0C1844]">Brand & Header</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Brand Name</label>
            <input
              type="text"
              value={settings.brandName}
              onChange={(e) => setField("brandName", e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1D63FF]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Top Announcement Bar</label>
            <input
              type="text"
              value={settings.topBarText}
              onChange={(e) => setField("topBarText", e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1D63FF]"
            />
          </div>
        </div>
        <div className="mt-4 space-y-3">
          <ImageUploadField
            label="Brand Logo Image"
            value={settings.logoUrl}
            onChange={(url) => setField("logoUrl", url)}
            onImageCommitted={(url) => void onSave({ logoUrl: url })}
            mediaLibrary={mediaLibrary}
            onMediaUploaded={onMediaUploaded}
            allowClear
          />
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-600">
            <input
              type="checkbox"
              checked={settings.showBrandText}
              onChange={(e) => setField("showBrandText", e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-[#1D63FF] focus:ring-[#1D63FF]"
            />
            <span>Show Brand Name text next to logo image (uncheck for full wordmark logos)</span>
          </label>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-extrabold text-[#0C1844]">
          WhatsApp Direct Redirect Settings
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Clicking &quot;Book a 1:1 Call&quot;, &quot;Contact Now&quot;, or &quot;Let&apos;s Talk&quot; opens WhatsApp with these pre-filled messages.
        </p>

        <div className="mt-4 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              WhatsApp Number (with country code, e.g. 8801700000000)
            </label>
            <input
              type="text"
              value={settings.whatsappNumber}
              onChange={(e) => setField("whatsappNumber", e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1D63FF]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Message for &quot;Book A Call / Book a 1:1 Call&quot;
            </label>
            <textarea
              rows={2}
              value={settings.whatsappMsgBookCall}
              onChange={(e) => setField("whatsappMsgBookCall", e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1D63FF]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Message for &quot;Contact Now&quot; (Services Grid)
            </label>
            <textarea
              rows={2}
              value={settings.whatsappMsgContactNow}
              onChange={(e) => setField("whatsappMsgContactNow", e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1D63FF]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Message for &quot;Let&apos;s Talk&quot; (Bottom CTA)
            </label>
            <textarea
              rows={2}
              value={settings.whatsappMsgLetsTalk}
              onChange={(e) => setField("whatsappMsgLetsTalk", e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1D63FF]"
            />
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-extrabold text-[#0C1844]">Contact, Social & Footer</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Contact Phone</label>
            <input
              type="text"
              value={settings.contactPhone}
              onChange={(e) => setField("contactPhone", e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1D63FF]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Contact Email</label>
            <input
              type="email"
              value={settings.contactEmail}
              onChange={(e) => setField("contactEmail", e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1D63FF]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Facebook URL</label>
            <input
              type="text"
              value={settings.facebookUrl}
              onChange={(e) => setField("facebookUrl", e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1D63FF]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">LinkedIn URL</label>
            <input
              type="text"
              value={settings.linkedinUrl}
              onChange={(e) => setField("linkedinUrl", e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1D63FF]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Instagram URL</label>
            <input
              type="text"
              value={settings.instagramUrl}
              onChange={(e) => setField("instagramUrl", e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1D63FF]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Copyright Text</label>
            <input
              type="text"
              value={settings.copyrightText}
              onChange={(e) => setField("copyrightText", e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1D63FF]"
            />
          </div>
        </div>
        <div className="mt-4">
          <label className="mb-1 block text-xs font-bold text-slate-700">Newsletter Description</label>
          <input
            type="text"
            value={settings.newsletterDescription}
            onChange={(e) => setField("newsletterDescription", e.target.value)}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1D63FF]"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          disabled={saving}
          onClick={() => onSave(settings)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#1D63FF] px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-blue-700 disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          <span>{saving ? "Saving..." : "Save Brand & WhatsApp"}</span>
        </button>
      </div>
    </div>
  );
}

export function HeroAboutCtaPanel({
  settings,
  onChange,
  onSave,
  saving,
  mediaLibrary,
  onMediaUploaded,
}: SettingsPanelProps) {
  function setField<K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) {
    onChange({ ...settings, [key]: value });
  }

  function updateSkill(id: string, patch: Partial<SkillBar>) {
    setField(
      "skills",
      settings.skills.map((s) => (s.id === id ? { ...s, ...patch } : s))
    );
  }

  function addSkill() {
    setField("skills", [
      ...settings.skills,
      { id: `skill-${Date.now()}`, label: "New Skill", percentage: 90 },
    ]);
  }

  function removeSkill(id: string) {
    setField(
      "skills",
      settings.skills.filter((s) => s.id !== id)
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <button
          type="button"
          disabled={saving}
          onClick={() => onSave(settings)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#1D63FF] px-5 py-2 text-xs font-bold text-white shadow-sm hover:bg-blue-700 disabled:opacity-60"
        >
          <Save className="h-3.5 w-3.5" />
          <span>{saving ? "Saving..." : "Save Hero, About & CTA"}</span>
        </button>
      </div>

      {/* Hero Section */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-extrabold text-[#0C1844]">Hero Section</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-bold text-slate-700">Hero Headline</label>
            <input
              type="text"
              value={settings.heroTitle}
              onChange={(e) => setField("heroTitle", e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1D63FF]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Hero Subtitle</label>
            <input
              type="text"
              value={settings.heroSubtitle}
              onChange={(e) => setField("heroSubtitle", e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1D63FF]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Hero CTA Button Text</label>
            <input
              type="text"
              value={settings.heroCtaText}
              onChange={(e) => setField("heroCtaText", e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1D63FF]"
            />
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <ImageUploadField
              label="Hero Main Person Image"
              value={settings.heroImageUrl}
              onChange={(url) => setField("heroImageUrl", url)}
              onImageCommitted={(url) => void onSave({ heroImageUrl: url })}
              mediaLibrary={mediaLibrary}
              onMediaUploaded={onMediaUploaded}
              hint="Recommended: Transparent PNG portrait"
            />
          </div>
          <ImageUploadField
            label="Floating Badge Top-Left (Optional)"
            value={settings.heroBadgeTopLeftUrl}
            onChange={(url) => setField("heroBadgeTopLeftUrl", url)}
            onImageCommitted={(url) => void onSave({ heroBadgeTopLeftUrl: url })}
            mediaLibrary={mediaLibrary}
            onMediaUploaded={onMediaUploaded}
            allowClear
          />
          <ImageUploadField
            label="Floating Badge Top-Right (Optional)"
            value={settings.heroBadgeTopRightUrl}
            onChange={(url) => setField("heroBadgeTopRightUrl", url)}
            onImageCommitted={(url) => void onSave({ heroBadgeTopRightUrl: url })}
            mediaLibrary={mediaLibrary}
            onMediaUploaded={onMediaUploaded}
            allowClear
          />
          <ImageUploadField
            label="Floating Badge Bottom-Left (Optional)"
            value={settings.heroBadgeBottomLeftUrl}
            onChange={(url) => setField("heroBadgeBottomLeftUrl", url)}
            onImageCommitted={(url) => void onSave({ heroBadgeBottomLeftUrl: url })}
            mediaLibrary={mediaLibrary}
            onMediaUploaded={onMediaUploaded}
            allowClear
          />
          <ImageUploadField
            label="Floating Badge Bottom-Right (Optional)"
            value={settings.heroBadgeBottomRightUrl}
            onChange={(url) => setField("heroBadgeBottomRightUrl", url)}
            onImageCommitted={(url) => void onSave({ heroBadgeBottomRightUrl: url })}
            mediaLibrary={mediaLibrary}
            onMediaUploaded={onMediaUploaded}
            allowClear
          />
        </div>
      </div>

      {/* About & Progress Bars */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-extrabold text-[#0C1844]">
          About & 360° Campaigns Section
        </h2>
        <div className="mt-4 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">About Heading</label>
            <input
              type="text"
              value={settings.aboutHeading}
              onChange={(e) => setField("aboutHeading", e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1D63FF]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Blue Tagline</label>
            <input
              type="text"
              value={settings.aboutTagline}
              onChange={(e) => setField("aboutTagline", e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1D63FF]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Description</label>
            <textarea
              rows={3}
              value={settings.aboutDescription}
              onChange={(e) => setField("aboutDescription", e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1D63FF]"
            />
          </div>
          <ImageUploadField
            label="About Section Portrait Image"
            value={settings.aboutImageUrl}
            onChange={(url) => setField("aboutImageUrl", url)}
            onImageCommitted={(url) => void onSave({ aboutImageUrl: url })}
            mediaLibrary={mediaLibrary}
            onMediaUploaded={onMediaUploaded}
          />
        </div>

        <div className="mt-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-extrabold uppercase tracking-wide text-slate-600">
              Progress Bars
            </h3>
            <button
              type="button"
              onClick={addSkill}
              className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-200"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Bar
            </button>
          </div>
          <div className="mt-3 space-y-2.5">
            {settings.skills.map((skill) => (
              <div key={skill.id} className="flex items-center gap-2">
                <input
                  type="text"
                  value={skill.label}
                  onChange={(e) => updateSkill(skill.id, { label: e.target.value })}
                  className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm outline-none focus:border-[#1D63FF]"
                />
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={skill.percentage}
                  onChange={(e) =>
                    updateSkill(skill.id, { percentage: Math.min(100, Math.max(0, Number(e.target.value))) })
                  }
                  className="w-20 rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm outline-none focus:border-[#1D63FF]"
                />
                <button
                  type="button"
                  onClick={() => removeSkill(skill.id)}
                  className="rounded-lg p-1.5 text-red-500 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom CTA Banner */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-extrabold text-[#0C1844]">Bottom CTA Banner</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-bold text-slate-700">Banner Heading</label>
            <input
              type="text"
              value={settings.bottomCtaHeading}
              onChange={(e) => setField("bottomCtaHeading", e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1D63FF]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Checklist Bullet 1</label>
            <input
              type="text"
              value={settings.bottomCtaBullet1}
              onChange={(e) => setField("bottomCtaBullet1", e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1D63FF]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Checklist Bullet 2</label>
            <input
              type="text"
              value={settings.bottomCtaBullet2}
              onChange={(e) => setField("bottomCtaBullet2", e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1D63FF]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Button Label</label>
            <input
              type="text"
              value={settings.bottomCtaButtonText}
              onChange={(e) => setField("bottomCtaButtonText", e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1D63FF]"
            />
          </div>
          <div className="md:col-span-2">
            <ImageUploadField
              label="Bottom CTA Illustration Image"
              value={settings.bottomCtaImageUrl}
              onChange={(url) => setField("bottomCtaImageUrl", url)}
              onImageCommitted={(url) => void onSave({ bottomCtaImageUrl: url })}
              mediaLibrary={mediaLibrary}
              onMediaUploaded={onMediaUploaded}
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          disabled={saving}
          onClick={() => onSave(settings)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#1D63FF] px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-blue-700 disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          <span>{saving ? "Saving..." : "Save Hero, About & CTA"}</span>
        </button>
      </div>
    </div>
  );
}
