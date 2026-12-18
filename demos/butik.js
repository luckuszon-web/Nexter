/*
  Butik-demo: produktkort, der vipper i 3D efter musen og trækkes magnetisk mod den.
  På mobil bruges gyroskopet, hvis det er tilladt (iOS kræver et tryk på "Brug bevægelse"),
  ellers giver et tryk på kortet en lille animation.

  Genbrug:  mount(el, { config: { kicker, title, items: [{ name, price, bg, icon }], colors }, setControls })
  icon:     'mug' | 'candle' | 'plant' | en URL til et produktbillede
*/
const CSS = `
.ex-bt{position:absolute;inset:0;overflow:hidden;background:var(--bt-bg);font-family:var(--font-head,system-ui,sans-serif);user-select:none;-webkit-user-select:none;color:var(--bt-ink);display:flex;flex-direction:column;align-items:center;justify-content:center;padding-bottom:40px}
.ex-bt .kicker{font:700 14px/1 var(--font-body,system-ui,sans-serif);letter-spacing:.2em;color:var(--bt-accent)}
.ex-bt h3{margin:14px 0 0;font-size:clamp(36px,4.6vw,64px);font-weight:800;letter-spacing:-.03em;line-height:1;text-align:center}
.ex-bt .row{display:flex;gap:clamp(18px,3vw,40px);margin-top:clamp(28px,5vh,56px);padding:20px}
.ex-bt .pc{width:clamp(220px,20vw,280px);perspective:900px;flex:none}
.ex-bt .tilt{position:relative;border-radius:22px;background:#fff;box-shadow:0 30px 50px -28px rgba(40,30,20,.45);transform-style:preserve-3d;will-change:transform;overflow:hidden}
.ex-bt .img{height:clamp(190px,24vh,260px);display:grid;place-items:center}
.ex-bt .img svg,.ex-bt .img img{width:58%;height:auto;max-height:85%;object-fit:contain;transform:translateZ(40px)}
.ex-bt .meta{padding:16px 20px 20px;display:flex;align-items:center;justify-content:space-between;gap:10px}
.ex-bt .meta b{font-size:17px;font-weight:800;letter-spacing:-.01em}
.ex-bt .meta span{display:block;margin-top:4px;font:500 15px/1 var(--font-body,system-ui,sans-serif);color:#6b6058}
.ex-bt .add{flex:none;width:44px;height:44px;border-radius:50%;background:var(--bt-ink);color:#fff;display:grid;place-items:center;font:700 22px/1 var(--font-body,system-ui,sans-serif)}
.ex-bt .glare{position:absolute;left:0;top:0;width:200%;height:200%;margin:-50% 0 0 -50%;background:radial-gradient(circle at center,rgba(255,255,255,.55),rgba(255,255,255,0) 40%);opacity:0;pointer-events:none;will-change:transform,opacity;mix-blend-mode:soft-light}
.ex-bt .pop{animation:ex-bt-pop .7s cubic-bezier(.3,1.5,.5,1)}
@keyframes ex-bt-pop{0%{transform:none}35%{transform:translateY(-14px) rotate(-3deg) scale(1.04)}100%{transform:none}}
.ex-bt.narrow{justify-content:flex-start;padding-top:28px}
.ex-bt.narrow h3{font-size:clamp(30px,8.6vw,40px)}
.ex-bt.narrow .row{width:100%;overflow-x:auto;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch;scrollbar-width:none;padding:22px 20% 20px;gap:16px;margin-top:8px}
.ex-bt.narrow .row::-webkit-scrollbar{display:none}
.ex-bt.narrow .pc{width:60vw;max-width:250px;scroll-snap-align:center}
.ex-bt.narrow .img{height:min(30vh,210px)}
`;
function addCSS() {
  if (document.getElementById('ex-bt-css')) return;
  const s = document.createElement('style'); s.id = 'ex-bt-css'; s.textContent = CSS; document.head.appendChild(s);
}
const ICONS = {
  mug: '<svg viewBox="0 0 120 120"><path d="M84 46 C104 44 106 78 82 80" fill="none" stroke="#c4572e" stroke-width="9"/><path d="M24 34 L88 34 L84 96 C83 102 78 106 72 106 L40 106 C34 106 29 102 28 96Z" fill="#e0703f"/><ellipse cx="56" cy="34" rx="32" ry="7" fill="#f3a27a"/><path d="M30 60 L86 60" stroke="#f6c2a6" stroke-width="5"/></svg>',
  candle: '<svg viewBox="0 0 120 120"><path d="M60 10 C70 24 68 34 60 38 C52 34 50 24 60 10Z" fill="#ffb340"/><path d="M60 20 C64 27 63 32 60 34 C57 32 56 27 60 20Z" fill="#fff2c4"/><rect x="58" y="36" width="4" height="10" fill="#3b3b3b"/><rect x="32" y="46" width="56" height="62" rx="10" fill="#eef0e6"/><rect x="32" y="66" width="56" height="18" fill="#9bb38a"/></svg>',
  plant: '<svg viewBox="0 0 120 120"><path d="M60 64 C40 60 26 44 28 24 C46 26 58 40 60 64Z" fill="#4f8a4b"/><path d="M60 64 C80 58 94 42 92 22 C74 24 62 40 60 64Z" fill="#6aa864"/><path d="M60 66 C58 44 62 26 72 12 C78 30 72 50 60 66Z" fill="#3f7a3c"/><path d="M34 66 L86 66 L80 108 L40 108Z" fill="#d9a28a"/><rect x="30" y="62" width="60" height="10" rx="4" fill="#c98b72"/></svg>',
};

