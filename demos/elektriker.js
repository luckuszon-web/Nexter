/*
  Elektriker-demo: mørk side med en lyskontakt. Klik tænder lyset (cirkulær reveal),
  og strømmen løber gennem en ledning hen til knappen, som lyser op.

  Genbrug på en kundeside:
    import mount from './elektriker.js';
    mount(document.querySelector('#hero'), { config: { title: '...', colors: { ... } } });

  config:
    title   Overskrift (\n = linjeskift)
    text    Undertekst
    button  Knaptekst
    hint    Lille tekst ved kontakten
    colors  { dark, lit, litEdge, accent, current, wire }
*/
const CSS = `
.ex-el{position:absolute;inset:0;overflow:hidden;font-family:var(--font-head,system-ui,sans-serif);-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}
.ex-el *{box-sizing:border-box}
.ex-el .l{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 24px 40px}
.ex-el .dark{background:radial-gradient(120% 90% at 50% 0%,#141a2b 0%,var(--el-dark) 60%)}
.ex-el .lit{background:radial-gradient(70% 55% at 50% 8%,#fff 0%,var(--el-lit) 45%,var(--el-edge) 120%);clip-path:circle(0px at var(--el-x) var(--el-y));-webkit-clip-path:circle(0px at var(--el-x) var(--el-y));transition:clip-path .95s cubic-bezier(.65,0,.35,1),-webkit-clip-path .95s cubic-bezier(.65,0,.35,1)}
.ex-el.on .lit{clip-path:circle(var(--el-r) at var(--el-x) var(--el-y));-webkit-clip-path:circle(var(--el-r) at var(--el-x) var(--el-y))}
.ex-el.instant .lit,.ex-el.instant .sw-rocker,.ex-el.instant .btn,.ex-el.instant .glow{transition:none!important}
.ex-el .lamp{width:120px;height:110px;margin-bottom:clamp(16px,4vh,40px);flex:none}
.ex-el .lamp .cord{stroke:#3a4257;stroke-width:2}
.ex-el .lit .lamp .cord{stroke:#6b5a3a}
.ex-el .lamp .shade{fill:#232a3d}
.ex-el .lit .lamp .shade{fill:#2b2418}
.ex-el .lamp .bulb{fill:#2e3550}
.ex-el .lit .lamp .bulb{fill:#fff3c4}
.ex-el .halo{position:absolute;left:50%;top:0;width:min(900px,140vw);height:min(700px,110vh);transform:translate(-50%,-18%);background:radial-gradient(closest-side,rgba(255,214,120,.55),rgba(255,214,120,0));pointer-events:none}
.ex-el h3{margin:0;font-size:clamp(40px,7.2vw,96px);font-weight:800;letter-spacing:-.04em;line-height:.98;position:relative}
.ex-el p{margin:18px 0 0;font-family:var(--font-body,system-ui,sans-serif);font-size:clamp(16px,1.6vw,20px);line-height:1.5;max-width:30ch;position:relative}
.ex-el .dark h3{color:#2b3349}
.ex-el .dark p{color:#283046}
.ex-el .lit h3{color:#1a1408}
.ex-el .lit p{color:#5b4a2c}
.ex-el .btn{position:relative;margin-top:32px;padding:18px 40px;border-radius:100px;font-family:var(--font-body,system-ui,sans-serif);font-size:16px;font-weight:700}
.ex-el .dark .btn{background:#151b2b;color:#2f3850;border:1px solid #20283b}
.ex-el .lit .btn{background:#cdbf9f;color:#fff;transition:background .35s}
.ex-el.powered .lit .btn{background:var(--el-accent)}
.ex-el .glow{position:absolute;inset:-14px;border-radius:100px;box-shadow:0 0 0 2px var(--el-current),0 0 46px 10px var(--el-current);opacity:0;transition:opacity .5s}
.ex-el.powered .glow{opacity:.7}
.ex-el svg.wire{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible}
.ex-el .w-base{fill:none;stroke:var(--el-wire);stroke-width:4;stroke-linecap:round}
.ex-el.on .w-base{stroke:#c9ae7a}
.ex-el .w-fill{fill:none;stroke:var(--el-current);filter:drop-shadow(0 0 3px rgba(190,120,0,.55));stroke-width:4;stroke-linecap:round}
.ex-el .w-pulse{fill:none;stroke:#fff;stroke-width:6;stroke-linecap:round;filter:drop-shadow(0 0 6px var(--el-current))}
.ex-el .sw{position:absolute;left:var(--sw-l);top:var(--sw-t);width:92px;height:136px;margin:-68px 0 0 -46px;border-radius:18px;background:linear-gradient(160deg,#262d40,#161b28);box-shadow:0 18px 40px -12px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.06);display:grid;place-items:center;cursor:pointer;touch-action:manipulation;z-index:3}
.ex-el.on .sw{background:linear-gradient(160deg,#fffdf7,#ebe2cf);box-shadow:0 18px 40px -16px rgba(80,60,20,.45),inset 0 1px 0 #fff}
.ex-el .sw-rocker{width:56px;height:92px;border-radius:12px;background:linear-gradient(180deg,#3a4257,#252c3d 55%,#1c2230);transform:perspective(300px) rotateX(-16deg);transition:transform .25s cubic-bezier(.3,1.6,.5,1);position:relative}
.ex-el.on .sw-rocker{transform:perspective(300px) rotateX(16deg);background:linear-gradient(0deg,#fff,#efe6d2 55%,#e2d6bd)}
.ex-el .sw-led{position:absolute;left:50%;top:12px;width:8px;height:8px;margin-left:-4px;border-radius:50%;background:#ff5a3c;opacity:.85;box-shadow:0 0 8px #ff5a3c}
.ex-el.on .sw-led{background:#3ccf6e;box-shadow:0 0 8px #3ccf6e}
.ex-el .hint{position:absolute;left:var(--sw-l);top:var(--sw-t);transform:translate(-50%,86px);font-family:var(--font-body,system-ui,sans-serif);font-size:14px;font-weight:600;color:#c9d2ea;white-space:nowrap;animation:ex-el-blink 1.8s ease-in-out infinite;z-index:3;transition:opacity .4s}
.ex-el.touched .hint{opacity:0;animation:none}
.ex-el.paused .hint{animation-play-state:paused}
@keyframes ex-el-blink{50%{opacity:.35}}
.ex-el.narrow .l{justify-content:flex-start;padding-top:16px}
.ex-el.narrow .lamp{width:60px;height:55px;margin-bottom:6px}
.ex-el.narrow h3{font-size:clamp(40px,12vw,54px)}
.ex-el.narrow p{margin-top:12px;font-size:16px}
.ex-el.narrow .btn{margin-top:22px;padding:16px 34px}
.ex-el.narrow .sw{width:76px;height:112px;margin:-56px 0 0 -38px;border-radius:16px}
.ex-el.narrow .sw-rocker{width:46px;height:76px}
.ex-el.narrow .hint{transform:translate(-50%,62px)}
`;

