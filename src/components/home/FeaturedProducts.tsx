"use client";

/**
 * FeaturedProducts.tsx
 * ─────────────────────────────────────────────────────────────────────────────
 * "Product Collection" Section — Responsive Animated Carousel Slider
 * 
 * Features:
 * - Continuous auto-advancing slider with smooth motion
 * - Pause on hover & touch
 * - Previous / Next arrow navigation buttons
 * - Interactive pagination dots and item counter
 * - Smooth CSS snap scrolling (touch, wheel, pointer)
 * - Showcases 12 curated designs with 3D Configurator links
 */

import React, { useRef, useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useI18nStore } from "@/store/useI18nStore";
import {
  configuratorHref,
  featuredDesigns,
  formatTry,
  roomBySlug,
  roomLabel,
} from "@/lib/catalog";
import { Sparkles, ArrowRight, ChevronLeft, ChevronRight, Pause, Play, Layers } from "lucide-react";
import { FadeIn, HoverElevate } from "@/components/ui/motion";

export const FeaturedProducts: React.FC = () => {
  const { t, language } = useI18nStore();
  const isEn = language === "en";

  const products = featuredDesigns(12);

  const sliderRef = useRef<HTMLDivElement>(null);
  const isHoveredRef = useRef<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [canScrollLeft, setCanScrollLeft] = useState<boolean>(false);
  const [canScrollRight, setCanScrollRight] = useState<boolean>(true);

  // Update scroll states and active item index
  const updateScrollState = useCallback(() => {
    const el = sliderRef.current;
    if (!el) return;

    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 10);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);

    const cardWidth = el.firstElementChild
      ? (el.firstElementChild as HTMLElement).offsetWidth + 24
      : 360;
    const index = Math.round(scrollLeft / cardWidth);
    setActiveIndex(Math.min(products.length - 1, Math.max(0, index)));
  }, [products.length]);

  useEffect(() => {
    const el = sliderRef.current;
    if (!el) return;

    el.addEventListener("scroll", updateScrollState, { passive: true });
    updateScrollState();

    return () => el.removeEventListener("scroll", updateScrollState);
  }, [updateScrollState]);

  // Scroll handler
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
      : 360;
    el.scrollTo({
      left: index * cardWidth,
      behavior: "smooth",
    });
  };

  // Auto-play interval: smoothly moves forward every 4.2 seconds unless hovered or paused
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
          : 360;
        el.scrollBy({ left: cardWidth, behavior: "smooth" });
      }
    }, 4200);

    return () => clearInterval(interval);
  }, [isPlaying]);

  return (
    <section
      className="py-16 sm:py-24 bg-stone-50/70 border-b border-stone-200 overflow-hidden select-none"
      onMouseEnter={() => {
        isHoveredRef.current = true;
      }}
      onMouseLeave={() => {
        isHoveredRef.current = false;
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header with Navigation Controls */}
        <FadeIn className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 sm:mb-12 gap-4">
          <div>
            <div className="text-xs font-semibold text-wood-700 tracking-woodcoder-tag uppercase mb-1.5 flex items-center gap-2">
              <span>{isEn ? "Product Collection" : "Ürün Koleksiyonu"}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-wood-600 animate-pulse" />
              <span className="text-[10px] text-stone-400 font-mono">
                {products.length} {isEn ? "Designs" : "Tasarım"}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-stone-900 tracking-tight">
              {t.products.title}
            </h2>
          </div>

          {/* Slider Navigation Buttons & Explore Catalog Link */}
          <div className="flex items-center gap-4">
            <Link
              href="/browse-designs/living-room"
              className="text-xs font-bold text-wood-800 hover:text-wood-950 flex items-center gap-1 group transition-colors min-h-[36px] mr-2"
            >
              <span>{t.common.exploreCatalog}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>

            {/* Auto-play pause/resume toggle */}
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="w-9 h-9 rounded-full bg-white hover:bg-stone-200 text-stone-600 flex items-center justify-center transition-colors border border-stone-200 shadow-soft-sm"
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
                  : "border-stone-200 bg-stone-100/50 text-stone-300 cursor-not-allowed"
              }`}
              aria-label="Önceki Ürün"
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
                  : "border-stone-200 bg-stone-100/50 text-stone-300 cursor-not-allowed"
              }`}
              aria-label="Sonraki Ürün"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </FadeIn>

        {/* ── Carousel Track ───────────────────────────────────────────────── */}
        <div className="relative -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8">
          <div
            ref={sliderRef}
            className="flex gap-6 sm:gap-8 overflow-x-auto scroll-smooth scrollbar-none snap-x snap-mandatory py-4 px-1"
            style={{
              scrollbarWidth: "none",
              msOverflowStyle: "none",
            }}
          >
            {products.map((prod) => {
              const room = roomBySlug(prod.room);

              return (
                <div
                  key={`${prod.room}-${prod.id}`}
                  className="w-[300px] sm:w-[350px] lg:w-[380px] shrink-0 snap-start flex flex-col"
                >
                  <HoverElevate yOffset={-6} className="h-full">
                    <div className="bg-white rounded-2xl border border-stone-200/90 overflow-hidden shadow-soft-sm hover:shadow-soft-lg transition-all duration-300 flex flex-col group h-full">
                      {/* Product Image Cover */}
                      <Link
                        href={`/designs/${prod.room}/${prod.id}`}
                        className="aspect-[16/10] w-full overflow-hidden relative block"
                      >
                        <img
                          src={prod.picture}
                          alt={prod.title}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-700 ease-out"
                        />
                        <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-md px-2.5 py-1 rounded-lg text-[11px] font-bold text-stone-900 border border-stone-200 shadow-soft-sm flex items-center gap-1.5">
                          <Layers className="w-3 h-3 text-wood-700" />
                          <span>{prod.categoryTitle}</span>
                        </div>
                      </Link>

                      {/* Product Details */}
                      <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-4">
                        <div>
                          <Link href={`/designs/${prod.room}/${prod.id}`}>
                            <h3 className="font-extrabold text-stone-900 text-lg group-hover:text-wood-800 transition-colors tracking-tight line-clamp-1">
                              {prod.title}
                            </h3>
                          </Link>
                          <p className="text-xs text-stone-500 line-clamp-2 mt-1.5 leading-relaxed font-normal">
                            {room ? roomLabel(room, language) : prod.room} · {prod.categoryTitle}
                          </p>

                          <div className="flex flex-wrap gap-1.5 pt-3">
                            <span className="bg-stone-50 border border-stone-200 text-stone-600 text-[10px] px-2 py-0.5 rounded-md font-medium">
                              {prod.tier === "premium"
                                ? isEn ? "Premium collection" : "Premium koleksiyon"
                                : isEn ? "Custom design" : "Kullanıcı tasarımı"}
                            </span>
                            <span className="bg-stone-50 border border-stone-200 text-stone-600 text-[10px] px-2 py-0.5 rounded-md font-medium">
                              {prod.categoryTitle}
                            </span>
                          </div>
                        </div>

                        {/* Pricing & 3D Customizer Action */}
                        <div className="pt-4 border-t border-stone-100 flex items-center justify-between gap-2">
                          <div>
                            <span className="text-[10px] text-stone-400 block font-medium">
                              {t.products.startingFrom}
                            </span>
                            <span className="text-base font-extrabold text-stone-900">
                              {formatTry(prod.price)}
                            </span>
                          </div>

                          <Link
                            href={configuratorHref(prod)}
                            className="px-3.5 py-2 bg-wood-800 hover:bg-wood-900 text-white font-bold text-xs rounded-xl shadow-soft-sm flex items-center gap-1.5 transition-all active:scale-95 whitespace-nowrap"
                          >
                            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                            <span>{t.products.customizeIn3D}</span>
                          </Link>
                        </div>
                      </div>
                    </div>
                  </HoverElevate>
                </div>
              );
            })}
          </div>
        </div>

        {/* ── Bottom Carousel Progress & Indicator Dots ────────────────────── */}
        <div className="mt-8 flex items-center justify-between pt-4 border-t border-stone-200/60">
          <div className="flex items-center gap-1.5">
            {products.map((prod, idx) => (
              <button
                key={`${prod.room}-${prod.id}`}
                onClick={() => scrollToIndex(idx)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  idx === activeIndex
                    ? "w-8 bg-wood-800 shadow-sm"
                    : "w-2 bg-stone-300 hover:bg-stone-400"
                }`}
                aria-label={`Product ${idx + 1}`}
              />
            ))}
          </div>

          <div className="text-xs text-stone-400 font-medium">
            <span>{activeIndex + 1}</span> / <span>{products.length}</span> {isEn ? "Products" : "Ürün"}
          </div>
        </div>
      </div>
    </section>
  );
};
