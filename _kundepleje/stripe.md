# Kundepleje i Stripe

Først bygget i **Nexter sandbox** (testtilstand, `acct_1Ukna5AZL9JNwbp2`). Skal genskabes i live-kontoen med samme opsætning.

## Opsætning
- Momsregistrering: Danmark, standard (Stripe Tax). Verificeret: 495 kr. + 25 % = 618,75 kr. (`standard_rated`).
- Produkt: "Kundepleje med SMS og mail" (`prod_VrIUkGPA9raNh3`), tax code `txcd_20030000`.
- Priser (DKK, månedlig, ekskl. moms, `tax_behavior: exclusive`):
  - Lille, under 300 bookinger: 495 kr. (`price_1UpZtIAZL9JNwbp2Je4K2h5B`, lookup `kundepleje_lille`)
  - Mellem, 300-800: 795 kr. (`price_1UpZtKAZL9JNwbp2VXUbQQBr`, lookup `kundepleje_mellem`)
  - Stor, over 800: 1.195 kr. (`price_1UpZtNAZL9JNwbp2kAdDDQhk`, lookup `kundepleje_stor`)
- Betalingslinks (alle med automatisk moms, faktureringsadresse, CVR/momsnummer, virksomhedsnavn + navn, telefon,
  ekstra felter: hjemmeside, branche, bookingsystem, tekst om binding og betingelser, videre til nexter.dk/kundepleje-tak):
  - Lille: https://buy.stripe.com/test_bJe6oG4TKaCa5Rf6xN7bW05 (`plink_1UpZtrAZL9JNwbp2mWqq0Yeb`)
  - Mellem: https://buy.stripe.com/test_14A9ASfyo4dMenLf4j7bW06 (`plink_1UpZujAZL9JNwbp2NPeSG2Ut`)
  - Stor: https://buy.stripe.com/test_eVq5kCeuk25E4Nb3lB7bW07 (`plink_1UpZumAZL9JNwbp2wyagWqUl`)

## Før live
1. Genskab ovenstående i live-kontoen (momsregistrering, produkt, priser, links).
2. Indsæt live-linkene i `BETALING` nederst i `kundepleje.html`. Så vises "Bestil nu".
3. Adaptive Pricing kan ikke slås fra på betalingslinks. Danske kunder ser kun DKK, og Nexter modtager altid DKK. Besluttet at det er nok (22. december 2026). Skal det være 100 % DKK, skal der bruges Stripe Checkout med en serverfunktion.
4. Stripe Dashboard: sæt URL til servicevilkår (nexter.dk/kundepleje-betingelser), hvis betingelserne skal accepteres med et flueben.
5. Jurist på betingelserne, og sælger (selskab, CVR, adresse) skrevet ind.

## Live (oprettet 22. december 2026)
Konto `acct_1Um8VQAVSejpVzB5` (LEBK HOLDING ApS, samme som Hemmelig Afgang). Ikke momsregistreret, så linkene lægger ingen moms på
(ingen automatisk moms, ingen momsregistrering i Stripe). CVR/momsnummer indsamles stadig til fakturaen.
- Produkt: `prod_VrIf3KLaaDJoty`
- Lille: `price_1Upa46AVSejpVzB5i7krpt87`, `plink_1Upa46AVSejpVzB5F9V4f6Y5`, https://buy.stripe.com/8x2cN42KQ2UB7ZN1uE7ok01
- Mellem: `price_1Upa46AVSejpVzB5cNIj5wWd`, `plink_1Upa47AVSejpVzB5LTrFWetV`, https://buy.stripe.com/28E6oG1GM0MtbbZflu7ok02
- Stor: `price_1Upa47AVSejpVzB53262lj6R`, `plink_1Upa47AVSejpVzB5jbLje7Zy`, https://buy.stripe.com/28E14metycvb2Ftehq7ok03

Linkene står i `BETALING` nederst i `kundepleje.html`. Oprettet med en begrænset live-nøgle gemt som netværkshemmelighed for api.stripe.com.
Bliver selskabet momsregistreret: opret momsregistrering for DK, og slå automatisk moms til på de tre links.

## Størrelser om ugen (22. december 2026)
Størrelserne er skiftet fra bookinger om måneden til om ugen: Lille under 75, Mellem 75-200, Stor over 200.
- Priserne er de samme (beløb og id'er). Kaldenavne og metadata er rettet i både live og sandkasse.
- Beskrivelsen på abonnementet kan ikke ændres på et betalingslink, så der er lavet nye live-links:
  - Lille: `plink_1UpaseAVSejpVzB5FfnlfBjL`, https://buy.stripe.com/5kQaEWdpucvb1Bpa1a7ok04
  - Mellem: `plink_1UpaseAVSejpVzB5NhgfGEMR`, https://buy.stripe.com/7sYcN4dpu8eVeob8X67ok05
  - Stor: `plink_1UpaseAVSejpVzB5LH7ZSL1f`, https://buy.stripe.com/dRm00i99e2UBa7Vgpy7ok06
- De gamle live-links (…ok01, …ok02, …ok03) er deaktiveret.
- Sandkassens testlinks er beholdt. Deres abonnementsbeskrivelse siger stadig "om måneden", men det ser kun testkøb.

## Kundeportal (mangler)
Den begrænsede nøgle har ikke adgang til kundeportalen. Slå den til i Stripe: Indstillinger, Billing, Kundeportal.
Tillad skift af kort, fakturahistorik og ret af e-mail, adresse og CVR. Slå opsigelse fra (3 måneders binding; opsigelse sker på mail).
Aktivér login-linket og sæt det ind på takkesiden og i betingelserne.