function addCSS() {
  if (document.getElementById('ex-el-css')) return;
  const s = document.createElement('style');
  s.id = 'ex-el-css';
  s.textContent = CSS;
  document.head.appendChild(s);
}

const LAMP = '<svg class="lamp" viewBox="0 0 120 110" aria-hidden="true"><line class="cord" x1="60" y1="0" x2="60" y2="40"/><path class="shade" d="M30 78 Q60 30 90 78 Z"/><ellipse class="bulb" cx="60" cy="80" rx="12" ry="8"/></svg>';

export default function mount(root, { config = {} } = {}) {
  addCSS();
  const c = Object.assign({ title: 'Lys på din\nforretning', text: 'Autoriseret elektriker.', button: 'Ring til os', hint: 'Tryk på kontakten', colors: {} }, config);
  const col = Object.assign({ dark: '#0b0f1a', lit: '#fff6e5', litEdge: '#ffd58a', accent: '#1e40af', current: '#ffcf4a', wire: '#2a3142' }, c.colors);

  const el = document.createElement('div');
  el.className = 'ex-el';
  el.style.cssText = `--el-dark:${col.dark};--el-lit:${col.lit};--el-edge:${col.litEdge};--el-accent:${col.accent};--el-current:${col.current};--el-wire:${col.wire};--el-x:0px;--el-y:0px;--el-r:0px`;

  const layer = (cls) => {
    const l = document.createElement('div');
    l.className = 'l ' + cls;
    if (cls === 'lit') l.insertAdjacentHTML('beforeend', '<div class="halo"></div>');
    l.insertAdjacentHTML('beforeend', LAMP);
    const h = document.createElement('h3');
    c.title.split('\n').forEach((line, i) => { if (i) h.appendChild(document.createElement('br')); h.appendChild(document.createTextNode(line)); });
    const p = document.createElement('p'); p.textContent = c.text;
    const b = document.createElement('div'); b.className = 'btn'; b.textContent = c.button;
    if (cls === 'lit') b.insertAdjacentHTML('afterbegin', '<span class="glow"></span>');
    l.append(h, p, b);
    return l;
  };
  const dark = layer('dark');
  const lit = layer('lit');

  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'wire');
  const mk = (cls) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('class', cls); svg.appendChild(p); return p; };
  const base = mk('w-base'), fill = mk('w-fill'), pulse = mk('w-pulse');

  const sw = document.createElement('div');
  sw.className = 'sw';
  sw.innerHTML = '<div class="sw-rocker"><span class="sw-led"></span></div>';
  const hint = document.createElement('div');
  hint.className = 'hint';
  hint.textContent = c.hint;

  el.append(dark, lit, svg, sw, hint);
  root.appendChild(el);

  /* ---------- geometri ---------- */
  let L = 0;
  function layout() {
    const W = el.clientWidth, H = el.clientHeight;
    if (!W || !H) return;
    const narrow = W < 720;
    el.classList.toggle('narrow', narrow);
    const sx = narrow ? W / 2 : Math.max(110, W * 0.12);
    const sy = narrow ? H - 92 : H * 0.55;
    el.style.setProperty('--sw-l', sx + 'px');
    el.style.setProperty('--sw-t', sy + 'px');
    el.style.setProperty('--el-x', sx + 'px');
    el.style.setProperty('--el-y', sy + 'px');
    el.style.setProperty('--el-r', Math.hypot(Math.max(sx, W - sx), Math.max(sy, H - sy)) + 40 + 'px');

    const btn = lit.querySelector('.btn').getBoundingClientRect();
    const box = el.getBoundingClientRect();
    const bx = btn.left - box.left, by = btn.top - box.top;
    let d;
    if (!narrow) {
      // fra kontaktens højre side til knappens venstre side
      const x0 = sx + 46, y0 = sy, x1 = bx - 6, y1 = by + btn.height / 2;
      const mx = (x0 + x1) / 2;
      d = `M${x0},${y0} C${mx},${y0} ${mx},${y1} ${x1},${y1}`;
    } else {
      // fra kontaktens top op til knappens underside
      const x0 = sx, y0 = sy - 56, x1 = bx + btn.width / 2, y1 = by + btn.height + 4;
      const my = (y0 + y1) / 2;
      d = `M${x0},${y0} C${x0},${my} ${x1},${my} ${x1},${y1}`;
    }
    [base, fill, pulse].forEach((p) => p.setAttribute('d', d));
    L = base.getTotalLength();
    fill.style.strokeDasharray = L + ' ' + L;
    fill.style.strokeDashoffset = state.on && state.powered ? 0 : L;
    pulse.style.strokeDasharray = '26 ' + (L + 30);
    pulse.style.strokeDashoffset = 30;
  }

  /* ---------- tilstand og animation ---------- */
  const state = { on: false, powered: false, running: true };
  let shownFinal = false, calm = false; // calm = stillestående slutbillede (reduceret bevægelse)
  let raf = 0, flowStart = 0, timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

  function loop(t) {
    raf = 0;
    if (!state.running) return;
    if (state.on && !state.powered) {
      const k = Math.min(1, (t - flowStart) / 750);
      const e = k * k * (3 - 2 * k);
      fill.style.strokeDashoffset = L * (1 - e);
      if (k >= 1) { state.powered = true; el.classList.add('powered'); }
    }
    if (state.on && state.powered && !calm) {
      // små strømstød, der løber mod knappen
      const k = ((t - flowStart) % 1600) / 1600;
      pulse.style.strokeDashoffset = 30 - k * (L + 30);
      pulse.style.opacity = 1;
    } else {
      pulse.style.opacity = 0;
    }
    if (state.on && !(calm && state.powered)) raf = requestAnimationFrame(loop);
  }
  const kick = () => { if (!raf && state.running && state.on) raf = requestAnimationFrame(loop); };

  function setOn(on, instant) {
    clearTimers();
    state.on = on;
    if (instant) el.classList.add('instant');
    el.classList.toggle('on', on);
    el.classList.add('touched');
    if (on) {
      state.powered = false;
      if (instant) {
        state.powered = true; el.classList.add('powered'); fill.style.strokeDashoffset = 0; flowStart = performance.now();
      } else {
        later(() => { flowStart = performance.now(); kick(); }, 260);
      }
      kick();
    } else {
      state.powered = false;
      el.classList.remove('powered');
      fill.style.strokeDashoffset = L;
      pulse.style.opacity = 0;
    }
    if (instant) { void el.offsetWidth; requestAnimationFrame(() => el.classList.remove('instant')); }
  }

  const onPress = (e) => { e.preventDefault(); setOn(!state.on); };
  sw.addEventListener('click', onPress);

  const ro = new ResizeObserver(() => layout());
  ro.observe(el);
  layout();

  return {
    play() {
      // Start slukket, så den besøgende selv kan tænde. Kom vi fra slutbilledet ("Afspil"), tændes automatisk.
      const auto = shownFinal;
      shownFinal = false; calm = false;
      setOn(false, true);
      el.classList.remove('touched');
      if (auto) later(() => setOn(true), 700);
    },
    showFinal() { shownFinal = true; calm = true; setOn(true, true); },
    pause() { state.running = false; el.classList.add('paused'); if (raf) cancelAnimationFrame(raf); raf = 0; },
    resume() { state.running = true; el.classList.remove('paused'); kick(); },
    destroy() { this.pause(); clearTimers(); ro.disconnect(); sw.removeEventListener('click', onPress); el.remove(); },
  };
}
