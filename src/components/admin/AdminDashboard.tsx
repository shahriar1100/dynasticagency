"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Activity,
  BarChart3,
  Briefcase,
  ExternalLink,
  Globe,
  ImageIcon,
  Layers,
  LayoutDashboard,
  LogOut,
  MessageCircle,
  Settings,
  SlidersHorizontal,
  Users,
} from "lucide-react";
import type {
  CapiEventLog,
  ClickSummary,
  LandingPageData,
  MediaAsset,
  NewsletterSubscriber,
  SiteSettings,
} from "@/types/cms";
import {
  MediaAndSubscribersPanel,
  PortfolioPanel,
  ServicesStatsPanel,
  SlidesPanel,
  TeamPanel,
} from "./CollectionsPanels";
import { BrandWhatsAppPanel, HeroAboutCtaPanel } from "./SettingsPanels";
import { TrackingPanel } from "./TrackingPanel";
import { WebsitesPanel } from "./WebsitesPanel";

type TabId =
  | "overview"
  | "brand"
  | "hero_about"
  | "slides"
  | "services"
  | "portfolio"
  | "websites"
  | "team"
  | "tracking"
  | "media";

interface AdminDashboardProps {
  adminEmail: string;
  initialData: LandingPageData;
  initialSubscribers: NewsletterSubscriber[];
  initialClicks: { total: number; byButton: ClickSummary[] };
  initialMedia: MediaAsset[];
  initialCapiLogs: CapiEventLog[];
}

const TABS: Array<{ id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "brand", label: "Brand & WhatsApp", icon: Settings },
  { id: "hero_about", label: "Hero, About & CTA", icon: SlidersHorizontal },
  { id: "slides", label: "Project Slider", icon: Layers },
  { id: "services", label: "Services & Stats", icon: Briefcase },
  { id: "portfolio", label: "Portfolio Gallery", icon: BarChart3 },
  { id: "websites", label: "Live Websites", icon: Globe },
  { id: "team", label: "Team Members", icon: Users },
  { id: "tracking", label: "Pixel & CAPI", icon: Activity },
  { id: "media", label: "Media & Subscribers", icon: ImageIcon },
];

