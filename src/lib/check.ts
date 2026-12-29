import type { Recipe } from './types';

/**
 * Ingredients that a recipe text can mention. `word` matches a single lowercase word of the
 * steps, `ok` are parts of ingredient names that cover it (steps say "Käse", the list "Gouda").
 */
interface Term {
  label: string;
  word: RegExp;
  ok: string[];
}

const t = (label: string, word: RegExp, ...ok: string[]): Term => ({ label, word, ok });

const PASTA = ['nudel', 'pasta', 'spaghetti', 'penne', 'fusilli', 'tagliatelle', 'linguine', 'rigatoni', 'farfalle', 'cannelloni', 'lasagne', 'orzo', 'makkaroni', 'spätzle', 'tortellini', 'ravioli', 'schupfnudel', 'gnocchi', 'ramen', 'udon', 'conchiglie', 'orecchiette'];
const CHEESE = ['käse', 'parmesan', 'gouda', 'cheddar', 'mozzarella', 'feta', 'halloumi', 'ricotta', 'emmentaler', 'gruyère', 'gorgonzola', 'pecorino', 'burrata', 'camembert', 'raclette', 'mascarpone'];
const BREAD = ['brot', 'brötchen', 'toast', 'baguette', 'ciabatta', 'fladen', 'naan', 'pita', 'croûton', 'semmel', 'bun'];

