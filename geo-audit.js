/* Front-end til GEO-tjekket. Analysen foregår i Workeren (geo-audit/); her vises kun resultatet. */
(function () {
  var API = (window.NEXTER_GEO_API || '').replace(/\/+$/, '');
  var form = document.getElementById('geo-form');
  var input = document.getElementById('geo-url');
  var btn = document.getElementById('geo-submit');
  var statusEl = document.getElementById('geo-status');
  var out = document.getElementById('geo-result');

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function setStatus(msg, isError) {
    statusEl.textContent = msg || '';
    statusEl.className = isError ? 'error' : '';
  }

  if (!API) {
    btn.disabled = true;
    setStatus('GEO-tjekket er ikke aktiveret endnu.', true);
  }

  function render(r) {
    out.textContent = '';

    var score = el('div', 'geo-score');
    var big = el('p', 'geo-big', String(r.score));
    big.appendChild(el('small', null, '/100'));
    var side = el('div');
    side.appendChild(el('p', 'geo-host', 'Resultat for ' + r.host));
    side.appendChild(el('p', 'geo-verdict', r.verdict));
    score.appendChild(big); score.appendChild(side);
    out.appendChild(score);

    var pl = el('ul', 'geo-pillars');
    r.pillars.forEach(function (p) {
      var li = el('li', 'geo-pillar');
      var head = el('div', 'geo-pillar-head');
      head.appendChild(el('h3', null, p.name));
      head.appendChild(el('span', 'geo-pillar-num', p.score + '/' + p.max));
      var bar = el('div', 'geo-bar'); var fill = el('i'); bar.appendChild(fill);
      li.appendChild(head); li.appendChild(bar); li.appendChild(el('p', null, p.text));
      pl.appendChild(li);
      requestAnimationFrame(function () { requestAnimationFrame(function () { fill.style.width = Math.round(p.score / p.max * 100) + '%'; }); });
    });
    out.appendChild(pl);

    out.appendChild(el('h2', 'geo-section-title', r.findings.length ? 'Forbedringspunkter' : 'Ingen forbedringspunkter'));
    out.appendChild(el('p', 'geo-sub', r.findings.length
      ? 'Sorteret efter betydning. Start øverst.'
      : 'Din forside består alle de tjek, vi laver. Flot.'));
    r.findings.forEach(function (f) {
      var row = el('div', 'geo-finding');
      row.appendChild(el('div', 'geo-prio ' + f.priority.toLowerCase(), f.label));
      var body = el('div');
      body.appendChild(el('h3', null, f.title));
      body.appendChild(el('p', null, f.why));
      var fix = el('p', 'fix'); fix.appendChild(el('strong', null, 'Sådan retter du det: ')); fix.appendChild(document.createTextNode(f.fix));
      body.appendChild(fix);
      row.appendChild(body); out.appendChild(row);
    });

    if (r.passed.length) {
      var d = el('details', 'geo-ok');
      d.appendChild(el('summary', null, 'Allerede på plads (' + r.passed.length + ')'));
      var ul = el('ul');
      r.passed.forEach(function (t) { ul.appendChild(el('li', null, t)); });
      d.appendChild(ul); out.appendChild(d);
    }

    var help = el('div', 'geo-help');
    var txt = el('div');
    txt.appendChild(el('h2', null, 'Vil du have hjælp til at rette det?'));
    txt.appendChild(el('p', null, 'Nexter kan lave rettelserne for dig. Skriv til os, så tager vi en uforpligtende snak.'));
    var a = el('a', 'btn-primary', 'Få hjælp af Nexter');
    a.href = 'mailto:Kontakt@nexter.dk?subject=' + encodeURIComponent('GEO-tjek af ' + r.host) +
      '&body=' + encodeURIComponent('Hej Nexter\n\nJeg har kørt GEO-tjekket på ' + r.host + ' (score ' + r.score + '/100) og vil gerne have hjælp til forbedringerne.\n');
    help.appendChild(txt); help.appendChild(a);
    out.appendChild(help);

    out.hidden = false;
    out.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!API) return;
    var v = input.value.trim();
    if (!v) { setStatus('Skriv adressen på din hjemmeside, fx dinvirksomhed.dk.', true); input.focus(); return; }
    btn.disabled = true; btn.textContent = 'Tjekker …';
    setStatus('Vi læser din hjemmeside. Det tager typisk 3-10 sekunder.');
    out.hidden = true;
    fetch(API + '/?url=' + encodeURIComponent(v), { headers: { accept: 'application/json' } })
      .then(function (res) { return res.json().then(function (data) { return { ok: res.ok, data: data }; }); })
      .then(function (r) {
        if (!r.ok) { setStatus((r.data && r.data.message) || 'Noget gik galt. Prøv igen.', true); return; }
        setStatus('');
        render(r.data);
      })
      .catch(function () { setStatus('Vi kunne ikke få forbindelse til tjekket. Prøv igen om et øjeblik.', true); })
      .then(function () { btn.disabled = false; btn.textContent = 'Tjek min hjemmeside'; });
  });
})();
