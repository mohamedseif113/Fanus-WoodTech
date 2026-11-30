"use client";

import React from "react";
import Link from "next/link";
import { useI18nStore } from "@/store/useI18nStore";
import { CATALOG_ROOMS, countForRoom, coverForRoom, roomLabel } from "@/lib/catalog";
import { ArrowUpRight } from "lucide-react";
import { FadeIn, StaggerContainer, StaggerItem, HoverElevate } from "@/components/ui/motion";

export const FeaturedCategories: React.FC = () => {
  const { t, language } = useI18nStore();
  const isEn = language === "en";

  return (
    <section className="py-16 sm:py-24 bg-white border-b border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <FadeIn className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4">
          <div>
            <div className="text-xs font-semibold text-wood-700 tracking-woodcoder-tag uppercase mb-1.5">
              {t.categories.subtitle}
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-stone-900 tracking-tight">
              {isEn ? "Design by room" : "Odaya göre tasarla"}
            </h2>
          </div>
          <Link
            href="/design-by-room/living-room"
            className="text-xs font-bold text-wood-800 hover:text-wood-950 flex items-center gap-1 group transition-colors min-h-[36px]"
          >
            <span>{isEn ? "View All Categories" : "Tüm Kategorileri Görüntüle"}</span>
            <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </Link>
        </FadeIn>

        <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {CATALOG_ROOMS.map((room) => {
            const name = roomLabel(room, language);
            const count = countForRoom(room.slug);
            return (
              <StaggerItem key={room.slug}>
                <HoverElevate yOffset={-6}>
                  <Link
                    href={`/design-by-room/${room.slug}`}
                    className="group relative block rounded-2xl overflow-hidden border border-stone-200 bg-stone-50 shadow-soft-sm hover:shadow-soft-lg transition-all duration-300"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden relative">
                      <img
                        src={coverForRoom(room.slug)}
                        alt={name}
                        className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-700 ease-out"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950/75 via-charcoal-950/20 to-transparent" />
                      <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between text-white">
                        <div>
                          <h3 className="font-bold text-base text-white tracking-tight">{name}</h3>
                          <p className="text-[11px] text-stone-300 font-normal">
                            {count} {isEn ? "pieces" : "parça"}
                          </p>
                        </div>
                        <div className="w-7 h-7 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white group-hover:bg-wood-700 transition-colors">
                          <ArrowUpRight className="w-4 h-4" />
                        </div>
                      </div>
                    </div>
                  </Link>
                </HoverElevate>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      </div>
    </section>
  );
};
