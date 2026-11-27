// Filtering, sorting and deal math for DealSleuth.
// Pure functions over the deal list in deals.js; render.js calls these.

export function discountPct(deal) {
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function savedAmount(deal) {
  return Math.round((deal.was - deal.price) * 100) / 100;
}

export function money(n) {
  const rounded = Math.round(n * 100) / 100;
  return "$" + rounded.toLocaleString("en-US", { minimumFractionDigits: rounded % 1 ? 2 : 0 });
}

export function shortChecked(iso) {
  // "2026-11-27T08:30:00Z" -> "27 Nov, 08:30 UTC"
  const d = new Date(iso);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const pad = (x) => String(x).padStart(2, "0");
  return d.getUTCDate() + " " + months[d.getUTCMonth()] + ", " + pad(d.getUTCHours()) + ":" + pad(d.getUTCMinutes()) + " UTC";
}

export function signalLabel(signal) {
  if (signal === "new low") return "NEW LOW";
  if (signal === "strong") return "STRONG DEAL";
  return "ROUTINE DEAL";
}

export const CATEGORIES = ["Audio", "TVs", "Laptops", "Gaming", "Kitchen", "Home", "Toys", "Wearables", "Phones", "Tablets", "Smart home", "Storage"];
export const STORES = ["Amazon", "Walmart", "Best Buy", "Target"];

export function filterDeals(all, state) {
  const q = (state.q || "").trim().toLowerCase();
  return all.filter((d) => {
    if (q && !(d.title + " " + d.store + " " + d.category).toLowerCase().includes(q)) return false;
    if (state.category !== "All" && d.category !== state.category) return false;
    if (state.store !== "All" && d.store !== state.store) return false;
    if (state.minDiscount > 0 && discountPct(d) < state.minDiscount) return false;
    if (state.newLowsOnly && d.signal !== "new low") return false;
    return true;
  });
}

export function sortDeals(list, sort) {
  const out = list.slice();
  if (sort === "discount") out.sort((a, b) => discountPct(b) - discountPct(a) || savedAmount(b) - savedAmount(a));
  else if (sort === "saved") out.sort((a, b) => savedAmount(b) - savedAmount(a));
  else if (sort === "price-asc") out.sort((a, b) => a.price - b.price);
  else if (sort === "price-desc") out.sort((a, b) => b.price - a.price);
  else out.sort((a, b) => {
    const rank = (s) => (s === "new low" ? 0 : s === "strong" ? 1 : 2);
    return rank(a.signal) - rank(b.signal) || discountPct(b) - discountPct(a);
  });
  return out;
}

export function topPicks(all, n) {
  // The three best-verdict deals: new lows first, then biggest discount.
  const rank = (s) => (s === "new low" ? 0 : s === "strong" ? 1 : 2);
  return all.slice().sort((a, b) => rank(a.signal) - rank(b.signal) || discountPct(b) - discountPct(a)).slice(0, n);
}

export function boardStats(all) {
  const totalSaved = all.reduce((s, d) => s + savedAmount(d), 0);
  const avgPct = all.length ? Math.round(all.reduce((s, d) => s + discountPct(d), 0) / all.length) : 0;
  const newLows = all.filter((d) => d.signal === "new low").length;
  return { count: all.length, totalSaved: Math.round(totalSaved), avgPct, newLows };
}

export function dealById(all, id) {
  return all.find((d) => d.id === id) || null;
}
