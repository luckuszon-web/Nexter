/*
  Fælles anmeldelsesbånd: endeløst bånd + tal, der tæller op, når det kommer i syne.
  mountReviews(el, { rating, count, items: [{ name, text }], reducedMotion })
*/
export default function mountReviews(el, { rating = 4.9, count = 100, items = [], reducedMotion = false } = {}) {
  const fmt = (n, d) => n.toLocaleString('da-DK', { minimumFractionDigits: d, maximumFractionDigits: d });

  const score = document.createElement('div');
  score.className = 'rv-score';
  score.innerHTML = '<span class="rv-num">0,0</span><span class="rv-star">★</span><span class="rv-count">fra <span class="rv-c">0</span> kunder</span>';
  const numEl = score.querySelector('.rv-num');
  const cEl = score.querySelector('.rv-c');

  const track = document.createElement('div');
  track.className = 'rv-track';
  const row = document.createElement('div');
  row.className = 'rv-row';
  const card = (r) => {
    const c = document.createElement('figure');
    c.className = 'rv-card';
    const s = document.createElement('div'); s.className = 'rv-stars'; s.textContent = '★★★★★';
    const p = document.createElement('p'); p.textContent = r.text;
    const b = document.createElement('b'); b.textContent = r.name;
    c.append(s, p, b);
    return c;
  };
  // to kopier = sømløs løkke (båndet flytter sig præcis -50 %)
  [...items, ...items].forEach((r) => row.appendChild(card(r)));
  row.style.setProperty('--rv-dur', Math.max(30, items.length * 8) + 's');
  track.appendChild(row);
  el.append(score, track);

  const done = () => { numEl.textContent = fmt(rating, 1); cEl.textContent = fmt(count, 0); };
  let counted = false;
  const countUp = () => {
    if (counted) return; counted = true;
    if (reducedMotion) return done();
    const t0 = performance.now(); const dur = 1400;
    const step = (t) => {
      const k = Math.min(1, (t - t0) / dur);
      const e = 1 - Math.pow(1 - k, 3);
      numEl.textContent = fmt(rating * e, 1);
      cEl.textContent = fmt(Math.round(count * e), 0);
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  let vis = false;
  const sync = () => row.classList.toggle('paused', !vis || document.hidden);
  const io = new IntersectionObserver((entries) => {
    vis = entries[0].isIntersecting;
    sync();
    if (vis) countUp();
  }, { threshold: 0.2 });
  io.observe(el);
  document.addEventListener('visibilitychange', sync);
}
