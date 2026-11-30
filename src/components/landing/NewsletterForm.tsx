"use client";

import { useState } from "react";
import { Send } from "lucide-react";
import { generateEventId, getFbclidFromUrl } from "@/lib/client-tracking";

interface NewsletterFormProps {
  trackingEnabled?: boolean;
}

export function NewsletterForm({ trackingEnabled = true }: NewsletterFormProps) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("loading");
    setFeedback("");

    const eventId = trackingEnabled ? generateEventId() : undefined;

    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          eventId,
          eventSourceUrl: typeof window !== "undefined" ? window.location.href : undefined,
          fbclid: getFbclidFromUrl(),
        }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setStatus("error");
        setFeedback(data.error || "Something went wrong.");
        return;
      }

      if (trackingEnabled && eventId && typeof window !== "undefined") {
        try {
          window.fbq?.("track", "Subscribe", { content_name: "Footer Newsletter" }, { eventID: eventId });
          window.gtag?.("event", "generate_lead", { event_label: "Footer Newsletter" });
        } catch {
          // Ignore browser tracking blocks
        }
      }

      setStatus("success");
      setFeedback(data.message || "Subscribed!");
      setEmail("");
    } catch {
      setStatus("error");
      setFeedback("Network error. Please try again.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-3">
      <div className="flex overflow-hidden rounded-md border border-slate-200 bg-white focus-within:border-blue-600">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
          className="w-full px-3.5 py-2.5 text-sm text-slate-800 outline-none placeholder:text-slate-400"
        />
        <button
          type="submit"
          disabled={status === "loading"}
          aria-label="Subscribe to newsletter"
          className="flex items-center justify-center bg-[#1D63FF] px-3.5 text-white transition hover:bg-blue-700 disabled:opacity-60"
        >
          <Send className="h-4 w-4" />
        </button>
      </div>
      {feedback && (
        <p
          className={`mt-2 text-sm ${
            status === "error" ? "text-red-600" : "text-emerald-600"
          }`}
        >
          {feedback}
        </p>
      )}
    </form>
  );
}
