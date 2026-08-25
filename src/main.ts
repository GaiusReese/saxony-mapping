import "./styles.css";
import { createSaxonyMap } from "./components/map";
import { DISTRICTS, type DistrictInfo } from "./data/districts";
import {
  formatArea,
  formatNumber,
  populationDensity,
  saxonyTotals,
} from "./lib/format";

const app = document.querySelector<HTMLDivElement>("#app");
if (!app) throw new Error("Missing #app root element");

const totals = saxonyTotals();

app.innerHTML = `
  <header class="app-header">
    <div class="brand">
      <span class="brand-mark" aria-hidden="true"></span>
      <div>
        <h1>Saxony Mapping</h1>
        <p>Interactive atlas of the 13 districts of the Free State of Saxony</p>
      </div>
    </div>
    <dl class="stats">
      <div><dt>Districts</dt><dd>${totals.districts}</dd></div>
      <div><dt>Urban / Rural</dt><dd>${totals.urban} / ${totals.rural}</dd></div>
      <div><dt>Population</dt><dd>${formatNumber(totals.population)}</dd></div>
      <div><dt>Area</dt><dd>${formatArea(totals.areaKm2)}</dd></div>
    </dl>
  </header>
  <main class="layout">
    <aside class="sidebar">
      <div class="sidebar-head">
        <h2>Districts</h2>
        <button id="reset-btn" type="button" class="reset">Reset view</button>
      </div>
      <ul id="district-list" class="district-list"></ul>
    </aside>
    <section class="map-wrap">
      <div id="map" class="map"></div>
      <div id="detail" class="detail" hidden></div>
      <div class="legend">
        <span><i class="swatch urban"></i>Urban district</span>
        <span><i class="swatch rural"></i>Rural district</span>
      </div>
    </section>
  </main>
`;

const listEl = document.querySelector<HTMLUListElement>("#district-list")!;
const detailEl = document.querySelector<HTMLDivElement>("#detail")!;
const resetBtn = document.querySelector<HTMLButtonElement>("#reset-btn")!;

const listItems = new Map<string, HTMLLIElement>();

for (const d of DISTRICTS) {
  const li = document.createElement("li");
  li.className = "district-item";
  li.dataset.rs = d.rs;
  li.innerHTML = `
    <button type="button">
      <span class="kind-dot ${d.kind}"></span>
      <span class="district-name">${d.name}</span>
      <span class="district-pop">${formatNumber(d.population)}</span>
    </button>
  `;
  listItems.set(d.rs, li);
  listEl.appendChild(li);
}

function renderDetail(d: DistrictInfo | null): void {
  if (!d) {
    detailEl.hidden = true;
    detailEl.innerHTML = "";
    return;
  }
  const kindLabel = d.kind === "urban" ? "Kreisfreie Stadt" : "Landkreis";
  detailEl.hidden = false;
  detailEl.innerHTML = `
    <div class="detail-head">
      <span class="kind-badge ${d.kind}">${kindLabel}</span>
      <h3>${d.name}</h3>
    </div>
    <table class="detail-table">
      <tr><th>Seat</th><td>${d.seat}</td></tr>
      <tr><th>Population</th><td>${formatNumber(d.population)}</td></tr>
      <tr><th>Area</th><td>${formatArea(d.areaKm2)}</td></tr>
      <tr><th>Density</th><td>${populationDensity(d)} Einw./km²</td></tr>
      <tr><th>RS code</th><td>${d.rs}</td></tr>
    </table>
  `;
}

function highlightListItem(rs: string | null): void {
  for (const [key, li] of listItems) {
    li.classList.toggle("active", key === rs);
  }
}

async function main(): Promise<void> {
  const mapEl = document.querySelector<HTMLDivElement>("#map")!;
  const handle = await createSaxonyMap(mapEl, (district) => {
    renderDetail(district);
    highlightListItem(district?.rs ?? null);
  });

  for (const [rs, li] of listItems) {
    li.querySelector("button")!.addEventListener("click", () => handle.selectByRs(rs));
  }

  resetBtn.addEventListener("click", () => {
    handle.reset();
    renderDetail(null);
    highlightListItem(null);
  });
}

void main();
