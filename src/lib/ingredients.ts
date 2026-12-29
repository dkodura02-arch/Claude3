import type { Ingredient } from './types';

const FRACTIONS: Record<string, string> = {
  '½': ' 1/2',
  '¼': ' 1/4',
  '¾': ' 3/4',
  '⅓': ' 1/3',
  '⅔': ' 2/3',
  '⅛': ' 1/8',
};

/** Canonical unit -> spellings (lowercase, without trailing dot) */
const UNIT_ALIASES: Record<string, string[]> = {
  g: ['g', 'gr', 'gramm'],
  kg: ['kg', 'kilo', 'kilogramm'],
  mg: ['mg'],
  ml: ['ml', 'milliliter'],
  cl: ['cl'],
  dl: ['dl'],
  l: ['l', 'liter', 'ltr'],
  EL: ['el', 'esslöffel', 'essl', 'eßl', 'tbsp'],
  TL: ['tl', 'teelöffel', 'teel', 'tsp'],
  Msp: ['msp', 'messerspitze', 'messerspitzen'],
  Prise: ['prise', 'prisen'],
  Stück: ['stück', 'stk', 'st', 'stücke'],
  Bund: ['bund', 'bd', 'bündel'],
  Dose: ['dose', 'dosen', 'ds'],
  Packung: ['packung', 'packungen', 'pck', 'pkg', 'päckchen', 'pack', 'pk', 'beutel', 'tüte'],
  Zehe: ['zehe', 'zehen'],
  Becher: ['becher'],
  Tasse: ['tasse', 'tassen', 'cup', 'cups'],
  Glas: ['glas', 'gläser'],
  Scheibe: ['scheibe', 'scheiben'],
  Handvoll: ['handvoll', 'hand voll'],
  Kopf: ['kopf', 'köpfe'],
  Stange: ['stange', 'stangen'],
  Zweig: ['zweig', 'zweige'],
  Blatt: ['blatt', 'blätter'],
  Knolle: ['knolle', 'knollen'],
  Würfel: ['würfel'],
  Schuss: ['schuss', 'spritzer'],
  Tropfen: ['tropfen'],
  cm: ['cm'],
  Stiel: ['stiel', 'stiele'],
  Kugel: ['kugel', 'kugeln'],
  Netz: ['netz'],
  Schale: ['schale', 'schalen'],
  Rolle: ['rolle', 'rollen'],
};

const UNIT_LOOKUP = new Map<string, string>();
for (const [canon, aliases] of Object.entries(UNIT_ALIASES)) {
  for (const a of aliases) UNIT_LOOKUP.set(a, canon);
}

function parseNumber(raw: string): number | undefined {
  const s = raw.trim().replace(',', '.');
  // "1 1/2"
  const mixed = s.match(/^(\d+)\s+(\d+)\/(\d+)$/);
  if (mixed) return Number(mixed[1]) + Number(mixed[2]) / Number(mixed[3]);
  const frac = s.match(/^(\d+)\/(\d+)$/);
  if (frac) return Number(frac[1]) / Number(frac[2]);
  const n = Number(s);
  return Number.isFinite(n) ? n : undefined;
}

const NUM = String.raw`\d+(?:[.,]\d+)?(?:\s+\d+\/\d+)?(?:\/\d+)?`;
const QTY_RE = new RegExp(String.raw`^(${NUM})(?:\s*(?:-|–|bis)\s*(${NUM}))?\s*`);

