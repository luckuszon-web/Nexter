// GEO-audit: ren analyse (ingen netværk, ingen DOM). Bruges af Workeren og kan testes i Node.
// Scoren er 6 områder (4 om AI, 1 om Google-SEO og 1 om hastighed) = 100 point.

export const AI_BOTS = [
  ['GPTBot', 'OpenAI (ChatGPT)'],
  ['OAI-SearchBot', 'OpenAI søgning'],
  ['ChatGPT-User', 'ChatGPT-brugere'],
  ['ClaudeBot', 'Anthropic (Claude)'],
  ['PerplexityBot', 'Perplexity'],
  ['Google-Extended', 'Google (Gemini)'],
  ['Applebot-Extended', 'Apple'],
];

const PRIORITY = { P1: 'Vigtigt', P2: 'Bør rettes', P3: 'Finpudsning' };

// ---------- små hjælpere ----------
const attr = (tag, name) => {
  const m = tag.match(new RegExp('\\b' + name + '\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\'|([^\\s>]+))', 'i'));
  return m ? (m[1] ?? m[2] ?? m[3] ?? '') : null;
};
const tags = (html, name) => html.match(new RegExp('<' + name + '\\b[^>]*>', 'gi')) || [];
const decode = (s) => s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#?\w+;/g, ' ');
const textOf = (html) => decode(html.replace(/<(script|style|noscript|svg|template)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<!--[\s\S]*?-->/g, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const words = (s) => (s.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) || []).length;

function parseRobots(txt) {
  const groups = []; const sitemaps = []; let cur = null; let lastUA = false;
  for (let line of (txt || '').split(/\r?\n/)) {
    line = line.replace(/#.*/, '').trim(); if (!line) continue;
    const i = line.indexOf(':'); if (i < 0) continue;
    const k = line.slice(0, i).trim().toLowerCase(); const v = line.slice(i + 1).trim();
    if (k === 'user-agent') { if (!cur || !lastUA) { cur = { agents: [], rules: [] }; groups.push(cur); } cur.agents.push(v.toLowerCase()); lastUA = true; }
    else { lastUA = false; if (k === 'sitemap') sitemaps.push(v); else if (cur && (k === 'allow' || k === 'disallow')) cur.rules.push([k, v]); }
  }
  return { groups, sitemaps };
}
function botBlocked(robots, bot) {
  const b = bot.toLowerCase();
  const g = robots.groups.find((x) => x.agents.includes(b)) || robots.groups.find((x) => x.agents.includes('*'));
  if (!g) return false;
  const dis = g.rules.some(([k, v]) => k === 'disallow' && v === '/');
  const allow = g.rules.some(([k, v]) => k === 'allow' && v === '/');
  return dis && !allow;
}

function jsonLd(html) {
  const nodes = [];
  const re = /<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = re.exec(html))) {
    try {
      const data = JSON.parse(m[1].trim());
      const list = Array.isArray(data) ? data : [data];
      for (const d of list) {
        if (d && Array.isArray(d['@graph'])) nodes.push(...d['@graph']); else if (d) nodes.push(d);
      }
    } catch { /* ugyldig JSON-LD ignoreres */ }
  }
  return nodes;
}
const typesOf = (n) => [].concat(n && n['@type'] ? n['@type'] : []).map(String);
const isEntity = (n) => typesOf(n).some((t) => /(Organization|Business|Service|Corporation|Person|Store|Restaurant|Clinic|Practice)$/.test(t));

