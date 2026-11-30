const fs = require("fs");
const https = require("https");

function get(url) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, { headers: { "User-Agent": "Mozilla/5.0 FanusCatalog" }, timeout: 25000 }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        const next = res.headers.location.startsWith("http")
          ? res.headers.location
          : new URL(res.headers.location, url).href;
        res.resume();
        return resolve(get(next));
      }
      const chunks = [];
      res.on("data", (c) => chunks.push(c));
      res.on("end", () => resolve({ status: res.statusCode, body: Buffer.concat(chunks).toString("utf8") }));
    });
    req.on("timeout", () => req.destroy(new Error("timeout " + url)));
    req.on("error", reject);
  });
}

function extract(html) {
  const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map((x) => x[1]);
  const s = scripts.find((t) => t.trim().startsWith("{") && t.includes('"component"'));
  if (!s) throw new Error("no inertia json");
  return JSON.parse(s);
}

async function paged(urlForPage, pick) {
  const items = [];
  let page = 1;
  let last = 1;
  do {
    const url = urlForPage(page);
    const { status, body } = await get(url);
    if (status !== 200) throw new Error(status + " " + url);
    const props = extract(body).props;
    const block = pick(props);
    if (!block || !Array.isArray(block.data)) break;
    items.push(...block.data);
    last = block.meta?.last_page || 1;
    page += 1;
  } while (page <= last && page <= 12);
  return items;
}

function slim(item, room, kind, tier) {
  return {
    id: item.id,
    title: item.title || "",
    picture: item.picture || "",
    price: item.prices?.totalPrice ?? 0,
    categorySlug: item.category?.slug || "",
    categoryTitle: item.category?.title || item.title || "",
    room,
    kind,
    tier,
  };
}

const ROOMS = [
  "living-room",
  "dining-room",
  "entryway",
  "bedroom",
  "bathroom",
  "kitchen",
  "teen-room",
  "office",
  "decor",
  "simple-shapes",
];

(async () => {
  const enHome = extract((await get("https://woodcoder.com/tr/en/design-by-room/living-room")).body);
  const trTry = await get("https://woodcoder.com/tr/tr/design-by-room/living-room");
  let trTitles = {};
  if (trTry.status === 200 && trTry.body.includes("DesignByRoom")) {
    const trProps = extract(trTry.body).props;
    for (const room of trProps.categoryLists || []) trTitles[room.slug] = room.title;
    const trProducts = await paged(
      (page) =>
        page === 1
          ? "https://woodcoder.com/tr/tr/design-by-room/living-room"
          : `https://woodcoder.com/tr/tr/design-by-room/living-room?page=${page}`,
      (p) => p.products
    );
    console.log("tr ok", Object.keys(trTitles).length, "living templates", trProducts.length, trProducts[0] && trProducts[0].title);
  } else {
    console.log("tr status", trTry.status);
  }

  const rooms = (enHome.props.categoryLists || []).map((room) => ({
    id: room.id,
    slug: room.slug,
    title: room.title,
    titleTr: trTitles[room.slug] || room.title,
    svg: room.svg || "",
  }));

  const templates = [];
  const designs = [];

  async function loadRoom(slug) {
    const typeItems = await paged(
      (page) =>
        page === 1
          ? `https://woodcoder.com/tr/en/design-by-room/${slug}`
          : `https://woodcoder.com/tr/en/design-by-room/${slug}?page=${page}`,
      (p) => p.products
    );
    for (const item of typeItems) templates.push(slim(item, slug, "template", null));

    const low = await paged(
      (page) =>
        page === 1
          ? `https://woodcoder.com/tr/en/browse-our-designs/${slug}`
          : `https://woodcoder.com/tr/en/browse-our-designs/${slug}?page_low=${page}`,
      (p) => p.productsLow
    );
    const high = await paged(
      (page) => `https://woodcoder.com/tr/en/browse-our-designs/${slug}?page_high=${page}`,
      (p) => p.productsHigh
    );
    const seen = new Set();
    for (const item of low) {
      if (seen.has(item.id)) continue;
      seen.add(item.id);
      designs.push(slim(item, slug, "design", "standard"));
    }
    for (const item of high) {
      if (seen.has(item.id)) continue;
      seen.add(item.id);
      designs.push(slim(item, slug, "design", "premium"));
    }
    console.log(slug, "templates", typeItems.length, "designs", seen.size);
  }

  const queue = [...ROOMS];
  async function worker() {
    while (queue.length) {
      const slug = queue.shift();
      await loadRoom(slug);
    }
  }
  await Promise.all([worker(), worker(), worker()]);

  const catalog = { rooms, templates, designs };
  fs.mkdirSync("src/data", { recursive: true });
  fs.writeFileSync("src/data/woodcoder-catalog.json", JSON.stringify(catalog));
  console.log("templates", templates.length, "designs", designs.length, "bytes", JSON.stringify(catalog).length);
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
