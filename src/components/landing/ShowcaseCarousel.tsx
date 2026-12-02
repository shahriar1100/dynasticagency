"use client";

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ShowcaseSlide } from "@/types/cms";

interface ShowcaseCarouselProps {
  heading: string;
  slides: ShowcaseSlide[];
}

export function ShowcaseCarousel({ heading, slides }: ShowcaseCarouselProps) {
  const [startIndex, setStartIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);

  if (slides.length === 0) return null;

  const visibleCount = Math.min(3, slides.length);
  const visibleSlides: ShowcaseSlide[] = [];
  for (let i = 0; i < visibleCount; i++) {
    visibleSlides.push(slides[(startIndex + i) % slides.length]);
  }

  function handlePrev() {
    setStartIndex((prev) => (prev - 1 + slides.length) % slides.length);
  }

  function handleNext() {
    setStartIndex((prev) => (prev + 1) % slides.length);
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

  return (
    <section className="overflow-hidden bg-white py-12 sm:py-16 md:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <h2 className="mx-auto max-w-3xl text-center text-xl font-extrabold leading-snug text-[#0C1844] sm:text-3xl lg:text-[32px]">
          {heading}
        </h2>

        <div
          className="relative mt-8 sm:mt-10 md:px-6 lg:px-5"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous project"
            className="absolute left-2 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-slate-700 shadow-md ring-1 ring-slate-200 transition hover:bg-blue-600 hover:text-white md:left-0"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {visibleSlides.map((slide, idx) => {
              const visibilityClass =
                idx === 1
                  ? "hidden md:block"
                  : idx === 2
                    ? "hidden lg:block"
                    : "block";

              return (
                <div
                  key={`${slide.id}-${idx}`}
                  className={`${visibilityClass} group overflow-hidden rounded-lg border border-slate-200 bg-slate-900 shadow-sm transition hover:-translate-y-1 hover:shadow-lg`}
                >
                  <div className="bg-gradient-to-r from-[#246BFD] to-[#1A56DB] px-4 py-2.5 text-center">
                    <p className="truncate text-sm font-bold tracking-wide text-white sm:text-base">
                      {slide.title}
                    </p>
                  </div>
                  <div className="aspect-[16/10] w-full overflow-hidden bg-slate-900">
                    {slide.imageUrl ? (
                      <img
                        src={slide.imageUrl}
                        alt={slide.title}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Next project"
            className="absolute right-2 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-slate-700 shadow-md ring-1 ring-slate-200 transition hover:bg-blue-600 hover:text-white md:right-0"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-6 flex items-center justify-center gap-2">
          {slides.map((slide, index) => (
            <button
              key={slide.id}
              type="button"
              aria-label={`Go to slide ${index + 1}`}
              onClick={() => setStartIndex(index)}
              className={`h-2 rounded-full transition-all ${
                index === startIndex ? "w-5 bg-[#1D63FF]" : "w-2 bg-slate-300 hover:bg-slate-400"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
