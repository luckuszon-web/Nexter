# Playground: parametre og genbrug

Siden ligger på `nexter.dk/playground` (filen `playground.html`). Alt indhold styres fra `demos/demos.js`.

## Sådan retter du

| Hvad | Hvor |
|---|---|
| Pris under en demo | `price` i `demos/demos.js`, fx `'Fra 2.500 kr.'`. Tom = ingen prislinje. |
| Tekst under en demo | `effect` (overskrift) og `description` (1-2 linjer) i `demos/demos.js` |
| Rækkefølge i vælgeren | Rækkefølgen i `DEMOS`. Den første er standard, når der ikke står `?demo=` i adressen. |
| Ny branche | Nyt objekt i `DEMOS` + en demo-fil i `demos/`. `module: null` skjuler den. |
| Anmeldelsesbåndet | `REVIEWS` i `demos/demos.js` (`rating`, `count`, `items`). Fiktive eksempler, mærket som eksempel på siden. |
| Cache efter ændringer | Hæv `?v=` på `demos/playground.js` og `demos/playground.css` i `playground.html`. De andre moduler arver tallet. |

Direkte link til en demo: `https://nexter.dk/playground?demo=<slug>`.
Prisberegneren får demoen med som `beregn-pris.html?demo=<slug>`, viser den øverst og sender den med i forespørgslen.

## Genbrug på en kundeside

Hver demo er én fil uden afhængigheder:

```html
<div id="hero" style="position:relative;height:90vh"></div>
<script type="module">
  import mount from './demos/maler.js';
  const demo = mount(document.getElementById('hero'), {
    config: { title: 'Malerfirma Hansen', colors: { house: '#2a9d8f' } },
    setControls: (knapper) => {},   // valgfri: vis knapperne ("Mal det hele" osv.) selv
    overlay: null,                  // valgfri: lag til tastaturstyring (bruges af Frisør)
  });
  demo.play();
  // demo.pause() / demo.resume() / demo.showFinal() / demo.destroy()
</script>
```

Elementet skal have en højde og `position: relative`. Fonten arves fra `--font-head` og `--font-body`, og ellers bruges systemfonten.

## Parametre pr. demo (`config`)

### Tømrer (`toemrer.js`)
| Parameter | Standard | Betydning |
|---|---|---|
| `kicker` | `TØMRER & SNEDKER` | Lille linje over overskriften |
| `title` | `Bygget til\nat holde` | Overskrift i træet (`\n` = linjeskift) |
| `text`, `button` | | Undertekst og knaptekst |
| `hint` | `Scroll for at høvle` | Vises på touch (mus: "Scroll eller træk for at høvle") |
| `colors.planed` | `#ecc995` | Det høvlede træ |
| `colors.rough` | `#8b6744` | Det ru træ ovenpå |
| `colors.ink` | `#4a2a10` | Tekstfarve (lægges som "brændt" i årerne) |
| `colors.shaving` | `#e2b67c` | Høvlspåner |

Fart: scroll-styringen står i `readScroll()`. Den starter, hvor scenen står, når siden åbner, og er færdig, når hele scenen er synlig (senest ved menuen). Animation ved "Høvl det hele": `2300` ms.

### Maler (`maler.js`)
| Parameter | Standard | Betydning |
|---|---|---|
| `kicker`, `title`, `text`, `button` | | Teksterne i scenen |
| `hint` | `Mal med fingeren` | (mus: "Mal med musen") |
| `colors.wall/accent/house/roof/door/text` | | Farverne i den malede version |
| `brushSize` | `34` | Penslens bredde i px (15 % større på mobil) |
| `image` | `null` | URL til et rigtigt foto, der bruges i stedet for den tegnede scene |

### Elektriker (`elektriker.js`)
| Parameter | Standard | Betydning |
|---|---|---|
| `title`, `text`, `button`, `hint` | | Teksterne |
| `colors.dark` | `#0b0f1a` | Slukket baggrund |
| `colors.lit`, `colors.litEdge` | `#fff6e5`, `#ffd58a` | Tændt lys (midte og kant) |
| `colors.accent` | `#1e40af` | Knappen, når strømmen er nået frem |
| `colors.current` | `#ffcf4a` | Strømmen i ledningen og glød |
| `colors.wire` | `#2a3142` | Ledningen, når der er slukket |

Fart: lys-reveal `0.95s` (CSS), strøm `750` ms, strømstød hvert `1600` ms.

