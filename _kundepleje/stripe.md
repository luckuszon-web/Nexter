# Kundepleje i Stripe

Bygget i **Nexter sandbox** (testtilstand, `acct_1Ukna5AZL9JNwbp2`). Skal genskabes i live-kontoen med samme opsætning.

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
3. Stripe Dashboard: slå "Adaptive Pricing" fra, så kunderne altid betaler i DKK.
4. Stripe Dashboard: sæt URL til servicevilkår (nexter.dk/kundepleje-betingelser), hvis betingelserne skal accepteres med et flueben.
5. Jurist på betingelserne, og sælger (selskab, CVR, adresse) skrevet ind.