/** Parse a free-form ingredient line like "1–2 EL Olivenöl (extra vergine)". */
export function parseIngredient(line: string): Ingredient {
  const text = line.replace(/\s+/g, ' ').trim();
  let rest = text;
  for (const [f, r] of Object.entries(FRACTIONS)) rest = rest.split(f).join(r);
  rest = rest.trim();

  let qty: number | undefined;
  const m = rest.match(QTY_RE);
  if (m) {
    const a = parseNumber(m[1]);
    const b = m[2] ? parseNumber(m[2]) : undefined;
    qty = b ?? a;
    rest = rest.slice(m[0].length);
  }

  // "1 kleine Dose Mais": size in front of the unit
  let size: string | undefined;
  const sm = rest.match(/^(kleine[rs]?|große[rs]?|mittelgroße[rs]?)\s+([A-Za-zÄÖÜäöüß]+)\.?\s/);
  if (sm && UNIT_LOOKUP.has(sm[2].toLowerCase())) {
    size = sm[1];
    rest = rest.slice(size.length).trim();
  }

  let unit: string | undefined;
  const um = rest.match(/^([A-Za-zÄÖÜäöüß]+)\.?(?=\s|$)/);
  if (um) {
    const canon = UNIT_LOOKUP.get(um[1].toLowerCase());
    // Single letters like "l"/"g" only count as unit right after a number
    if (canon && (um[1].length > 1 || qty !== undefined)) {
      unit = canon;
      rest = rest.slice(um[0].length).trim();
    }
  }
  // "200 g" written as "200g"
  if (qty === undefined && !unit) {
    const glued = rest.match(/^(\d+(?:[.,]\d+)?)([A-Za-zäöü]+)\.?\s+(.*)$/);
    if (glued && UNIT_LOOKUP.has(glued[2].toLowerCase())) {
      qty = parseNumber(glued[1]);
      unit = UNIT_LOOKUP.get(glued[2].toLowerCase());
      rest = glued[3];
    }
  }

  rest = rest.replace(/^(von|vom|der|die|das)\s+/i, '');
  let note: string | undefined;
  const notes: string[] = size ? [size] : [];
  rest = rest.replace(/\(([^)]*)\)/g, (_, n: string) => {
    notes.push(n.trim());
    return ' ';
  });
  const comma = rest.indexOf(',');
  if (comma > 0) {
    notes.push(rest.slice(comma + 1).trim());
    rest = rest.slice(0, comma);
  }
  if (notes.length) note = notes.filter(Boolean).join(', ') || undefined;
  const name = rest.replace(/\s+/g, ' ').trim() || text;

  const ing: Ingredient = { text, name };
  if (qty !== undefined) ing.qty = qty;
  if (unit) ing.unit = unit;
  if (note) ing.note = note;
  return ing;
}

export function parseIngredientLines(text: string): Ingredient[] {
  return text
    .split('\n')
    .map((l) => l.replace(/^[\s•\-*–·▪]+/, '').trim())
    .filter(Boolean)
    .map(parseIngredient);
}

/** Lowercased, accent-preserving, singular-ish key used for matching and merging. */
export function ingredientKey(name: string): string {
  const words = name
    .toLowerCase()
    .replace(/[^a-zß-ÿ\s-]/g, ' ')
    .replace(/(^|\s)bio-/g, '$1')
    .split(/\s+/)
    .filter(Boolean)
    .filter((w) => !STOPWORDS.has(w));
  return words.map(stem).join(' ');
}

/** Key under which an ingredient is merged on the shopping list */
export const itemKey = (name: string): string => ingredientKey(name) || name.toLowerCase();

/** What matters in the shop – "(vorgegart)", a "kleine" Dose – but not ", fein gehackt" */
export function shopNote(ing: Ingredient): string | undefined {
  const size = ing.unit && ing.note?.match(/^(kleine|große|mittelgroße)[rs]?(?=,|$)/)?.[0];
  const brackets = [...ing.text.matchAll(/\(([^)]+)\)/g)].map((m) => m[1].trim());
  return [size, ...brackets].filter(Boolean).join(', ') || undefined;
}

const STOPWORDS = new Set([
  'frisch',
  'frische',
  'frischer',
  'frischen',
  'klein',
  'kleine',
  'kleiner',
  'groß',
  'große',
  'großer',
  'mittelgroße',
  'mittelgroßer',
  'etwas',
  'n',
  'nach',
  'belieben',
  'bio',
  'ca',
  'evtl',
  'optional',
]);

/** Plurals the stemmer can't handle, and second names for the same thing */
const SAME_WORD: Record<string, string> = {
  eier: 'ei',
  äpfel: 'apfel',
  nüsse: 'nuss',
  walnüsse: 'walnuss',
  haselnüsse: 'haselnuss',
  lorbeerblätter: 'lorbeerblatt',
  paprikaschote: 'paprika',
  paprikaschoten: 'paprika',
  karotte: 'möhre',
  karotten: 'möhre',
  porree: 'lauch',
};

