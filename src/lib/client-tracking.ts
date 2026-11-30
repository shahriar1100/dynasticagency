"use client";

import type { MetaEventName } from "@/lib/meta-capi";

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    _fbq?: unknown;
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

export function generateEventId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `evt-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function getFbclidFromUrl(): string | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const val = new URLSearchParams(window.location.search).get("fbclid");
    return val || undefined;
  } catch {
    return undefined;
  }
}

export function sendCapiBeacon(payload: {
  eventName: MetaEventName;
  eventId: string;
  contentName?: string;
  contentCategory?: string;
}) {
  if (typeof window === "undefined") return;
  const body = JSON.stringify({
    ...payload,
    eventSourceUrl: window.location.href,
    fbclid: getFbclidFromUrl(),
  });

  try {
    if (typeof navigator !== "undefined" && navigator.sendBeacon) {
      const blob = new Blob([body], { type: "application/json" });
      navigator.sendBeacon("/api/meta-event", blob);
    } else {
      void fetch("/api/meta-event", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
        keepalive: true,
      });
    }
  } catch {
    // Never break user flow if tracking fails
  }
}

export function trackDualEvent(params: {
  eventName: MetaEventName;
  contentName?: string;
  contentCategory?: string;
  eventId?: string;
}) {
  const eventId = params.eventId || generateEventId();
  const customData: Record<string, string> = {};
  if (params.contentName) customData.content_name = params.contentName;
  if (params.contentCategory) customData.content_category = params.contentCategory;

  try {
    if (typeof window !== "undefined" && typeof window.fbq === "function") {
      window.fbq("track", params.eventName, customData, { eventID: eventId });
    }
    if (typeof window !== "undefined" && typeof window.gtag === "function") {
      window.gtag("event", params.eventName.toLowerCase(), {
        event_category: params.contentCategory || "engagement",
        event_label: params.contentName || params.eventName,
      });
    }
    if (typeof window !== "undefined" && Array.isArray(window.dataLayer)) {
      window.dataLayer.push({
        event: `dynastic_${params.eventName.toLowerCase()}`,
        event_id: eventId,
        ...customData,
      });
    }
  } catch {
    // Ignore browser blocker errors
  }

  sendCapiBeacon({
    eventName: params.eventName,
    eventId,
    contentName: params.contentName,
    contentCategory: params.contentCategory,
  });

  return eventId;
}
