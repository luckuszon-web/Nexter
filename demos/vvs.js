/*
  VVS-demo: vandniveauet stiger, når man scroller. Overfladen bølger (SVG),
  bobler stiger op, og teksten flyder op med vandet. En gummiand vipper på overfladen.

  Genbrug:  mount(el, { config: { kicker, title, text, hint, colors: { tile, grout, water, deep, foam, ink } } })
*/
const CSS = `
.ex-vv{position:absolute;inset:0;overflow:hidden;font-family:var(--font-head,system-ui,sans-serif);user-select:none;-webkit-user-select:none;background-color:var(--vv-tile);background-image:linear-gradient(var(--vv-grout) 2px,transparent 2px),linear-gradient(90deg,var(--vv-grout) 2px,transparent 2px);background-size:72px 72px;background-position:-1px -1px}
.ex-vv .float{position:absolute;left:0;right:0;top:0;display:flex;flex-direction:column;align-items:center;text-align:center;padding:0 24px;will-change:transform}
.ex-vv .kicker{font:700 14px/1 var(--font-body,system-ui,sans-serif);letter-spacing:.2em;color:var(--vv-deep)}
.ex-vv h3{margin:16px 0 0;font-size:clamp(44px,7vw,100px);font-weight:800;letter-spacing:-.04em;line-height:.96;color:var(--vv-ink)}
.ex-vv p{margin:18px 0 0;max-width:32ch;font:400 clamp(16px,1.5vw,20px)/1.5 var(--font-body,system-ui,sans-serif);color:#3d5566}
.ex-vv .water{position:absolute;left:0;right:0;top:0;height:200%;will-change:transform}
.ex-vv .waves{position:absolute;left:0;top:0;width:100%;height:44px;overflow:hidden}
.ex-vv .waves svg{position:absolute;left:0;top:0;width:2400px;height:44px}
.ex-vv .w1{animation:ex-vv-w 7s linear infinite}
.ex-vv .w2{animation:ex-vv-w 11s linear infinite reverse;opacity:.6}
.ex-vv .body{position:absolute;left:0;right:0;top:30px;bottom:0;background:linear-gradient(180deg,var(--vv-water) 0,var(--vv-deep) 60%)}
.ex-vv.paused .w1,.ex-vv.paused .w2,.ex-vv.still .w1,.ex-vv.still .w2{animation-play-state:paused}
@keyframes ex-vv-w{to{transform:translate3d(-1200px,0,0)}}
.ex-vv .bub{position:absolute;left:0;top:0;border-radius:50%;border:2px solid rgba(255,255,255,.75);background:radial-gradient(circle at 32% 30%,rgba(255,255,255,.8) 0 18%,rgba(255,255,255,.08) 40%);opacity:0;will-change:transform,opacity}
.ex-vv .duck{position:absolute;left:0;top:0;width:78px;height:70px;will-change:transform}
.ex-vv .hint{position:absolute;left:50%;bottom:92px;transform:translateX(-50%);padding:12px 22px;border-radius:100px;background:rgba(6,40,70,.72);color:#fff;font:600 15px/1 var(--font-body,system-ui,sans-serif);white-space:nowrap;transition:opacity .5s;z-index:2}
.ex-vv.started .hint{opacity:0}
.ex-vv.narrow .duck{width:56px;height:50px}
`;
function addCSS() {
  if (document.getElementById('ex-vv-css')) return;
  const s = document.createElement('style'); s.id = 'ex-vv-css'; s.textContent = CSS; document.head.appendChild(s);
}
function wavePath(amp, len, phase) {
  let d = `M0 ${22 + amp * Math.sin(phase)}`;
  for (let x = 20; x <= 2400; x += 20) d += ` L${x} ${(22 + amp * Math.sin((x / len) * Math.PI * 2 + phase)).toFixed(1)}`;
  return d + ' L2400 44 L0 44 Z';
}
const DUCK = '<svg viewBox="0 0 78 70"><path d="M8 40 C8 58 26 64 42 64 C62 64 74 54 72 40 C70 30 60 32 52 34 C56 18 46 8 36 9 C24 10 20 22 26 32 C18 30 8 32 8 40Z" fill="#ffd23f"/><path d="M14 18 L4 22 L14 25Z" fill="#ff8c2b" transform="translate(6 -2)"/><circle cx="31" cy="19" r="2.6" fill="#1c1c1c"/><path d="M40 44 C48 50 58 48 62 40" fill="none" stroke="#f2b705" stroke-width="3" stroke-linecap="round"/></svg>';

