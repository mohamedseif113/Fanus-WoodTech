import catalogJson from "@/data/woodcoder-catalog.json";
import { DoorConfiguration, WoodMaterial } from "@/types/furniture";

export type CatalogTier = "standard" | "premium" | null;

export interface CatalogRoom {
  id: number;
  slug: string;
  title: string;
  titleTr: string;
  svg: string;
}

export interface CatalogItem {
  id: number;
  title: string;
  picture: string;
  price: number;
  categorySlug: string;
  categoryTitle: string;
  room: string;
  kind: "template" | "design";
  tier: CatalogTier;
}

export interface ModelPreset {
  model: "tv-stand" | "cabinet";
  width: number;
  height: number;
  depth: number;
  shelves: number;
  doors: DoorConfiguration;
  material: WoodMaterial;
}

export const CATALOG_ROOMS = catalogJson.rooms as CatalogRoom[];
export const CATALOG_TEMPLATES = catalogJson.templates as CatalogItem[];
export const CATALOG_DESIGNS = catalogJson.designs as CatalogItem[];

export function roomBySlug(slug: string) {
  return CATALOG_ROOMS.find((room) => room.slug === slug);
}

export function roomLabel(room: CatalogRoom, language: string) {
  return language === "en" ? room.title : room.titleTr || room.title;
}

export function formatTry(amount: number) {
  return `₺${amount.toLocaleString("tr-TR")}`;
}

export function getTemplate(room: string, id: number) {
  return CATALOG_TEMPLATES.find((item) => item.room === room && item.id === id);
}

export function getDesign(room: string, id: number) {
  return CATALOG_DESIGNS.find((item) => item.room === room && item.id === id);
}

export function getCatalogItem(room: string, id: number) {
  return getTemplate(room, id) || getDesign(room, id);
}

export function templatesForRoom(slug: string, query = "") {
  const q = query.trim().toLowerCase();
  return CATALOG_TEMPLATES.filter((item) => {
    if (item.room !== slug) return false;
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.categoryTitle.toLowerCase().includes(q)
    );
  });
}

export function designsForRoom(slug: string, tier?: "standard" | "premium", query = "") {
  const q = query.trim().toLowerCase();
  return CATALOG_DESIGNS.filter((item) => {
    if (item.room !== slug) return false;
    if (tier && item.tier !== tier) return false;
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.categoryTitle.toLowerCase().includes(q)
    );
  });
}

function sameFamily(a: CatalogItem, b: CatalogItem) {
  if (a.categorySlug && a.categorySlug === b.categorySlug) return true;
  const left = a.categoryTitle.toLowerCase();
  const right = b.categoryTitle.toLowerCase();
  return left.length > 2 && (left === right || left.includes(right) || right.includes(left));
}

export function designsForItem(item: CatalogItem) {
  const family = CATALOG_DESIGNS.filter(
    (design) => design.room === item.room && design.id !== item.id && sameFamily(item, design)
  );
  if (family.length > 0) return family;
  return CATALOG_DESIGNS.filter((design) => design.room === item.room && design.id !== item.id);
}

const FANUS_CATEGORY_MATCH: Record<string, RegExp> = {
  "display-cabinets": /display|cabinet|vitrin/,
  bookshelves: /book/,
  wardrobes: /wardrobe|closet/,
  "tv-units": /\btv\b/,
  desks: /desk|office|meeting/,
  "kitchen-cabinets": /kitchen|base-cabinet|tall-cabinet/,
  "bathroom-cabinets": /bath|vanity|mirror/,
};

export function designsForFanusCategory(categoryKey: string) {
  const matcher = FANUS_CATEGORY_MATCH[categoryKey];
  if (!matcher) return [];
  return CATALOG_DESIGNS.filter((design) =>
    matcher.test(`${design.categorySlug} ${design.title} ${design.room}`.toLowerCase())
  );
}

export function presetFor(item: CatalogItem): ModelPreset {
  const text = `${item.categorySlug} ${item.categoryTitle} ${item.title}`.toLowerCase();
  if (/\btv\b|media/.test(text)) {
    return { model: "tv-stand", width: 180, height: 50, depth: 40, shelves: 1, doors: "half-doors", material: "walnut" };
  }
  if (/coffee|side-table|night|bench/.test(text)) {
    return { model: "cabinet", width: 110, height: 80, depth: 55, shelves: 1, doors: "none", material: "oak" };
  }
  if (/book|divider|wardrobe|closet|tall|pantry/.test(text)) {
    return { model: "cabinet", width: 120, height: 200, depth: 40, shelves: 5, doors: text.includes("book") || text.includes("divider") ? "none" : "two-doors", material: "oak" };
  }
  if (/display|buffet|cabinet|shoe/.test(text)) {
    return { model: "cabinet", width: 140, height: 160, depth: 42, shelves: 3, doors: "two-doors", material: "walnut" };
  }
  if (/desk|table/.test(text)) {
    return { model: "cabinet", width: 160, height: 80, depth: 70, shelves: 1, doors: "none", material: "walnut" };
  }
  return { model: "cabinet", width: 180, height: 90, depth: 70, shelves: 0, doors: "none", material: "oak" };
}

export function coverForRoom(slug: string) {
  return (
    CATALOG_DESIGNS.find((item) => item.room === slug && item.picture)?.picture ||
    CATALOG_TEMPLATES.find((item) => item.room === slug && item.picture)?.picture ||
    ""
  );
}

export function countForRoom(slug: string) {
  return CATALOG_TEMPLATES.filter((item) => item.room === slug).length;
}

export function featuredDesigns(limit = 6) {
  const living = CATALOG_DESIGNS.filter((item) => item.room === "living-room");
  const rest = CATALOG_DESIGNS.filter((item) => item.room !== "living-room");
  return [...living, ...rest].slice(0, limit);
}

export function configuratorHref(item: CatalogItem) {
  const preset = presetFor(item);
  return `/configurator?model=${preset.model}&catalog=${item.id}&room=${item.room}`;
}
