"use client";

/**
 * FeaturedCategories.tsx
 * ─────────────────────────────────────────────────────────────────────────────
 * "Design by room" Section — Responsive Animated Carousel Slider
 * 
 * Features:
 * - Continuous auto-advancing slider with gentle motion
 * - Pause on hover & touch
 * - Previous / Next arrow navigation controls
 * - Interactive pagination dots and progress indicator
 * - Smooth CSS snap scrolling (touch, wheel, pointer)
 * - Displays all 10 room collections from the catalog
 */

import React, { useRef, useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useI18nStore } from "@/store/useI18nStore";
import { CATALOG_ROOMS, countForRoom, coverForRoom, roomLabel } from "@/lib/catalog";
import { ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { FadeIn, HoverElevate } from "@/components/ui/motion";

export const FeaturedCategories: React.FC = () => {
  const { t, language } = useI18nStore();
  const isEn = language === "en";

  const sliderRef = useRef<HTMLDivElement>(null);
  const isHoveredRef = useRef<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [canScrollLeft, setCanScrollLeft] = useState<boolean>(false);
  const [canScrollRight, setCanScrollRight] = useState<boolean>(true);

  const rooms = CATALOG_ROOMS;

  // Update scroll states and active slide indicator
  const updateScrollState = useCallback(() => {
    const el = sliderRef.current;
    if (!el) return;

    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 10);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);

    // Calculate approximate active item index
    const cardWidth = el.firstElementChild
      ? (el.firstElementChild as HTMLElement).offsetWidth + 24 // width + gap
      : 300;
    const index = Math.round(scrollLeft / cardWidth);
    setActiveIndex(Math.min(rooms.length - 1, Math.max(0, index)));
  }, [rooms.length]);

  useEffect(() => {
    const el = sliderRef.current;
    if (!el) return;

    el.addEventListener("scroll", updateScrollState, { passive: true });
    updateScrollState();

    return () => el.removeEventListener("scroll", updateScrollState);
  }, [updateScrollState]);

  // Smooth scroll handler
  const scroll = (direction: "left" | "right") => {
    const el = sliderRef.current;
    if (!el) return;

    const scrollAmount = el.clientWidth * 0.75;
    el.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });
  };

  // Scroll to a specific slide index via indicator dots
  const scrollToIndex = (index: number) => {
    const el = sliderRef.current;
    if (!el) return;

    const cardWidth = el.firstElementChild
      ? (el.firstElementChild as HTMLElement).offsetWidth + 24
      : 300;
    el.scrollTo({
      left: index * cardWidth,
      behavior: "smooth",
    });
  };

  // Auto-play interval: moves forward every 3.8 seconds unless hovered or paused
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      if (isHoveredRef.current || !sliderRef.current) return;

      const el = sliderRef.current;
      const maxScroll = el.scrollWidth - el.clientWidth;

      if (el.scrollLeft >= maxScroll - 20) {
        // Smoothly loop back to start
        el.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        const cardWidth = el.firstElementChild
          ? (el.firstElementChild as HTMLElement).offsetWidth + 24
          : 320;
        el.scrollBy({ left: cardWidth, behavior: "smooth" });
      }
    }, 3800);

    return () => clearInterval(interval);
  }, [isPlaying]);

  return (
    <section
      className="py-16 sm:py-24 bg-white border-b border-stone-200 overflow-hidden select-none"
      onMouseEnter={() => {
        isHoveredRef.current = true;
      }}
      onMouseLeave={() => {
        isHoveredRef.current = false;
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header with Controls */}
        <FadeIn className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 sm:mb-12 gap-4">
          <div>
            <div className="text-xs font-semibold text-wood-700 tracking-woodcoder-tag uppercase mb-1.5 flex items-center gap-2">
              <span>{t.categories.subtitle}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-wood-600 animate-pulse" />
              <span className="text-[10px] text-stone-400 font-mono">10 {isEn ? "Rooms" : "Oda"}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-stone-900 tracking-tight">
              {isEn ? "Design by room" : "Odaya göre tasarla"}
            </h2>
          </div>

          {/* Slider Navigation Buttons & View All Link */}
          <div className="flex items-center gap-4">
            <Link
              href="/design-by-room/living-room"
              className="text-xs font-bold text-wood-800 hover:text-wood-950 flex items-center gap-1 group transition-colors min-h-[36px] mr-2"
            >
              <span>{isEn ? "View All Categories" : "Tüm Kategoriler"}</span>
              <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </Link>

            {/* Auto-play pause/resume toggle */}
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="w-9 h-9 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 flex items-center justify-center transition-colors"
              title={isPlaying ? "Slaytı Duraklat" : "Slaytı Oynat"}
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>

            {/* Previous Arrow */}
            <button
              onClick={() => scroll("left")}
              disabled={!canScrollLeft}
              className={`w-10 h-10 rounded-full flex items-center justify-center border transition-all ${
                canScrollLeft
                  ? "border-stone-300 bg-white text-stone-800 hover:bg-wood-800 hover:text-white hover:border-wood-800 shadow-soft-sm active:scale-95"
                  : "border-stone-200 bg-stone-50 text-stone-300 cursor-not-allowed"
              }`}
              aria-label="Önceki Oda"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            {/* Next Arrow */}
            <button
              onClick={() => scroll("right")}
              disabled={!canScrollRight}
              className={`w-10 h-10 rounded-full flex items-center justify-center border transition-all ${
                canScrollRight
                  ? "border-stone-300 bg-white text-stone-800 hover:bg-wood-800 hover:text-white hover:border-wood-800 shadow-soft-sm active:scale-95"
                  : "border-stone-200 bg-stone-50 text-stone-300 cursor-not-allowed"
              }`}
              aria-label="Sonraki Oda"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </FadeIn>

        {/* ── Carousel Track ───────────────────────────────────────────────── */}
        <div className="relative -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8">
          <div
            ref={sliderRef}
            className="flex gap-6 overflow-x-auto scroll-smooth scrollbar-none snap-x snap-mandatory py-4 px-1"
            style={{
              scrollbarWidth: "none",
              msOverflowStyle: "none",
            }}
          >
            {rooms.map((room) => {
              const name = roomLabel(room, language);
              const count = countForRoom(room.slug);

              return (
                <div
                  key={room.slug}
                  className="w-[280px] sm:w-[320px] lg:w-[310px] shrink-0 snap-start"
                >
                  <HoverElevate yOffset={-6}>
                    <Link
                      href={`/design-by-room/${room.slug}`}
                      className="group relative block rounded-2xl overflow-hidden border border-stone-200 bg-stone-50 shadow-soft-sm hover:shadow-soft-lg transition-all duration-300"
                    >
                      <div className="aspect-[4/3] w-full overflow-hidden relative">
                        <img
                          src={coverForRoom(room.slug)}
                          alt={name}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-700 ease-out"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950/80 via-charcoal-950/25 to-transparent" />

                        {/* Top Room Tag */}
                        <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-md px-2.5 py-1 rounded-lg text-[10px] font-bold text-stone-800 border border-stone-200/80 shadow-soft-sm">
                          {isEn ? "Room Collection" : "Oda Koleksiyonu"}
                        </div>

                        {/* Bottom Info Bar */}
                        <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between text-white">
                          <div>
                            <h3 className="font-bold text-base text-white tracking-tight drop-shadow-sm">
                              {name}
                            </h3>
                            <p className="text-[11px] text-stone-300 font-normal">
                              {count} {isEn ? "furniture designs" : "tasarım modeli"}
                            </p>
                          </div>
                          <div className="w-8 h-8 rounded-full bg-white/25 backdrop-blur-md flex items-center justify-center text-white group-hover:bg-wood-700 group-hover:scale-110 transition-all shadow-soft-sm">
                            <ArrowUpRight className="w-4 h-4" />
                          </div>
                        </div>
                      </div>
                    </Link>
                  </HoverElevate>
                </div>
              );
            })}
          </div>
        </div>

        {/* ── Bottom Carousel Progress & Indicator Dots ────────────────────── */}
        <div className="mt-8 flex items-center justify-between pt-4 border-t border-stone-100">
          <div className="flex items-center gap-1.5">
            {rooms.map((room, idx) => (
              <button
                key={room.slug}
                onClick={() => scrollToIndex(idx)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  idx === activeIndex
                    ? "w-8 bg-wood-800 shadow-sm"
                    : "w-2 bg-stone-200 hover:bg-stone-300"
                }`}
                aria-label={`Slide ${idx + 1}`}
              />
            ))}
          </div>

          <div className="text-xs text-stone-400 font-medium">
            <span>{activeIndex + 1}</span> / <span>{rooms.length}</span> {isEn ? "Rooms" : "Oda"}
          </div>
        </div>
      </div>
    </section>
  );
};