const TERMS: Term[] = [
  t('Zwiebeln', /^(röst|gemüse|speise)?zwiebel(n|würfel|ringe|streifen)?$/, 'zwiebel', 'schalotte'),
  t('Frühlingszwiebeln', /^(frühlings|lauch)zwiebeln?$/, 'frühlingszwiebel', 'lauchzwiebel'),
  t('Schalotten', /^schalotten?$/, 'schalotte', 'zwiebel'),
  t('Knoblauch', /^knoblauch(zehen?)?$/, 'knoblauch'),
  t('Ingwer', /^ingwer$/, 'ingwer'),
  t('Gurke', /^(salat|schlangen|mini)?gurken?(scheiben|würfel)?$/, 'gurke'),
  t('Tomaten', /^(cherry|kirsch|cocktail|strauch|datterini)?tomaten?(würfel|scheiben)?$/, 'tomate', 'passata', 'polpa'),
  t('Paprika', /^paprika(schoten?|würfel|streifen)?$/, 'paprika'),
  t('Möhren', /^(möhren?|karotten?)(scheiben|würfel|raspel)?$/, 'möhre', 'karotte'),
  t('Kartoffeln', /^(pell|back|ofen)?kartoffeln?(scheiben|würfel|stücke)?$/, 'kartoffel', 'drilling'),
  t('Süßkartoffeln', /^süßkartoffeln?(würfel)?$/, 'süßkartoffel'),
  t('Zucchini', /^zucchini(scheiben|würfel|röllchen)?$/, 'zucchini'),
  t('Aubergine', /^auberginen?(scheiben|würfel)?$/, 'aubergine'),
  t('Brokkoli', /^brokkoli(röschen)?$/, 'brokkoli'),
  t('Blumenkohl', /^blumenkohl(röschen)?$/, 'blumenkohl'),
  t('Rosenkohl', /^rosenkohl$/, 'rosenkohl'),
  t('Spitzkohl', /^spitzkohl$/, 'spitzkohl'),
  t('Wirsing', /^wirsing(blätter)?$/, 'wirsing'),
  t('Rotkohl', /^rotkohl$/, 'rotkohl'),
  t('Weißkohl', /^weißkohl$/, 'weißkohl'),
  t('Grünkohl', /^grünkohl$/, 'grünkohl'),
  t('Lauch', /^(lauch|porree)(ringe)?$/, 'lauch', 'porree'),
  t('Sellerie', /^(stauden|knollen|stangen)?sellerie$/, 'sellerie'),
  t('Fenchel', /^fenchel(knollen?)?$/, 'fenchel'),
  t('Kürbis', /^(hokkaido|butternut)?-?kürbis(würfel|spalten|püree)?$/, 'kürbis', 'hokkaido', 'butternut'),
  t('Spinat', /^(baby|blatt)?-?spinat$/, 'spinat'),
  t('Mangold', /^mangold(blätter|stiele)?$/, 'mangold'),
  t('Spargel', /^spargel(stücke|stangen|spitzen)?$/, 'spargel'),
  t('Bärlauch', /^bärlauch$/, 'bärlauch'),
  t('Rote Bete', /^bete$/, 'bete'),
  t('Pastinaken', /^pastinaken?$/, 'pastinake'),
  t('Champignons', /^champignons?$/, 'champignon', 'pilz'),
  t('Pilze', /^pilze?n?$/, 'pilz', 'champignon', 'pfifferling', 'seitling', 'shiitake', 'egerling'),
  t('Rucola', /^rucola$/, 'rucola'),
  t('Salat', /^(blatt|feld|kopf|eisberg|romana)salat$/, 'salat'),
  t('Avocado', /^avocados?(würfel|scheiben)?$/, 'avocado', 'guacamole'),
  t('Mais', /^mais(körner)?$/, 'mais'),
  t('Erbsen', /^erbsen$/, 'erbse'),
  t('Edamame', /^edamame$/, 'edamame'),
  t('Apfel', /^(apfel|äpfel)n?(spalten|würfel)?$/, 'apfel', 'äpfel'),
  t('Birne', /^birnen?(spalten)?$/, 'birne'),
  t('Mango', /^mangos?$/, 'mango'),
  t('Granatapfel', /^granatapfel(kerne|kernen)?$/, 'granatapfel'),
  t('Orange', /^orangen?(saft|filets)?$/, 'orange'),
  t('Zitrone', /^zitronen?(saft|abrieb|schale)?$/, 'zitrone', 'limette'),
  t('Limette', /^limetten?(saft|abrieb)?$/, 'limette', 'zitrone'),
  t('Kichererbsen', /^kichererbsen$/, 'kichererbse'),
  t('Linsen', /^(berg|teller|beluga)?linsen$/, 'linse'),
  t('Bohnen', /^(kidney|busch)?bohnen$/, 'bohne'),
  t('Tofu', /^(räucher|seiden)?tofu(würfel)?$/, 'tofu'),
  t('Ei', /^(eier|eiern|spiegeleier|eigelb|rührei)$/, 'ei', 'eier', 'eigelb'),
  t('Feta', /^(feta|hirtenkäse|schafskäse)(würfel)?$/, 'feta', 'hirtenkäse', 'schafskäse'),
  t('Mozzarella', /^mozzarella$/, 'mozzarella', 'burrata'),
  t('Halloumi', /^halloumi(scheiben)?$/, 'halloumi', 'grillkäse'),
  t('Parmesan', /^parmesan$/, 'parmesan', 'pecorino', 'hartkäse', 'grana'),
  t('Ricotta', /^ricotta$/, 'ricotta'),
  t('Frischkäse', /^frischkäse$/, 'frischkäse'),
  t('Käse', /^(reibe|berg|streu)?käse$/, ...CHEESE),
  t('Joghurt', /^joghurt$/, 'joghurt', 'skyr'),
  t('Quark', /^quark$/, 'quark'),
  t('Schmand', /^schmand$/, 'schmand', 'crème fraîche', 'saure sahne'),
  t('Sahne', /^sahne$/, 'sahne', 'cuisine'),
  t('Milch', /^milch$/, 'milch', 'drink'),
  t('Kokosmilch', /^kokosmilch$/, 'kokosmilch'),
  t('Butter', /^butter$/, 'butter'),
  t('Nudeln', /^(nudeln|pasta)$/, ...PASTA),
  t('Reis', /^reis$/, 'reis'),
  t('Couscous', /^couscous$/, 'couscous'),
  t('Bulgur', /^bulgur$/, 'bulgur'),
  t('Quinoa', /^quinoa$/, 'quinoa'),
  t('Polenta', /^polenta$/, 'polenta', 'maisgrieß'),
  t('Brot', /^(brot|fladenbrot|baguette|ciabatta|toast)$/, ...BREAD),
  t('Mehl', /^mehl$/, 'mehl'),
  t('Brühe', /^(gemüse)?brühe$/, 'brühe', 'fond'),
  t('Tomatenmark', /^tomatenmark$/, 'tomatenmark'),
  t('Sojasauce', /^soja(sauce|soße)$/, 'sojasauce', 'sojasoße', 'tamari'),
  t('Erdnussbutter', /^erdnuss(butter|mus)$/, 'erdnuss'),
  t('Tahin', /^tahini?$/, 'tahin', 'sesammus'),
  t('Currypaste', /^currypaste$/, 'currypaste'),
  t('Senf', /^senf$/, 'senf'),
  t('Honig', /^honig$/, 'honig', 'agaven', 'ahorn'),
  t('Walnüsse', /^walnüssen?$/, 'walnuss', 'walnüsse', 'nüsse'),
  t('Cashewkerne', /^cashew(s|kerne|kernen)?$/, 'cashew'),
  t('Petersilie', /^petersilie$/, 'petersilie', 'kräuter'),
  t('Basilikum', /^basilikum$/, 'basilikum', 'pesto', 'kräuter'),
  t('Koriander', /^koriander$/, 'koriander'),
  t('Minze', /^minze$/, 'minze'),
  t('Dill', /^dill$/, 'dill'),
  t('Schnittlauch', /^schnittlauch$/, 'schnittlauch', 'kräuter'),
  t('Salbei', /^salbei$/, 'salbei'),
  t('Rosmarin', /^rosmarin$/, 'rosmarin', 'kräuter'),
  t('Thymian', /^thymian$/, 'thymian', 'kräuter'),
];

