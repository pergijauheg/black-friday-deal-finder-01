// Filtering, sorting and the "is it really a deal" verdict. Pure functions,
// so the list page and the detail page share exactly one set of rules.
//
// The verdict compares the sale price with the store's own usual price as
// shown when the deal was checked. It is honest about its limits: we did not
// check a full price history, so a deep cut means a big cut off the store's
// listed usual price, not a guaranteed all-time low. The bands:
//
//   60% or more off  -> Deep cut
//   40-59% off       -> Strong deal
//   25-39% off       -> Solid saving
//   15-24% off       -> Modest saving
//   under 15% off    -> Small saving
//
// A small saving is still listed when the product itself is the story (a
// console bundle that almost never discounts), and its note says so.

export function percentOff(deal) {
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function saved(deal) {
  return Math.round((deal.was - deal.price) * 100) / 100;
}

export function verdict(deal) {
  const pct = percentOff(deal);
  if (pct >= 60) return { label: "Deep cut", tone: "deep", why: `${pct}% off the store's usual price: the steepest band on this board.` };
  if (pct >= 40) return { label: "Strong deal", tone: "strong", why: `${pct}% off the store's usual price: a big, real cut.` };
  if (pct >= 25) return { label: "Solid saving", tone: "solid", why: `${pct}% off the store's usual price: worth it if you wanted it anyway.` };
  if (pct >= 15) return { label: "Modest saving", tone: "modest", why: `Only ${pct}% off the store's usual price: a fair price, not a blowout.` };
  return { label: "Small saving", tone: "small", why: `Just ${pct}% off: buy it for the product, not the discount.` };
}

export const SORTS = {
  discount: { label: "Biggest discount", run: (a, b) => percentOff(b) - percentOff(a) || saved(b) - saved(a) },
  saved: { label: "Most dollars saved", run: (a, b) => saved(b) - saved(a) || percentOff(b) - percentOff(a) },
  priceAsc: { label: "Lowest price", run: (a, b) => a.price - b.price },
  priceDesc: { label: "Highest price", run: (a, b) => b.price - a.price },
};

export function categories(deals) {
  return [...new Set(deals.map((d) => d.category))].sort();
}

export function stores(deals) {
  return [...new Set(deals.map((d) => d.store))].sort();
}

// state: { q, category, store, minDiscount, sort }
export function applyFilters(deals, state) {
  const q = (state.q || "").trim().toLowerCase();
  const min = Number(state.minDiscount || 0);
  const out = deals.filter((d) => {
    if (q && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    if (state.category && d.category !== state.category) return false;
    if (state.store && d.store !== state.store) return false;
    if (percentOff(d) < min) return false;
    return true;
  });
  const sort = SORTS[state.sort] || SORTS.discount;
  return [...out].sort(sort.run);
}

export function stats(deals) {
  const totalSaved = deals.reduce((sum, d) => sum + saved(d), 0);
  const avgPct = deals.length ? Math.round(deals.reduce((sum, d) => sum + percentOff(d), 0) / deals.length) : 0;
  return {
    count: deals.length,
    stores: stores(deals).length,
    categories: categories(deals).length,
    totalSaved: Math.round(totalSaved),
    avgPct,
  };
}
