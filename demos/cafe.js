/*
  Café-demo: en kop kaffe med damp (Canvas 2D-partikler), der svajer mod musen eller fingeren.
  Menukortene vender som spillekort ved hover (mus) eller tryk (touch).

  Genbrug:  mount(el, { config: { kicker, title, text, hint, items: [{ name, text, price, color }], colors: { bg, bg2, ink, accent } } })
*/
const CSS = `
.ex-cf{position:absolute;inset:0;overflow:hidden;background:radial-gradient(90% 80% at 25% 90%,var(--cf-bg2),var(--cf-bg) 70%);font-family:var(--font-head,system-ui,sans-serif);user-select:none;-webkit-user-select:none;touch-action:pan-y;color:var(--cf-ink)}
.ex-cf canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2}
.ex-cf .txt{position:absolute;left:7vw;top:12%;z-index:1;max-width:44%}
.ex-cf .kicker{font:700 14px/1 var(--font-body,system-ui,sans-serif);letter-spacing:.2em;color:var(--cf-accent)}
.ex-cf h3{margin:16px 0 0;font-size:clamp(44px,6.4vw,96px);font-weight:800;letter-spacing:-.04em;line-height:.96}
.ex-cf p{margin:16px 0 0;max-width:30ch;font:400 clamp(16px,1.4vw,19px)/1.5 var(--font-body,system-ui,sans-serif);opacity:.75}
.ex-cf .cup{position:absolute;left:24%;bottom:7%;width:min(300px,26vw);transform:translateX(-50%);z-index:1}
.ex-cf .cards{position:absolute;right:6vw;top:50%;width:min(520px,46vw);height:340px;transform:translateY(-50%);z-index:3}
.ex-cf .card{position:absolute;top:0;left:50%;width:200px;height:290px;margin-left:-100px;perspective:900px;cursor:pointer;transition:transform .35s cubic-bezier(.2,.8,.2,1)}
.ex-cf .card:nth-child(1){transform:translateX(-175px) translateY(22px) rotate(-9deg)}
.ex-cf .card:nth-child(2){transform:translateY(0) rotate(0);z-index:1}
.ex-cf .card:nth-child(3){transform:translateX(175px) translateY(22px) rotate(9deg)}
.ex-cf .inner{position:absolute;inset:0;transform-style:preserve-3d;transition:transform .7s cubic-bezier(.3,1.25,.45,1)}
.ex-cf .card.flipped .inner{transform:rotateY(180deg)}
@media (hover:hover) and (pointer:fine){.ex-cf .card:hover .inner{transform:rotateY(180deg)}.ex-cf .card:hover{z-index:2}}
.ex-cf .face{position:absolute;inset:0;border-radius:16px;backface-visibility:hidden;-webkit-backface-visibility:hidden;box-shadow:0 24px 40px -18px rgba(0,0,0,.6);overflow:hidden}
.ex-cf .front{background:#fbf4e8;color:#2b1a10;display:flex;align-items:center;justify-content:center;border:8px solid #fbf4e8;outline:2px solid var(--c);outline-offset:-14px}
.ex-cf .front b{font-size:26px;font-weight:800;letter-spacing:-.02em;text-align:center;padding:0 18px;line-height:1.1}
.ex-cf .idx{position:absolute;font:800 18px/1 var(--font-head,system-ui,sans-serif);color:var(--c);display:flex;flex-direction:column;align-items:center;gap:4px}
.ex-cf .idx.tl{left:16px;top:16px}.ex-cf .idx.br{right:16px;bottom:16px;transform:rotate(180deg)}
.ex-cf .idx svg{width:14px;height:14px}
.ex-cf .back{background:var(--c);color:#fff;transform:rotateY(180deg);padding:24px 22px;display:flex;flex-direction:column}
.ex-cf .back b{font-size:24px;font-weight:800;letter-spacing:-.02em}
.ex-cf .back span{margin-top:10px;font:400 15px/1.5 var(--font-body,system-ui,sans-serif);opacity:.9}
.ex-cf .back i{margin-top:auto;font:800 30px/1 var(--font-head,system-ui,sans-serif);font-style:normal}
.ex-cf .hint{position:absolute;right:6vw;bottom:92px;width:min(520px,46vw);text-align:center;font:600 14px/1 var(--font-body,system-ui,sans-serif);opacity:.7;z-index:3}
.ex-cf.narrow .txt{left:24px;right:24px;top:22px;max-width:none}
.ex-cf.narrow h3{font-size:clamp(34px,10vw,46px)}
.ex-cf.narrow p{display:none}
.ex-cf.narrow .cup{left:50%;bottom:76px;width:min(150px,38vw)}
.ex-cf.narrow .cards{right:auto;left:50%;top:auto;bottom:calc(76px + min(150px,38vw) * .62 + 14px);width:100%;height:168px;transform:translateX(-50%)}
.ex-cf.narrow .card{width:108px;height:156px;margin-left:-54px}
.ex-cf.narrow .card:nth-child(1){transform:translateX(-104px) translateY(10px) rotate(-8deg)}
.ex-cf.narrow .card:nth-child(3){transform:translateX(104px) translateY(10px) rotate(8deg)}
.ex-cf.narrow .front b{font-size:15px;padding:0 10px}
.ex-cf.narrow .front{border-width:5px;outline-offset:-10px}
.ex-cf.narrow .idx{font-size:12px}.ex-cf.narrow .idx.tl{left:10px;top:10px}.ex-cf.narrow .idx.br{right:10px;bottom:10px}
.ex-cf.narrow .back{padding:14px 12px}.ex-cf.narrow .back b{font-size:15px}.ex-cf.narrow .back span{font-size:11.5px;margin-top:6px}.ex-cf.narrow .back i{font-size:18px}
.ex-cf.narrow .hint{display:none}
`;
function addCSS() {
  if (document.getElementById('ex-cf-css')) return;
  const s = document.createElement('style'); s.id = 'ex-cf-css'; s.textContent = CSS; document.head.appendChild(s);
}
const BEAN = '<svg viewBox="0 0 20 20"><ellipse cx="10" cy="10" rx="6.5" ry="9" fill="currentColor" transform="rotate(30 10 10)"/><path d="M6 4 C12 8 8 12 14 16" stroke="#fbf4e8" stroke-width="1.6" fill="none"/></svg>';
const CUP = '<svg viewBox="0 0 300 190"><ellipse cx="150" cy="172" rx="140" ry="16" fill="#e9dccb"/><ellipse cx="150" cy="166" rx="110" ry="10" fill="#d4c3ad"/><path d="M228 70 C270 66 274 120 226 126" fill="none" stroke="#f6efe4" stroke-width="16"/><path d="M50 52 L250 52 C250 120 212 166 150 166 C88 166 50 120 50 52Z" fill="#f6efe4"/><ellipse cx="150" cy="52" rx="100" ry="18" fill="#efe4d3"/><ellipse cx="150" cy="54" rx="88" ry="13" fill="#6f3f1f"/><ellipse cx="150" cy="54" rx="70" ry="9" fill="#c08a55"/><path d="M150 62 C140 54 126 52 132 46 C138 41 147 46 150 50 C153 46 162 41 168 46 C174 52 160 54 150 62Z" fill="#f4e6cf"/></svg>';

