// Rendering and interaction for DealSleuth.
// Own code: reads deals.js + filters.js, renders the board, wires the
// search box, chips, selects and the per-deal detail view (hash routes).
// The board also honours URL query params (?q=, ?category=, ?store=,
// ?min=, ?sort=, ?newlows=1) so a filtered state is a shareable link.

import { deals, SALE_WINDOWS } from "./deals.js";
import {
  discountPct, savedAmount, money, shortChecked, signalLabel,
  CATEGORIES, STORES, filterDeals, sortDeals, topPicks, boardStats, dealById,
} from "./filters.js";

const $ = (sel) => document.querySelector(sel);

const state = {
  q: "",
  category: "All",
  store: "All",
  minDiscount: 0,
  sort: "verdict",
  newLowsOnly: false,
  detailId: null,
};

function readInitialState() {
  const params = new URLSearchParams(location.search);
  if (params.get("q")) state.q = params.get("q");
  if (params.get("category") && (params.get("category") === "All" || CATEGORIES.includes(params.get("category")))) state.category = params.get("category");
  if (params.get("store") && (params.get("store") === "All" || STORES.includes(params.get("store")))) state.store = params.get("store");
  const min = Number(params.get("min"));
  if (Number.isFinite(min) && min >= 0 && min <= 90) state.minDiscount = min;
  if (["verdict", "discount", "saved", "price-asc", "price-desc"].includes(params.get("sort"))) state.sort = params.get("sort");
  if (params.get("newlows") === "1") state.newLowsOnly = true;
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function cardHtml(d) {
  const pct = discountPct(d);
  return `
  <article class="card" data-id="${d.id}" tabindex="0" role="button" aria-label="${escapeHtml(d.title)}, ${money(d.price)}, ${pct}% off at ${escapeHtml(d.store)}">
    <div class="card-top">
      <span class="store">${escapeHtml(d.store)}</span>
      <span class="pct">-${pct}%</span>
    </div>
    <h3>${escapeHtml(d.title)}</h3>
    <p class="cat">${escapeHtml(d.category)} &middot; sale ends ${escapeHtml(SALE_WINDOWS[d.store] || "")}</p>
    <div class="prices">
      <span class="now">${money(d.price)}</span>
      <span class="was">${money(d.was)}</span>
      <span class="save">Save ${money(savedAmount(d))}</span>
    </div>
    <span class="signal ${d.signal === "new low" ? "new-low" : d.signal}">${signalLabel(d.signal)}</span>
    <p class="evidence">${escapeHtml(d.evidence)}</p>
    <p class="meta">Checked ${shortChecked(d.checked)}<span class="src">Source: ${escapeHtml(d.source)}</span></p>
    <a class="store-link" href="${escapeHtml(d.url)}" target="_blank" rel="noopener" data-store-link>View at ${escapeHtml(d.store)} &rarr;</a>
  </article>`;
}

function renderStats() {
  const s = boardStats(deals);
  $("#stat-deals").textContent = String(s.count);
  $("#stat-saved").textContent = money(s.totalSaved);
  $("#stat-avg").textContent = s.avgPct + "%";
  $("#stat-lows").textContent = String(s.newLows);
}

function renderChips() {
  const wrap = $("#chips");
  wrap.innerHTML = "";
  ["All", ...CATEGORIES].forEach((c) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "chip";
    b.textContent = c;
    b.setAttribute("aria-pressed", String(state.category === c));
    b.addEventListener("click", () => { state.category = c; syncControls(); render(); });
    wrap.appendChild(b);
  });
}

function renderPicks() {
  const picks = topPicks(deals, 3);
  $("#picks").innerHTML = picks.map((d, i) => `
    <button type="button" class="pick" data-id="${d.id}">
      <span class="rank">#${i + 1} best verified</span>
      <h3>${escapeHtml(d.title)}</h3>
      <span class="pick-price">${money(d.price)}</span><span class="pick-was">${money(d.was)}</span>
      <p class="pick-note">${escapeHtml(d.store)} &middot; -${discountPct(d)}% &middot; ${signalLabel(d.signal)}</p>
    </button>`).join("");
}

