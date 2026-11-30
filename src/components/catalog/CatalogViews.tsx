"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { useI18nStore } from "@/store/useI18nStore";
import {
  CATALOG_ROOMS,
  CatalogItem,
  CatalogRoom,
  configuratorHref,
  designsForItem,
  designsForRoom,
  formatTry,
  presetFor,
  roomLabel,
  templatesForRoom,
} from "@/lib/catalog";

const ProductPreview3D = dynamic(
  () => import("@/components/furniture-3d/ProductPreview3D").then((mod) => mod.ProductPreview3D),
  { ssr: false }
);

function copy(language: string) {
  const en = language === "en";
  return {
    designTitle: en ? "Design by room" : "Odaya göre tasarla",
    browseTitle: en ? "Browse user designs" : "Kullanıcı tasarımları",
    subtitle: en
      ? "Search by rooms and find the pieces you want to create"
      : "Odalara göre arayın ve oluşturmak istediğiniz parçaları bulun",
    search: en ? "Search" : "Ara",
    premium: en ? "Premium collection" : "Premium koleksiyon",
    empty: en ? "No pieces match this search." : "Bu aramaya uygun parça yok.",
    open3d: en ? "Open in 3D studio" : "3D stüdyoda aç",
    price: en ? "Starting price" : "Başlangıç fiyatı",
    category: en ? "Category" : "Kategori",
    room: en ? "Room" : "Oda",
    designs: en ? "Designs for this product" : "Bu ürüne ait tasarımlar",
    back: en ? "Back" : "Geri",
  };
}

export function RoomPills({
  active,
  basePath,
}: {
  active: string;
  basePath: string;
}) {
  const { language } = useI18nStore();
  return (
    <div className="flex flex-wrap gap-2">
      {CATALOG_ROOMS.map((room) => {
        const selected = room.slug === active;
        return (
          <Link
            key={room.slug}
            href={`${basePath}/${room.slug}`}
            className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-colors ${
              selected
                ? "bg-slate-200 border-slate-200 text-slate-900"
                : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
            }`}
          >
            {roomLabel(room, language)}
          </Link>
        );
      })}
    </div>
  );
}

function RoomSidebar({ active }: { active: string }) {
  const { language } = useI18nStore();
  return (
    <aside className="bg-white rounded-2xl border border-slate-200 p-2 h-fit">
      {CATALOG_ROOMS.map((room) => {
        const selected = room.slug === active;
        return (
          <Link
            key={room.slug}
            href={`/design-by-room/${room.slug}`}
            className={`block px-4 py-3 rounded-xl text-sm font-semibold ${
              selected ? "bg-slate-200 text-slate-900" : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            {roomLabel(room, language)}
          </Link>
        );
      })}
    </aside>
  );
}

function TemplateCard({ item }: { item: CatalogItem }) {
  return (
    <Link
      href={configuratorHref(item)}
      className="bg-white rounded-2xl border border-slate-200 px-4 py-5 flex flex-col items-center text-center hover:shadow-md transition-shadow min-h-[210px]"
    >
      <div className="h-36 w-full flex items-center justify-center">
        <img src={item.picture} alt={item.title} className="max-h-36 max-w-full object-contain" />
      </div>
      <div className="mt-3 text-sm font-semibold text-slate-800">{item.title}</div>
    </Link>
  );
}

export function DesignCard({ item }: { item: CatalogItem }) {
  return (
    <Link
      href={`/designs/${item.room}/${item.id}`}
      className="bg-white rounded-2xl border border-slate-200 p-3 hover:shadow-md transition-shadow block"
    >
      <div className="aspect-[4/3] rounded-xl overflow-hidden bg-slate-100">
        <img src={item.picture} alt={item.title} className="w-full h-full object-cover" />
      </div>
      <div className="mt-3 text-sm font-semibold text-slate-800">{item.title}</div>
      <div className="text-sm font-bold text-slate-900">{formatTry(item.price)}</div>
    </Link>
  );
}

export function DesignCardGrid({ items }: { items: CatalogItem[] }) {
  if (items.length === 0) return null;
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {items.map((item) => (
        <DesignCard key={`${item.room}-${item.id}-${item.tier}`} item={item} />
      ))}
    </div>
  );
}

