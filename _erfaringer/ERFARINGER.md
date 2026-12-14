# Nexter: erfaringer på tværs af projekter

**Ny firmahjemmeside? Start med `_erfaringer/starter/` (se dens README).** Den har det hele fra afsnit 2 til 7
bygget ind og et tjek, der fanger de klassiske fejl, før siden udgives.

Fælles viden fra Nexters hjemmesider og værktøjer. Læs dette, før et nyt projekt starter, og kopier
afsnittet "Til projektets CLAUDE.md" nederst ind i det nye repo fra dag ét.

Bygget på historikken i: Akupunktoeren, NadjaKuszon, Boisen-erhverv, NikolajHoyer, JesperHusen,
BlackbirdCoffeeHub (Kaffeakademiet), BudgetBunkeren, BrewGo, Nexter, Gave og gaveskabelon.

Mappen starter med `_`, så GitHub Pages (Jekyll) ikke udgiver den på nexter.dk.

## 1. Sådan arbejder ejeren
- Dansk, kort og handlingsorienteret. Ingen bindestreg eller tankestreg mellem sætninger, brug komma
  eller punktum. Det er rettet i Nexter, Boisen-erhverv, NikolajHoyer og hero-tekster flere gange.
- Byg, test og push selv. Spørg kun ved beslutninger, der reelt er ejerens.
- Vis resultatet med skærmbilleder på computer og mobil, før du melder færdig.
- Lav en forhåndsvisning først (fx `new/` eller en GitHub Pages-preview), og gør den til live-siden bagefter.
- Små commits med beskrivende danske titler.

## 2. Designpræferencer, der går igen
Disse er rettet bagefter i mange projekter. Gør dem rigtigt første gang:
- **Lyst og roligt.** Beige eller varm creme baggrund, få eller ingen mørke sektioner, accentfarven kun
  på knapper (Nexter, JesperHusen).
- **Ingen skabelonpræg.** Ingen sektionsetiketter som "01 Vælg din løsning", ingen VERSAL-labels og ingen
  label-bokse (Nexter, JesperHusen).
- **Ingen tom social proof.** Ingen avatarer, stjerner, "+50 tilfredse kunder" eller statistikbjælker uden
  dækning (Nexter). Kun ægte anmeldelser, cases og tal.
- **Kompakt.** Stram luften mellem sektionerne op, og hold forsiden kort. Det mest vigtige skal stå øverst.
- **Større logo.** Det er gjort større bagefter i fire projekter. Start med et tydeligt logo, og gør det
  større på computer end på mobil.
- **Visuelle valg.** Vis ægte miniudgaver af resultatet, ikke skitser eller emojis (gaveskabelon).
- **Ingen scroll-hijack.** Den blev fjernet igen (NikolajHoyer). Brug almindelig scroll med diskret fade.
- **Karruseller.** Tempoet skal passe til indholdet: billeder og eksempler 3 til 5 sekunder, tekst eller
  services 8 sekunder. Stop ved klik, og respektér `prefers-reduced-motion`.

## 3. Mobil (de hyppigste fejl)
- Tjek altid 390 px bredde: ingen tekst eller sider, der er bredere end skærmen. Det er rettet i
  Akupunktoeren, BudgetBunkeren og BlackbirdCoffeeHub.
- Headeren må ikke dække overskriften på undersider.
- Mobilmenuen skal have et tydeligt luk-ikon (X).
- Runde billeder skal være runde, ikke ovale: `aspect-ratio: 1` og `object-fit: cover`.
- Hjemmeskærmsapps på iPhone: brug safe-area-insets, og hold bundmenuen fast i bunden.

## 4. Teknik og standardvalg
- **Hosting:** statiske sider på GitHub Pages. Rene URL'er (`/priser/` i stedet for `priser.html`),
  og links til forsiden går til `/`, ikke `index.html`.
- **Eget domæne:** tilføj først `CNAME`, når DNS er klar. En `CNAME` slår github.io-previewet fra, og
  frem og tilbage med CNAME er sket mange gange (NikolajHoyer, Boisen-erhverv, Akupunktoeren).
- **Cache:** sæt versionsnummer på CSS og JS (`style.css?v=…`), ellers ser kunder gammel CSS. Det er
  rettet i både Akupunktoeren og gaveskabelon.
- **Skrifttyper og ikoner hostes selv.** Ingen Google Fonts eller Font Awesome-kit udefra
  (GDPR, og ikonerne forsvandt i Akupunktoeren).
- **Billeder:** WebP, `loading="lazy"` under folden, beskrivende danske alt-tekster og aldrig
  base64-billeder i HTML. Brug kundens egne billeder og logo fra den gamle side.