export default function mount(root, { config = {}, setControls = () => {} } = {}) {
  addCSS();
  const c = Object.assign({ kicker: 'VVS & BLIK', title: 'Vi holder\nvandet styr', text: 'Badeværelser, varme og akut hjælp ved vandskade.', button: 'Ring til os', hint: 'Scroll for at fylde', colors: {} }, config);
  const col = Object.assign({ tile: '#f2f8fb', grout: '#dfeaf1', water: '#3fa6e8', deep: '#0b5aa2', foam: '#bfe4fb', ink: '#0c2a43' }, c.colors);

  const el = document.createElement('div');
  el.className = 'ex-vv';
  el.style.cssText = `--vv-tile:${col.tile};--vv-grout:${col.grout};--vv-water:${col.water};--vv-deep:${col.deep};--vv-ink:${col.ink}`;

  const fl = document.createElement('div'); fl.className = 'float';
  const k = document.createElement('div'); k.className = 'kicker'; k.textContent = c.kicker;
  const h = document.createElement('h3');
  c.title.split('\n').forEach((l, i) => { if (i) h.appendChild(document.createElement('br')); h.appendChild(document.createTextNode(l)); });
  const p = document.createElement('p'); p.textContent = c.text;
  fl.append(k, h, p);

  const water = document.createElement('div'); water.className = 'water';
  water.innerHTML = `<div class="waves"><svg class="w2" viewBox="0 0 2400 44" preserveAspectRatio="none"><path d="${wavePath(8, 300, 1)}" fill="${col.foam}"/></svg><svg class="w1" viewBox="0 0 2400 44" preserveAspectRatio="none"><path d="${wavePath(10, 400, 0)}" fill="${col.water}"/></svg></div><div class="body"></div>`;
  const bubbles = Array.from({ length: 22 }, () => { const d = document.createElement('div'); d.className = 'bub'; return { el: d, alive: false }; });
  const duck = document.createElement('div'); duck.className = 'duck'; duck.innerHTML = DUCK;
  const hint = document.createElement('div'); hint.className = 'hint';
  hint.textContent = c.hint;
  el.append(fl, water, ...bubbles.map((x) => x.el), duck, hint);
  root.appendChild(el);

  let W = 0, H = 0, narrow = false, textH = 0;
  let shown = 0, scrollP = 0, base = 0, autoP = 0, auto = null, manual = 0;
  let running = true, raf = 0, last = 0, still = false, spawnAcc = 0, t0 = performance.now();

  function measure() { W = el.clientWidth; H = el.clientHeight; narrow = W < 720; el.classList.toggle('narrow', narrow); textH = fl.offsetHeight; }
  function readScroll() {
    // 0 hvor scenen står, når siden åbner (eller når den kommer ind fra bunden),
    // 1 når hele scenen er synlig (senest når den når menuen). Så ses det hele uden at scrolle forbi.
    const r = el.getBoundingClientRect(); const vh = window.innerHeight;
    const docTop = r.top + window.scrollY;
    const nav = 80;
    const start = Math.max(vh * 0.6, Math.min(docTop, vh - 120));
    const end = Math.min(start - 150, Math.max(nav, vh - r.height));
    scrollP = Math.max(0, Math.min(1, (start - r.top) / (start - end)));
    if (scrollP < base) base = scrollP;
  }
  const target = () => Math.min(1, Math.max((scrollP - base) / (1 - base || 1), autoP, manual));
  const surfaceAt = (lv) => {
    const lo = H * 0.9;
    const hi = Math.max(H * 0.28, 24 + textH + 18);
    return lo + (hi - lo) * lv;
  };

  function frame(t) {
    raf = 0;
    if (!running) return;
    const dt = Math.min(0.05, last ? (t - last) / 1000 : 0.016); last = t;
    if (auto) { const kk = Math.min(1, (t - auto.t) / 2600); const e = kk < 0.5 ? 2 * kk * kk : 1 - Math.pow(-2 * kk + 2, 2) / 2; autoP = auto.from + (auto.to - auto.from) * e; if (kk >= 1) { manual = auto.to; auto = null; } }
    const tg = target();
    const rising = tg > shown + 0.001;
    shown += (tg - shown) * Math.min(1, dt * 4);
    if (shown > 0.01) el.classList.add('started');
    const s = surfaceAt(shown);
    const time = (t - t0) / 1000;
    const bob = still ? 0 : Math.sin(time * 1.7) * 4;
    water.style.transform = `translate3d(0,${s - 22}px,0)`;
    fl.style.transform = `translate3d(0,${s - textH - 18 + bob}px,0) rotate(${still ? 0 : Math.sin(time * 1.1) * 0.6}deg)`;
    const dx = narrow ? W * 0.78 : W * 0.8;
    duck.style.transform = `translate3d(${dx}px,${s - (narrow ? 34 : 46) + Math.sin(time * 2.2 + 1) * 3}px,0) rotate(${still ? 0 : Math.sin(time * 2.2) * 7}deg)`;

    // bobler: flere når vandet stiger
    if (!still) {
      spawnAcc += dt * (rising ? 22 : 5);
      while (spawnAcc >= 1) {
        spawnAcc -= 1;
        const bb = bubbles.find((x) => !x.alive);
        if (!bb) break;
        bb.alive = true; bb.x = Math.random() * W; bb.y = H + 20; bb.v = 70 + Math.random() * 110; bb.sz = 6 + Math.random() * 14; bb.ph = Math.random() * 6;
        bb.el.style.width = bb.el.style.height = bb.sz + 'px';
      }
    }
    for (const bb of bubbles) {
      if (!bb.alive) continue;
      bb.y -= bb.v * dt;
      if (bb.y < s + 8 || still) { bb.alive = false; bb.el.style.opacity = 0; continue; }
      bb.el.style.opacity = 0.85;
      bb.el.style.transform = `translate3d(${bb.x + Math.sin(time * 3 + bb.ph) * 6}px,${bb.y}px,0)`;
    }
    if (!still || auto || Math.abs(tg - shown) > 0.0005) raf = requestAnimationFrame(frame);
    else last = 0;
  }
  const kick = () => { if (!raf && running) raf = requestAnimationFrame(frame); };
  const onScroll = () => { readScroll(); kick(); };
  window.addEventListener('scroll', onScroll, { passive: true });

  const ro = new ResizeObserver(() => { measure(); readScroll(); kick(); });
  ro.observe(el);
  measure(); readScroll(); base = scrollP;

  function fill() { still = false; auto = { t: performance.now(), from: shown, to: 1 }; kick(); }
  function drain() { readScroll(); base = scrollP; still = false; manual = 0; autoP = 0; auto = { t: performance.now(), from: shown, to: 0 }; el.classList.remove('started'); kick(); }
  setControls([{ label: 'Fyld op', onClick: fill }, { label: 'Tøm', onClick: drain }]);

  let shownFinal = false;
  return {
    play() { const a = shownFinal; shownFinal = false; still = false; el.classList.remove('still'); manual = 0; autoP = 0; auto = null; shown = 0; readScroll(); base = scrollP; el.classList.remove('started'); if (a) setTimeout(fill, 400); kick(); },
    showFinal() { shownFinal = true; still = true; el.classList.add('still'); manual = 1; shown = 1; kick(); },
    pause() { running = false; el.classList.add('paused'); if (raf) cancelAnimationFrame(raf); raf = 0; last = 0; },
    resume() { running = true; el.classList.remove('paused'); readScroll(); kick(); },
    destroy() { this.pause(); ro.disconnect(); window.removeEventListener('scroll', onScroll); el.remove(); },
  };
}
