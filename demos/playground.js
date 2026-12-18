/*
  Playground: branchevælger, ?demo= i adressen, lazy-load af demoer, overgange,
  pause når demoen ikke ses, og reduceret bevægelse.

  En demo-fil eksporterer:  export default function mount(el, ctx) { ... return api }
    ctx  = { config, reducedMotion, setControls(list), overlay }
    overlay = et lag over scenen, som IKKE er skjult for skærmlæsere (til fx et tastaturstyret håndtag).
    api  = { play(), pause(), resume(), showFinal(), destroy() }   (alle valgfri)
  setControls([{ label, onClick }]) viser rigtige knapper over scenen (tilgængelige).
*/
const V = new URL(import.meta.url).search; // samme ?v= på alle moduler

const { DEMOS, REVIEWS } = await import('./demos.js' + V);

const $ = (id) => document.getElementById(id);
const tabsEl = $('pg-tabs');
const frame = $('pg-frame');
const controlsEl = $('pg-controls');
const overlayEl = $('pg-overlay');
const stage = $('pg-panel');
const effectEl = $('pg-effect');
const descEl = $('pg-desc');
const priceEl = $('pg-price');
const ctaEl = $('pg-cta');

const reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
const available = DEMOS.filter((d) => d.module);
let current = null;   // { slug, api, el }
let token = 0;        // beskytter mod hurtige skift
let inView = true;
let pageVisible = !document.hidden;

/* ---------- vælger ---------- */
const tabs = available.map((d, i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'pg-tab';
  b.id = 'pg-tab-' + d.slug;
  b.setAttribute('role', 'tab');
  b.setAttribute('aria-controls', 'pg-panel');
  b.setAttribute('aria-selected', 'false');
  b.tabIndex = -1;
  b.textContent = d.name;
  b.addEventListener('click', () => select(d.slug, true));
  tabsEl.appendChild(b);
  return b;
});

tabsEl.addEventListener('keydown', (e) => {
  const i = tabs.indexOf(document.activeElement);
  if (i < 0) return;
  let n = null;
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (i + 1) % tabs.length;
  else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (i - 1 + tabs.length) % tabs.length;
  else if (e.key === 'Home') n = 0;
  else if (e.key === 'End') n = tabs.length - 1;
  if (n == null) return;
  e.preventDefault();
  tabs[n].focus();
  select(available[n].slug, true);
});

function markTab(slug) {
  tabs.forEach((t, i) => {
    const on = available[i].slug === slug;
    t.setAttribute('aria-selected', on ? 'true' : 'false');
    t.tabIndex = on ? 0 : -1;
    if (on) t.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: reduceMQ.matches ? 'auto' : 'smooth' });
  });
  stage.setAttribute('aria-labelledby', 'pg-effect');
}

/* ---------- tekst under demoen ---------- */
function setInfo(d) {
  effectEl.textContent = d.name + ': ' + d.effect;
  descEl.textContent = d.description;
  if (d.price) { priceEl.textContent = d.price; priceEl.hidden = false; } else { priceEl.hidden = true; }
  ctaEl.href = 'beregn-pris.html?demo=' + encodeURIComponent(d.slug);
}

/* ---------- knapper over scenen ---------- */
function setControls(list) {
  controlsEl.textContent = '';
  (list || []).forEach((c) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = c.label;
    b.addEventListener('click', c.onClick);
    controlsEl.appendChild(b);
  });
}

/* ---------- skift demo ---------- */
async function select(slug, push) {
  const d = available.find((x) => x.slug === slug) || available[0];
  if (current && current.slug === d.slug) return;
  const my = ++token;

  markTab(d.slug);
  setInfo(d);
  const url = new URL(location.href);
  url.searchParams.set('demo', d.slug);
  if (push) history.pushState({ demo: d.slug }, '', url);
  else history.replaceState({ demo: d.slug }, '', url);

  // ud med den gamle
  const old = current;
  current = null;
  setControls([]);
  overlayEl.textContent = '';
  if (old) {
    old.api.pause && old.api.pause();
    old.el.classList.remove('is-in');
    old.el.classList.add('is-out');
    setTimeout(() => { old.api.destroy && old.api.destroy(); old.el.remove(); }, 300);
  }

  const loading = document.createElement('div');
  loading.className = 'pg-loading';
  loading.textContent = 'Indlæser …';
  frame.appendChild(loading);
  requestAnimationFrame(() => loading.classList.add('show'));

  let mod;
  try {
    [mod] = await Promise.all([import('./' + d.module + V), document.fonts ? document.fonts.ready : null]);
  } catch (err) {
    loading.textContent = 'Demoen kunne ikke indlæses. Prøv igen.';
    return;
  }
  if (my !== token) { loading.remove(); return; }
  loading.remove();

  const el = document.createElement('div');
  el.className = 'pg-demo';
  frame.appendChild(el);
  const reduced = reduceMQ.matches;
  const api = mod.default(el, {
    config: d.config,
    reducedMotion: reduced,
    overlay: overlayEl,
    setControls: (list) => { if (current && current.el === el) setControls(list); else el._pending = list; },
  }) || {};
  current = { slug: d.slug, api, el };
  if (el._pending) setControls(el._pending);

  if (reduced) {
    api.showFinal && api.showFinal();
    const own = el._pending || [];
    setControls([{ label: 'Afspil', onClick: () => { setControls(own); api.play && api.play(); } }]);
  } else {
    api.play && api.play();
  }
  syncRunning();
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('is-in')));
}

/* ---------- pause når demoen ikke ses ---------- */
function syncRunning() {
  if (!current) return;
  const run = inView && pageVisible;
  if (run) current.api.resume && current.api.resume();
  else current.api.pause && current.api.pause();
}
new IntersectionObserver((entries) => {
  inView = entries[0].isIntersecting;
  syncRunning();
}, { threshold: 0.05 }).observe(stage);
document.addEventListener('visibilitychange', () => { pageVisible = !document.hidden; syncRunning(); });

window.addEventListener('popstate', () => {
  const slug = new URLSearchParams(location.search).get('demo');
  select(slug || available[0].slug, false);
});

/* ---------- start ---------- */
const startSlug = new URLSearchParams(location.search).get('demo');
select(startSlug && available.some((d) => d.slug === startSlug) ? startSlug : available[0].slug, false);

/* Anmeldelser hentes først, når de er tæt på skærmen. */
const rvHost = $('pg-reviews');
const rvObs = new IntersectionObserver(async (entries) => {
  if (!entries[0].isIntersecting) return;
  rvObs.disconnect();
  const { default: mountReviews } = await import('./reviews.js' + V);
  mountReviews(rvHost, { ...REVIEWS, reducedMotion: reduceMQ.matches });
}, { rootMargin: '400px' });
rvObs.observe(rvHost);
