/*
  Alle brancher i Playground samlet ét sted.

  Tilføj en ny branche: tilføj et objekt herunder og en demo-fil i samme mappe.
  Ret en pris: skriv fx 'Fra 2.500 kr.' i price. Tom streng = ingen prislinje.

  slug         Bruges i adressen (?demo=maler) og i prisberegneren.
  name         Teksten på vælgeren.
  effect       Overskrift under demoen.
  description  1-2 linjer om, hvad effekten gør for kunden.
  price        Tilkøbspris. Tom = skjult.
  module       Demo-filen. null = ikke bygget endnu (vises ikke i vælgeren).
  config       Tekster, farver og billeder, der sendes til demoen.
*/
export const DEMOS = [
  {
    slug: 'toemrer',
    name: 'Tømrer',
    effect: 'Høvlet træ',
    description: 'Overfladen høvles væk, mens man scroller, og jeres budskab står frem i træårerne.',
    price: '',
    module: null,
    config: {},
  },
  {
    slug: 'maler',
    name: 'Maler',
    effect: 'Mal farven frem',
    description: 'Siden starter i gråtoner, og den besøgende maler selv farven frem. Det viser jeres håndværk, før de har læst et ord.',
    price: '',
    module: 'maler.js',
    config: {
      kicker: 'MALERFIRMA I AARHUS',
      title: 'Vi giver dit hjem\nnyt liv',
      text: 'Indvendig og udvendig maling. Fast pris og ryddeligt arbejde.',
      button: 'Få et tilbud',
      hint: 'Mal med fingeren',
      // Farverne i den malede version
      colors: {
        wall: '#f4c7a1',
        accent: '#1f6f78',
        house: '#e85d4a',
        roof: '#2b3a55',
        door: '#f2b134',
        text: '#1b1b1f',
      },
      brushSize: 34, // penslens bredde i px
    },
  },
  {
    slug: 'elektriker',
    name: 'Elektriker',
    effect: 'Tænd lyset',
    description: 'Et klik på kontakten tænder siden, og strømmen løber direkte hen til jeres knap. Svært at overse, og den bliver husket.',
    price: '',
    module: 'elektriker.js',
    config: {
      title: 'Lys på din\nforretning',
      text: 'Autoriseret elektriker. Hurtig hjælp, også i weekenden.',
      button: 'Ring til os',
      hint: 'Tryk på kontakten',
      colors: {
        dark: '#0b0f1a',
        lit: '#fff6e5',
        litEdge: '#ffd58a',
        accent: '#1e40af',
        current: '#ffcf4a',
        wire: '#2a3142',
      },
    },
  },
  {
    slug: 'vvs',
    name: 'VVS',
    effect: 'Vandet stiger',
    description: 'Vandstanden stiger, mens man scroller, og teksten flyder op til overfladen.',
    price: '',
    module: null,
    config: {},
  },
  {
    slug: 'cafe',
    name: 'Café',
    effect: 'Duft af kaffe',
    description: 'Dampen fra koppen følger fingeren, og menukortet vender som spillekort.',
    price: '',
    module: null,
    config: {},
  },
  {
    slug: 'frisoer',
    name: 'Frisør',
    effect: 'Før og efter',
    description: 'Træk i håndtaget og se forvandlingen. Jeres bedste arbejde taler for sig selv.',
    price: '',
    module: null,
    config: {},
  },
  {
    slug: 'butik',
    name: 'Butik',
    effect: 'Produkter i 3D',
    description: 'Produktkortene vipper og trækkes mod musen eller telefonen. Det gør det sjovt at kigge.',
    price: '',
    module: null,
    config: {},
  },
];

/* Det fælles anmeldelsesbånd. Fiktive eksempler, tydeligt mærket som eksempel på siden. */
export const REVIEWS = {
  rating: 4.9,
  count: 127,
  items: [
    { name: 'Mette L.', text: 'Hurtige, venlige og ryddelige. Vi bruger dem igen.' },
    { name: 'Jonas P.', text: 'Fast pris og ingen overraskelser. Præcis som aftalt.' },
    { name: 'Sanne K.', text: 'Svarede samme dag og var her dagen efter.' },
    { name: 'Ali R.', text: 'Flot arbejde, og de forklarede alt undervejs.' },
    { name: 'Camilla B.', text: 'Kan varmt anbefales. Super service fra start til slut.' },
    { name: 'Henrik S.', text: 'Professionelle og til at stole på.' },
  ],
};
