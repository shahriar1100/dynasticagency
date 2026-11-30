"use client";

import { ArrowRight } from "lucide-react";
import { trackDualEvent } from "@/lib/client-tracking";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

interface WhatsAppButtonProps {
  phone: string;
  message: string;
  label: string;
  sourceButton: string;
  trackingEnabled?: boolean;
  metaEventName?: "Lead" | "Contact";
  className?: string;
}

export function WhatsAppButton({
  phone,
  message,
  label,
  sourceButton,
  trackingEnabled = true,
  metaEventName = "Lead",
  className = "",
}: WhatsAppButtonProps) {
  const href = buildWhatsAppUrl(phone, message);

  function handleClick() {
    try {
      const payload = JSON.stringify({ sourceButton });
      if (typeof navigator !== "undefined" && navigator.sendBeacon) {
        const blob = new Blob([payload], { type: "application/json" });
        navigator.sendBeacon("/api/track-click", blob);
      } else {
        void fetch("/api/track-click", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payload,
          keepalive: true,
        });
      }
    } catch {
      // Tracking should never block WhatsApp navigation
    }

    if (trackingEnabled) {
      trackDualEvent({
        eventName: metaEventName,
        contentName: sourceButton,
        contentCategory: "WhatsApp CTA",
      });
    }
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={handleClick}
      className={`inline-flex items-center justify-center gap-2 transition-all duration-200 ${className}`}
    >
      <span>{label}</span>
      <ArrowRight className="h-4 w-4 shrink-0" />
    </a>
  );
}
