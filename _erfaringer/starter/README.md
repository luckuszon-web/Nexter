# Nexter-starter (Eleventy)

Startskabelon til firmahjemmesider. Bygget på strukturen fra NadjaKuszon, den mest modne af Nexters sider,
og med de rettelser, der ellers er lavet bagefter i de andre projekter, lagt ind fra start.

## Ny side på 10 trin
1. Opret et nyt repo, og kopier indholdet af denne mappe ind (uden `node_modules` og `_site`).
2. Udfyld `src/_data/site.json`: navn, CVR, adresse, kontakt, Formspree-endpoint og menu.
   Alt i header, footer, privatlivspolitik, JSON-LD og llms.txt kommer herfra.
3. Skriv FAQ i `src/_data/faq.json`. Svar først, kort og konkret.
4. Ret farverne øverst i `src/assets/css/style.css` (kun variablerne).
5. Hent skrifter: `python3 tools/hent-skrifter.py "Inter:wght@400;600;700"`, og sæt `--sans` og `--serif`.
6. Læg kundens logo i `src/favicon.svg` og billeder i `src/assets/img/` som WebP med danske alt-tekster.
7. Skriv siderne i `src/` (`.njk`). Hver side har `title` og `description` i toppen.
8. `npm install`, derefter `npm start` (lokal preview) og `npm test` (bygger og tjekker).
9. Push til `main`. Vælg i repoets Settings > Pages: "Source: GitHub Actions".
   Siden kommer på `github.io/RepoNavn/` som preview med noindex.
10. Når DNS peger på GitHub: læg domænet i `src/CNAME` (én linje, fx `www.kunde.dk`), og sæt `url` i site.json.
    Så går siden live på domænet og bliver indekseret. Tilføj ikke CNAME før DNS er klar.

## Hvad tjekket fanger (`npm test`)
- Titel, beskrivelse, præcis én H1 og canonical på hver side, og ingen dubletter.
- Tankestreger (– og —) i teksten.
- Skrifter eller ikoner hentet udefra, og eksterne scripts uden samtykke.
- CVR i footeren og link til privatlivspolitik på alle sider.
- Billeder uden alt-tekst, base64-billeder, Cloudflare-sløret e-mail og ufortolkede `{{ }}`.
- At robots.txt, sitemap.xml og llms.txt findes.
GitHub Actions kører tjekket ved hvert push og udgiver ikke, hvis det fejler.

## Filer
```
src/_data/site.json        firmaoplysninger, menu og sporing (ét sted)
src/_data/faq.json         FAQ til siden, FAQPage-schema og llms.txt
src/_includes/layouts/     base.njk: head med SEO, header, footer og cookiebanner
src/_includes/partials/    faq, kontaktformular (Formspree AJAX) og cookiebanner
src/_includes/schema/      JSON-LD: virksomhed, brødkrummer og FAQ
src/assets/                css, js, fonts og img (kopieres uændret)
src/*.njk                  sider, sitemap.xml, robots.txt og llms.txt
scripts/check.mjs          kvalitetstjek af den byggede side
tools/hent-skrifter.py     hent og selvhost skrifter fra Google Fonts
.github/workflows/         byg, tjek og udgiv på GitHub Pages
```

## Sporing og cookies
Sæt `tracking.gtm` og/eller `tracking.metaPixel` i site.json. Så vises cookiebanneret, privatlivspolitikken
nævner tjenesterne, og scripts indlæses først efter et ja. Er felterne tomme, er der intet banner.