function stem(word: string): string {
  const w = SAME_WORD[word] ?? word;
  if (w.length <= 4) return w;
  return w.replace(/(en|n|e|s)$/, '');
}

const WEIGHT: Record<string, [string, number]> = { g: ['g', 1], kg: ['g', 1000], mg: ['g', 0.001] };
const VOLUME: Record<string, [string, number]> = {
  ml: ['ml', 1],
  cl: ['ml', 10],
  dl: ['ml', 100],
  l: ['ml', 1000],
};

function baseUnit(unit?: string): [string, number] {
  if (!unit) return ['', 1];
  return WEIGHT[unit] ?? VOLUME[unit] ?? [unit, 1];
}

const PLURAL_UNITS: Record<string, string> = {
  Prise: 'Prisen',
  Dose: 'Dosen',
  Packung: 'Packungen',
  Zehe: 'Zehen',
  Tasse: 'Tassen',
  Scheibe: 'Scheiben',
  Stange: 'Stangen',
  Zweig: 'Zweige',
  Blatt: 'Blätter',
  Knolle: 'Knollen',
  Kugel: 'Kugeln',
  Stiel: 'Stiele',
  Glas: 'Gläser',
  Kopf: 'Köpfe',
  Schale: 'Schalen',
  Rolle: 'Rollen',
};

export function formatQty(qty: number, unit: string): string {
  let q = qty;
  let u = unit;
  if (u === 'g' && q >= 1000) {
    q = q / 1000;
    u = 'kg';
  } else if (u === 'ml' && q >= 1000) {
    q = q / 1000;
    u = 'l';
  }
  const rounded = Math.round(q * 100) / 100;
  const str = Number.isInteger(rounded) ? String(rounded) : String(rounded).replace('.', ',');
  if (rounded > 1 && PLURAL_UNITS[u]) u = PLURAL_UNITS[u];
  return u ? `${str} ${u}` : str;
}

export interface AggregatedItem {
  key: string;
  name: string;
  /** Formatted quantities, e.g. ["600 g", "2 Stück"] */
  amounts: string[];
  /** What to look out for when buying, e.g. ["vorgegart"] */
  notes: string[];
  /** Titles of the dishes that need it */
  sources: string[];
  category: Category;
}

/** Weights, volumes and spoons can be bought/used in any amount; pieces, cans and bunches only whole. */
const DIVISIBLE = new Set(['g', 'ml', 'EL', 'TL', 'Prise', 'Msp', 'Schuss', 'Tropfen', 'cm', 'Tasse', 'Handvoll']);

function roundForShopping(qty: number, unit: string): number {
  if (unit === 'g' || unit === 'ml') return qty < 20 ? Math.ceil(qty) : Math.ceil(qty / 5 - 1e-9) * 5;
  if (DIVISIBLE.has(unit)) return Math.ceil(qty * 2 - 1e-9) / 2;
  return Math.ceil(qty - 1e-9);
}

/**
 * Merge ingredient lists: same ingredient + compatible unit gets summed. `factor` scales a dish
 * to the planned portions. Pieces are rounded up – nobody sells one and a half cucumbers.
 */
export function aggregate(lists: { ingredients: Ingredient[]; from: string; factor?: number }[]): AggregatedItem[] {
  const byKey = new Map<string, { name: string; qty: Map<string, number>; notes: Set<string>; sources: Set<string> }>();
  for (const list of lists) {
    for (const ing of list.ingredients) {
      const key = itemKey(ing.name);
      let entry = byKey.get(key);
      if (!entry) {
        entry = { name: ing.name, qty: new Map(), notes: new Set(), sources: new Set() };
        byKey.set(key, entry);
      }
      // "Zitrone" for one dish, "Bio-Zitrone" for the other: buy organic ones. "Ei" and "Eier": Eier
      if (/^bio\b/i.test(ing.name) || ing.name.startsWith(entry.name)) entry.name = ing.name;
      entry.sources.add(list.from);
      const note = shopNote(ing);
      if (note) entry.notes.add(note);
      if (ing.qty !== undefined) {
        const [u, f] = baseUnit(ing.unit);
        entry.qty.set(u, (entry.qty.get(u) ?? 0) + ing.qty * f * (list.factor ?? 1));
      }
    }
  }
  const out: AggregatedItem[] = [];
  for (const [key, e] of byKey) {
    const amounts = [...e.qty.entries()].map(([u, q]) => formatQty(roundForShopping(q, u), u));
    const category = e.notes.has('Kühlregal') ? 'kuehl' : categorize(e.name);
    out.push({ key, name: e.name, amounts, notes: [...e.notes], sources: [...e.sources], category });
  }
  return out;
}

