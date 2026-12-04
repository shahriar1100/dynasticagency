"use client";

import { useState } from "react";
import { X, ZoomIn } from "lucide-react";
import { trackDualEvent } from "@/lib/client-tracking";
import type { PortfolioItem } from "@/types/cms";

interface PortfolioGalleryProps {
  categories: string[];
  items: PortfolioItem[];
  trackingEnabled?: boolean;
}

export function PortfolioGallery({
  categories,
  items,
  trackingEnabled = true,
}: PortfolioGalleryProps) {
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [lightboxItem, setLightboxItem] = useState<PortfolioItem | null>(null);

  function openLightbox(item: PortfolioItem) {
    setLightboxItem(item);
    if (trackingEnabled) {
      trackDualEvent({
        eventName: "ViewContent",
        contentName: item.title,
        contentCategory: item.category,
      });
    }
  }

  const uniqueCategories = Array.from(
    new Set(categories.map((c) => c.trim()).filter(Boolean))
  );
  const filterTabs = ["All", ...uniqueCategories];
  const normalizedActive = activeCategory.trim().toLowerCase();
  const hasActiveTab =
    activeCategory === "All" ||
    uniqueCategories.some((cat) => cat.toLowerCase() === normalizedActive);
  const effectiveCategory = hasActiveTab ? activeCategory : "All";

  const filteredItems =
    effectiveCategory === "All"
      ? items
      : items.filter(
          (item) => item.category.trim().toLowerCase() === effectiveCategory.trim().toLowerCase()
        );

  return (
    <section id="portfolio" className="scroll-mt-20 bg-white pb-20 pt-4">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Filter Tabs */}
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-b border-slate-100 pb-3 sm:gap-7">
          {filterTabs.map((tab) => {
            const isActive = effectiveCategory === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveCategory(tab)}
                className={`relative pb-1 text-sm font-semibold transition sm:text-base ${
                  isActive
                    ? "text-[#1D63FF] after:absolute after:-bottom-3 after:left-0 after:h-0.5 after:w-full after:bg-[#1D63FF]"
                    : "text-slate-500 hover:text-[#0C1844]"
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        {/* Grid of Proof Screenshots */}
        {filteredItems.length === 0 ? (
          <p className="py-12 text-center text-base text-slate-400">
            No portfolio items in this category yet.
          </p>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
            {filteredItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => openLightbox(item)}
                className="group relative overflow-hidden rounded-lg border border-slate-200 bg-slate-50 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  ) : null}
                </div>
                <div className="absolute inset-0 flex flex-col justify-between bg-gradient-to-t from-[#08184B]/85 via-[#08184B]/20 to-transparent p-2.5 opacity-0 transition-opacity duration-200 group-hover:opacity-100 sm:p-3.5">
                  <div className="self-end rounded-full bg-white/20 p-1.5 text-white backdrop-blur-sm">
                    <ZoomIn className="h-4 w-4" />
                  </div>
                  <div>
                    <span className="inline-block rounded bg-[#1D63FF] px-2 py-0.5 text-xs font-semibold text-white">
                      {item.category}
                    </span>
                    <p className="mt-1.5 line-clamp-2 text-sm font-bold text-white">
                      {item.title}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#1D63FF]">
                  {lightboxItem.category}
                </span>
                <h3 className="text-base font-bold text-[#0C1844]">
                  {lightboxItem.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label="Close preview"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex max-h-[75vh] items-center justify-center bg-slate-950 p-2">
              <img
                src={lightboxItem.imageUrl}
                alt={lightboxItem.title}
                className="max-h-[72vh] w-auto rounded object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