- **Formularer:** Formspree via AJAX. Ikke EmailMeForm eller FormSubmit, som begge er skiftet ud.
- **E-mail:** et almindeligt `mailto:`-link. Cloudflares e-mail-sløring ødelægger adressen.
- **Data:** Supabase med RLS slået til. Hemmeligheder kun i miljøvariable, aldrig i repoet.
- **Betaling:** Stripe Payment Links. Test i testtilstand, og skift til live-link før salg.
- **Delte elementer:** menu og footer ét sted (fx `site.js`), så de ikke skal rettes på hver side.
- **Test:** en Playwright-røgtest, der åbner alle sider og fejler ved konsolfejl, og som kører i GitHub Actions.

## 4b. Kodestruktur: vælg den rigtige fra start
Projekterne er bygget på fire forskellige måder. Det koster tid at gentage opbygningen og at rette det samme
på mange sider. Brug denne beslutning:

| Type | Brug | Eksempel |
|---|---|---|
| Firmahjemmeside, 1 til 50 sider | **Nexter-starter** (`_erfaringer/starter`, Eleventy) | NadjaKuszon |
| Én side uden undersider | Nexter-starter alligevel, så footer, SEO og jura følger med | NikolajHoyer |
| Værktøj eller app uden login (fx en generator) | Vanilla ES-moduler, `config.js` som eneste rettested, ingen build | gaveskabelon, BrewGo |
| App med login, data og mange skærme | React og TypeScript med Supabase | BudgetBunkeren |

Undgå:
- **Håndskrevne HTML-sider med kopieret header og footer.** Akupunktoeren har 24 af dem, og hver
  footerændring skulle laves 24 gange ("Update footer contact line sitewide").
- **Next.js til en ren præsentationsside** (JesperHusen). Det kræver server eller eksport og er tungere at
  vedligeholde end Eleventy uden at give kunden mere.
- **Alt i én index.html med base64-billeder** (NikolajHoyer, før oprydningen).

Princippet: alle fakta ét sted. Firmaoplysninger, menu, priser, FAQ og ydelser ligger som data
(`src/_data/*.json`). Header, footer, privatlivspolitik, JSON-LD, sitemap og llms.txt genereres fra dem.
Så kan et tal som "40 års erfaring" aldrig stå forskelligt to steder.

## 5. Jura (hver side, fra start)
- Cookie- og privatlivspolitik, linket fra footeren på alle sider.
- Cookiebanner med ægte samtykke, før Google Tag Manager, Google Ads, Meta Pixel eller Google Maps
  indlæses. Indlejrede kort skal også vente på samtykke.
- Firmanavn, CVR, adresse og e-mail i footeren.
- Webshop: handelsbetingelser, samtykke til straks levering ved digitale varer (ellers 14 dages
  fortrydelsesret), reklamationsret og klageadgang.
- Opdater privatlivspolitikken, når en leverandør skiftes (fx en ny formularudbyder).
- Påstå ikke noget, der ikke kan dokumenteres (fx produktfarver eller tal), og hold tal ens på hele sitet
  ("40 års erfaring" stod forskelligt flere steder i Akupunktoeren).

## 6. SEO og GEO (standardpakke)
- Titel og beskrivelse pr. side, canonical, Open Graph og Twitter Card.
- `robots.txt` og `sitemap.xml` med `lastmod` taget fra git.
- JSON-LD: LocalBusiness eller Organization, BreadcrumbList og FAQPage, når der er en FAQ.
- En FAQ med spørgsmål som overskrifter og svaret først.
- `llms.txt` til AI-assistenter.
- Lokal SEO: nævn byen og området i tekster og titler.
- Til kunder, der arbejder alene: skriv i første person ental (jeg, mig, min).

## 7. Tjekliste før en side går live
- [ ] Mobil 390 px og computer 1440 px gennemgået med skærmbilleder.
- [ ] Ingen konsolfejl, og ingen eksterne skrifttyper eller scripts uden samtykke.
- [ ] Privatlivspolitik, cookiebanner og virksomhedsoplysninger i footeren.
- [ ] SEO-pakken fra afsnit 6.
- [ ] Formularen er testet med en rigtig indsendelse.
- [ ] Logo, favicon og app-ikon er kundens egne.
- [ ] CNAME og DNS er sat, og HTTPS er slået til i GitHub Pages.
- [ ] Footer-credit: "Made by Nexter.dk".

## Til projektets CLAUDE.md
Kopier dette ind i et nyt repo, og tilføj projektets egne regler under det:

```markdown
# <Projektnavn>
Følg Nexters fælles erfaringer: luckuszon-web/nexter, filen _erfaringer/ERFARINGER.md.
Hovedpunkter: dansk uden tankestreger, lyst og kompakt design uden skabelonpræg eller tom social proof,
mobiltest ved 390 px, selvhostede skrifttyper, versionsnumre på CSS og JS, Formspree til formularer,
privatlivspolitik og cookiesamtykke fra start, SEO-pakke med llms.txt.

## Projektets egne regler
- ...
```

## Vedligehold
Når en fejl eller en præference rettes i et projekt, og den kan gå igen, så skriv den ind her.
