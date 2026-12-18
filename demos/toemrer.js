/*
  Tømrer-demo: en ru træoverflade høvles væk ved scroll (eller træk med musen),
  og overskriften står frem i det høvlede træ. Små høvlspåner krøller af.
  Træet er SVG-støj (feTurbulence) som CSS-baggrund, ingen billeder.

  Genbrug:  mount(el, { config: { title, text, button, hint, colors: { planed, rough, ink } } })
*/
const CSS = `
.ex-tm{position:absolute;inset:0;overflow:hidden;font-family:var(--font-head,system-ui,sans-serif);user-select:none;-webkit-user-select:none;touch-action:pan-y;cursor:grab}
.ex-tm.dragging{cursor:grabbing}
.ex-tm .planed,.ex-tm .rough{position:absolute;inset:0}
.ex-tm .planed{background-color:var(--tm-planed);background-size:900px 900px;display:flex;flex-direction:column;justify-content:center;padding:0 8vw}
.ex-tm .kicker{font:700 14px/1 var(--font-body,system-ui,sans-serif);letter-spacing:.2em;color:var(--tm-ink);opacity:.75;mix-blend-mode:multiply}
.ex-tm h3{margin:18px 0 0;font-size:clamp(48px,8.4vw,128px);font-weight:800;letter-spacing:-.04em;line-height:.95;color:var(--tm-ink);mix-blend-mode:multiply;text-shadow:0 1px 0 rgba(255,236,205,.55)}
.ex-tm p{margin:22px 0 0;max-width:34ch;font:400 clamp(16px,1.5vw,20px)/1.55 var(--font-body,system-ui,sans-serif);color:var(--tm-ink);mix-blend-mode:multiply}
.ex-tm .btn{align-self:flex-start;margin-top:30px;padding:17px 36px;border-radius:100px;background:var(--tm-ink);color:#fbead2;font:700 16px/1 var(--font-body,system-ui,sans-serif)}
.ex-tm .cut{position:absolute;inset:0;overflow:hidden;will-change:transform}
.ex-tm .rough{background-color:var(--tm-rough);will-change:transform}
.ex-tm .edge{position:absolute;left:0;right:0;top:0;height:14px;background:linear-gradient(180deg,#f6dfba 0,#d4ad7c 40%,rgba(60,35,15,.55) 100%);box-shadow:0 -10px 18px rgba(60,35,15,.25)}
.ex-tm .hint{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);padding:12px 22px;border-radius:100px;background:rgba(30,18,8,.72);color:#fbead2;font:600 15px/1 var(--font-body,system-ui,sans-serif);white-space:nowrap}
.ex-tm .plane{position:absolute;left:0;top:0;width:150px;height:66px;will-change:transform;filter:drop-shadow(0 10px 10px rgba(40,22,8,.35));pointer-events:none}
.ex-tm .sh{position:absolute;left:0;top:0;width:34px;height:34px;opacity:0;will-change:transform,opacity;pointer-events:none}
.ex-tm.narrow .planed{padding:0 24px;justify-content:flex-start;padding-top:12vh}
.ex-tm.narrow .plane{width:110px;height:48px}
`;
function addCSS() {
  if (document.getElementById('ex-tm-css')) return;
  const s = document.createElement('style'); s.id = 'ex-tm-css'; s.textContent = CSS; document.head.appendChild(s);
}
// Træårer: vandret strakt støj farvet brun, lagt over en grundfarve
const grain = (fx, fy, seed, r, g, b, a, k) => 'url("data:image/svg+xml,' + encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='900' height='900'><filter id='f' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='${fx} ${fy}' numOctaves='4' seed='${seed}' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 ${r}  0 0 0 0 ${g}  0 0 0 0 ${b}  ${k} 0 0 0 ${a}'/></filter><rect width='100%' height='100%' filter='url(#f)'/></svg>`) + '")';
const PLANE = '<svg viewBox="0 0 160 70"><rect x="6" y="52" width="148" height="9" rx="3" fill="#8e979f"/><rect x="12" y="30" width="138" height="26" rx="8" fill="#5e3f22"/><rect x="72" y="8" width="13" height="44" rx="3" fill="#c7ced4" transform="rotate(18 78 30)"/><path d="M108 32 C110 6 140 4 142 28 L133 32 C131 16 120 17 119 32Z" fill="#8a5a2e"/><circle cx="32" cy="26" r="11" fill="#8a5a2e"/></svg>';
const CURL = (c) => `<svg viewBox="0 0 34 34"><path d="M4 26 C2 14 12 4 22 7 C31 10 30 22 21 23 C14 24 13 15 19 15" fill="none" stroke="${c}" stroke-width="3.2" stroke-linecap="round"/></svg>`;

export default function mount(root, { config = {}, setControls = () => {} } = {}) {
  addCSS();
  const c = Object.assign({ kicker: 'TØMRER & SNEDKER', title: 'Bygget til\nat holde', text: 'Køkkener, gulve og tilbygninger. Lavet i hånden.', button: 'Få et tilbud', hint: 'Scroll for at høvle', colors: {} }, config);
  const col = Object.assign({ planed: '#ecc995', rough: '#8b6744', ink: '#4a2a10', shaving: '#e2b67c' }, c.colors);

  const el = document.createElement('div');
  el.className = 'ex-tm';
  el.style.cssText = `--tm-planed:${col.planed};--tm-rough:${col.rough};--tm-ink:${col.ink}`;

  const planed = document.createElement('div');
  planed.className = 'planed';
  planed.style.backgroundImage = grain(0.0035, 0.11, 7, 0.42, 0.24, 0.09, -0.62, 1.55);
  const k = document.createElement('div'); k.className = 'kicker'; k.textContent = c.kicker;
  const h = document.createElement('h3');
  c.title.split('\n').forEach((l, i) => { if (i) h.appendChild(document.createElement('br')); h.appendChild(document.createTextNode(l)); });
  const p = document.createElement('p'); p.textContent = c.text;
  const b = document.createElement('div'); b.className = 'btn'; b.textContent = c.button;
  planed.append(k, h, p, b);

  const cut = document.createElement('div'); cut.className = 'cut';
  const rough = document.createElement('div'); rough.className = 'rough';
  rough.style.backgroundSize = 'auto, 100% 100%, 100% 100%, 700px 700px';
  rough.style.backgroundImage = 'repeating-linear-gradient(90deg,rgba(0,0,0,.07) 0 2px,transparent 2px 23px),radial-gradient(60% 40% at 30% 30%,rgba(120,120,110,.35),transparent),radial-gradient(50% 50% at 80% 70%,rgba(60,40,20,.35),transparent),' + grain(0.006, 0.07, 3, 0.2, 0.12, 0.05, -0.45, 1.7);
  const hint = document.createElement('div'); hint.className = 'hint';
  hint.textContent = window.matchMedia('(hover: hover) and (pointer: fine)').matches ? 'Scroll eller træk for at høvle' : c.hint;
  rough.appendChild(hint);
  const edge = document.createElement('div'); edge.className = 'edge';
  cut.append(rough, edge);

  const plane = document.createElement('div'); plane.className = 'plane'; plane.innerHTML = PLANE;
  const shavings = Array.from({ length: 26 }, () => { const s = document.createElement('div'); s.className = 'sh'; s.innerHTML = CURL(col.shaving); el.appendChild(s); return { el: s, life: 0 }; });
  el.prepend(planed, cut);
  el.appendChild(plane);
  root.appendChild(el);

  /* ---------- fremdrift ---------- */
  let W = 0, H = 0, narrow = false;
  let shown = 0, scrollP = 0, base = 0, dragP = 0, autoP = 0, auto = null;
  let running = true, raf = 0, last = 0, still = false;

  function measure() { W = el.clientWidth; H = el.clientHeight; narrow = W < 720; el.classList.toggle('narrow', narrow); }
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
  const target = () => Math.min(1.03, Math.max((scrollP - base) / (1 - base || 1), dragP, autoP));

  function spawn(n, x, y) {
    for (const s of shavings) {
      if (n <= 0) break;
      if (s.life > 0) continue;
      s.life = 1; s.x = x + (Math.random() - 0.5) * 30; s.y = y - 10;
      s.vx = (Math.random() - 0.3) * 160; s.vy = -120 - Math.random() * 160;
      s.r = Math.random() * 360; s.vr = (Math.random() - 0.5) * 720; s.sc = 0.6 + Math.random() * 0.8;
      n--;
    }
  }
  function render(dt) {
    const y = shown * H;
    cut.style.transform = `translate3d(0,${y}px,0)`;
    rough.style.transform = `translate3d(0,${-y}px,0)`;
    const pw = narrow ? 110 : 150;
    const tri = (t) => Math.abs(((t % 1) + 1) % 1 * 2 - 1);
    const px = (W - pw) * (1 - tri(shown * (narrow ? 3 : 4)));
    plane.style.transform = `translate3d(${px}px,${y - (narrow ? 40 : 54)}px,0)`;
    plane.style.opacity = shown > 0.995 ? 0 : 1;
    let alive = false;
    for (const s of shavings) {
      if (s.life <= 0) continue;
      alive = true;
      s.life -= dt / 1.3; s.vy += 520 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.r += s.vr * dt;
      s.el.style.opacity = Math.max(0, Math.min(1, s.life * 2));
      s.el.style.transform = `translate3d(${s.x}px,${s.y}px,0) rotate(${s.r}deg) scale(${s.sc})`;
      if (s.life <= 0) s.el.style.opacity = 0;
    }
    return { px: px + pw * 0.5, y, alive };
  }
  function frame(t) {
    raf = 0;
    if (!running) return;
    const dt = Math.min(0.05, last ? (t - last) / 1000 : 0.016); last = t;
    if (auto) { const k = Math.min(1, (t - auto) / 2300); autoP = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; autoP *= 1.03; if (k >= 1) auto = null; }
    const tg = target();
    const prev = shown;
    shown += (tg - shown) * Math.min(1, dt * 9);
    if (Math.abs(tg - shown) < 0.0004) shown = tg;
    const r = render(dt);
    const dp = shown - prev;
    if (dp > 0 && shown < 1 && !still) spawn(Math.min(4, Math.ceil(dp * H / 14)), r.px, r.y);
    if (auto || Math.abs(tg - shown) > 0.0004 || r.alive) raf = requestAnimationFrame(frame);
    else last = 0;
  }
  const kick = () => { if (!raf && running) raf = requestAnimationFrame(frame); };

  const onScroll = () => { readScroll(); kick(); };
  window.addEventListener('scroll', onScroll, { passive: true });

  // træk med musen (på touch scroller man bare siden)
  let dragY = null, dragStart = 0;
  const onDown = (e) => { if (e.pointerType !== 'mouse') return; dragY = e.clientY; dragStart = Math.max(dragP, shown); el.classList.add('dragging'); el.setPointerCapture(e.pointerId); };
  const onMove = (e) => { if (dragY == null) return; dragP = Math.max(0, Math.min(1.03, dragStart + (e.clientY - dragY) / (H * 0.7))); kick(); };
  const onUp = () => { dragY = null; el.classList.remove('dragging'); };
  el.addEventListener('pointerdown', onDown); el.addEventListener('pointermove', onMove);
  el.addEventListener('pointerup', onUp); el.addEventListener('pointercancel', onUp);

  const ro = new ResizeObserver(() => { measure(); readScroll(); render(0); });
  ro.observe(el);
  measure(); readScroll(); base = scrollP; render(0);

  function reset() { readScroll(); base = scrollP; dragP = 0; autoP = 0; auto = null; shown = 0; still = false; render(0); kick(); }
  function planeAll() { auto = performance.now(); still = false; kick(); }
  setControls([{ label: 'Høvl det hele', onClick: planeAll }, { label: 'Start forfra', onClick: reset }]);

  let shownFinal = false;
  return {
    play() { const a = shownFinal; shownFinal = false; reset(); if (a) setTimeout(planeAll, 400); },
    showFinal() { shownFinal = true; still = true; autoP = 1.03; shown = 1.03; render(0); },
    pause() { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; last = 0; },
    resume() { running = true; readScroll(); kick(); },
    destroy() {
      this.pause(); ro.disconnect(); window.removeEventListener('scroll', onScroll);
      el.removeEventListener('pointerdown', onDown); el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp); el.removeEventListener('pointercancel', onUp);
      el.remove();
    },
  };
}