export default function mount(root, { config = {} } = {}) {
  addCSS();
  const c = Object.assign({
    kicker: 'CAFÉ & BAGERI', title: 'Kaffe, kage\nog god tid', text: 'Friskbrygget kaffe og hjemmebag hver dag fra kl. 7.', hint: 'Hold musen over et kort',
    items: [
      { name: 'Cappuccino', text: 'Dobbelt espresso med silkeblødt mælkeskum.', price: '42 kr.', color: '#b4532a' },
      { name: 'Kanelsnegl', text: 'Bagt her til morgen, med smør og kardemomme.', price: '35 kr.', color: '#2d6a4f' },
      { name: 'Brunch', text: 'Æg, bacon, yoghurt, brød og juice. Hele dagen.', price: '139 kr.', color: '#36457a' },
    ],
    colors: {},
  }, config);
  const col = Object.assign({ bg: '#24150d', bg2: '#4a2c1a', ink: '#fbf1e3', accent: '#e9a86a' }, c.colors);

  const el = document.createElement('div');
  el.className = 'ex-cf';
  el.style.cssText = `--cf-bg:${col.bg};--cf-bg2:${col.bg2};--cf-ink:${col.ink};--cf-accent:${col.accent}`;
  const txt = document.createElement('div'); txt.className = 'txt';
  const k = document.createElement('div'); k.className = 'kicker'; k.textContent = c.kicker;
  const h = document.createElement('h3');
  c.title.split('\n').forEach((l, i) => { if (i) h.appendChild(document.createElement('br')); h.appendChild(document.createTextNode(l)); });
  const p = document.createElement('p'); p.textContent = c.text;
  txt.append(k, h, p);
  const cup = document.createElement('div'); cup.className = 'cup'; cup.innerHTML = CUP;
  const cards = document.createElement('div'); cards.className = 'cards';
  const cardEls = c.items.slice(0, 3).map((it) => {
    const card = document.createElement('div'); card.className = 'card'; card.style.setProperty('--c', it.color);
    const ini = it.name.charAt(0);
    card.innerHTML = `<div class="inner"><div class="face front"><span class="idx tl">${ini}${BEAN}</span><b></b><span class="idx br">${ini}${BEAN}</span></div><div class="face back"><b></b><span></span><i></i></div></div>`;
    card.querySelector('.front b').textContent = it.name;
    card.querySelector('.back b').textContent = it.name;
    card.querySelector('.back span').textContent = it.text;
    card.querySelector('.back i').textContent = it.price;
    cards.appendChild(card);
    return card;
  });
  const hint = document.createElement('div'); hint.className = 'hint'; hint.textContent = c.hint;
  const cv = document.createElement('canvas');
  el.append(txt, cup, cv, cards, hint);
  root.appendChild(el);

  // tryk vender kortet (touch); musen bruger hover
  const onTap = (e) => {
    if (e.pointerType === 'mouse') return;
    const card = e.target.closest('.card'); if (!card) return;
    card.classList.toggle('flipped');
  };
  el.addEventListener('pointerup', onTap);

  /* ---------- damp ---------- */
  const ctx = cv.getContext('2d');
  const sprite = document.createElement('canvas'); sprite.width = sprite.height = 64;
  const sg = sprite.getContext('2d'); const g = sg.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,248,238,1)'); g.addColorStop(0.5, 'rgba(255,248,238,.45)'); g.addColorStop(1, 'rgba(255,248,238,0)');
  sg.fillStyle = g; sg.fillRect(0, 0, 64, 64);

  let W = 0, H = 0, dpr = 1, mouth = { x: 0, y: 0, w: 0 };
  const parts = [];
  let wind = { x: null, a: 0 };
  function measure() {
    W = el.clientWidth; H = el.clientHeight; dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    el.classList.toggle('narrow', W < 720);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    const r = cup.getBoundingClientRect(), b = el.getBoundingClientRect();
    mouth = { x: r.left - b.left + r.width * 0.5, y: r.top - b.top + r.height * 0.27, w: r.width * 0.5 };
  }
  function spawn() {
    parts.push({ x: mouth.x + (Math.random() - 0.5) * mouth.w, y: mouth.y, vx: (Math.random() - 0.5) * 8, vy: -(28 + Math.random() * 26), r: 8 + Math.random() * 8, gr: 22 + Math.random() * 20, life: 0, max: 3.2 + Math.random() * 1.6, s: Math.random() * 6 });
  }
  function step(dt, time) {
    const narrow = W < 720;
    const rate = narrow ? 14 : 24;
    acc += dt * rate;
    while (acc >= 1 && parts.length < 90) { spawn(); acc -= 1; }
    if (acc >= 1) acc = 0;
    wind.a += ((wind.x == null ? 0 : 1) - wind.a) * Math.min(1, dt * 3);
    for (let i = parts.length - 1; i >= 0; i--) {
      const q = parts[i];
      q.life += dt;
      if (q.life > q.max) { parts.splice(i, 1); continue; }
      const sway = Math.sin(time * 1.3 + q.s + q.life * 1.6) * 14;
      const pull = wind.x == null ? 0 : Math.max(-90, Math.min(90, (wind.x - q.x) * 0.9));
      q.vx += ((sway + pull * wind.a) - q.vx) * Math.min(1, dt * 1.6);
      q.x += q.vx * dt; q.y += q.vy * dt; q.r += q.gr * dt;
    }
  }
  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    for (const q of parts) {
      const k = q.life / q.max;
      ctx.globalAlpha = Math.min(1, k * 5) * (1 - k) * 0.28;
      ctx.drawImage(sprite, q.x - q.r, q.y - q.r, q.r * 2, q.r * 2);
    }
    ctx.globalAlpha = 1;
  }
  let acc = 0, running = true, raf = 0, last = 0, still = false;
  function frame(t) {
    raf = 0;
    if (!running || still) return;
    const dt = Math.min(0.05, last ? (t - last) / 1000 : 0.016); last = t;
    step(dt, t / 1000); draw();
    raf = requestAnimationFrame(frame);
  }
  const kick = () => { if (!raf && running && !still) { last = 0; raf = requestAnimationFrame(frame); } };

  const onMove = (e) => { const b = el.getBoundingClientRect(); wind.x = e.clientX - b.left; };
  const onLeave = () => { wind.x = null; };
  el.addEventListener('pointermove', onMove);
  el.addEventListener('pointerdown', onMove);
  el.addEventListener('pointerleave', onLeave);
  el.addEventListener('pointercancel', onLeave);

  const ro = new ResizeObserver(() => { measure(); if (still) draw(); });
  ro.observe(el);
  measure();

  return {
    play() { still = false; cardEls.forEach((x) => x.classList.remove('flipped')); kick(); },
    showFinal() {
      // stillbillede: kør dampen frem et par sekunder uden at vise det, og tegn ét billede
      still = true; parts.length = 0; acc = 0;
      for (let i = 0; i < 180; i++) step(1 / 60, i / 60);
      draw();
      cardEls[1] && cardEls[1].classList.add('flipped');
    },
    pause() { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; },
    resume() { running = true; kick(); },
    destroy() {
      this.pause(); ro.disconnect();
      el.removeEventListener('pointerup', onTap); el.removeEventListener('pointermove', onMove); el.removeEventListener('pointerdown', onMove);
      el.removeEventListener('pointerleave', onLeave); el.removeEventListener('pointercancel', onLeave);
      el.remove();
    },
  };
}
