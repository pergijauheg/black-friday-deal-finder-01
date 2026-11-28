// Routing and wiring: hash routes, filter state in the URL, and rendering.
//
//   #/                                   the list, filters in the query
//   #/?q=headphones&category=Audio&store=Amazon&min=50&sort=saved
//   #/deal/<id>                          one deal
//
// Keeping the filters in the hash means a filtered view is a real, shareable
// address, and the list re-renders from it on every hash change.
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals } from "./data.js";
import { applyFilters } from "./filters.js";
import { listPage, dealPage, missingPage, dealCard } from "./views.js";

const app = document.getElementById("app");

function readState() {
  const raw = location.hash.replace(/^#\/\??/, "");
  const params = new URLSearchParams(raw);
  return {
    q: params.get("q") || "",
    category: params.get("category") || "",
    store: params.get("store") || "",
    minDiscount: params.get("min") || "0",
    sort: params.get("sort") || "discount",
  };
}

function writeState(state) {
  const params = new URLSearchParams();
  if (state.q) params.set("q", state.q);
  if (state.category) params.set("category", state.category);
  if (state.store) params.set("store", state.store);
  if (Number(state.minDiscount || 0) > 0) params.set("min", state.minDiscount);
  if (state.sort && state.sort !== "discount") params.set("sort", state.sort);
  const query = params.toString();
  const next = "#/" + (query ? "?" + query : "");
  if (location.hash !== next) location.hash = next;
}

function renderList(state) {
  const shown = applyFilters(deals, state);
  app.innerHTML = listPage(deals, shown, state);
  const q = app.querySelector("#q");
  const grid = app.querySelector(".grid");
  const count = app.querySelector("#count");
  let timer = 0;
  q.addEventListener("input", () => {
    // Live filtering without a reload, so the cursor stays in the box.
    state.q = q.value;
    const live = applyFilters(deals, state);
    grid.innerHTML = live.length
      ? live.map(dealCard).join("")
      : `<p class="empty">No deal matches those filters. <a href="#/">Clear everything</a> and start again.</p>`;
    count.textContent = `${live.length} of ${deals.length} deals match.`;
    clearTimeout(timer);
    timer = setTimeout(() => writeState(state), 400);
  });
  for (const id of ["category", "store", "minDiscount", "sort"]) {
    app.querySelector(`#${id}`).addEventListener("change", (event) => {
      state[id] = event.target.value;
      writeState(state);
    });
  }
}

function render() {
  window.__shotReady = false;
  const dealMatch = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (dealMatch) {
    const found = deals.find((d) => d.id === decodeURIComponent(dealMatch[1]));
    document.title = `${found ? found.title : "Not found"} | BargainHound`;
    app.innerHTML = found ? dealPage(found) : missingPage();
  } else {
    document.title = "BargainHound: Black Friday Deal Finder";
    renderList(readState());
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
