/*
  Frisør-demo: før/efter-slider på to billeder. Træk hvor som helst (mus eller finger),
  eller brug håndtaget med tastaturet (pile, Home, End, Page Up/Down).
  Kun transform bruges til at klippe billedet, så det er glat også på ældre telefoner.

  Genbrug:  mount(el, { config: { before, after, beforeLabel, afterLabel, title, text }, overlay })
  overlay   (valgfri) et element over demoen, som ikke er skjult for skærmlæsere. Håndtaget lægges dér,
            så det kan nås med tastaturet. Uden overlay lægges det i selve demoen.
*/
const CSS = `
.ex-fr{position:absolute;inset:0;overflow:hidden;background:#222;user-select:none;-webkit-user-select:none;touch-action:pan-y;cursor:ew-resize}
.ex-fr img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none;-webkit-user-drag:none}
.ex-fr .clip{position:absolute;inset:0;overflow:hidden;will-change:transform}
.ex-fr .clip-in{position:absolute;inset:0;will-change:transform}
.ex-fr .lbl{position:absolute;top:24px;padding:9px 18px;border-radius:100px;background:rgba(15,15,18,.62);color:#fff;font:700 14px/1 var(--font-body,system-ui,sans-serif);letter-spacing:.06em;transition:opacity .3s;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}
.ex-fr .lbl.b{left:24px}.ex-fr .lbl.a{right:24px}
.ex-fr .cap{position:absolute;left:0;right:0;bottom:0;padding:120px 7vw 96px;background:linear-gradient(0deg,rgba(0,0,0,.55),transparent);color:#fff;pointer-events:none}
.ex-fr .cap h3{margin:0;font:800 clamp(34px,5vw,72px)/1 var(--font-head,system-ui,sans-serif);letter-spacing:-.03em}
.ex-fr .cap p{margin:12px 0 0;font:400 clamp(15px,1.4vw,19px)/1.5 var(--font-body,system-ui,sans-serif);opacity:.9;max-width:36ch}
.ex-fr-handle{position:absolute;left:0;top:0;bottom:0;width:56px;margin-left:-28px;cursor:ew-resize;touch-action:pan-y;will-change:transform;outline:none}
.ex-fr-handle::before{content:'';position:absolute;left:50%;top:0;bottom:0;width:3px;margin-left:-1.5px;background:#fff;box-shadow:0 0 12px rgba(0,0,0,.35)}
.ex-fr-handle span{position:absolute;left:50%;top:50%;width:56px;height:56px;margin:-28px 0 0 -28px;border-radius:50%;background:#fff;box-shadow:0 8px 24px rgba(0,0,0,.35);display:grid;place-items:center;transition:transform .2s}
.ex-fr-handle span svg{width:26px;height:26px}
.ex-fr-handle:hover span,.ex-fr-handle.active span{transform:scale(1.08)}
.ex-fr-handle:focus-visible span{outline:3px solid #2563eb;outline-offset:3px}
`;
function addCSS() {
  if (document.getElementById('ex-fr-css')) return;
  const s = document.createElement('style'); s.id = 'ex-fr-css'; s.textContent = CSS; document.head.appendChild(s);
}
const ARROWS = '<svg viewBox="0 0 26 26" aria-hidden="true"><path d="M9 7 L3 13 L9 19 M17 7 L23 13 L17 19" fill="none" stroke="#111" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