export function AdminDashboard({
  adminEmail,
  initialData,
  initialSubscribers,
  initialClicks,
  initialMedia,
  initialCapiLogs,
}: AdminDashboardProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [settings, setSettings] = useState(initialData.settings);
  const [slides, setSlides] = useState(initialData.slides);
  const [services, setServices] = useState(initialData.services);
  const [stats, setStats] = useState(initialData.stats);
  const [portfolio, setPortfolio] = useState(initialData.portfolio);
  const [websites, setWebsites] = useState(initialData.websites);
  const [team, setTeam] = useState(initialData.team);
  const [subscribers, setSubscribers] = useState(initialSubscribers);
  const [media, setMedia] = useState(initialMedia);
  const [capiLogs, setCapiLogs] = useState(initialCapiLogs);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ msg: string; isError?: boolean } | null>(null);

  function notify(msg: string, isError = false) {
    setToast({ msg, isError });
    setTimeout(() => setToast(null), isError ? 6000 : 3500);
  }

  async function saveSettings(patch: Partial<SiteSettings>) {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const text = await res.text();
      let data: { settings?: SiteSettings; error?: string } = {};
      try {
        data = JSON.parse(text) as { settings?: SiteSettings; error?: string };
      } catch {
        data = { error: `Server error (${res.status}).` };
      }
      if (!res.ok || !data.settings) {
        notify(data.error || `Failed to save settings (${res.status}).`, true);
        return;
      }
      setSettings(data.settings);
      notify("Saved changes to live site!");
      router.refresh();
    } catch {
      notify("Network error while saving settings.", true);
    } finally {
      setSaving(false);
    }
  }

  function handleMediaUploaded(asset: MediaAsset) {
    setMedia((prev) => [asset, ...prev]);
  }

  async function handleLogout() {
    await fetch("/api/auth/login", { method: "DELETE" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-slate-50 text-[#0C1844]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1D63FF] text-sm font-black text-white">
              D
            </div>
            <div>
              <h1 className="text-sm font-extrabold text-[#0C1844]">
                {settings.brandName} Admin CMS
              </h1>
              <p className="text-[11px] text-slate-400">{adminEmail}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <span>View Live Site</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-red-50 hover:text-red-600"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Toast */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-xl ${
            toast.isError ? "bg-red-600" : "bg-emerald-600"
          }`}
        >
          {toast.msg}
        </div>
      )}

      {/* Workspace */}
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12">
        {/* Sidebar */}
        <aside className="lg:col-span-3">
          <nav className="flex gap-1 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-2 shadow-sm lg:flex-col">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-xs font-bold transition ${
                    active
                      ? "bg-[#1D63FF] text-white shadow-sm"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Panel */}
        <main className="lg:col-span-9">
          {activeTab === "overview" && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <p className="text-xs font-semibold text-slate-400">WhatsApp Clicks</p>
                  <p className="mt-1 text-2xl font-extrabold text-[#1D63FF]">
                    {initialClicks.total}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <p className="text-xs font-semibold text-slate-400">Portfolio Proofs</p>
                  <p className="mt-1 text-2xl font-extrabold text-[#0C1844]">{portfolio.length}</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <p className="text-xs font-semibold text-slate-400">Team Members</p>
                  <p className="mt-1 text-2xl font-extrabold text-[#0C1844]">{team.length}</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <p className="text-xs font-semibold text-slate-400">Subscribers</p>
                  <p className="mt-1 text-2xl font-extrabold text-[#0C1844]">
                    {subscribers.length}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center gap-2">
                  <MessageCircle className="h-5 w-5 text-emerald-600" />
                  <h2 className="text-base font-extrabold text-[#0C1844]">
                    WhatsApp CTA Click Breakdown
                  </h2>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Tracks clicks on &quot;Book a 1:1 Call&quot;, &quot;Contact Now&quot;, and &quot;Let&apos;s Talk&quot; buttons.
                </p>
                {initialClicks.byButton.length === 0 ? (
                  <p className="py-6 text-xs text-slate-400">
                    No clicks recorded yet. Click any CTA button on the live landing page to test!
                  </p>
                ) : (
                  <div className="mt-4 space-y-2">
                    {initialClicks.byButton.map((row) => (
                      <div
                        key={row.sourceButton}
                        className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-2.5 text-xs"
                      >
                        <span className="font-bold text-slate-700">{row.sourceButton}</span>
                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-extrabold text-emerald-700">
                          {row.count} clicks
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "brand" && (
            <BrandWhatsAppPanel
              settings={settings}
              onChange={setSettings}
              onSave={saveSettings}
              saving={saving}
              mediaLibrary={media}
              onMediaUploaded={handleMediaUploaded}
            />
          )}

          {activeTab === "hero_about" && (
            <HeroAboutCtaPanel
              settings={settings}
              onChange={setSettings}
              onSave={saveSettings}
              saving={saving}
              mediaLibrary={media}
              onMediaUploaded={handleMediaUploaded}
            />
          )}

          {activeTab === "slides" && (
            <SlidesPanel
              settings={settings}
              onSettingsChange={setSettings}
              onSaveSettings={saveSettings}
              slides={slides}
              onSlidesChange={setSlides}
              mediaLibrary={media}
              onMediaUploaded={handleMediaUploaded}
              notify={notify}
            />
          )}

          {activeTab === "services" && (
            <ServicesStatsPanel
              settings={settings}
              onSettingsChange={setSettings}
              onSaveSettings={saveSettings}
              services={services}
              onServicesChange={setServices}
              stats={stats}
              onStatsChange={setStats}
              mediaLibrary={media}
              onMediaUploaded={handleMediaUploaded}
              notify={notify}
            />
          )}

          {activeTab === "portfolio" && (
            <PortfolioPanel
              settings={settings}
              onSettingsChange={setSettings}
              onSaveSettings={saveSettings}
              items={portfolio}
              onItemsChange={setPortfolio}
              mediaLibrary={media}
              onMediaUploaded={handleMediaUploaded}
              notify={notify}
            />
          )}

          {activeTab === "websites" && (
            <WebsitesPanel
              settings={settings}
              onSettingsChange={setSettings}
              onSaveSettings={saveSettings}
              websites={websites}
              onWebsitesChange={setWebsites}
              mediaLibrary={media}
              onMediaUploaded={handleMediaUploaded}
              notify={notify}
            />
          )}

          {activeTab === "team" && (
            <TeamPanel
              settings={settings}
              onSettingsChange={setSettings}
              onSaveSettings={saveSettings}
              team={team}
              onTeamChange={setTeam}
              mediaLibrary={media}
              onMediaUploaded={handleMediaUploaded}
              notify={notify}
            />
          )}

          {activeTab === "tracking" && (
            <TrackingPanel
              settings={settings}
              onChange={setSettings}
              onSave={saveSettings}
              saving={saving}
              logs={capiLogs}
              onLogsChange={setCapiLogs}
              notify={notify}
            />
          )}

          {activeTab === "media" && (
            <MediaAndSubscribersPanel
              mediaLibrary={media}
              onMediaChange={setMedia}
              subscribers={subscribers}
              onSubscribersChange={setSubscribers}
              notify={notify}
            />
          )}
        </main>
      </div>
    </div>
  );
}
