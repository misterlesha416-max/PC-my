// Обновляет prices.json ценами с catalog.onliner.by (минимальная цена, BYN)
import fs from "node:fs";
const items = JSON.parse(fs.readFileSync("items.json", "utf8"));
const db = JSON.parse(fs.readFileSync("prices.json", "utf8"));
const H = { "User-Agent": "Mozilla/5.0 (price-tracker)", "Accept": "application/json" };
const DAY = 864e5;

for (const it of items) {
  try {
    const url = "https://catalog.onliner.by/sdapi/catalog.api/search/products?query=" + encodeURIComponent(it.query);
    const r = await fetch(url, { headers: H });
    if (!r.ok) throw new Error("HTTP " + r.status);
    const j = await r.json();
    const list = j.products || [];
    const p = (it.key && list.find(x => x.key === it.key)) || list[0];
    const price = p && p.prices && p.prices.price_min && parseFloat(p.prices.price_min.amount);
    if (!p || !(price > 0)) { console.log("нет цены:", it.name); continue; }
    const rec = db.items[it.id] ||= { history: [] };
    rec.title = p.full_name || p.name || it.name;
    rec.url = p.html_url || (p.url && p.url.startsWith("http") ? p.url : "");
    rec.offers = p.prices.offers && p.prices.offers.count;
    const last = rec.history.at(-1);
    // пишем при изменении цены или раз в сутки
    if (!last || last[1] !== price || Date.now() - last[0] > DAY) rec.history.push([Date.now(), price]);
    console.log(it.name, "→", price);
  } catch (e) { console.log("ошибка:", it.name, e.message); }
  await new Promise(r => setTimeout(r, 1500));
}
db.updated = Date.now();
fs.writeFileSync("prices.json", JSON.stringify(db));
