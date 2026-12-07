// Обновляет prices.json ценами с catalog.onliner.by (минимальная цена, BYN)
import fs from "node:fs";
const items = JSON.parse(fs.readFileSync("items.json", "utf8"));
const db = JSON.parse(fs.readFileSync("prices.json", "utf8"));
const H = { "User-Agent": "Mozilla/5.0 (price-tracker)", "Accept": "application/json" };
const DAY = 864e5;
const tok = s => String(s).toLowerCase().split(/[^a-z0-9а-я]+/).filter(Boolean);
const priceOf = p => parseFloat(p?.prices?.price_min?.amount);

for (const it of items) {
  try {
    const url = "https://catalog.onliner.by/sdapi/catalog.api/search/products?query=" + encodeURIComponent(it.query);
    const r = await fetch(url, { headers: H });
    if (!r.ok) throw new Error("HTTP " + r.status);
    const list = (await r.json()).products || [];
    console.log(`[${it.name}] найдено в поиске: ${list.length}`);
    list.slice(0, 5).forEach(p => console.log("   -", p.full_name || p.name, "|", p.key, "|", JSON.stringify(p.prices?.price_min || null)));

    let p = it.key && list.find(x => x.key === it.key);
    if (!p) {
      const q = tok(it.query);
      const scored = list.filter(x => priceOf(x) > 0).map(x => {
        const t = new Set(tok(x.full_name || x.name || ""));
        return { x, s: q.filter(w => t.has(w)).length / q.length, len: t.size };
      }).sort((a, b) => b.s - a.s || a.len - b.len);
      if (scored[0] && scored[0].s >= 0.7) p = scored[0].x;
    }
    const price = priceOf(p);
    if (!p || !(price > 0)) { console.log("   ✗ нет подходящего товара с ценой"); continue; }

    const title = p.full_name || p.name || it.name;
    let rec = db.items[it.id];
    if (!rec || rec.title !== title) rec = db.items[it.id] = { history: [] };
    rec.title = title;
    rec.url = p.html_url || (p.url && p.url.startsWith("http") ? p.url : "");
    rec.offers = p.prices.offers && p.prices.offers.count;
    const last = rec.history.at(-1);
    if (!last || last[1] !== price || Date.now() - last[0] > DAY) rec.history.push([Date.now(), price]);
    console.log("   ✓ выбрано:", title, "→", price);
  } catch (e) { console.log("ошибка:", it.name, e.message); }
  await new Promise(r => setTimeout(r, 1500));
}
db.updated = Date.now();
fs.writeFileSync("prices.json", JSON.stringify(db));
