"use client";

import { useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Eye,
  Monitor,
  Smartphone,
  X,
} from "lucide-react";
import { trackDualEvent } from "@/lib/client-tracking";
import type { WebsiteShowcaseItem } from "@/types/cms";

interface WebsiteShowcaseProps {
  enabled: boolean;
  heading: string;
  subheading: string;
  websites: WebsiteShowcaseItem[];
  trackingEnabled?: boolean;
}

export function WebsiteShowcase({
  enabled,
  heading,
  subheading,
  websites,
  trackingEnabled = true,
}: WebsiteShowcaseProps) {
  const [startIndex, setStartIndex] = useState(0);
  const [previewItem, setPreviewItem] = useState<WebsiteShowcaseItem | null>(null);
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");
  const touchStartX = useRef<number | null>(null);

  if (!enabled || websites.length === 0) return null;

  const visibleCount = Math.min(3, websites.length);
  const visibleItems: WebsiteShowcaseItem[] = [];
  for (let i = 0; i < visibleCount; i++) {
    visibleItems.push(websites[(startIndex + i) % websites.length]);
  }

  function handlePrev() {
    setStartIndex((prev) => (prev - 1 + websites.length) % websites.length);
  }

  function handleNext() {
    setStartIndex((prev) => (prev + 1) % websites.length);
  }

  function handleTouchStart(e: React.TouchEvent) {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  }

  function handleTouchEnd(e: React.TouchEvent) {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const diff = touchStartX.current - endX;
    touchStartX.current = null;
    if (Math.abs(diff) > 40) {
      if (diff > 0) handleNext();
      else handlePrev();
    }
  }

  function handleOpenPreview(item: WebsiteShowcaseItem) {
    if (trackingEnabled) {
      trackDualEvent({
        eventName: "ViewContent",
        contentName: item.title,
        contentCategory: "Website Live Preview",
      });
    }

    if (item.openMode === "new_tab") {
      window.open(item.liveUrl, "_blank", "noopener,noreferrer");
      return;
    }

    setViewportMode("desktop");
    setPreviewItem(item);
  }

  const desktopArrowsHidden = websites.length <= 3 ? "lg:hidden" : "";
  const tabletArrowsHidden = websites.length <= 2 ? "md:hidden" : "";
  const mobileArrowsHidden = websites.length <= 1 ? "hidden" : "";

  return (
    <section id="websites" className="scroll-mt-20 overflow-hidden bg-[#F8FAFF] py-16 md:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="text-center">
          <h2 className="text-2xl font-extrabold text-[#0C1844] sm:text-3xl lg:text-4xl">
            {heading}
          </h2>
          {subheading && (
            <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-600 sm:text-base">
              {subheading}
            </p>
          )}
        </div>

        <div
          className="relative mt-10 md:px-6 lg:px-5"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous website"
            className={`${mobileArrowsHidden} ${tabletArrowsHidden} ${desktopArrowsHidden} absolute left-2 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-slate-700 shadow-md ring-1 ring-slate-200 transition hover:bg-[#1D63FF] hover:text-white md:left-0`}
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visibleItems.map((item, idx) => {
              const visibilityClass =
                idx === 1
                  ? "hidden md:flex"
                  : idx === 2
                    ? "hidden lg:flex"
                    : "flex";

              return (
                <div
                  key={`${item.id}-${idx}`}
                  className={`${visibilityClass} group flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl`}
                >
                  {/* Thumbnail with Live Preview Badge */}
                  <button
                    type="button"
                    onClick={() => handleOpenPreview(item)}
                    className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100 text-left"
                  >
                    {item.thumbnailUrl ? (
                      <img
                        src={item.thumbnailUrl}
                        alt={item.title}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    ) : null}

                    <div className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-[#08184B]/85 px-3 py-1 text-xs font-bold text-white backdrop-blur-sm">
                      <span className="h-2 w-2 rounded-full bg-emerald-400" />
                      <span>{item.buttonText || "Live Preview"}</span>
                    </div>

                    <div className="absolute inset-0 flex items-center justify-center bg-[#08184B]/55 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                      <span className="inline-flex items-center gap-2 rounded-lg bg-[#1D63FF] px-4 py-2 text-sm font-bold text-white shadow-lg">
                        <Eye className="h-4 w-4" />
                        <span>{item.buttonText || "Live Preview"}</span>
                      </span>
                    </div>
                  </button>

                  {/* Card Details */}
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <span className="inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-[#1D63FF]">
                        {item.category}
                      </span>
                      <h3 className="mt-3 text-lg font-extrabold text-[#0C1844]">
                        {item.title}
                      </h3>
                      {item.description && (
                        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600">
                          {item.description}
                        </p>
                      )}
                    </div>

                    <div className="mt-5 flex items-center gap-2.5 border-t border-slate-100 pt-4">
                      <button
                        type="button"
                        onClick={() => handleOpenPreview(item)}
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#1D63FF] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700"
                      >
                        <Eye className="h-4 w-4" />
                        <span>{item.buttonText || "Live Preview"}</span>
                      </button>
                      <a
                        href={item.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open ${item.title} in new tab`}
                        className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2.5 text-slate-600 transition hover:border-[#1D63FF] hover:text-[#1D63FF]"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Next website"
            className={`${mobileArrowsHidden} ${tabletArrowsHidden} ${desktopArrowsHidden} absolute right-2 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-slate-700 shadow-md ring-1 ring-slate-200 transition hover:bg-[#1D63FF] hover:text-white md:right-0`}
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        {/* Dots (shown on mobile/tablet or whenever > 3 websites) */}
        {websites.length > 1 && (
          <div
            className={`mt-6 flex items-center justify-center gap-2 ${
              websites.length <= 3 ? "lg:hidden" : ""
            }`}
          >
            {websites.map((item, index) => (
              <button
                key={item.id}
                type="button"
                aria-label={`Go to website ${index + 1}`}
                onClick={() => setStartIndex(index)}
                className={`h-2 rounded-full transition-all ${
                  index === startIndex
                    ? "w-5 bg-[#1D63FF]"
                    : "w-2 bg-slate-300 hover:bg-slate-400"
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* In-Site Live Website Preview Modal */}
      {previewItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-5"
          onClick={() => setPreviewItem(null)}
        >
          <div
            className="flex h-[88vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3 sm:px-5">
              <div className="min-w-0">
                <p className="truncate text-sm font-extrabold text-[#0C1844] sm:text-base">
                  {previewItem.title}
                </p>
                <p className="truncate text-xs text-slate-500">{previewItem.liveUrl}</p>
              </div>

              <div className="flex items-center gap-2">
                <div className="hidden items-center rounded-lg border border-slate-200 bg-white p-0.5 sm:flex">
                  <button
                    type="button"
                    onClick={() => setViewportMode("desktop")}
                    aria-label="Desktop preview"
                    className={`rounded-md p-1.5 transition ${
                      viewportMode === "desktop"
                        ? "bg-[#1D63FF] text-white"
                        : "text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    <Monitor className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewportMode("mobile")}
                    aria-label="Mobile preview"
                    className={`rounded-md p-1.5 transition ${
                      viewportMode === "mobile"
                        ? "bg-[#1D63FF] text-white"
                        : "text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    <Smartphone className="h-4 w-4" />
                  </button>
                </div>

                <a
                  href={previewItem.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#1D63FF] px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-700 sm:text-sm"
                >
                  <span>Open Live Site</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>

                <button
                  type="button"
                  onClick={() => setPreviewItem(null)}
                  aria-label="Close live preview"
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200 hover:text-slate-900"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Iframe Canvas */}
            <div className="flex flex-1 items-center justify-center overflow-auto bg-slate-200 p-2 sm:p-4">
              <iframe
                src={previewItem.liveUrl}
                title={previewItem.title}
                className={`h-full rounded-lg border border-slate-300 bg-white shadow-lg transition-all duration-300 ${
                  viewportMode === "mobile" ? "w-full max-w-[390px]" : "w-full"
                }`}
              />
            </div>

            <div className="border-t border-slate-200 bg-slate-50 px-4 py-2 text-center text-xs text-slate-500">
              Some websites restrict embedded previews for security—if the preview appears blank, click{" "}
              <a
                href={previewItem.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-[#1D63FF] underline"
              >
                Open Live Site ↗
              </a>{" "}
              to view directly.
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
