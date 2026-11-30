"use client";

import { useState } from "react";
import { Activity, Eye, EyeOff, RefreshCw, Save, Send } from "lucide-react";
import type { CapiEventLog, SiteSettings } from "@/types/cms";

interface TrackingPanelProps {
  settings: SiteSettings;
  onChange: (next: SiteSettings) => void;
  onSave: (patch: Partial<SiteSettings>) => Promise<void>;
  saving: boolean;
  logs: CapiEventLog[];
  onLogsChange: (next: CapiEventLog[]) => void;
  notify: (msg: string, isError?: boolean) => void;
}

export function TrackingPanel({
  settings,
  onChange,
  onSave,
  saving,
  logs,
  onLogsChange,
  notify,
}: TrackingPanelProps) {
  const [showToken, setShowToken] = useState(false);
  const [testing, setTesting] = useState(false);
  const [refreshingLogs, setRefreshingLogs] = useState(false);

  function setField<K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) {
    onChange({ ...settings, [key]: value });
  }

  async function handleSaveTracking() {
    await onSave({
      trackingEnabled: settings.trackingEnabled,
      metaPixelId: settings.metaPixelId,
      metaCapiToken: settings.metaCapiToken,
      metaTestEventCode: settings.metaTestEventCode,
      metaWhatsappEvent: settings.metaWhatsappEvent,
      gtmId: settings.gtmId,
      ga4MeasurementId: settings.ga4MeasurementId,
    });
  }

  async function handleSendTest() {
    if (!settings.metaPixelId.trim() || !settings.metaCapiToken.trim()) {
      notify("Save your Meta Pixel ID and CAPI Access Token first.", true);
      return;
    }
    setTesting(true);
    try {
      await handleSaveTracking();
      const res = await fetch("/api/admin/tracking/test", { method: "POST" });
      const data = (await res.json()) as {
        result?: { sent: boolean; detail: string };
        logs?: CapiEventLog[];
      };
      if (data.logs) onLogsChange(data.logs);
      if (!res.ok || !data.result?.sent) {
        notify(`Meta CAPI test failed: ${data.result?.detail || "Check credentials."}`, true);
        return;
      }
      notify("Server-side CAPI test event sent to Meta!");
    } catch {
      notify("Network error while testing Meta CAPI.", true);
    } finally {
      setTesting(false);
    }
  }

  async function refreshLogs() {
    setRefreshingLogs(true);
    try {
      const res = await fetch("/api/admin/tracking/test");
      const data = (await res.json()) as { logs?: CapiEventLog[] };
      if (res.ok && data.logs) onLogsChange(data.logs);
    } finally {
      setRefreshingLogs(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <h2 className="text-base font-extrabold text-[#0C1844]">
            Meta Pixel & Server-Side CAPI Tracking
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Fires deduplicated Browser Pixel + Server-Side Conversions API events (PageView, Lead/Contact, Subscribe, ViewContent).
          </p>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2.5 rounded-xl bg-slate-100 px-3.5 py-2 text-xs font-bold text-slate-700">
          <input
            type="checkbox"
            checked={settings.trackingEnabled}
            onChange={(e) => setField("trackingEnabled", e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-[#1D63FF] focus:ring-[#1D63FF]"
          />
          <span>{settings.trackingEnabled ? "Tracking Enabled" : "Tracking Paused"}</span>
        </label>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-sm font-extrabold text-[#0C1844]">Meta (Facebook) Configuration</h3>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Meta Pixel ID / Dataset ID
            </label>
            <input
              type="text"
              value={settings.metaPixelId}
              onChange={(e) => setField("metaPixelId", e.target.value)}
              placeholder="e.g. 123456789012345"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1D63FF]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              WhatsApp CTA Event Name
            </label>
            <select
              value={settings.metaWhatsappEvent}
              onChange={(e) =>
                setField("metaWhatsappEvent", e.target.value as "Lead" | "Contact")
              }
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1D63FF]"
            >
              <option value="Lead">Lead (Recommended for Ads Optimization)</option>
              <option value="Contact">Contact</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Conversions API (CAPI) Access Token (Server-Only)
            </label>
            <div className="flex items-center gap-2">
              <input
                type={showToken ? "text" : "password"}
                value={settings.metaCapiToken}
                onChange={(e) => setField("metaCapiToken", e.target.value)}
                placeholder="Paste Meta Events Manager CAPI Access Token (EAA...)"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1D63FF]"
              />
              <button
                type="button"
                onClick={() => setShowToken((v) => !v)}
                aria-label="Toggle token visibility"
                className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-50"
              >
                {showToken ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <p className="mt-1 text-[11px] text-slate-400">
              Stored securely in your database and used only inside Next.js API routes—never exposed to website visitors.
            </p>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Meta Test Event Code (Optional)
            </label>
            <input
              type="text"
              value={settings.metaTestEventCode}
              onChange={(e) => setField("metaTestEventCode", e.target.value)}
              placeholder="e.g. TEST12345 (clear when live)"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1D63FF]"
            />
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-sm font-extrabold text-[#0C1844]">
          Google Analytics 4 & Tag Manager (Optional)
        </h3>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              GA4 Measurement ID
            </label>
            <input
              type="text"
              value={settings.ga4MeasurementId}
              onChange={(e) => setField("ga4MeasurementId", e.target.value)}
              placeholder="e.g. G-XXXXXXXXXX"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1D63FF]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Google Tag Manager Container ID
            </label>
            <input
              type="text"
              value={settings.gtmId}
              onChange={(e) => setField("gtmId", e.target.value)}
              placeholder="e.g. GTM-XXXXXXX"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#1D63FF]"
            />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          disabled={testing || saving}
          onClick={handleSendTest}
          className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100 disabled:opacity-60"
        >
          <Send className="h-3.5 w-3.5" />
          <span>{testing ? "Sending Test..." : "Save & Send Test CAPI Event"}</span>
        </button>

        <button
          type="button"
          disabled={saving}
          onClick={handleSaveTracking}
          className="inline-flex items-center gap-2 rounded-xl bg-[#1D63FF] px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-blue-700 disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          <span>{saving ? "Saving..." : "Save Tracking Settings"}</span>
        </button>
      </div>

      {/* Server-Side CAPI Logs */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-[#1D63FF]" />
            <h3 className="text-sm font-extrabold text-[#0C1844]">
              Recent Server-Side CAPI Logs ({logs.length})
            </h3>
          </div>
          <button
            type="button"
            onClick={refreshLogs}
            disabled={refreshingLogs}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshingLogs ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>

        {logs.length === 0 ? (
          <p className="py-6 text-center text-xs text-slate-400">
            No server-side CAPI events logged yet. Enter Pixel ID + CAPI Token and click &quot;Save &amp; Send Test CAPI Event&quot;.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-slate-500">
                  <th className="py-2 font-bold">Event</th>
                  <th className="py-2 font-bold">Status</th>
                  <th className="py-2 font-bold">Meta Response</th>
                  <th className="py-2 text-right font-bold">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td className="py-2.5 font-bold text-[#0C1844]">{log.eventName}</td>
                    <td className="py-2.5">
                      <span
                        className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          log.status === "sent"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {log.status.toUpperCase()} ({log.httpStatus})
                      </span>
                    </td>
                    <td className="max-w-xs truncate py-2.5 font-mono text-[11px] text-slate-500">
                      {log.detail}
                    </td>
                    <td className="py-2.5 text-right text-slate-400">
                      {new Date(log.createdAt).toLocaleTimeString()}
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