const VEG_LABELS = new Set(
  ['Gurke', 'Tomaten', 'Paprika', 'Möhren', 'Zucchini', 'Aubergine', 'Brokkoli', 'Blumenkohl', 'Rosenkohl', 'Spitzkohl', 'Wirsing', 'Lauch', 'Sellerie', 'Fenchel', 'Kürbis', 'Spinat', 'Mangold', 'Champignons', 'Pilze', 'Rote Bete', 'Pastinaken', 'Grünkohl'],
);

/** Suggestions and examples aren't part of the dish: "(z. B. Möhren)", "dazu passt Salat". */
function withoutSuggestions(step: string): string {
  return step
    .replace(/\([^)]*(z\.\s?B\.|optional|nach Wunsch|nach Belieben|oder|statt|alternativ)[^)]*\)/gi, ' ')
    .replace(/(dazu (passt|passen|schmeckt|schmecken)|schmeckt auch mit|wer mag|nach Wunsch|nach Belieben|optional|alternativ|z\.\s?B\.)[^.;–]*/gi, ' ');
}

function covered(term: Term, names: string[]): boolean {
  return names.some((n) =>
    term.ok.some((o) => (o.length <= 4 ? new RegExp(`(^|[^a-zäöüß])${o}([^a-zäöüß]|$)|${o}$`).test(n) || (o.length === 4 && n.includes(o)) : n.includes(o))),
  );
}

/** Ingredients the cooking text uses but the ingredient list (and so the shopping list) lacks. */
export function missingIngredients(r: Pick<Recipe, 'ingredients' | 'steps' | 'flexVeg'>): string[] {
  // without a list there is nothing to compare (e.g. only title and link were imported)
  if (!r.ingredients.length || !r.steps.length) return [];
  const names = r.ingredients.map((i) => `${i.name} ${i.note ?? ''} ${i.text}`.toLowerCase());
  const words = new Set(
    r.steps
      .map(withoutSuggestions)
      .join(' ')
      .toLowerCase()
      .split(/[^a-zäöüßéèîû-]+/)
      .flatMap((w) => [w, ...w.split('-')])
      .filter(Boolean),
  );
  const out: string[] = [];
  for (const term of TERMS) {
    if (r.flexVeg && VEG_LABELS.has(term.label)) continue;
    if ([...words].some((w) => term.word.test(w)) && !covered(term, names)) out.push(term.label);
  }
  return out;
}
