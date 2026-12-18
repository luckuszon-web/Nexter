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
    description: 'Overfladen høvles væk, mens man scroller, og jeres budskab står frem i træårerne. Håndværk, man kan mærke på skærmen.',
    price: '',
    module: 'toemrer.js',
    config: {
      kicker: 'TØMRER & SNEDKER',
      title: 'Bygget til\nat holde',
      text: 'Køkkener, gulve og tilbygninger. Lavet i hånden.',
      button: 'Få et tilbud',
      hint: 'Scroll for at høvle',
      colors: { planed: '#ecc995', rough: '#8b6744', ink: '#4a2a10', shaving: '#e2b67c' },
    },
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
    description: 'Vandstanden stiger, mens man scroller, og teksten flyder op til overfladen. En sjov detalje, der får folk til at scrolle videre.',
    price: '',
    module: 'vvs.js',
    config: {
      kicker: 'VVS & BLIK',
      title: 'Vi holder\nvandet i ave',
      text: 'Badeværelser, varme og akut hjælp ved vandskade.',
      hint: 'Scroll for at fylde',
      colors: { tile: '#f2f8fb', grout: '#dfeaf1', water: '#3fa6e8', deep: '#0b5aa2', foam: '#bfe4fb', ink: '#0c2a43' },
    },
  },
  {
    slug: 'cafe',
    name: 'Café',
    effect: 'Duft af kaffe',
    description: 'Dampen fra koppen følger musen eller fingeren, og menukortet vender som spillekort. Stemning, man næsten kan dufte.',
    price: '',
    module: 'cafe.js',
    config: {
      kicker: 'CAFÉ & BAGERI',
      title: 'Kaffe, kage\nog god tid',
      text: 'Friskbrygget kaffe og hjemmebag hver dag fra kl. 7.',
      hint: 'Hold musen over et kort',
      items: [
        { name: 'Cappuccino', text: 'Dobbelt espresso med silkeblødt mælkeskum.', price: '42 kr.', color: '#b4532a' },
        { name: 'Kanelsnegl', text: 'Bagt her til morgen, med smør og kardemomme.', price: '35 kr.', color: '#2d6a4f' },
        { name: 'Brunch', text: 'Æg, bacon, yoghurt, brød og juice. Hele dagen.', price: '139 kr.', color: '#36457a' },
      ],
      colors: { bg: '#24150d', bg2: '#4a2c1a', ink: '#fbf1e3', accent: '#e9a86a' },
    },
  },
  {
    slug: 'frisoer',
    name: 'Frisør',
    effect: 'Før og efter',
    description: 'Træk i håndtaget og se forvandlingen. Jeres bedste arbejde taler for sig selv.',
    price: '',
    module: 'frisoer.js',
    config: {
      // Skift billederne ud med rigtige før/efter-fotos (samme beskæring på begge)
      before: 'img/playground/frisoer-foer.svg',
      after: 'img/playground/frisoer-efter.svg',
      beforeLabel: 'FØR',
      afterLabel: 'EFTER',
      title: 'Klar til forvandling?',
      text: 'Klip, farve og styling. Book din tid online.',
      start: 0.5,
    },
  },
  {
    slug: 'butik',
    name: 'Butik',
    effect: 'Produkter i 3D',
    description: 'Produktkortene vipper i 3D og trækkes mod musen. På telefonen følger de bevægelsen. Det gør det sjovt at kigge.',
    price: '',
    module: 'butik.js',
    config: {
      kicker: 'NYT I BUTIKKEN',
      title: 'Ting, du får lyst til at røre ved',
      items: [
        { name: 'Keramikkrus', price: '149 kr.', bg: '#f7dccb', icon: 'mug' },
        { name: 'Duftlys', price: '89 kr.', bg: '#e1e9d6', icon: 'candle' },
        { name: 'Krukke med plante', price: '219 kr.', bg: '#dbe4f1', icon: 'plant' },
      ],
      colors: { bg: '#f4eee6', ink: '#1d1a17', accent: '#b4532a' },
    },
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