export type Category =
  | 'gemuese'
  | 'kuehl'
  | 'trocken'
  | 'konserven'
  | 'gewuerze'
  | 'backen'
  | 'tk'
  | 'sonstiges';

export const CATEGORY_LABELS: Record<Category, string> = {
  gemuese: 'Obst & Gemüse',
  kuehl: 'Kühlregal',
  trocken: 'Nudeln, Reis & Co.',
  konserven: 'Konserven & Gläser',
  gewuerze: 'Gewürze, Öl & Saucen',
  backen: 'Backen & Brot',
  tk: 'Tiefkühl',
  sonstiges: 'Sonstiges',
};

export const CATEGORY_ORDER: Category[] = [
  'gemuese',
  'kuehl',
  'trocken',
  'konserven',
  'backen',
  'gewuerze',
  'tk',
  'sonstiges',
];

const CATEGORY_WORDS: [Category, string[]][] = [
  ['tk', [' tk ', 'tiefgekühlt', 'tiefkühl', 'gefroren']],
  // exceptions first: words that contain another category's word ("mehligkochende Kartoffeln", "Preiselbeeren")
  ['gemuese', ['kartoffel', 'grüne bohnen', 'buschbohnen', 'pak choi', 'salbei', 'wirsing', 'paprikaschote', 'knoblauch']],
  ['konserven', ['bohnen', 'stückige tomaten', 'getrocknete tomaten', 'apfelmus', 'gewürzgurke', 'erdnussbutter', 'erdnussmus', 'preiselbeer', 'oliven ', 'röster', 'kompott', 'ananas', 'kapern', 'sauerkraut', 'jackfruit']],
  ['trocken', ['schälerbsen', 'sojagranulat', 'spätzle', 'schupfnudel', 'noriblatt', 'nori ']],
  ['gewuerze', ['kräuter der provence', 'majoran', 'kümmel', 'ras el hanout', 'ajvar', 'gochujang', 'misopaste', 'hollandaise', 'tikka', 'sambal', 'gewürz']],
  ['kuehl', ['gouda', 'cheddar', 'gorgonzola', 'camembert', 'emmentaler', 'hummus', 'flammkuchenteig', 'tortellini', 'erdnussmilch']],
  ['backen', ['baguette', 'ciabatta', 'burgerbrötchen', 'naan', 'pita']],
  [
    'konserven',
    ['dose', 'passiert', 'gehackte tomaten', 'tomatenmark', 'kokosmilch', 'kichererbsen', 'kidney', 'mais', 'glas', 'eingelegt', 'pizzatomaten', 'polpa'],
  ],
  [
    'gewuerze',
    ['salz', 'pfeffer', 'öl', 'essig', 'paprikapulver', 'curry', 'kreuzkümmel', 'kumin', 'zimt', 'muskat', 'oregano', 'thymian getrocknet', 'chili', 'sojasauce', 'sojasoße', 'senf', 'brühe', 'fond', 'gewürz', 'zucker', 'honig', 'sirup', 'ketchup', 'sambal', 'harissa', 'tahin', 'pesto', 'kurkuma', 'garam', 'lorbeer', 'koriander gemahlen', 'vanille'],
  ],
  [
    'kuehl',
    ['milch', 'sahne', 'schmand', 'quark', 'joghurt', 'butter', 'käse', 'feta', 'mozzarella', 'parmesan', 'ricotta', 'frischkäse', ' ei ', 'eier', 'crème', 'creme', 'tofu', 'halloumi', 'mascarpone', 'skyr', 'burrata', 'gnocchi', 'blätterteig', 'pizzateig'],
  ],
  [
    'trocken',
    ['nudel', 'spaghetti', 'penne', 'pasta', 'fusilli', 'tagliatelle', 'linguine', 'lasagne', 'reis', 'risotto', 'bulgur', 'couscous', 'quinoa', 'linsen', 'haferflocken', 'nüsse', 'mandeln', 'cashew', 'erdnüsse', 'sesam', 'kerne', 'rosinen', 'orzo', 'polenta', 'graupen', ' mie ', 'cannelloni', 'farfalle', 'rigatoni', 'makkaroni', 'ramen', 'udon'],
  ],
  ['backen', ['mehl', 'hefe', 'backpulver', 'brot', 'brötchen', 'toast', 'semmel', 'tortilla', 'wraps', 'fladenbrot', 'stärke', 'paniermehl', 'semmelbrösel']],
  [
    'gemuese',
    ['kartoffel', 'zwiebel', 'knoblauch', 'möhre', 'karotte', 'tomate', 'paprika', 'zucchini', 'aubergine', 'gurke', 'salat', 'spinat', 'brokkoli', 'blumenkohl', 'kohl', 'lauch', 'porree', 'sellerie', 'fenchel', 'kürbis', 'spargel', 'pilz', 'champignon', 'apfel', 'birne', 'zitrone', 'limette', 'orange', 'banane', 'beere', 'ingwer', 'petersilie', 'koriander', 'basilikum', 'schnittlauch', 'dill', 'minze', 'rosmarin', 'thymian', 'avocado', 'mango', 'bohnen', 'erbsen', 'radieschen', 'rucola', 'mangold', 'rote bete', 'süßkartoffel', 'frühlingszwiebel', 'schalotte', 'chicorée', 'pastinake', 'rübe', 'kohlrabi', 'gemüse', 'kräuter', 'rhabarber', 'bärlauch'],
  ],
];

