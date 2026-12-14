# Globale arbejdsregler for Claude (alle projekter)

Detaljer, begrundelser og eksempler: `_erfaringer/ERFARINGER.md` i repoet luckuszon-web/nexter. Læs kun det afsnit, opgaven kræver.
Projektets egen CLAUDE.md går forud for denne fil.

## Sådan arbejder vi
- Skriv dansk, kort og handlingsorienteret. Ingen bindestreg eller tankestreg mellem sætninger, brug komma eller punktum.
- Byg, test og push selv. Spørg kun ved beslutninger, der reelt er ejerens.
- Meld først færdig, når skærmbilleder ved 390 px og 1440 px er tjekket.
- Lav små commits med beskrivende danske titler.

## Forbrug og kontekst
- Søg med Grep eller Glob før Read. Læs kun de linjer, du skal bruge, og læs ikke en fil igen, som du lige har rettet.
- Kør uafhængige værktøjskald samlet i ét svar.
- Brug kun subagents, når opgaven kræver bred søgning på tværs af mange filer.
- Brug plan mode før ændringer i mere end 3 filer eller i strukturen. Små rettelser laves direkte.
- Ved lange opgaver: skriv status i `task_context.md`, så en ny session kan fortsætte uden at genlæse alt.
- Svar kort: hvad er ændret, og hvad mangler. Gentag ikke kode, der allerede står i filerne.

## Design (rettet i mange projekter, gør det rigtigt første gang)
- Lyst og roligt: beige eller creme baggrund, accentfarve kun på knapper.
- Ingen skabelonpræg: ingen "01"-etiketter, VERSAL-labels eller label-bokse.
- Ingen tom social proof: kun ægte anmeldelser, cases og tal.
- Kompakt: stram luft mellem sektioner, og det vigtigste står øverst.
- Tydeligt logo, større på computer end på mobil.
- Ingen scroll-hijack. Karruseller stopper ved klik og respekterer `prefers-reduced-motion`.

## Mobil
- Ingen vandret scroll ved 390 px. Headeren må ikke dække overskrifter.
- Mobilmenuen har et tydeligt luk-ikon (X). Runde billeder: `aspect-ratio: 1; object-fit: cover`.

## Teknik
- Ny firmaside: brug Nexter-starter (Eleventy) i `_erfaringer/starter/`. Værktøj uden login: vanilla ES-moduler. App med login: React, TypeScript og Supabase.
- Alle fakta ét sted (data-filer), og header og footer deles. Kopiér dem aldrig ind på hver side.
- GitHub Pages med rene URL'er. Tilføj først `CNAME`, når DNS er klar.
- Versionsnummer på CSS og JS (`style.css?v=…`).
- Selvhostede skrifttyper og ikoner. WebP-billeder, `loading="lazy"`, danske alt-tekster og aldrig base64-billeder.
- Formspree via AJAX til formularer, `mailto:` til e-mail.
- Supabase med RLS. Hemmeligheder kun i miljøvariable, aldrig i repoet.
- Stripe Payment Links: test i testtilstand, og skift til live før salg.

## Før en side går live
- Privatlivspolitik, cookiebanner med ægte samtykke før tracking og kort, CVR og adresse i footeren.
- SEO-pakke: titel, beskrivelse, canonical, OG, JSON-LD, sitemap, robots og `llms.txt`.
- Ingen konsolfejl, og formularen er testet med en rigtig indsendelse.
- Footer-credit: "Made by Nexter.dk".

## Vedligehold
Når en fejl eller præference kan gå igen, skriv den i `ERFARINGER.md`. Kun regler, der gælder i hver session, hører hjemme her. Projektspecifikke regler hører hjemme i projektets egen CLAUDE.md. Hold denne fil under 80 linjer.
