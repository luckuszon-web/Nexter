/* Fælles menu, mobilmenu og footer for alle sider. Rediger links her, ét sted. */
(function () {
  // GEO-tjekket slås til ved at indsætte adressen på Cloudflare Workeren her (se _geo-audit/README.md).
  // Så længe feltet er tomt, er værktøjet skjult i menu og footer.
  var GEO_API = 'https://nexter-geo-audit.nexter.workers.dev';
  window.NEXTER_GEO_API = GEO_API;

  var onHome = /(^\/$|\/index\.html$)/.test(location.pathname);
  var home = onHome ? '' : 'index.html';

  var links = [
    ['Ydelser', home + '#services'],
    ['Integrationer', home + '#integrations'],
    ['Vores arbejde', home + '#portfolio'],
    ['Kundepleje', 'kundepleje']
  ];

  if (GEO_API) links.push(['GEO-tjek', 'geo-audit.html']);

  var navHTML =
    '<nav id="nav" aria-label="Hovednavigation">' +
      '<a href="./" class="logo">next<span class="logo-dot">er</span></a>' +
      '<ul class="nav-links">' +
        links.map(function (l) { return '<li><a href="' + l[1] + '">' + l[0] + '</a></li>'; }).join('') +
      '</ul>' +
      '<a href="beregn-pris.html" class="nav-btn">Beregn pris</a>' +
      '<button class="hamburger" id="hamburger" aria-label="Åbn menu" aria-expanded="false" aria-controls="mobileMenu">' +
        '<span></span><span></span><span></span>' +
      '</button>' +
    '</nav>' +
    '<div class="mobile-menu" id="mobileMenu">' +
      links.map(function (l) { return '<a href="' + l[1] + '" class="mob-link">' + l[0] + '</a>'; }).join('') +
      '<a href="beregn-pris.html" class="nav-btn">Beregn pris</a>' +
    '</div>';

  // Footeren er fælles for alle sider. Ret kun her.
  var footerCols = [
    ['Ydelser', [
      ['Webdesign &amp; udvikling', home + '#services'],
      ['SEO, SEM &amp; GEO', home + '#services'],
      ['Meta og email marketing', home + '#services'],
      ['Kundepleje med SMS og mail', 'kundepleje'],
      ['Vedligehold &amp; support', home + '#services']
    ]],
    ['Værktøjer', [
      ['Beregn din pris', 'beregn-pris.html'],
      GEO_API ? ['Gratis GEO-tjek', 'geo-audit.html'] : null,
      ['Playground', 'playground']
    ]],
    ['Nexter', [
      ['Om Nexter', home + '#om-nexter'],
      ['Vores arbejde', home + '#portfolio'],
      ['Integrationer', home + '#integrations'],
      ['Ofte stillede spørgsmål', home + '#faq'],
      ['Hemmelig Afgang', 'hemmelig-afgang/']
    ]],
    ['Kontakt', [
      ['Kontakt@nexter.dk', 'mailto:Kontakt@nexter.dk'],
      ['Kontakt os', home + '#kontakt']
    ]]
  ];

  var footerHTML =
    '<footer>' +
      '<div class="footer-top">' +
        '<div class="footer-brand">' +
          '<a href="./" class="logo">next<span class="logo-dot">er</span></a>' +
          '<p class="footer-tagline">Dansk webbureau for lokale virksomheder. Hjemmesider, der bliver fundet på Google og i AI-søgning, og kunder, der kommer igen.</p>' +
        '</div>' +
        footerCols.map(function (c) {
          return '<div class="footer-col"><h5>' + c[0] + '</h5>' +
            c[1].filter(Boolean).map(function (l) { return '<a href="' + l[1] + '">' + l[0] + '</a>'; }).join('') +
          '</div>';
        }).join('') +
      '</div>' +
      '<div class="footer-bottom">' +
        '<span>© ' + new Date().getFullYear() + ' Nexter. Alle rettigheder forbeholdes.</span>' +
        '<span class="footer-legal"><a href="privatlivspolitik.html">Privatlivspolitik</a><a href="#" id="cookie-settings">Cookie-indstillinger</a><a href="llms.txt">llms.txt</a></span>' +
      '</div>' +
    '</footer>';

  // Menuen indsættes synkront, hvor scriptet står (øverst i <body>), så der ikke er flimmer.
  document.currentScript.insertAdjacentHTML('beforebegin', navHTML);

  function init() {
    document.body.insertAdjacentHTML('beforeend', footerHTML);

    var cs = document.getElementById('cookie-settings');
    if (cs) cs.addEventListener('click', function (e) {
      e.preventDefault();
      if (window.Cookiebot && typeof window.Cookiebot.renew === 'function') window.Cookiebot.renew();
    });

    var nav = document.getElementById('nav');
    var burger = document.getElementById('hamburger');
    var menu = document.getElementById('mobileMenu');

    function setMenu(open) {
      menu.classList.toggle('open', open);
      burger.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Luk menu' : 'Åbn menu');
      document.body.classList.toggle('menu-open', open);
      document.body.style.overflow = open ? 'hidden' : '';
    }
    burger.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
    menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    // tryk på den tomme flade lukker også menuen
    menu.addEventListener('click', function (e) { if (e.target === menu) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); burger.focus(); } });
    window.addEventListener('resize', function () { if (window.innerWidth > 900 && menu.classList.contains('open')) setMenu(false); });

    function onScroll() { nav.classList.toggle('scrolled', window.scrollY > 60); }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); }
      });
    }, { threshold: 0.1 });
    document.querySelectorAll('.reveal, .reveal-left, .reveal-right').forEach(function (el) { io.observe(el); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