// ---------- analysen ----------
export function analyze({ url, status, html, headers = {}, ttfb = null, robotsTxt = null, llmsTxt = null, sitemapOk = false }) {
  const u = new URL(url);
  const pillars = {
    access: { key: 'access', name: 'Kan AI finde dig?', max: 18, score: 0, text: 'Må og kan Google, ChatGPT og andre AI-tjenester læse din hjemmeside?' },
    understanding: { key: 'understanding', name: 'Kan AI forstå, hvem du er?', max: 18, score: 0, text: 'Fortæller siden tydeligt, hvem virksomheden er, og hvad den laver?' },
    citability: { key: 'citability', name: 'Kan AI citere dig?', max: 18, score: 0, text: 'Er teksten skrevet, så AI kan tage et svar direkte fra den?' },
    depth: { key: 'depth', name: 'Er der nok at komme efter?', max: 12, score: 0, text: 'Er der tekst nok til, at AI kan forklare, hvad du laver?' },
    seo: { key: 'seo', name: 'Er siden klar til Google?', max: 18, score: 0, text: 'Er det grundlæggende på plads, så Google kan vise siden godt i søgeresultaterne?' },
    speed: { key: 'speed', name: 'Er siden hurtig?', max: 16, score: 0, text: 'Svarer siden hurtigt, og er den let at indlæse, også på mobil?' },
  };
  const findings = []; const passed = [];
  const check = (pillar, max, earned, ok, info) => {
    const e = Math.max(0, Math.min(max, Math.round(earned * 10) / 10));
    pillars[pillar].score += e;
    if (e >= max - 0.01) passed.push(ok);
    else findings.push({ pillar, priority: info.priority, label: PRIORITY[info.priority], title: info.title, why: info.why, fix: info.fix, points: Math.round((max - e) * 10) / 10 });
  };

  // ----- udtræk -----
  const robots = robotsTxt != null ? parseRobots(robotsTxt) : null;
  const title = (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [, ''])[1].replace(/\s+/g, ' ').trim();
  const metas = tags(html, 'meta');
  const meta = (key) => { const t = metas.find((x) => (attr(x, 'name') || attr(x, 'property') || '').toLowerCase() === key); return t ? (attr(t, 'content') || '').trim() : ''; };
  const lang = (html.match(/<html\b[^>]*>/i) || [''])[0]; const hasLang = !!attr(lang, 'lang');
  const canonical = tags(html, 'link').find((x) => (attr(x, 'rel') || '').toLowerCase().split(/\s+/).includes('canonical'));
  const ld = jsonLd(html);
  const entity = ld.find((n) => isEntity(n));
  const schemaTypes = [...new Set(ld.flatMap(typesOf))];
  const sameAs = ld.filter((n) => isEntity(n)).flatMap((n) => [].concat(n.sameAs || [])).filter((x) => typeof x === 'string' && /^https?:\/\//.test(x));
  const h1s = (html.match(/<h1\b[\s\S]*?<\/h1>/gi) || []).map((x) => textOf(x)).filter(Boolean);
  const h2s = (html.match(/<h2\b[\s\S]*?<\/h2>/gi) || []).length;
  const body = (html.match(/<body\b[\s\S]*<\/body>/i) || [html])[0];
  const text = textOf(body);
  const wordCount = words(text);
  const imgs = tags(html, 'img').filter((t) => !(attr(t, 'width') === '1' && attr(t, 'height') === '1'));
  const imgsNoAlt = imgs.filter((t) => attr(t, 'alt') === null).length;
  const hrefs = tags(html, 'a').map((t) => attr(t, 'href')).filter((h) => h && !/^(#|mailto:|tel:|javascript:)/i.test(h));
  let internal = 0; let external = 0;
  for (const h of hrefs) { try { const x = new URL(h, u); (x.hostname.replace(/^www\./, '') === u.hostname.replace(/^www\./, '') ? internal++ : external++); } catch { /* ignorer */ } }
  const detailsCount = tags(html, 'details').length;
  const questionHeadings = (html.match(/<h[2-4]\b[\s\S]*?<\/h[2-4]>/gi) || []).filter((h) => /\?\s*(<|$)/.test(textOf(h) + '<')).length;
  const hasFaqSchema = ld.some((n) => typesOf(n).includes('FAQPage'));
  const hasList = /<ul\b[\s\S]*?(<li\b[\s\S]*?){3,}<\/ul>/i.test(html) || /<ol\b[\s\S]*?(<li\b[\s\S]*?){3,}<\/ol>/i.test(html) || /<table\b/i.test(html) || /<dl\b/i.test(html);
  const mainHtml = (html.match(/<main\b[\s\S]*?<\/main>/i) || [body])[0];
  const firstP = (mainHtml.match(/<p\b[\s\S]*?<\/p>/gi) || []).map(textOf).find((p) => words(p) >= 8) || '';
  const hasEmail = /mailto:[^\s"'>]+/i.test(html) || /[\w.+-]+@[\w-]+\.[\w.-]+/.test(text);
  const hasPhone = /href\s*=\s*["']tel:/i.test(html) || /(\+\d{2}[\s\d]{8,}|\b\d{2}[\s]?\d{2}[\s]?\d{2}[\s]?\d{2}\b)/.test(text);
  const hasDate = ld.some((n) => n.dateModified || n.datePublished) || /<time\b[^>]*datetime/i.test(html) || !!meta('article:modified_time') || !!headers['last-modified'];
  const spaShell = /<div\b[^>]*id\s*=\s*["'](root|app|__next|__nuxt)["']/i.test(html);

  // ================= ADGANG (25) =================
  check('access', 2, u.protocol === 'https:' ? 2 : 0, 'Siden leveres via HTTPS',
    { priority: 'P1', title: 'Siden bruges ikke via HTTPS', why: 'Søgemaskiner og AI foretrækker sikre sider, og browsere advarer besøgende om usikre sider.', fix: 'Aktivér et SSL-certifikat og send al trafik videre til https://.' });

  check('access', 2, status >= 200 && status < 300 ? 2 : 0, 'Forsiden svarer korrekt (HTTP 200)',
    { priority: 'P1', title: 'Forsiden svarer ikke korrekt', why: 'Hvis siden giver fejl, kan crawlere slet ikke læse den.', fix: 'Sørg for, at forsiden returnerer HTTP 200 uden omveje.' });

  check('access', 2, robots ? 2 : 0, 'robots.txt findes',
    { priority: 'P3', title: 'Ingen robots.txt', why: 'robots.txt er stedet, hvor du fortæller crawlere, hvad de må. Uden den er reglerne uklare.', fix: 'Opret /robots.txt og angiv, at AI-crawlere og søgemaskiner er velkomne, samt hvor din sitemap ligger.' });

  const blocked = robots ? AI_BOTS.filter(([b]) => botBlocked(robots, b)) : [];
  check('access', 7, 7 * (AI_BOTS.length - blocked.length) / AI_BOTS.length, 'Ingen AI-crawlere er blokeret i robots.txt',
    { priority: 'P1', title: 'Blokerer AI-crawlere: ' + blocked.map(([b]) => b).join(', '), why: 'Når en AI-crawler er blokeret, kan ' + blocked.map(([, n]) => n).join(', ') + ' ikke læse din side og kan derfor ikke nævne dig i svar.', fix: 'Fjern "Disallow: /" for disse crawlere i robots.txt, eller tillad dem eksplicit med "Allow: /".' });

  const sitemapListed = !!(robots && robots.sitemaps.length);
  check('seo', 2, sitemapOk ? 2 : (sitemapListed ? 1 : 0), 'Sitemap findes og kan hentes',
    { priority: 'P2', title: sitemapListed ? 'Sitemap kunne ikke hentes' : 'Ingen sitemap', why: 'En sitemap hjælper både Google og AI med at finde alle dine sider.', fix: 'Opret /sitemap.xml og henvis til den i robots.txt med linjen "Sitemap: https://dit-domæne.dk/sitemap.xml".' });

  const llmsOk = llmsTxt && /^\s*#\s+\S/m.test(llmsTxt);
  const llmsStructured = llmsOk && /^\s*>\s+\S/m.test(llmsTxt) && /\]\(https?:\/\//.test(llmsTxt);
  if (!llmsTxt) {
    check('access', 5, 0, '', { priority: 'P2', title: 'Ingen llms.txt', why: 'llms.txt er en lille tekstfil, der giver AI et kort, ærligt overblik over, hvem du er, og hvilke sider der er vigtigst. Den gør det nemmere for AI at forstå og citere dig korrekt.', fix: 'Opret /llms.txt med dit firmanavn som overskrift, en kort beskrivelse, dine ydelser, fakta og links til vigtige sider.' });
  } else {
    check('access', 5, llmsOk ? (llmsStructured ? 5 : 4) : 2, 'llms.txt findes og er opbygget korrekt',
      { priority: 'P3', title: 'llms.txt kan forbedres', why: 'Filen findes, men mangler struktur, som AI nemt kan læse.', fix: 'Start med "# Firmanavn", tilføj en kort beskrivelse som citat (">") og links til dine vigtigste sider i punktform.' });
  }

  // ================= FORSTÅELSE (25) =================
  check('seo', 3, title ? (title.length >= 15 && title.length <= 70 ? 3 : 1.5) : 0, 'Sidetitlen er tydelig og af passende længde',
    { priority: 'P2', title: title ? 'Sidetitlen har ikke ideel længde (' + title.length + ' tegn)' : 'Siden mangler en titel', why: 'Titlen er det første, både søgemaskiner og AI bruger til at forstå, hvad siden handler om.', fix: 'Skriv en titel på 30-60 tegn med dit firmanavn og det, du tilbyder.' });

  const desc = meta('description');
  check('seo', 3, desc ? (desc.length >= 70 && desc.length <= 170 ? 3 : 1.5) : 0, 'Meta-beskrivelsen er tydelig og af passende længde',
    { priority: 'P2', title: desc ? 'Meta-beskrivelsen har ikke ideel længde (' + desc.length + ' tegn)' : 'Mangler meta-beskrivelse', why: 'Beskrivelsen bruges som resumé af din side i søgeresultater og af AI.', fix: 'Skriv 80-160 tegn, der klart siger, hvem du er, og hvad du hjælper med.' });

  check('understanding', 2, hasLang ? 2 : 0, 'Sproget er angivet (lang)',
    { priority: 'P3', title: 'Sprog er ikke angivet', why: 'AI og søgemaskiner bruger sprogangivelsen til at vise siden til de rette brugere.', fix: 'Tilføj lang="da" på <html>-tagget.' });

  check('seo', 1, canonical ? 1 : 0, 'Canonical-link er sat',
    { priority: 'P3', title: 'Mangler canonical-link', why: 'Et canonical-link fortæller, hvilken adresse der er den rigtige, og undgår dubletter.', fix: 'Tilføj <link rel="canonical" href="https://dit-domæne.dk/"> i <head>.' });

  check('understanding', 4, ld.length ? 4 : 0, 'Struktureret data (JSON-LD) findes',
    { priority: 'P2', title: 'Ingen struktureret data (schema.org)', why: 'Struktureret data fortæller maskiner præcist, hvad din side er, uden at de skal gætte.', fix: 'Tilføj JSON-LD med din virksomhed (Organization eller LocalBusiness) og dine ydelser.' });

  const entityOk = entity && entity.name && (entity.url || entity['@id']);
  check('understanding', 4, entityOk ? 4 : (entity ? 2 : 0), 'Virksomheden er beskrevet som entitet i schema',
    { priority: 'P2', title: entity ? 'Virksomhedens schema mangler navn eller adresse' : 'Ingen virksomhed i schema', why: 'AI bygger sin viden om virksomheder op omkring entiteter. Uden en tydelig entitet er det svært at kende dig.', fix: 'Tilføj et Organization/LocalBusiness-objekt med name, url, logo og beskrivelse.' });

  check('understanding', 7, sameAs.length >= 2 ? 7 : (sameAs.length === 1 ? 3.5 : 0), 'sameAs-links peger på din virksomheds profiler',
    { priority: 'P2', title: 'Ingen (eller kun ét) sameAs-link i schema', why: 'AI bruger sameAs til at krydstjekke din identitet mod fx CVR, LinkedIn og Google Business. Uden dem kan din virksomhed ikke bekræftes.', fix: 'Tilføj "sameAs" med links til fx LinkedIn, Google Business-profil, Facebook og CVR/Proff i din virksomheds schema.' });

  check('understanding', 1, meta('og:title') && meta('og:description') && meta('og:image') ? 1 : 0, 'Open Graph-data er komplet',
    { priority: 'P3', title: 'Open Graph-data er ufuldstændig', why: 'Open Graph styrer, hvordan din side vises, når den deles, og bruges af flere AI-værktøjer.', fix: 'Tilføj og:title, og:description og og:image i <head>.' });

  // ================= CITERBARHED (25) =================
  check('seo', 2, h1s.length === 1 ? 2 : (h1s.length > 1 ? 1 : 0), 'Siden har præcis én H1-overskrift',
    { priority: h1s.length ? 'P3' : 'P2', title: h1s.length ? 'Siden har flere H1-overskrifter (' + h1s.length + ')' : 'Siden mangler en H1-overskrift', why: 'H1 fortæller, hvad siden handler om. AI bruger den som sidens hovedemne.', fix: 'Brug præcis én H1, der beskriver sidens hovedbudskab.' });

  check('seo', 2, Math.min(1, h2s / 3) * 2, 'Indholdet er opdelt med tydelige underoverskrifter',
    { priority: 'P2', title: 'Få underoverskrifter (H2): ' + h2s, why: 'Underoverskrifter opdeler indholdet i emner, som AI kan finde og citere enkeltvis.', fix: 'Del siden op i emner med H2-overskrifter, gerne formuleret som spørgsmål eller klare påstande.' });

  const hasVisibleFaq = detailsCount >= 3 || questionHeadings >= 3;
  check('citability', 6, (hasFaqSchema ? 3 : 0) + (hasVisibleFaq ? 3 : 0), 'Siden har FAQ med spørgsmål og svar',
    { priority: 'P2', title: !hasVisibleFaq && !hasFaqSchema ? 'Ingen FAQ' : (hasVisibleFaq ? 'FAQ mangler FAQPage-schema' : 'Schema for FAQ uden synlig FAQ'), why: 'Spørgsmål og svar er det format, AI-motorer oftest citerer direkte.', fix: 'Tilføj 5-10 ægte spørgsmål med korte, direkte svar, og mærk dem op med FAQPage-schema, så synlig tekst og schema er ens.' });

  check('citability', 3, hasList ? 3 : 0, 'Indholdet bruger lister, tabeller eller faktabokse',
    { priority: 'P3', title: 'Ingen lister eller tabeller', why: 'Punktlister og tabeller er nemme for AI at udtrække og gengive.', fix: 'Opsummér fakta (pris, leveringstid, område) i en liste eller en kort faktaboks.' });

  const fpw = words(firstP);
  check('citability', 3, fpw >= 15 && fpw <= 90 ? 3 : (fpw ? 1.5 : 0), 'Siden åbner med et klart, kort svar',
    { priority: 'P3', title: 'Siden åbner ikke med et klart svar', why: 'AI citerer ofte første afsnit. Det bør sige, hvem du er, og hvad du tilbyder, i få linjer.', fix: 'Skriv et indledende afsnit på 2-3 sætninger, som direkte forklarer, hvad din virksomhed er, og hvem den hjælper.' });

  check('citability', 3, hasEmail || hasPhone ? 3 : 0, 'Kontaktoplysninger er synlige',
    { priority: 'P2', title: 'Ingen synlige kontaktoplysninger', why: 'Kontaktoplysninger er et troværdighedssignal for både mennesker og AI.', fix: 'Vis e-mail og/eller telefonnummer tydeligt på forsiden og i footeren.' });

  check('citability', 3, hasDate ? 3 : 0, 'Siden viser, hvornår den er opdateret',
    { priority: 'P3', title: 'Ingen opdateringsdato', why: 'AI foretrækker friske kilder og kigger efter datosignaler.', fix: 'Tilføj dateModified i schema og/eller en synlig "Opdateret"-dato med <time>.' });

  // ================= DYBDE (25) =================
  const wcScore = wordCount >= 800 ? 6 : wordCount >= 300 ? 3.5 + (wordCount - 300) / 500 * 2.5 : wordCount >= 120 ? 2 : 0;
  check('depth', 6, wcScore, 'Siden har tilstrækkeligt med indhold (' + wordCount + ' ord)',
    { priority: wordCount < 120 ? 'P1' : 'P2', title: 'Lidt indhold på forsiden (' + wordCount + ' ord)', why: 'AI har brug for substans for at kunne forklare, hvad du gør. Meget korte sider citeres sjældent.', fix: 'Uddyb ydelser, målgrupper, fordele og fakta, så forsiden når mindst 500-800 ord.' });

  const jsRisk = wordCount < 150 && (spaShell || (html.match(/<script\b/gi) || []).length >= 4);
  check('depth', 3, jsRisk ? 0 : 3, 'Indholdet står i den leverede HTML',
    { priority: 'P1', title: 'Indholdet ser ud til at kræve JavaScript', why: 'Mange AI-crawlere kører ikke JavaScript. Ser de en tom side, kan de intet citere.', fix: 'Server-render siden eller byg den som statisk HTML, så teksten står i kildekoden.' });

  check('seo', 1, imgs.length === 0 ? 1 : 1 * (1 - imgsNoAlt / imgs.length), 'Alle billeder har alt-tekst',
    { priority: 'P3', title: imgsNoAlt + ' billede(r) mangler alt-tekst', why: 'AI læser alt-tekst som en del af sidens indhold.', fix: 'Tilføj en kort, beskrivende alt-tekst til hvert indholdsbillede (og tom alt="" til dekoration).' });

  check('seo', 1, internal >= 5 ? 1 : internal >= 2 ? 0.5 : 0, 'God intern linkstruktur (' + internal + ' links)',
    { priority: 'P3', title: 'Få interne links (' + internal + ')', why: 'Interne links viser sammenhængen på dit site og hjælper crawlere med at finde dybere sider.', fix: 'Link fra forsiden til dine vigtigste ydelser, om-side og kontaktside.' });

  check('depth', 1, external >= 1 ? 1 : 0, 'Siden henviser til eksterne kilder/profiler',
    { priority: 'P3', title: 'Ingen eksterne links', why: 'Links til profiler og kilder understøtter troværdighed og entiteten bag siden.', fix: 'Link til dine profiler (fx LinkedIn og Google Business) og relevante kilder.' });

  const landmarks = [/<main\b/i, /<nav\b/i, /<footer\b/i].filter((r) => r.test(html)).length;
  check('depth', 2, landmarks >= 3 ? 2 : landmarks >= 2 ? 1 : 0, 'Siden bruger semantiske HTML-elementer',
    { priority: 'P3', title: 'Mangler semantisk struktur (main, nav, footer)', why: 'Semantiske elementer hjælper crawlere med at skelne hovedindhold fra menu og bund.', fix: 'Brug <main> om hovedindholdet, <nav> om menuen og <footer> om bunden.' });

  check('speed', 1, meta('viewport') ? 1 : 0, 'Siden er mobiltilpasset (viewport)',
    { priority: 'P2', title: 'Mangler viewport-tag til mobil', why: 'Mobilvenlighed er et grundlæggende kvalitetssignal.', fix: 'Tilføj <meta name="viewport" content="width=device-width, initial-scale=1">.' });

  // ================= GOOGLE-SEO (18, øvrige SEO-tjek står ovenfor) =================
  const robotsMeta = (meta('robots') + ' ' + meta('googlebot') + ' ' + (headers['x-robots-tag'] || '')).toLowerCase();
  const noindex = /noindex|\bnone\b/.test(robotsMeta);
  check('seo', 3, noindex ? 0 : 3, 'Siden må vises i Google (ingen noindex)',
    { priority: 'P1', title: 'Siden er sat til ikke at blive vist i Google (noindex)', why: 'Med noindex beder siden selv Google og andre søgemaskiner om at lade være med at vise den. Så kan ingen finde den via søgning.', fix: 'Fjern "noindex" fra <meta name="robots"> eller fra X-Robots-Tag-headeren, medmindre siden bevidst skal skjules.' });

  // ================= HASTIGHED (16) =================
  if (ttfb != null) {
    check('speed', 4, ttfb <= 600 ? 4 : ttfb <= 1200 ? 3 : ttfb <= 2500 ? 1.5 : 0, 'Serveren svarer hurtigt (' + ttfb + ' ms)',
      { priority: ttfb > 2500 ? 'P1' : 'P2', title: 'Serveren svarer langsomt (' + ttfb + ' ms)', why: 'Jo længere besøgende venter på det første svar, jo flere går igen, og Google bruger hastighed som kvalitetssignal.', fix: 'Brug hurtigere hosting eller et CDN, slå caching til, og fjern tunge plugins, der kører ved hvert sidekald.' });
  }
  const htmlKb = Math.round(new TextEncoder().encode(html).length / 1024);
  check('speed', 2, htmlKb <= 150 ? 2 : htmlKb <= 400 ? 1 : 0, 'Forsidens HTML er let (' + htmlKb + ' KB)',
    { priority: 'P3', title: 'Forsidens HTML er tung (' + htmlKb + ' KB)', why: 'En stor HTML-fil tager længere tid at hente, især på mobilnet.', fix: 'Fjern indlejret kode og data, der ikke bruges, og flyt store scripts og styles ud i egne filer.' });
  const headHtml = (html.match(/<head\b[\s\S]*?<\/head>/i) || [''])[0];
  const blocking = tags(headHtml, 'script').filter((t) => attr(t, 'src') && attr(t, 'async') === null && attr(t, 'defer') === null && !/module/i.test(attr(t, 'type') || '')).length;
  check('speed', 3, blocking <= 1 ? 3 : blocking <= 3 ? 1.5 : 0, 'Få scripts blokerer visningen af siden',
    { priority: 'P2', title: blocking + ' scripts blokerer visningen af siden', why: 'Scripts i <head> uden async eller defer skal hentes og køres, før browseren kan vise noget.', fix: 'Tilføj defer (eller async) til scripts, der ikke skal køre først, eller flyt dem ned før </body>.' });
  const sheets = tags(html, 'link').filter((t) => (attr(t, 'rel') || '').toLowerCase().split(/\s+/).includes('stylesheet')).length;
  check('speed', 1, sheets <= 3 ? 1 : 0, 'Få stylesheets (' + sheets + ')',
    { priority: 'P3', title: 'Mange stylesheets (' + sheets + ')', why: 'Hvert stylesheet er en ekstra fil, browseren skal hente, før siden vises.', fix: 'Saml dine CSS-filer i én eller to filer.' });
  const contentImgs = imgs.filter((t) => !/^data:/i.test(attr(t, 'src') || ''));
  const later = contentImgs.slice(2);
  const lazyShare = later.length ? later.filter((t) => (attr(t, 'loading') || '').toLowerCase() === 'lazy').length / later.length : 1;
  check('speed', 2, lazyShare >= 0.6 ? 2 : lazyShare >= 0.3 ? 1 : 0, 'Billeder længere nede indlæses først, når de skal bruges',
    { priority: 'P2', title: 'Billeder indlæses alle med det samme', why: 'Når alle billeder hentes, før de er i syne, bliver siden langsommere at åbne, især på mobil.', fix: 'Tilføj loading="lazy" på billeder, der ikke er synlige med det samme.' });
  const isModern = (t) => /\.(webp|avif)(\?|$|\s)/i.test((attr(t, 'src') || '') + ' ' + (attr(t, 'srcset') || '')) || attr(t, 'srcset') !== null;
  const modernShare = contentImgs.length ? (contentImgs.filter(isModern).length + (/<source\b[^>]*type\s*=\s*["']image\/(webp|avif)/i.test(html) ? contentImgs.length : 0)) / contentImgs.length : 1;
  check('speed', 2, modernShare >= 0.6 ? 2 : modernShare >= 0.3 ? 1 : 0, 'Billeder bruger moderne formater eller flere størrelser',
    { priority: 'P3', title: 'Billeder kan gøres lettere', why: 'Billeder er ofte det tungeste på en side. Moderne formater som WebP er typisk 25-50 % mindre end JPG og PNG.', fix: 'Gem billeder som WebP eller AVIF, og brug srcset, så mobiler får en mindre udgave.' });
  const sized = contentImgs.length ? contentImgs.filter((t) => attr(t, 'width') !== null && attr(t, 'height') !== null).length / contentImgs.length : 1;
  check('speed', 1, sized >= 0.8 ? 1 : 0, 'Billeder har faste mål, så siden ikke hopper',
    { priority: 'P3', title: 'Billeder mangler bredde og højde', why: 'Uden faste mål hopper indholdet, mens billederne indlæses. Det irriterer besøgende og trækker ned hos Google.', fix: 'Sæt width og height på hvert <img> (CSS kan stadig gøre dem fleksible).' });

  // ----- samlet -----
  const list = Object.values(pillars).map((p) => ({ ...p, score: Math.round(p.score) }));
  const score = list.reduce((a, p) => a + p.score, 0);
  const order = { P1: 0, P2: 1, P3: 2 };
  findings.sort((a, b) => order[a.priority] - order[b.priority] || b.points - a.points);
  const verdict = score >= 85 ? 'Godt rustet til både Google og AI-svar.' : score >= 65 ? 'Et godt fundament, men med huller, der koster synlighed.' : score >= 40 ? 'Delvist klar. Der er vigtige ting, Google og AI ikke kan se eller forstå.' : 'Ikke klar til Google og AI-søgning. De vigtigste ting mangler.';
  return {
    url, host: u.hostname.replace(/^www\./, ''), score, verdict,
    pillars: list.map(({ key, name, score, max, text }) => ({ key, name, score, max, text })),
    findings, passed: passed.filter(Boolean),
    facts: { ttfb, htmlKb, blockingScripts: blocking, llmsTxt: !!llmsTxt, robotsTxt: !!robots, sitemap: !!sitemapOk, schemaTypes, wordCount, sameAs: sameAs.length, blockedBots: blocked.map(([b]) => b) },
    checkedAt: new Date().toISOString(),
  };
}
