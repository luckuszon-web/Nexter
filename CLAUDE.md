# Nexter (nexter.dk)

De globale regler ligger i `~/.claude/CLAUDE.md` (kilde: `_erfaringer/CLAUDE-global.md`). Her står kun det, der gælder for dette repo.

## Opbygning
- Statisk site på GitHub Pages med domænet nexter.dk (`CNAME`). Ingen build.
- Sider: `index.html`, `beregn-pris.html` og `privatlivspolitik.html`. Fælles styling i `style.css`.
- Menu, mobilmenu og footer ligger kun i `site.js`. Ret dem dér, aldrig i de enkelte sider.
  Footerens kolonner og links står i listen `footerCols` øverst i `site.js`. En ny side kommer med i footeren ved at tilføje én linje dér. Hæv `?v=` på `site.js` og `style.css` på alle sider, når de ændres, så besøgende får den nye version.
- `geo-audit.html` er det gratis GEO-tjek. Det kræver en Cloudflare Worker (kode og udrulning i `_geo-audit/`) og kører på `nexter-geo-audit.nexter.workers.dev` (adressen står som `GEO_API` i `site.js`). Slås fra ved at tømme `GEO_API`.
- Cookiebot (samtykke) står som første script i `<head>` på alle sider. Marketing- og statistikscripts skal have `type="text/plain" data-cookieconsent="marketing"` (eller `statistics`), så de først starter efter samtykke. Tilføj aldrig tredjepartsscripts uden det.
- Skrifttypen (Plus Jakarta Sans) er selvhostet i `fonts/` og defineret i `style.css`. Brug aldrig Google Fonts.
- `playground.html` (adresse `/playground`) viser interaktive branchedemoer. Al data (navne, tekster, priser) står i `demos/demos.js`; hver demo er én fil i `demos/` med `mount(el, { config })`. Versionsnummeret står kun på `demos/playground.js` i `playground.html` og arves af de andre moduler.
- `hemmelig-afgang/` (adresse `/hemmelig-afgang/`) er gaveproduktet Hemmelig Afgang. Mappen er en kopi fra repoet
  luckuszon-web/gaveskabelon (`tools/til-nexter.sh`). Ret aldrig filerne her: ret i gaveskabelon og kopiér igen.
  Siden har sit eget design og bruger ingen cookies, derfor ingen Cookiebot og ingen `site.js`.
- `kundepleje.html` (adresse `/kundepleje`, menupunkt "Kundepleje") sælger opsætning og drift af SMS- og mailbeskeder til virksomheder med faste kunder (frisører, barberer, negle, vipper og bryn, hudpleje, massage, personlig træning, hundefrisører, bilværksteder; klinikker kun som note). Pris efter bookinger om ugen (under 75, 75-200, over 200), alle beskeder med, no cure, no pay (pengene tilbage, hvis der ikke kan vises resultater inden for 90 dage). Sælger er LEBK HOLDING ApS (samme Stripe-konto som Hemmelig Afgang), som ikke er momsregistreret, så der lægges ingen moms på. Bliver selskabet momsregistreret: slå moms til i Stripe (momsregistrering + automatisk moms på betalingslinkene) og ret teksterne. Stripe-opsætningen står i `_kundepleje/stripe.md`. "Bestil nu" går til Stripe-betaling, når der står live-links i `BETALING` nederst i siden; ellers til formularen med en bestilling udfyldt. `?betaltest` i adressen bruger testlinkene fra sandkassen. Betingelserne ligger i `kundepleje-betingelser.html` og databehandleraftalen i `kundepleje-databehandleraftale.html` (begge udkast, noindex, ikke i sitemap). Priserne står også i `llms.txt` og i sidens JSON-LD og skal rettes alle tre steder. Forretningsplanen ligger som delt dokument (Claude Docs). Flow-eksemplet kan skiftes mellem herreklip (Mads/Jonas, 3 dage, 4 og 7 uger) og dameklip og farve (Maja/Sofie, 1 uge, 6 og 10 uger); teksterne til skiftet står i data-objektet `D` i scriptet nederst. Eksempelmailene (Studio Nord, opdigtet salon) ligger i `eksempler/` som rigtige HTML-mails (tabeller, inline-styling, noindex) og vises direkte på siden i afsnittet "Sådan ser mailene ud" (skaleret ned i en ramme, man kan scrolle i). Fotoene i `img/mail/` er fra Unsplash (fri kommerciel brug); brug aldrig tegnede eller AI-lignende produktbilleder.
- Billeder ligger i `img/`. Skærmbilleder til tjek gemmes i `screenshots/`.
- `llms.txt`, `robots.txt` og `sitemap.xml` skal opdateres, når en side tilføjes eller omdøbes.

## Regler for dette repo
- `CNAME` må ikke ændres eller slettes.
- Mapper, der starter med `_`, udgives ikke. Brug dem til interne noter og skabeloner.
- Målgruppen er lokale danske virksomheder (håndværkere, restauranter, caféer og butikker). Fakta som leveringstid og support står i `llms.txt` og skal være ens på hele sitet.
