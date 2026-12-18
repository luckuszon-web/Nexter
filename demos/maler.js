/*
  Maler-demo: siden starter i gråtoner, og mus/finger maler farven frem med penselstrøg.
  "Mal det hele" fuldender med en animation. Alt tegnes på Canvas 2D (ingen billeder).

  Genbrug på en kundeside:
    import mount from './maler.js';
    mount(document.querySelector('#hero'), { config: { title: '...', colors: { ... } }, setControls: () => {} });

  config:
    kicker, title (\n = linjeskift), text, button, hint
    colors     { wall, accent, house, roof, door, text }
    brushSize  Penslens bredde i px (standard 34)
    image      Valgfrit: et billede (URL) der bruges som farvebillede i stedet for den tegnede scene
*/
const CSS = `
.ex-ma{position:absolute;inset:0;overflow:hidden;background:#d9d6d0;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}
.ex-ma canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:crosshair}
.ex-ma .hint{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);padding:12px 22px;border-radius:100px;background:rgba(20,20,24,.72);color:#fff;font:600 15px/1 var(--font-body,system-ui,sans-serif);pointer-events:none;transition:opacity .5s;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);animation:ex-ma-bob 2.4s ease-in-out infinite}
.ex-ma.painted .hint{opacity:0;animation:none}
.ex-ma.paused .hint{animation-play-state:paused}
@keyframes ex-ma-bob{50%{transform:translate(-50%,calc(-50% - 6px))}}
`;
function addCSS() {
  if (document.getElementById('ex-ma-css')) return;
  const s = document.createElement('style');
  s.id = 'ex-ma-css';
  s.textContent = CSS;
  document.head.appendChild(s);
}

/* ---------- tegning af scenen ---------- */
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
  else { ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
}
function wrap(ctx, text, maxW) {
  const words = text.split(' '); const lines = []; let line = '';
  for (const w of words) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
  if (line) lines.push(line);
  return lines;
}
function drawScene(ctx, W, H, c, col) {
  const narrow = W < 720;
  const HEAD = '"Plus Jakarta Sans", system-ui, sans-serif';

  // væg
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#fbe3cf'); g.addColorStop(1, col.wall);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

  // sol
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(narrow ? W - 60 : W * 0.88, narrow ? H * 0.47 : H * 0.18, narrow ? 34 : 54, 0, Math.PI * 2); ctx.fill();

  // græs (tegnes før tekst og hus)
  const groundY = narrow ? H - 84 : H * 0.8;
  ctx.fillStyle = '#8cc084'; ctx.fillRect(0, groundY, W, H - groundY);
  let textBottom = 0;
  // tekst
  const tx = narrow ? 24 : Math.max(48, W * 0.07);
  const maxW = narrow ? W - 48 : W * 0.5;
  let y = narrow ? 44 : H * 0.24;
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = col.accent;
  ctx.font = `700 ${narrow ? 12 : 14}px ${HEAD}`;
  if ('letterSpacing' in ctx) ctx.letterSpacing = '2px';
  ctx.fillText(c.kicker, tx, y);
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
  const ts = narrow ? Math.min(42, W * 0.1) : Math.max(44, Math.min(86, W * 0.054));
  ctx.font = `800 ${ts}px ${HEAD}`;
  ctx.fillStyle = col.text;
  y += ts * 1.15;
  const lines = c.title.split('\n').flatMap((l) => wrap(ctx, l, maxW));
  lines.forEach((l, i) => ctx.fillText(l, tx - ts * 0.03, y + i * ts * 1.0));
  y += (lines.length - 1) * ts + ts * 0.8;
  const ps = narrow ? 16 : 19;
  ctx.font = `400 ${ps}px ${HEAD}`;
  ctx.fillStyle = '#5b4d44';
  wrap(ctx, c.text, Math.min(maxW, 440)).forEach((l, i) => ctx.fillText(l, tx, y + i * ps * 1.5));
  y += ps * 1.5 * wrap(ctx, c.text, Math.min(maxW, 440)).length + 18;
  if (!narrow) {
    ctx.font = `700 16px ${HEAD}`;
    const bwid = ctx.measureText(c.button).width + 64;
    ctx.fillStyle = col.accent; rr(ctx, tx, y, bwid, 54, 27); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillText(c.button, tx + 32, y + 33);
    // farveprøver
    const sy = y + 90;
    [col.house, col.accent, col.door, col.roof].forEach((cc, i) => { ctx.fillStyle = cc; rr(ctx, tx + i * 58, sy, 46, 46, 10); ctx.fill(); });
  }
  textBottom = y;
  // hus
  const base = narrow ? H - 84 : H * 0.8;
  // på mobil skal huset passe ind mellem teksten og bunden
  const bw = narrow ? Math.max(120, Math.min(W * 0.62, 260, (base - textBottom - 24) / 1.04)) : Math.min(W * 0.32, H * 0.62);
  const bh = bw * 0.62;
  const cx = narrow ? W * 0.5 : W * 0.71;
  const x0 = cx - bw / 2, y0 = base - bh;
  ctx.fillStyle = col.roof;
  ctx.fillRect(x0 + bw * 0.7, y0 - bw * 0.36, bw * 0.1, bw * 0.24);
  ctx.beginPath(); ctx.moveTo(x0 - bw * 0.08, y0 + 2); ctx.lineTo(cx, y0 - bw * 0.42); ctx.lineTo(x0 + bw * 1.08, y0 + 2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = col.house; ctx.fillRect(x0, y0, bw, bh);
  ctx.fillStyle = col.door; rr(ctx, cx - bw * 0.09, base - bh * 0.56, bw * 0.18, bh * 0.56, 4); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx + bw * 0.05, base - bh * 0.28, Math.max(2, bw * 0.012), 0, 7); ctx.fill();
  const win = (wx) => {
    const s = bw * 0.19, wy = y0 + bh * 0.2;
    ctx.fillStyle = '#bfe3f2'; ctx.fillRect(wx, wy, s, s);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(3, bw * 0.014);
    ctx.strokeRect(wx, wy, s, s);
    ctx.beginPath(); ctx.moveTo(wx + s / 2, wy); ctx.lineTo(wx + s / 2, wy + s); ctx.moveTo(wx, wy + s / 2); ctx.lineTo(wx + s, wy + s / 2); ctx.stroke();
  };
  win(x0 + bw * 0.1); win(x0 + bw * 0.71);
  ctx.fillStyle = '#3f8f5a';
  [[x0 - bw * 0.06, 0.09], [x0 + bw * 0.04, 0.07], [x0 + bw * 1.02, 0.1], [x0 + bw * 0.92, 0.07]].forEach(([bx, r]) => { ctx.beginPath(); ctx.arc(bx, base - bw * r * 0.6, bw * r, 0, 7); ctx.fill(); });


}

