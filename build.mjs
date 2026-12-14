// Skriver fælles menu og footer ind i alle sider som almindelig HTML (så de også kan læses uden JavaScript).
// Menu og footer defineres kun her. Kør efter ændringer:   node build.mjs
import fs from 'node:fs';

// Adressen på Cloudflare Workeren til GEO-tjekket (se geo-audit/README.md).
// Så længe den er tom, er GEO-tjekket skjult i menu og footer.
const GEO_API = '';

const links = (h) => [
  ['Ydelser', h + '#services'],
  ['Integrationer', h + '#integrations'],
  ['Vores arbejde', h + '#portfolio'],
  ...(GEO_API ? [['GEO-tjek', 'geo-audit.html']] : []),
];

const nav = (h) => `<a href="#main" class="skip-link">Spring til indhold</a>
<nav id="nav" aria-label="Hovednavigation">
  <a href="./" class="logo">next<span class="logo-dot">er</span></a>
  <ul class="nav-links">
${links(h).map(([t, u]) => `    <li><a href="${u}">${t}</a></li>`).join('\n')}
  </ul>
  <a href="beregn-pris.html" class="nav-btn">Beregn pris</a>
  <button class="hamburger" id="hamburger" aria-label="Åbn menu" aria-expanded="false" aria-controls="mobileMenu"><span></span><span></span><span></span></button>
</nav>
<div class="mobile-menu" id="mobileMenu">
${links(h).map(([t, u]) => `  <a href="${u}" class="mob-link">${t}</a>`).join('\n')}
  <a href="beregn-pris.html" class="nav-btn">Beregn pris</a>
</div>`;

const footer = (h) => `<footer>
  <div class="footer-top">
    <div class="footer-brand">
      <a href="./" class="logo">next<span class="logo-dot">er</span></a>
      <p class="footer-tagline">Dansk webbureau for lokale virksomheder. Skræddersyede hjemmesider, klar til Google og AI-søgning.</p>
    </div>
    <div class="footer-col"><h5>Ydelser</h5>
      <a href="${h}#services">Webdesign &amp; udvikling</a>
      <a href="${h}#services">Meta og email marketing</a>
      <a href="${h}#services">SEO, SEM &amp; GEO</a>
      <a href="${h}#services">Vedligehold &amp; support</a>
    </div>
    <div class="footer-col"><h5>Nexter</h5>
      <a href="${h}#om-nexter">Om Nexter</a>
      <a href="${h}#hvorfor-nexter">Hvorfor Nexter</a>
      <a href="${h}#portfolio">Vores arbejde</a>
      <a href="${h}#faq">Ofte stillede spørgsmål</a>
    </div>
    <div class="footer-col"><h5>Kontakt</h5>
      <a href="mailto:Kontakt@nexter.dk">Kontakt@nexter.dk</a>
      <a href="${h}#kontakt">Kontakt os</a>
      <a href="beregn-pris.html">Beregn din pris</a>${GEO_API ? '\n      <a href="geo-audit.html">Gratis GEO-tjek</a>' : ''}
    </div>
  </div>
  <div class="footer-bottom">
    <span>© ${new Date().getFullYear()} Nexter. Alle rettigheder forbeholdes.</span>
    <span class="footer-legal"><a href="privatlivspolitik.html">Privatlivspolitik · Cookies</a><a href="llms.txt">llms.txt</a></span>
  </div>
</footer>`;

const config = () => `<script>window.NEXTER_GEO_API = ${JSON.stringify(GEO_API)};</script>`;

const blocks = { NAV: nav, FOOTER: footer, CONFIG: config };
let changed = 0;
for (const file of fs.readdirSync('.').filter((f) => f.endsWith('.html'))) {
  const home = file === 'index.html' ? '' : 'index.html';
  let html = fs.readFileSync(file, 'utf8');
  const before = html;
  for (const [name, make] of Object.entries(blocks)) {
    const re = new RegExp(`<!--SITE:${name}-->[\\s\\S]*?<!--/SITE:${name}-->`);
    if (re.test(html)) html = html.replace(re, () => `<!--SITE:${name}-->\n${make(home)}\n<!--/SITE:${name}-->`);
  }
  if (html !== before) { fs.writeFileSync(file, html); changed++; console.log('opdateret', file); }
}
console.log(changed ? 'Færdig.' : 'Ingen ændringer.');
