/*
 * Our Clients: global client map + full logo wall (WordPress: page-our-clients.php,
 * clients = CPT "client" with logo + region). Data: src/site/clients-official.json,
 * imported from academy.sherdil.org/our-clients/ (region tags are the official ones).
 */
import fs from 'node:fs';
import { esc, ico } from './lib.mjs';

export const CLIENT_LIST = JSON.parse(fs.readFileSync(new URL('./clients-official.json', import.meta.url), 'utf8'));

/* Map pin positions (% of the dotted map), from tools/site/make_map.cjs. South Asia sits on the Karachi HQ. */
export const REGIONS = [
  { key: 'south-asia', name: 'South Asia', note: 'Head office, Karachi', pin: [67.69, 50.72], flag: 'PK' },
  { key: 'mena', name: 'Middle East & North Africa', short: 'MENA', note: 'KSA, UAE, Bahrain & more', pin: [61.3, 50.2], flag: 'ME' },
  { key: 'europe', name: 'Europe', note: 'Corporate clients', pin: [50.77, 33.4], flag: 'EU' },
  { key: 'north-america', name: 'North America', note: 'USA & Canada', pin: [21.15, 39.59], flag: 'NA' },
].map((r) => ({ ...r, clients: CLIENT_LIST.filter((c) => c.region === r.key) }));

const tile = (L, c, cls = '') => `<li class="ctile ${cls}" data-cat="${c.region}" title="${esc(c.name)}"><img src="${L.u(c.file)}" alt="${esc(c.name)} logo" width="${c.w}" height="${c.h}" loading="lazy" decoding="async"><span>${esc(c.name)}</span></li>`;

/* curved route from the HQ to a region pin, in map units (viewBox 130 x 70) */
const route = (r) => {
  const [hx, hy] = [67.69 * 1.3, 50.72 * 0.7], [x, y] = [r.pin[0] * 1.3, r.pin[1] * 0.7];
  const mx = (hx + x) / 2, my = Math.min(hy, y) - Math.abs(hx - x) * 0.28;
  return `M${hx.toFixed(1)} ${hy.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
};

export function clientMap(L) {
  const total = CLIENT_LIST.length;
  return `
  <section class="cmap" id="client-map" aria-labelledby="cmap-title">
    <div class="cmap__bg" aria-hidden="true"></div>
    <div class="shell">
      <div class="head head--center reveal">
        <span class="eyebrow eyebrow--dark">${ico('i-globe')}Clients worldwide</span>
        <h2 id="cmap-title">Trusted by <span class="hl">${total} Companies</span> Across 4 Regions</h2>
        <p>From Karachi to Riyadh, Europe and North America. Tap a region on the map to see the teams we have trained there.</p>
      </div>
      <ul class="cmap__counts reveal">
        <li><button class="is-on" type="button" data-region="all"><b>${total}</b><small>All companies</small></button></li>
        ${REGIONS.map((r) => `<li><button type="button" data-region="${r.key}"><b>${r.clients.length}</b><small>${esc(r.short || r.name)}</small></button></li>`).join('')}
      </ul>
      <div class="cmap__stage">
        <div class="cmap__map reveal">
          <img class="cmap__dots" src="${L.u('assets/v13/clients/world-dots.svg')}" alt="" width="1300" height="700" loading="lazy">
          <svg class="cmap__routes" viewBox="0 0 130 70" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
            <defs><linearGradient id="cmapLine" x1="0" x2="1"><stop offset="0" stop-color="#4fb3f0" stop-opacity=".1"/><stop offset=".5" stop-color="#4fb3f0"/><stop offset="1" stop-color="#ffb020"/></linearGradient></defs>
            ${REGIONS.filter((r) => r.key !== 'south-asia').map((r) => `<path class="cmap__route" data-route="${r.key}" d="${route(r)}"/><circle class="cmap__packet" r=".55"><animateMotion dur="${3 + r.clients.length % 3}s" repeatCount="indefinite" path="${route(r)}"/></circle>`).join('')}
          </svg>
          ${REGIONS.map((r) => `
          <button class="cmap__pin${r.key === 'south-asia' ? ' cmap__pin--hq' : ''}" type="button" data-region="${r.key}" style="left:${r.pin[0]}%;top:${r.pin[1]}%" aria-label="${esc(r.name)}: ${r.clients.length} clients">
            <span class="cmap__dot"><i></i><i></i></span>
            <span class="cmap__label"><b>${r.clients.length}</b><span>${esc(r.short || r.name)}${r.key === 'south-asia' ? '<em>HQ Karachi</em>' : ''}</span></span>
          </button>`).join('')}
        </div>

      </div>
      <p class="cmap__status" aria-live="polite" data-cmap-status>Showing all ${total} companies</p>
      <ul class="cwall cmap__grid" id="client-wall">${REGIONS.map((r) => r.clients.map((c) => tile(L, c)).join('')).join('')}</ul>
    </div>
  </section>`;
}

export function logoWall(L) {
  const tabs = [['all', `All regions · ${CLIENT_LIST.length}`], ...REGIONS.map((r) => [r.key, `${r.short || r.name} · ${r.clients.length}`])];
  return `
      <div class="head head--center reveal">
        <span class="eyebrow">${ico('i-building')}Every client</span>
        <h2>Our <span class="hl">Client Wall</span></h2>
        <p>All ${CLIENT_LIST.length} companies, grouped by region as on our official client list.</p>
      </div>
      <div class="filters cwall__tabs" role="tablist" aria-label="Filter clients by region">${tabs.map(([k, t], i) => `<button${i === 0 ? ' class="is-on"' : ''} data-filter="${k}" role="tab" aria-selected="${i === 0}">${esc(t)}</button>`).join('')}</div>
      <ul class="cwall" id="client-wall">${REGIONS.map((r) => r.clients.map((c) => tile(L, c, 'fitem')).join('')).join('')}</ul>`;
}

/* a compact strip for other pages (About) */
export const clientStrip = (L, n = 18) => {
  const pick = REGIONS.flatMap((r) => r.clients.slice(0, Math.ceil(n / 4))).slice(0, n);
  return `<ul class="cwall cwall--strip">${pick.map((c) => tile(L, c)).join('')}</ul>`;
};