export function categorize(name: string): Category {
  // Padded so that entries written with spaces (" ei ") match whole words only
  const n = ` ${name.toLowerCase().replace(/[^a-zß-ÿ]+/g, ' ')} `;
  for (const [cat, words] of CATEGORY_WORDS) {
    if (words.some((w) => n.includes(w))) return cat;
  }
  return 'sonstiges';
}

/** End like another ingredient, but are something else: garlic is no leek */
const FALSE_FRIENDS = ['knoblauch', 'schnittlauch', 'bärlauch', 'süßkartoffel', 'frühlingszwiebel', 'lauchzwiebel', 'schupfnudel', 'buttermilch', 'kräuterbutter'];

const withoutFrozen = (name: string) => name.replace(/^tk[\s-]+/i, '');

/** Does the ingredient name refer to the given pantry item, or to a kind of it ("Cherrytomaten" ~ "Tomaten")? */
export function matchesPantry(ingredientName: string, pantryName: string): boolean {
  const ingredient = withoutFrozen(ingredientName);
  const item = withoutFrozen(pantryName);
  const a = ingredientKey(ingredient);
  const b = ingredientKey(item);
  if (!a || !b) return false;
  if (a === b) return true;
  const aw = a.split(' ');
  const contained = b.split(' ').every((w) => aw.some((x) => x === w || (w.length >= 5 && x.endsWith(w) && !FALSE_FRIENDS.includes(x))));
  // fresh tomatoes aren't canned ones, milk isn't coconut milk
  return contained && categorize(ingredient) === categorize(item);
}

const LEGUME_WORDS = ['linse', 'kichererbse', 'bohne', 'schälerbse', 'gelbe erbse', 'erbsenmehl', 'edamame', 'lupine', 'hummus', 'falafel'];
// green beans / peas / sugar snaps are eaten as vegetables, coffee and vanilla aren't legumes at all
const NOT_LEGUME = ['grüne bohne', 'buschbohne', 'brechbohne', 'prinzessbohne', 'stangenbohne', 'keniabohne', 'kaffeebohne', 'vanille', 'tonkabohne', 'kakaobohne', 'bohnenkraut', 'zuckerschote'];

/** Lentils, chickpeas, beans, dried peas … */
export function isLegume(name: string): boolean {
  const n = name.toLowerCase();
  return LEGUME_WORDS.some((w) => n.includes(w)) && !NOT_LEGUME.some((w) => n.includes(w));
}

export function hasLegumes(recipe: { ingredients: Ingredient[] }): boolean {
  return recipe.ingredients.some((i) => isLegume(i.name));
}