function renderGrid() {
  const filtered = sortDeals(filterDeals(deals, state), state.sort);
  const line = $("#result-line");
  line.innerHTML = `Showing <strong>${filtered.length}</strong> of <strong>${deals.length}</strong> verified deals` +
    (state.q ? ` for &ldquo;${escapeHtml(state.q)}&rdquo;` : "") +
    (state.category !== "All" ? ` in ${escapeHtml(state.category)}` : "") +
    (state.store !== "All" ? ` at ${escapeHtml(state.store)}` : "") +
    (state.minDiscount > 0 ? `, ${state.minDiscount}% off or more` : "") +
    (state.newLowsOnly ? `, new lows only` : "") + ".";
  const grid = $("#grid");
  if (!filtered.length) {
    grid.innerHTML = `<div class="empty"><strong>No deals match those filters.</strong><br>Try a different search or lower the discount bar.<br><button type="button" id="clear-filters">Clear all filters</button></div>`;
    $("#clear-filters").addEventListener("click", () => {
      Object.assign(state, { q: "", category: "All", store: "All", minDiscount: 0, newLowsOnly: false, sort: "verdict" });
      syncControls(); render();
    });
    return;
  }
  grid.innerHTML = filtered.map(cardHtml).join("");
}

function renderDetail() {
  const box = $("#detail");
  const d = dealById(deals, state.detailId);
  if (!d) { box.innerHTML = ""; return; }
  const pct = discountPct(d);
  box.innerHTML = `
  <div class="detail-card">
    <button type="button" class="back" id="back-btn">&larr; Back to all deals</button>
    <h2>${escapeHtml(d.title)}</h2>
    <p class="cat">${escapeHtml(d.store)} &middot; ${escapeHtml(d.category)} &middot; sale ${escapeHtml(SALE_WINDOWS[d.store] || "")}</p>
    <div class="prices">
      <span class="now">${money(d.price)}</span>
      <span class="was">${money(d.was)}</span>
      <span class="save">Save ${money(savedAmount(d))} (${pct}% off)</span>
    </div>
    <div class="verdict-box">
      <h4>Verdict: ${signalLabel(d.signal)}</h4>
      <p>${escapeHtml(d.evidence)}</p>
    </div>
    <ul class="facts">
      <li><b>Store:</b> ${escapeHtml(d.store)}</li>
      <li><b>Sale price:</b> ${money(d.price)} &nbsp; <b>Usual price:</b> ${money(d.was)}</li>
      <li><b>Checked:</b> ${shortChecked(d.checked)} — Black Friday, 27 Nov 2026</li>
      <li><b>Price source:</b> ${escapeHtml(d.source)}</li>
      <li><b>Sale window:</b> ${escapeHtml(SALE_WINDOWS[d.store] || "")}</li>
    </ul>
    <a class="store-link" href="${escapeHtml(d.url)}" target="_blank" rel="noopener">View at ${escapeHtml(d.store)} &rarr;</a>
  </div>`;
  $("#back-btn").addEventListener("click", () => { location.hash = "#/"; });
  box.scrollIntoView({ behavior: "smooth", block: "start" });
}

function render() {
  renderStats();
  renderChips();
  renderPicks();
  renderGrid();
  renderDetail();
  document.querySelectorAll("[data-id]").forEach((el) => {
    el.addEventListener("click", (ev) => {
      if (ev.target.closest("[data-store-link]")) return;
      location.hash = "#/deal/" + el.getAttribute("data-id");
    });
    el.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter") location.hash = "#/deal/" + el.getAttribute("data-id");
    });
  });
}

function syncControls() {
  $("#search").value = state.q;
  $("#store-select").value = state.store;
  $("#discount-select").value = String(state.minDiscount);
  $("#sort-select").value = state.sort;
  $("#newlows").checked = state.newLowsOnly;
}

function readHash() {
  const m = location.hash.match(/^#\/deal\/([\w-]+)$/);
  state.detailId = m ? m[1] : null;
}

function wireControls() {
  $("#search").addEventListener("input", (e) => { state.q = e.target.value; renderGrid(); });
  $("#store-select").addEventListener("change", (e) => { state.store = e.target.value; render(); });
  $("#discount-select").addEventListener("change", (e) => { state.minDiscount = Number(e.target.value); render(); });
  $("#sort-select").addEventListener("change", (e) => { state.sort = e.target.value; render(); });
  $("#newlows").addEventListener("change", (e) => { state.newLowsOnly = e.target.checked; render(); });
  window.addEventListener("hashchange", () => { readHash(); render(); });
}

readInitialState();
readHash();
wireControls();
syncControls();
render();
