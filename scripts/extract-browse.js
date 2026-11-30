const fs = require("fs");
const https = require("https");

function get(url) {
  return new Promise((resolve, reject) => {
    https
      .get(url, { headers: { "User-Agent": "Mozilla/5.0" } }, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          return resolve(get(res.headers.location));
        }
        const chunks = [];
        res.on("data", (c) => chunks.push(c));
        res.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
      })
      .on("error", reject);
  });
}

function extract(html) {
  const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map((x) => x[1]);
  const s = scripts.find((t) => t.trim().startsWith("{") && t.includes('"component"'));
  if (!s) throw new Error("no inertia json");
  return JSON.parse(s);
}

(async () => {
  const html = await get("https://woodcoder.com/tr/en/browse-our-designs/living-room");
  const json = extract(html);
  const props = json.props;
  const slim = (list) => ({
    isArray: Array.isArray(list),
    len: Array.isArray(list) ? list.length : list && list.data && list.data.length,
    meta: list && list.meta,
    item0: Array.isArray(list) ? list[0] : list && list.data && list.data[0],
  });
  const summary = {
    component: json.component,
    low: slim(props.productsLow),
    high: slim(props.productsHigh),
  };
  fs.writeFileSync("scripts/wc-browse-sample.json", JSON.stringify(summary, null, 2));
  console.log(json.component, props.products && props.products.meta);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