export default function mount(root, { config = {}, setControls = () => {} } = {}) {
  addCSS();
  const c = Object.assign({
    kicker: 'NYT I BUTIKKEN', title: 'Ting, du får lyst til at røre ved',
    items: [
      { name: 'Keramikkrus', price: '149 kr.', bg: '#f7dccb', icon: 'mug' },
      { name: 'Duftlys', price: '89 kr.', bg: '#e1e9d6', icon: 'candle' },
      { name: 'Krukke med plante', price: '219 kr.', bg: '#dbe4f1', icon: 'plant' },
    ],
    colors: {},
  }, config);
  const col = Object.assign({ bg: '#f4eee6', ink: '#1d1a17', accent: '#b4532a' }, c.colors);

  const el = document.createElement('div');
  el.className = 'ex-bt';
  el.style.cssText = `--bt-bg:${col.bg};--bt-ink:${col.ink};--bt-accent:${col.accent}`;
  const k = document.createElement('div'); k.className = 'kicker'; k.textContent = c.kicker;
  const h = document.createElement('h3'); h.textContent = c.title;
  const row = document.createElement('div'); row.className = 'row';
  const cards = c.items.map((it) => {
    const pc = document.createElement('div'); pc.className = 'pc';
    const tilt = document.createElement('div'); tilt.className = 'tilt';
    const img = document.createElement('div'); img.className = 'img'; img.style.background = it.bg;
    if (ICONS[it.icon]) img.innerHTML = ICONS[it.icon];
    else { const im = new Image(); im.alt = ''; im.src = it.icon; img.appendChild(im); }
    const meta = document.createElement('div'); meta.className = 'meta';
    const nm = document.createElement('div'); const b = document.createElement('b'); b.textContent = it.name; const pr = document.createElement('span'); pr.textContent = it.price; nm.append(b, pr);
    const add = document.createElement('div'); add.className = 'add'; add.textContent = '+';
    meta.append(nm, add);
    const glare = document.createElement('div'); glare.className = 'glare';
    tilt.append(img, meta, glare); pc.appendChild(tilt); row.appendChild(pc);
    return { pc, tilt, glare, rx: 0, ry: 0, tx: 0, ty: 0, gx: 0, gy: 0, go: 0, t: { rx: 0, ry: 0, tx: 0, ty: 0, gx: 0, gy: 0, go: 0 } };
  });
  el.append(k, h, row);
  root.appendChild(el);

  let running = true, raf = 0, mouse = null, gyro = null, gyro0 = null, intro = null, still = false;

  function targets(t) {
    for (const cd of cards) {
      const T = cd.t;
      T.rx = T.ry = T.tx = T.ty = T.go = 0;
      if (mouse) {
        const r = cd.pc.getBoundingClientRect();
        const dx = mouse.x - (r.left + r.width / 2), dy = mouse.y - (r.top + r.height / 2);
        const nx = dx / (r.width / 2), ny = dy / (r.height / 2);
        const near = Math.max(0, 1 - Math.hypot(nx, ny) / 2.2);
        if (near > 0) {
          const cx = Math.max(-1, Math.min(1, nx)), cy = Math.max(-1, Math.min(1, ny));
          T.ry = cx * 14 * near * 1.4; T.rx = -cy * 14 * near * 1.4;
          T.tx = Math.max(-16, Math.min(16, dx * 0.08)) * near; T.ty = Math.max(-16, Math.min(16, dy * 0.08)) * near;
          T.gx = cx * 50; T.gy = cy * 50; T.go = near;
        }
      } else if (gyro) {
        if (!gyro0) gyro0 = { b: gyro.b };
        const gx = Math.max(-1, Math.min(1, gyro.g / 28)), gy = Math.max(-1, Math.min(1, (gyro.b - gyro0.b) / 28));
        T.ry = gx * 16; T.rx = -gy * 16; T.tx = gx * 10; T.ty = gy * 10; T.gx = gx * 50; T.gy = gy * 50; T.go = 0.8;
      }
    }
    if (intro) {
      const kk = (t - intro) / 1600;
      if (kk >= 1) intro = null;
      else cards.forEach((cd, i) => { const ph = Math.max(0, Math.min(1, kk * 1.6 - i * 0.25)); const s = Math.sin(ph * Math.PI); cd.t.ry += s * 16; cd.t.rx += s * -6; cd.t.go = Math.max(cd.t.go, s * 0.8); cd.t.gx += s * 40; });
    }
  }
  function frame(t) {
    raf = 0;
    if (!running) return;
    targets(t);
    let moving = !!intro;
    for (const cd of cards) {
      for (const key of ['rx', 'ry', 'tx', 'ty', 'gx', 'gy', 'go']) {
        const d = cd.t[key] - cd[key];
        cd[key] += d * 0.14;
        if (Math.abs(d) > 0.01) moving = true;
      }
      cd.tilt.style.transform = `translate3d(${cd.tx}px,${cd.ty}px,0) rotateX(${cd.rx}deg) rotateY(${cd.ry}deg)`;
      cd.glare.style.transform = `translate3d(${cd.gx}%,${cd.gy}%,0)`;
      cd.glare.style.opacity = cd.go;
    }
    if (moving || gyro) raf = requestAnimationFrame(frame);
  }
  const kick = () => { if (!raf && running && !still) raf = requestAnimationFrame(frame); };

  const onMove = (e) => { if (e.pointerType !== 'mouse') return; mouse = { x: e.clientX, y: e.clientY }; kick(); };
  const onLeave = (e) => { if (e.pointerType !== 'mouse') return; mouse = null; kick(); };
  const onTap = (e) => {
    if (e.pointerType === 'mouse') return;
    const pc = e.target.closest('.pc'); if (!pc) return;
    pc.classList.remove('pop'); void pc.offsetWidth; pc.classList.add('pop');
  };
  el.addEventListener('pointermove', onMove);
  el.addEventListener('pointerleave', onLeave);
  el.addEventListener('pointerup', onTap);

  // gyroskop (telefon/tablet)
  const onOrient = (e) => { if (e.gamma == null) return; gyro = { g: e.gamma, b: e.beta }; kick(); };
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  const DOE = window.DeviceOrientationEvent;
  let listening = false;
  const listen = () => { if (!listening) { window.addEventListener('deviceorientation', onOrient); listening = true; } };
  if (coarse && DOE) {
    if (typeof DOE.requestPermission === 'function') {
      // iOS: kræver et tryk
      setControls([{ label: 'Brug bevægelse', onClick: () => { DOE.requestPermission().then((s) => { if (s === 'granted') { listen(); setControls([]); } }).catch(() => {}); } }]);
    } else listen();
  }

  const ro = new ResizeObserver(() => el.classList.toggle('narrow', el.clientWidth < 720));
  ro.observe(el);
  el.classList.toggle('narrow', el.clientWidth < 720);

  return {
    play() { still = false; intro = performance.now(); kick(); },
    showFinal() {
      still = true; intro = null;
      cards.forEach((cd, i) => { cd.ry = (i - 1) * -8; cd.rx = 4; cd.tilt.style.transform = `rotateX(4deg) rotateY(${(i - 1) * -8}deg)`; });
    },
    pause() { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; },
    resume() { running = true; kick(); },
    destroy() {
      this.pause(); ro.disconnect();
      el.removeEventListener('pointermove', onMove); el.removeEventListener('pointerleave', onLeave); el.removeEventListener('pointerup', onTap);
      window.removeEventListener('deviceorientation', onOrient);
      el.remove();
    },
  };
}
