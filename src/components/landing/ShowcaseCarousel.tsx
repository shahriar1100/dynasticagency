"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ShowcaseSlide } from "@/types/cms";

interface ShowcaseCarouselProps {
  heading: string;
  slides: ShowcaseSlide[];
}

export function ShowcaseCarousel({ heading, slides }: ShowcaseCarouselProps) {
  const [startIndex, setStartIndex] = useState(0);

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

  return (
    <section className="bg-white py-16 md:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <h2 className="mx-auto max-w-3xl text-center text-2xl font-extrabold leading-snug text-[#0C1844] sm:text-3xl lg:text-[32px]">
          {heading}
        </h2>

        <div className="relative mt-10">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous project"
            className="absolute -left-2 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white text-slate-700 shadow-md ring-1 ring-slate-200 transition hover:bg-blue-600 hover:text-white sm:-left-4"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {visibleSlides.map((slide, idx) => (
              <div
                key={`${slide.id}-${idx}`}
                className="group overflow-hidden rounded-lg border border-slate-200 bg-slate-900 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="bg-gradient-to-r from-[#246BFD] to-[#1A56DB] px-4 py-2.5 text-center">
                  <p className="truncate text-sm font-bold tracking-wide text-white sm:text-base">
                    {slide.title}
                  </p>
                </div>
                <div className="aspect-[16/10] w-full overflow-hidden bg-slate-900">
                  <img
                    src={slide.imageUrl}
                    alt={slide.title}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Next project"
            className="absolute -right-2 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white text-slate-700 shadow-md ring-1 ring-slate-200 transition hover:bg-blue-600 hover:text-white sm:-right-4"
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
