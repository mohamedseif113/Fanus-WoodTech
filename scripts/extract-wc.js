const fs = require("fs");
const html = fs.readFileSync(process.env.TEMP + "/wc-living.html", "utf8");
const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map((x) => x[1]);
const s = scripts.find((t) => t.includes("DesignByRoom"));
if (!s) {
  console.log("no script", scripts.map((t) => t.slice(0, 40)));
  process.exit(1);
}
const json = JSON.parse(s);
const props = json.props;
fs.writeFileSync("scripts/wc-props-keys.json", JSON.stringify({
  rooms: Object.keys(props.categoryLists),
  productsMeta: props.products.meta,
  product0: props.products.data[0],
  categoryListSample: props.categoryLists,
  generalRooms: props.generalRoomCategories,
  generalCats: props.generalCategories,
}, null, 2));
console.log("wrote", Object.keys(props.categoryLists), props.products.meta);
