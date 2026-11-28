// HTML for the list page and the deal detail page. Every value from the
// data is escaped before it goes into the page.

import { percentOff, saved, verdict, categories, stores, stats } from "./filters.js";

const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const usd = (n) =>
  `$${Number(n).toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;

const day = (iso) =>
  new Date(iso).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }) + " UTC";

const DISCOUNT_STEPS = [
  { value: 0, label: "Any discount" },
  { value: 25, label: "25% off or more" },
  { value: 40, label: "40% off or more" },
  { value: 50, label: "50% off or more" },
  { value: 60, label: "60% off or more" },
];

export function dealCard(d) {
  const v = verdict(d);
  return `<article class="card">
  <div class="card-top"><span class="pct">-${percentOff(d)}%</span><span class="verdict verdict-${v.tone}">${escape(v.label)}</span></div>
  <h2><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h2>
  <p class="meta">${escape(d.store)} &middot; ${escape(d.category)}</p>
  <p class="price"><strong>${usd(d.price)}</strong> <s>${usd(d.was)}</s></p>
  <p class="save">You save ${usd(saved(d))}</p>
  <p class="checked">Checked ${day(d.checked)}</p>
  <p class="actions"><a class="btn" href="#/deal/${encodeURIComponent(d.id)}">See the deal</a>
  <a class="store-link" href="${escape(d.url)}" rel="noopener">Find it at ${escape(d.store)} &nearr;</a></p>
</article>`;
}

export function listPage(deals, shown, state) {
  const s = stats(deals);
  const cats = categories(deals);
  const sts = stores(deals);
  const catOptions = [`<option value="">All categories</option>`]
    .concat(cats.map((c) => `<option value="${escape(c)}"${state.category === c ? " selected" : ""}>${escape(c)}</option>`))
    .join("");
  const storeOptions = [`<option value="">All stores</option>`]
    .concat(sts.map((t) => `<option value="${escape(t)}"${state.store === t ? " selected" : ""}>${escape(t)}</option>`))
    .join("");
  const discOptions = DISCOUNT_STEPS.map(
    (o) => `<option value="${o.value}"${Number(state.minDiscount || 0) === o.value ? " selected" : ""}>${escape(o.label)}</option>`,
  ).join("");
  const sortOptions = [
    ["discount", "Biggest discount"],
    ["saved", "Most dollars saved"],
    ["priceAsc", "Lowest price"],
    ["priceDesc", "Highest price"],
  ]
    .map(([v, l]) => `<option value="${v}"${(state.sort || "discount") === v ? " selected" : ""}>${escape(l)}</option>`)
    .join("");
  const cards = shown.length
    ? shown.map(dealCard).join("")
    : `<p class="empty">No deal matches those filters. <a href="#/">Clear everything</a> and start again.</p>`;
  return `
<section class="hero">
  <p class="kicker">Black Friday &amp; Cyber Monday 2026 &middot; checked 28 Nov 2026</p>
  <h1>Real deals, checked by hand.</h1>
  <p class="lede">Every price below was read in its store or in a deals source that names the store, on 28 November 2026. No inflated list prices, no guessed numbers: each card shows the sale price, the usual price, the discount, when it was checked, and an honest verdict on whether it is really a deal.</p>
  <ul class="statbar">
    <li><strong>${s.count}</strong> deals checked</li>
    <li><strong>${s.stores}</strong> stores</li>
    <li><strong>${s.categories}</strong> categories</li>
    <li><strong>${s.avgPct}%</strong> average discount</li>
    <li><strong>${usd(s.totalSaved)}</strong> total savings</li>
  </ul>
</section>
<section class="filters" aria-label="Search and filter deals">
  <label class="search">Search <input id="q" type="search" value="${escape(state.q || "")}" placeholder="Try &ldquo;headphones&rdquo; or &ldquo;LEGO&rdquo;" autocomplete="off"></label>
  <label>Category <select id="category">${catOptions}</select></label>
  <label>Store <select id="store">${storeOptions}</select></label>
  <label>Discount <select id="minDiscount">${discOptions}</select></label>
  <label>Sort by <select id="sort">${sortOptions}</select></label>
</section>
<p class="count" id="count">${shown.length} of ${deals.length} deals${state.q || state.category || state.store || Number(state.minDiscount || 0) > 0 ? " match" : ""}, sorted by ${(state.sort || "discount") === "discount" ? "biggest discount" : (state.sort === "saved" ? "most dollars saved" : (state.sort === "priceAsc" ? "lowest price" : "highest price"))}.</p>
<div class="grid">${cards}</div>
<section class="method">
  <h2>How the verdict works</h2>
  <p>Each deal carries a verdict band based on its cut off the store's own usual price: <strong>Deep cut</strong> (60% or more off), <strong>Strong deal</strong> (40&ndash;59%), <strong>Solid saving</strong> (25&ndash;39%), <strong>Modest saving</strong> (15&ndash;24%), <strong>Small saving</strong> (under 15%). We did not check a full price history, so a deep cut means a big cut off the store's listed usual price, not a guaranteed all-time low. Prices move fast on Black Friday weekend: always confirm the price in your cart before you pay. Deals run through Cyber Monday, 30 November, unless the store says otherwise.</p>
</section>`;
}

export function dealPage(d) {
  const v = verdict(d);
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <p class="meta">${escape(d.store)} &middot; ${escape(d.category)}</p>
  <h1>${escape(d.title)}</h1>
  <p class="price big"><strong>${usd(d.price)}</strong> <s>${usd(d.was)}</s> <span class="pct">-${percentOff(d)}%</span></p>
  <p class="save big">You save ${usd(saved(d))}</p>
  <p><span class="verdict verdict-${v.tone}">${escape(v.label)}</span></p>
  <p class="why">${escape(v.why)}</p>
  <p class="note">${escape(d.note || "")}</p>
  <dl>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Sale price</dt><dd>${usd(d.price)}</dd>
    <dt>Usual price</dt><dd>${usd(d.was)}</dd>
    <dt>Discount</dt><dd>${percentOff(d)}% off, ${usd(saved(d))} saved</dd>
    <dt>Checked</dt><dd>${day(d.checked)}</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p class="actions"><a class="btn big" href="${escape(d.url)}" rel="noopener">Find it at ${escape(d.store)} &nearr;</a></p>
  <p class="fine">The link opens the store's own page for this item. Prices were checked 28 Nov 2026 and can change or sell out; confirm the price in your cart before you pay.</p>
</article>`;
}

export function missingPage() {
  return `<h1>Not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