/* ---------- selve demoen ---------- */
export default function mount(root, { config = {}, setControls = () => {} } = {}) {
  addCSS();
  const c = Object.assign({ kicker: 'MALERFIRMA', title: 'Vi giver dit hjem\nnyt liv', text: 'Indvendig og udvendig maling.', button: 'Få et tilbud', hint: 'Mal med fingeren', brushSize: 34, image: null }, config);
  const col = Object.assign({ wall: '#f4c7a1', accent: '#1f6f78', house: '#e85d4a', roof: '#2b3a55', door: '#f2b134', text: '#1b1b1f' }, c.colors);

  const el = document.createElement('div');
  el.className = 'ex-ma';
  const cv = document.createElement('canvas');
  const hint = document.createElement('div');
  hint.className = 'hint';
  hint.textContent = window.matchMedia('(hover: hover) and (pointer: fine)').matches ? 'Mal med musen' : c.hint;
  el.append(cv, hint);
  root.appendChild(el);

  const ctx = cv.getContext('2d');
  const color = document.createElement('canvas'), cctx = color.getContext('2d');
  const gray = document.createElement('canvas'), gctx = gray.getContext('2d');
  const mask = document.createElement('canvas'), mctx = mask.getContext('2d');
  let W = 0, H = 0, dpr = 1, img = null;
  let running = true, raf = 0, queue = [], auto = null, shownFinal = false, full = false;

  if (c.image) { img = new Image(); img.decoding = 'async'; img.onload = () => rebuild(true); img.src = c.image; }

  function renderColor() {
    cctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (img && img.complete && img.naturalWidth) {
      const s = Math.max(W / img.naturalWidth, H / img.naturalHeight);
      const w = img.naturalWidth * s, h = img.naturalHeight * s;
      cctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
    } else drawScene(cctx, W, H, c, col);
  }
  function renderGray() {
    // Hurtig vej: lad grafikkortet lave gråtonerne (Chrome, Firefox, Safari 18+)
    if ('filter' in gctx && typeof gctx.filter === 'string') {
      gctx.setTransform(1, 0, 0, 1, 0, 0);
      gctx.filter = 'grayscale(1) contrast(0.78) brightness(1.12)';
      gctx.drawImage(color, 0, 0);
      gctx.filter = 'none';
      if (gctx.filter === 'none') return;
    }
    const d = cctx.getImageData(0, 0, color.width, color.height);
    const p = d.data;
    for (let i = 0; i < p.length; i += 4) {
      const v = 0.3 * p[i] + 0.59 * p[i + 1] + 0.11 * p[i + 2];
      const gv = v * 0.78 + 46; // lidt lysere og fladere, som umalet
      p[i] = p[i + 1] = p[i + 2] = gv;
    }
    gctx.putImageData(d, 0, 0);
  }
  function composite() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(gray, 0, 0);
    if (full) { ctx.drawImage(color, 0, 0); return; }
    const t = document.createElement('canvas'); t.width = cv.width; t.height = cv.height;
    const tc = t.getContext('2d');
    tc.drawImage(color, 0, 0);
    tc.globalCompositeOperation = 'destination-in';
    tc.drawImage(mask, 0, 0);
    ctx.drawImage(t, 0, 0);
  }
  function rebuild(keepMask) {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const nW = Math.round(r.width), nH = Math.round(r.height), nd = Math.min(window.devicePixelRatio || 1, 2);
    let old = null;
    if (keepMask && mask.width) { old = document.createElement('canvas'); old.width = mask.width; old.height = mask.height; old.getContext('2d').drawImage(mask, 0, 0); }
    W = nW; H = nH; dpr = nd;
    [cv, color, gray, mask].forEach((k) => { k.width = Math.round(W * dpr); k.height = Math.round(H * dpr); });
    mctx.setTransform(1, 0, 0, 1, 0, 0);
    if (old) mctx.drawImage(old, 0, 0, mask.width, mask.height);
    mctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    renderColor(); renderGray(); composite();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /* ---------- pensel ---------- */
  // Hårene i penslen: forskudt på tværs, forskellig tykkelse. Giver strøg med pjusket kant.
  const bristles = Array.from({ length: 16 }, (_, i) => ({ o: (i / 15 - 0.5) + (Math.random() - 0.5) * 0.06, w: 1.6 + Math.random() * 3.2, skip: Math.random() < 0.12 }));
  function stroke(x0, y0, x1, y1, size) {
    const dx = x1 - x0, dy = y1 - y0, dist = Math.hypot(dx, dy);
    const ang = dist ? Math.atan2(dy, dx) : 0;
    const nx = -Math.sin(ang), ny = Math.cos(ang);
    const step = Math.max(2, size * 0.22), n = Math.max(1, Math.ceil(dist / step));
    const path = new Path2D();
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (let s = 0; s <= n; s++) {
      const px = x0 + dx * (s / n), py = y0 + dy * (s / n);
      path.moveTo(px + size * 0.36, py);
      path.ellipse(px, py, size * 0.36, size * 0.36, 0, 0, Math.PI * 2);
      for (const b of bristles) {
        if (b.skip) continue;
        const bx = px + nx * b.o * size, by = py + ny * b.o * size;
        path.moveTo(bx + size * 0.24 * Math.cos(ang), by + size * 0.24 * Math.sin(ang));
        path.ellipse(bx, by, size * 0.24, b.w, ang, 0, Math.PI * 2);
      }
      minX = Math.min(minX, px); minY = Math.min(minY, py); maxX = Math.max(maxX, px); maxY = Math.max(maxY, py);
    }
    const pad = size * 0.7;
    const bx = Math.max(0, minX - pad), by = Math.max(0, minY - pad);
    const bw = Math.min(W, maxX + pad) - bx, bh = Math.min(H, maxY + pad) - by;
    if (bw <= 0 || bh <= 0) return;
    mctx.fillStyle = '#000'; mctx.fill(path);
    ctx.save(); ctx.clip(path);
    ctx.drawImage(color, bx * dpr, by * dpr, bw * dpr, bh * dpr, bx, by, bw, bh);
    ctx.restore();
  }

  function frame(t) {
    raf = 0;
    if (!running) return;
    for (const s of queue) stroke(s[0], s[1], s[2], s[3], s[4]);
    queue = [];
    if (auto) autoStep(t);
    if (auto) raf = requestAnimationFrame(frame);
  }
  const kick = () => { if (!raf && running) raf = requestAnimationFrame(frame); };

  /* ---------- input ---------- */
  let last = null, down = false;
  const pos = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const size = () => c.brushSize * (W < 720 ? 1.15 : 1);
  function add(e) {
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    for (const ev of (evs.length ? evs : [e])) {
      const p = pos(ev);
      if (last) queue.push([last[0], last[1], p[0], p[1], size()]);
      last = p;
    }
    if (!el.classList.contains('painted')) el.classList.add('painted');
    kick();
  }
  const onDown = (e) => { if (auto || full) return; down = true; last = pos(e); cv.setPointerCapture && cv.setPointerCapture(e.pointerId); add(e); };
  const onMove = (e) => { if (auto || full) return; if (down || e.pointerType === 'mouse') add(e); };
  const onUp = () => { down = false; last = null; };
  const onLeave = (e) => { if (e.pointerType === 'mouse') last = null; };
  cv.addEventListener('pointerdown', onDown);
  cv.addEventListener('pointermove', onMove);
  cv.addEventListener('pointerup', onUp);
  cv.addEventListener('pointercancel', onUp);
  cv.addEventListener('pointerleave', onLeave);

  /* ---------- "Mal det hele" ---------- */
  function paintAll() {
    if (full || auto) return;
    el.classList.add('painted');
    const s = Math.max(70, Math.min(W, H) * 0.16);
    const rows = Math.ceil(H / (s * 0.75)) + 1;
    const pts = [];
    for (let i = 0; i < rows; i++) {
      const y = i * s * 0.75;
      const l = -s * 0.3, r = W + s * 0.3;
      if (i % 2) pts.push([r, y], [l, y + s * 0.35]); else pts.push([l, y], [r, y + s * 0.35]);
    }
    let len = 0; const seg = [];
    for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); len += d; }
    auto = { pts, seg, len, s, t0: performance.now(), dur: 1700, done: 0, prev: pts[0] };
    kick();
  }
  function at(a, dist) {
    let d = dist;
    for (let i = 0; i < a.seg.length; i++) {
      if (d <= a.seg[i]) { const k = d / a.seg[i]; const p = a.pts[i], q = a.pts[i + 1]; return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]; }
      d -= a.seg[i];
    }
    return a.pts[a.pts.length - 1];
  }
  function autoStep(t) {
    const a = auto;
    const k = Math.min(1, (t - a.t0) / a.dur);
    const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    const p = at(a, a.len * e);
    stroke(a.prev[0], a.prev[1], p[0], p[1], a.s);
    a.prev = p;
    if (k >= 1) { auto = null; full = true; composite(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  }
  function reset() {
    auto = null; full = false; queue = []; last = null;
    mctx.setTransform(1, 0, 0, 1, 0, 0); mctx.clearRect(0, 0, mask.width, mask.height); mctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    composite(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    el.classList.remove('painted');
  }

  let rt = 0;
  const ro = new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => rebuild(true), W ? 120 : 0); });
  ro.observe(el);
  rebuild(false);
  // sikr at skrifttypen er klar, før teksten tegnes (tegn igen, når den er)
  if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('800 40px "Plus Jakarta Sans"'), document.fonts.load('400 16px "Plus Jakarta Sans"')]).then(() => rebuild(true)).catch(() => {});

  setControls([{ label: 'Mal det hele', onClick: paintAll }, { label: 'Start forfra', onClick: reset }]);

  return {
    play() {
      const wasFinal = shownFinal; shownFinal = false;
      reset();
      if (wasFinal) setTimeout(paintAll, 400);
    },
    showFinal() { shownFinal = true; auto = null; full = true; el.classList.add('painted'); composite(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); },
    pause() { running = false; el.classList.add('paused'); if (raf) cancelAnimationFrame(raf); raf = 0; },
    resume() { running = true; el.classList.remove('paused'); if (queue.length || auto) kick(); },
    destroy() {
      this.pause(); ro.disconnect(); clearTimeout(rt);
      cv.removeEventListener('pointerdown', onDown); cv.removeEventListener('pointermove', onMove);
      cv.removeEventListener('pointerup', onUp); cv.removeEventListener('pointercancel', onUp); cv.removeEventListener('pointerleave', onLeave);
      el.remove();
    },
  };
}