export default function mount(root, { config = {}, overlay = null } = {}) {
  addCSS();
  const c = Object.assign({ before: 'img/playground/frisoer-foer.svg', after: 'img/playground/frisoer-efter.svg', beforeLabel: 'FØR', afterLabel: 'EFTER', title: 'Klar til forvandling?', text: 'Klip, farve og styling. Book din tid online.', start: 0.5 }, config);

  const el = document.createElement('div');
  el.className = 'ex-fr';
  const after = new Image(); after.alt = ''; after.decoding = 'async'; after.src = c.after;
  const clip = document.createElement('div'); clip.className = 'clip';
  const clipIn = document.createElement('div'); clipIn.className = 'clip-in';
  const before = new Image(); before.alt = ''; before.decoding = 'async'; before.src = c.before;
  clipIn.appendChild(before); clip.appendChild(clipIn);
  const lb = document.createElement('div'); lb.className = 'lbl b'; lb.textContent = c.beforeLabel;
  const la = document.createElement('div'); la.className = 'lbl a'; la.textContent = c.afterLabel;
  const cap = document.createElement('div'); cap.className = 'cap';
  const h = document.createElement('h3'); h.textContent = c.title;
  const p = document.createElement('p'); p.textContent = c.text;
  cap.append(h, p);
  el.append(after, clip, cap, lb, la);
  root.appendChild(el);

  const handle = document.createElement('div');
  handle.className = 'ex-fr-handle';
  handle.tabIndex = 0;
  handle.setAttribute('role', 'slider');
  handle.setAttribute('aria-label', 'Sammenlign før og efter');
  handle.setAttribute('aria-valuemin', '0');
  handle.setAttribute('aria-valuemax', '100');
  handle.innerHTML = '<span>' + ARROWS + '</span>';
  (overlay || el).appendChild(handle);

  let W = 0, pos = c.start, shown = c.start, raf = 0, running = true, intro = null, touched = false;
  function render() {
    const x = shown * W;
    clip.style.transform = `translate3d(${x - W}px,0,0)`;
    clipIn.style.transform = `translate3d(${W - x}px,0,0)`;
    handle.style.transform = `translate3d(${x}px,0,0)`;
    lb.style.opacity = shown < 0.12 ? 0 : 1;
    la.style.opacity = shown > 0.88 ? 0 : 1;
  }
  function setPos(v, instant) {
    pos = Math.max(0, Math.min(1, v));
    handle.setAttribute('aria-valuenow', String(Math.round(pos * 100)));
    handle.setAttribute('aria-valuetext', Math.round(pos * 100) + ' % før-billede');
    if (instant) { shown = pos; render(); } else kick();
  }
  function frame(t) {
    raf = 0;
    if (!running) return;
    if (intro) {
      // lille sving, der viser at billedet kan trækkes
      const k = Math.min(1, (t - intro) / 1900);
      const v = c.start + Math.sin(k * Math.PI * 2) * 0.24 * (1 - k * 0.3);
      setPos(k >= 1 ? c.start : v, true);
      if (k >= 1) intro = null; else raf = requestAnimationFrame(frame);
      return;
    }
    shown += (pos - shown) * 0.35;
    if (Math.abs(pos - shown) < 0.0005) shown = pos;
    render();
    if (shown !== pos) raf = requestAnimationFrame(frame);
  }
  const kick = () => { if (!raf && running) raf = requestAnimationFrame(frame); };

  // træk: hvor som helst på billedet eller på håndtaget
  let drag = false;
  const fromEvent = (e) => { const r = el.getBoundingClientRect(); return (e.clientX - r.left) / r.width; };
  const onDown = (e) => { drag = true; touched = true; intro = null; handle.classList.add('active'); (e.currentTarget).setPointerCapture && e.currentTarget.setPointerCapture(e.pointerId); setPos(fromEvent(e)); };
  const onMove = (e) => { if (drag) setPos(fromEvent(e)); };
  const onUp = () => { drag = false; handle.classList.remove('active'); };
  [el, handle].forEach((t) => { t.addEventListener('pointerdown', onDown); t.addEventListener('pointermove', onMove); t.addEventListener('pointerup', onUp); t.addEventListener('pointercancel', onUp); });
  const onKey = (e) => {
    const step = { ArrowLeft: -0.05, ArrowDown: -0.05, ArrowRight: 0.05, ArrowUp: 0.05, PageDown: -0.2, PageUp: 0.2 }[e.key];
    if (step != null) { e.preventDefault(); intro = null; touched = true; setPos(pos + step); }
    else if (e.key === 'Home') { e.preventDefault(); intro = null; setPos(0); }
    else if (e.key === 'End') { e.preventDefault(); intro = null; setPos(1); }
  };
  handle.addEventListener('keydown', onKey);

  const ro = new ResizeObserver(() => { W = el.clientWidth; render(); });
  ro.observe(el);
  W = el.clientWidth; setPos(c.start, true);

  return {
    play() { if (!touched) { intro = performance.now(); kick(); } },
    showFinal() { intro = null; setPos(c.start, true); },
    pause() { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; },
    resume() { running = true; if (intro) kick(); },
    destroy() {
      this.pause(); ro.disconnect();
      [el, handle].forEach((t) => { t.removeEventListener('pointerdown', onDown); t.removeEventListener('pointermove', onMove); t.removeEventListener('pointerup', onUp); t.removeEventListener('pointercancel', onUp); });
      handle.removeEventListener('keydown', onKey);
      handle.remove(); el.remove();
    },
  };
}