### VVS (`vvs.js`)
| Parameter | Standard | Betydning |
|---|---|---|
| `kicker`, `title`, `text`, `hint` | | Teksterne (teksten flyder på vandet) |
| `colors.tile`, `colors.grout` | `#f2f8fb`, `#dfeaf1` | Fliser og fuger |
| `colors.water`, `colors.deep` | `#3fa6e8`, `#0b5aa2` | Vandet (top og bund) |
| `colors.foam` | `#bfe4fb` | Den bageste bølge |
| `colors.ink` | `#0c2a43` | Overskrift |

Højeste vandstand følger tekstens højde (`surfaceAt()`). Bølgefart: `7s` og `11s` (CSS). Bobler: `22` ad gangen.

### Café (`cafe.js`)
| Parameter | Standard | Betydning |
|---|---|---|
| `kicker`, `title`, `text`, `hint` | | Teksterne |
| `items` | 3 menupunkter | `{ name, text, price, color }`. De første 3 bruges. |
| `colors.bg`, `colors.bg2` | `#24150d`, `#4a2c1a` | Baggrund |
| `colors.ink`, `colors.accent` | `#fbf1e3`, `#e9a86a` | Tekst og lille overskrift |

Damp: `24` partikler/s (14 på mobil), højst `90`. Hvor hårdt dampen trækkes mod musen: `0.9` i `step()`.

### Frisør (`frisoer.js`)
| Parameter | Standard | Betydning |
|---|---|---|
| `before`, `after` | `img/playground/frisoer-*.svg` | Billederne. Skift til rigtige fotos med samme beskæring. |
| `beforeLabel`, `afterLabel` | `FØR`, `EFTER` | Mærkerne i hjørnerne |
| `title`, `text` | | Tekst nederst |
| `start` | `0.5` | Hvor håndtaget starter (0 = kun efter, 1 = kun før) |

Tastatur: pile (5 %), Page Up/Down (20 %), Home/End.

### Butik (`butik.js`)
| Parameter | Standard | Betydning |
|---|---|---|
| `kicker`, `title` | | Teksterne |
| `items` | 3 produkter | `{ name, price, bg, icon }`. `icon` er `mug`, `candle`, `plant` eller en billed-URL. |
| `colors.bg`, `colors.ink`, `colors.accent` | | Baggrund, tekst og lille overskrift |

Vip: højst `14°` med mus, `16°` med gyroskop. Magnetisk træk: højst `16` px.
iOS kræver tilladelse til bevægelse: knappen "Brug bevægelse" vises kun dér. Uden gyroskop giver et tryk en lille hop-animation.

## Fælles adfærd

- Kun den valgte demo hentes (dynamisk `import`).
- Animationer pauses, når demoen er ude af syne eller fanen er skjult.
- Reduceret bevægelse: et stillestående slutbillede med knappen "Afspil".
- Demoerne er skjult for skærmlæsere. Tekst, pris og knap under demoen er almindelig HTML. Frisørens håndtag er en rigtig slider (`role="slider"`) i et lag, der ikke er skjult.
- Scenen har fast højde, så intet hopper (CLS 0).

## Lighthouse (mobil, nexter.dk, 18. december 2026)

Målt på det udgivne site med Lighthouse 13 (mobil, standard-throttling). Tallene er Performance, Tilgængelighed, Best practices og SEO.

| Demo | Med Cookiebot | LCP | TBT | CLS | Uden Cookiebot (perf.) |
|---|---|---|---|---|---|
| Tømrer | 91 / 98 / 100 / 100 | 3,2 s | 10 ms | 0 | 100 |
| Maler | 90 / 98 / 100 / 100 | 3,2 s | 140 ms | 0 | 98 |
| Elektriker | 93 / 98 / 100 / 100 | 3,0 s | 10 ms | 0 | 99 |
| VVS | 91 / 98 / 100 / 100 | 3,2 s | 20 ms | 0 | 99 |
| Café | 91 / 98 / 100 / 100 | 3,2 s | 30 ms | 0 | 99 |
| Frisør | 93 / 99 / 100 / 100 | 3,0 s | 30 ms | 0 | 99 |
| Butik | 93 / 98 / 100 / 100 | 3,0 s | 0 ms | 0 | 99 |

LCP-elementet med Cookiebot er selve cookie-banneret, som kommer sent. Uden banneret (fx når samtykke er givet) er LCP 1,5-1,6 s.
Tilgængelighed trækkes ned af footerens `<h5>`-overskrifter (gælder hele sitet), ikke af Playground.
