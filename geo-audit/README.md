# Nexters gratis GEO-tjek

Besøgende skriver deres adresse på `geo-audit.html`. Siden kalder en lille Cloudflare Worker, som henter kundens
forside samt `robots.txt`, `llms.txt` og sitemap, analyserer dem og returnerer en score (0-100) og forbedringspunkter.
GitHub Pages kan ikke hente andre sites (CORS) eller køre servercode, derfor Workeren.

## Filer
- `analyze.js`  analysen (ren funktion, ingen netværk). Her ligger alle tjek, point og tekster.
- `collect.js`  henter siderne, validerer adressen (afviser localhost, IP-adresser, interne domæner) og kalder analysen.
- `worker.js`   Workerens indgang: CORS (kun nexter.dk), rate limit pr. IP, fejlbeskeder.
- `wrangler.toml`  Worker-konfiguration.

## Udrulning (én gang, gratis plan rækker)
1. Opret en gratis konto på cloudflare.com.
2. `cd geo-audit && npx wrangler login && npx wrangler deploy`
3. Wrangler skriver adressen, fx `https://nexter-geo-audit.<dit-navn>.workers.dev`.
4. Indsæt adressen i `build.mjs` (øverst): `const GEO_API = 'https://nexter-geo-audit.<dit-navn>.workers.dev';`
   Kør derefter `node build.mjs` og commit. Det tænder siden, menupunktet "GEO-tjek" og footerlinket.
5. (Valgfrit) Tilføj `geo-audit.html` til `sitemap.xml` og `llms.txt`.
6. (Anbefalet) Opret en Rate Limiting-regel i Cloudflare på Workeren, fx 10 forespørgsler pr. minut pr. IP.

Lokal test af analysen: `node -e "import('./collect.js').then(m=>m.audit('dinvirksomhed.dk')).then(r=>console.log(r.score,r.findings))"`
(Node 22+).

## Justér scoren
Alle point og tekster står i `analyze.js` (søjlerne Adgang, Forståelse, Citerbarhed, Dybde à 25 point).

## Menu og footer
Menu og footer er defineret i `build.mjs` og skrives ind i alle sider som almindelig HTML mellem
`<!--SITE:NAV-->`/`<!--SITE:FOOTER-->`-markørerne. Ret dem i `build.mjs` og kør `node build.mjs`.