export function DesignByRoom({ room }: { room: CatalogRoom }) {
  const { language } = useI18nStore();
  const text = copy(language);
  const [query, setQuery] = useState("");
  const items = useMemo(() => templatesForRoom(room.slug, query), [room.slug, query]);

  return (
    <main className="flex-1 bg-[#f4f6f8]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <label className="relative block mb-8">
          <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={text.search}
            className="w-full bg-white border border-slate-200 rounded-xl pl-11 pr-4 py-3 text-sm outline-none focus:ring-2 focus:ring-slate-300"
          />
        </label>

        <h1 className="text-3xl font-extrabold text-[#16324f] tracking-tight">{text.designTitle}</h1>
        <p className="text-slate-500 mt-1 mb-6">{text.subtitle}</p>

        <div className="grid grid-cols-1 md:grid-cols-[220px_1fr] gap-4">
          <RoomSidebar active={room.slug} />
          {items.length === 0 ? (
            <p className="text-sm text-slate-500 p-6">{text.empty}</p>
          ) : (
            <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
              {items.map((item) => (
                <TemplateCard key={`${item.room}-${item.id}`} item={item} />
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

export function BrowseDesigns({ room }: { room: CatalogRoom }) {
  const { language } = useI18nStore();
  const text = copy(language);
  const [query, setQuery] = useState("");
  const standard = useMemo(() => designsForRoom(room.slug, "standard", query), [room.slug, query]);
  const premium = useMemo(() => designsForRoom(room.slug, "premium", query), [room.slug, query]);

  return (
    <main className="flex-1 bg-[#f4f6f8]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <label className="relative block mb-8">
          <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={text.search}
            className="w-full bg-white border border-slate-200 rounded-xl pl-11 pr-4 py-3 text-sm outline-none focus:ring-2 focus:ring-slate-300"
          />
        </label>

        <h1 className="text-3xl font-extrabold text-[#16324f] tracking-tight">{text.browseTitle}</h1>
        <p className="text-slate-500 mt-1 mb-6">{text.subtitle}</p>

        <div className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-6 space-y-8">
          <RoomPills active={room.slug} basePath="/browse-designs" />
          {standard.length === 0 && premium.length === 0 ? (
            <p className="text-sm text-slate-500">{text.empty}</p>
          ) : (
            <DesignCardGrid items={standard} />
          )}
          {premium.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-xl font-extrabold text-[#16324f]">{text.premium}</h2>
              <DesignCardGrid items={premium} />
            </section>
          )}
        </div>
      </div>
    </main>
  );
}

export function CatalogDetail({ item }: { item: CatalogItem }) {
  const { language } = useI18nStore();
  const router = useRouter();
  const text = copy(language);
  const preset = presetFor(item);
  const related = designsForItem(item);
  const room = CATALOG_ROOMS.find((entry) => entry.slug === item.room);

  return (
    <main className="flex-1 bg-[#f4f6f8]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-10">
        <button
          type="button"
          onClick={() => router.back()}
          className="text-sm font-semibold text-slate-600 hover:text-slate-900"
        >
          {text.back}
        </button>

        <div className="grid lg:grid-cols-[1.3fr_0.7fr] gap-6 items-start">
          <div className="h-[520px] bg-white rounded-3xl border border-slate-200 overflow-hidden">
            <ProductPreview3D
              dimensions={{ width: preset.width, height: preset.height, depth: preset.depth }}
              material={preset.material}
              shelfCount={preset.shelves}
              doorType={preset.doors}
              finish="satin"
              isTV={preset.model === "tv-stand"}
            />
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
            <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              {room ? roomLabel(room, language) : item.room}
            </div>
            <h1 className="text-3xl font-extrabold text-[#16324f]">{item.title}</h1>
            <div>
              <div className="text-xs text-slate-400">{text.price}</div>
              <div className="text-2xl font-extrabold text-slate-900">{formatTry(item.price)}</div>
            </div>
            <div className="text-sm text-slate-600">
              <span className="font-semibold text-slate-800">{text.category}: </span>
              {item.categoryTitle}
            </div>
            <Link
              href={configuratorHref(item)}
              className="inline-flex items-center justify-center w-full rounded-xl bg-[#16324f] text-white font-bold py-3"
            >
              {text.open3d}
            </Link>
          </div>
        </div>

        <section className="space-y-4">
          <h2 className="text-2xl font-extrabold text-[#16324f]">{text.designs}</h2>
          <p className="text-slate-500">{text.subtitle}</p>
          <DesignCardGrid items={related} />
        </section>
      </div>
    </main>
  );
}
