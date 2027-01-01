import type { ImportedRecipe } from '../importer';
import { parseIngredient } from '../ingredients';
import { fixNumbers, fixWords, unsureAmount, unsureWord } from './fix';
import { median, polyfit } from './lines';
import { layout, type Row } from './page';
import type { TextLine } from './read';

/** A place the user should compare with the page */
export interface Doubt {
  part: 'ingredients' | 'steps';
  /** Position in the ingredient list or the steps */
  index: number;
  /** The whole ingredient or step as it is in the recipe now */
  text: string;
  why: 'amount' | 'word';
  /** Photo and lines to compare with */
  page: number;
  lines: TextLine[];
}

export interface ScannedRecipe extends ImportedRecipe {
  doubts: Doubt[];
  /** Average certainty of the recognition, 0 … 1 */
  sure: number;
  /** Text at the edge of the photo was cut off and left out */
  cutOff?: boolean;
}

/* ---------- What kind of line is it? ---------- */

const UNIT =
  'kg|g|mg|ml|cl|dl|l|EL|TL|Msp|Prisen?|Stücke?|Stk|St|Bund|Bd|Dosen?|Packung(?:en)?|Pck|Pkg|Pk|Päckchen|Zehen?|Becher|Tassen?|Glas|Gläser|Scheiben?|Handvoll|Hand voll|Kopf|Köpfe|Stangen?|Zweige?|Blatt|Blätter|Stängel|Stiele?|Knollen?|Würfel|Spritzer|Schuss|Tropfen|cm|Kugeln?|Rollen?|Beutel|Tüten?|Kästchen|tbsp|tsp|cups?|oz|lb|cloves?|cans?|tins?|pinch|handful|bunch';
const NUMBER = String.raw`(?:\d+(?:[.,]\d+)?(?:\s?[½¼¾]|\s\d\/\d)?|\d\/\d|[½¼¾])`;
const QTY = new RegExp(String.raw`^(?:ca\.?\s*|etwa\s|je\s|à\s)?${NUMBER}(?:\s*(?:[-–x×]|bis)\s*${NUMBER})?(?![\d.)])`, 'i');
const QTY_UNIT = new RegExp(String.raw`${QTY.source}\s*(?:${UNIT})(?![\p{L}])`, 'iu');

const INGREDIENT_HEAD =
  /^(die\s)?(zutaten(liste)?|ingredients?|einkaufsliste|(das|du|ihr|man|sie)\s(brauchst|braucht|brauchen|benötigst|benötigt|benötigen)|was\s(du|ihr|man|sie)\s(brauch|benötig)\p{L}*|you('ll)?\sneed)(?!\p{L})/iu;
const STEP_HEAD =
  /^(die\s)?((und\s)?so\s(geht|wird|gelingt|macht|klappt)\p{L}*.{0,20}|zubereitung|zubereitungsschritte|anleitung|arbeitsschritte|schritte|(the\s)?method|directions?|instructions?|preparation|how\sto(\smake(\sit)?)?)\s*:?$/iu;
const TIP_HEAD =
  /^(unser\s|mein\s|extra-?\s?|küchen-?|profi-?\s?|koch-?)?(tipps?|hinweise?|varianten?|variation|gut\szu\swissen|aufbewahrung|(info|tips?|notes?|cook['’]?s\s(tip|note))(?=\s*([:!.–-]|$)))(?!\p{L})\s*[:!.–-]?\s*/iu;
const SERVE_WITH = /^(dazu\s(passt|passen|schmeckt|schmecken|gibt)|schmeckt\sdazu|passt\sdazu)(?!\p{L})/iu;

const COUNT: Record<string, number> = { eine: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, acht: 8, zehn: 10, zwölf: 12, two: 2, four: 4, six: 6, eight: 8 };
const N = `(\\d{1,2}|${Object.keys(COUNT).join('|')})`;
const PEOPLE = '(?:personen|person|portionen|portion|pers|port|esser|people|servings|persons)';
const SERVINGS = [
  new RegExp(String.raw`(?:für|ergibt|reicht für|serves|feeds)\s*(?:ca\.?|etwa|about)?\s*${N}(?:\s*(?:[-–/]|bis)\s*\d{1,2})?\s*${PEOPLE}?(?!\p{L}|\d|\s*(?:min|std|stück|cm|g|ml)(?!\p{L}))`, 'iu'),
  new RegExp(String.raw`${N}(?:\s*(?:[-–/]|bis)\s*\d{1,2})?\s*${PEOPLE}(?!\p{L})`, 'iu'),
];
const ONLY_SERVINGS = new RegExp(String.raw`^(?:zutaten\s*)?[(]?(?:für|ergibt|reicht für|serves|feeds|makes)?\s*(?:ca\.?|etwa)?\s*${N}(?:\s*(?:[-–/]|bis)\s*\d{1,2})?\s*(?:${PEOPLE}|stück|gläser|muffins|pizzen)\.?[)]?\s*:?$`, 'iu');

const INLINE_HEAD = new RegExp(String.raw`^(?:zutaten\s*)?[(]?(?:für\s*(?:ca\.?|etwa)?\s*${N}(?:\s*(?:[-–/]|bis)\s*\d{1,2})?\s*${PEOPLE}[)]?|zutaten)\s*[:.]\s*(?=[\d½¼¾\p{Lu}])`, 'iu');

const DURATION = /(\d+(?:[.,]\d+)?\s?[½¼¾]?|[½¼¾])\s*(?:(?:[-–]|bis)\s*(\d+)\s*)?(stunden?|std|hours?|hrs?|h|minuten?|minutes?|mins?|min)(?!\p{L})\.?/giu;
const TIME_WORD = /(zeit|zubereitung|vorbereitung|dauer|fertig\sin|gesamt|insgesamt|aktiv|ruhen|kühlen|garen|backen|prep|cook|total|ready\sin|plus)/i;
/** Words that stand around a time without being an instruction */
const TIME_TALK =
  /(?<!\p{L})(\p{L}*-?zeit(en)?|\p{L}*bereit\p{L}*|dauer|fertig|in|ca|etwa|circa|und|plus|für|personen|portionen|person|serves|prep(aration)?|cook(ing)?|total|time|ready|backen|garen|kühlen|ruhen|kochen|marinieren|einweichen|quellen|ziehen|gesamt|insgesamt|aktiv|mit|ohne|über nacht|einfach|leicht|mittel|schwer|anspruchsvoll|easy|vegan|vegetarisch|veggie|glutenfrei|laktosefrei|low carb|schnell|günstig|preiswert|schwierigkeit|niveau)(?!\p{L})/giu;
/** Waiting doesn't keep you in the kitchen */
const WAITING = /(ruhe|ruhen|kühl|einweich|marinier|zieh|geh-?zeit|gehzeit|warte|quell|über\snacht|chill|rest)/i;
const TOTAL = /(gesamt|insgesamt|fertig\sin|total|ready\sin)/i;
const NUTRITION =
  /\d\s*(kcal|kj|kilokalorien|kilojoule)(?!\p{L})|(kcal|kj)\s*:?\s*\d|\d\s*g\s*(E|F|KH|Kh|EW|Fett|Eiweiß|Kohlenhydrate|Protein|Ballaststoffe|carbs|fat)(?!\p{L})|(nährwert|brennwert)|(?<!\p{L})(E|F|Kh|KH|EW):\s*\d|^(pro|je|per)\s(portion|stück|person|serving)/u;

const GROUP_WORD =
  '(?:teig|füllung|belag|soße|sauce|dressing|topping|marinade|garnitur|dip|guss|creme|streusel|deko|dekoration|vinaigrette|pesto|salsa|gremolata|würzpaste|paste|boden|salat|suppe|einlage|beilage)';
const GROUP = new RegExp(
  String.raw`^(?:(?:für|zum|zur)\s[^\d,]{3,40}:?|(?:außerdem|ausserdem|sonstiges|dazu|nach\sbelieben|zusätzlich)\s*:?|[\p{L}-]*${GROUP_WORD}:|(?:for\sthe|to\s(?:serve|garnish))[^\d,]{0,30}:?)$`,
  'iu',
);

const STAPLE =
  /^(salz|pfeffer|meersalz|kräutersalz|zucker|öl|olivenöl|rapsöl|sonnenblumenöl|butter|margarine|muskat|etwas|einige|ein paar|wenig|evtl|eventuell|optional|frisch|grob|fein|gemahlen|gerieben|saft|schale|abrieb|abgerieben|fett|mehl|chili|cayenne|paprikapulver|edelsüß|schwarzer|weißer|bunter|flocken|eiswürfel|petersilie|basilikum|schnittlauch|kresse|zimt|juice|zest|salt|pepper|a\s(pinch|handful)|flaky)/iu;

const VERBS =
  'schneid schnippel würfel hack schäl wasch putz halbier viertel achtel teil entkern entstein reib raspel hobel press zerdrück zerbrös zerkleiner zerzupf zupf pürier mix misch meng vermeng rühr verrühr knet form roll ausroll füll schicht leg setz stell geb gieß schütt streu streich pinsel träufel verteil heb zieh lass koch gar brat dünst schmor röst back gratinier überback grill frittier köchel erhitz erwärm schmelz zerlass vorheiz heiz kühl quell weich tropf spül tupf trockn schleuder würz salz pfeffer schmeck servier richt garnier dekorier wend schwenk schlag verquirl quirl bind wickel deck nehm hol stäub panier tauch marinier lösch reduzier auffang verknet klein stech bräun überzieh abzieh serv glasier anschwitz schwitz steh ruh verarbeit unterheb dreh klapp falt brech reiß verfein zufüg hinzufüg füg aufteil trenn'
    .split(' ')
    .join('|');
const INFINITIVE = new RegExp(String.raw`(?<!\p{L})\p{Ll}*(?:${VERBS})e?n(?!\p{L})`, 'u');
/** Older books: "Die Kartoffeln werden geschält und gewürfelt", "Man schneidet …" */
const PASSIVE = new RegExp(String.raw`(?<!\p{L})(?:wird|werden|man)(?!\p{L}).*(?<!\p{L})\p{Ll}*(?:ge\p{Ll}{2,}|(?:${VERBS})e?)t(?!\p{L})`, 'u');
const IMPERATIVE = new RegExp(String.raw`(?:^|[.:!]\s|^\d{1,2}[.)]?\s)(?:${VERBS}|gib|nimm|brat|lass)e?(?!\p{L})`, 'iu');
const ENGLISH = /(?<!\p{L})(heat|add|stir|fry|simmer|bring|serve|season|chop|mix|pour|bake|preheat|place|remove|drain|whisk|combine|roast|cover|leave|tip|toss|blend|cook)(?!\p{L})/iu;
const LITTLE = /(?<!\p{L})(und|die|der|das|den|dem|in|im|ins|mit|auf|aus|darin|dann|bis|zu|zum|etwa|alles|dazu|darüber|inzwischen|unter|bei|the|and|until|into|with|over|for)(?!\p{L})/giu;

const cooking = (t: string) => INFINITIVE.test(t) || IMPERATIVE.test(t) || ENGLISH.test(t) || PASSIVE.test(t);

/** Further amounts behind a comma: "500 g Spinat, 1 Zwiebel, 50 g Butter" */
const amountsIn = (t: string) => t.match(new RegExp(String.raw`,\s${NUMBER}\s(?!(?:Min|Std|Stunden?|cm|°)(?!\p{L}))\p{L}`, 'gu'))?.length ?? 0;

/** Ingredient (> 0) or preparation (< 0)? */
function leaning(t: string): number {
  let s = 0;
  if (QTY_UNIT.test(t)) s += 3;
  else if (QTY.test(t)) s += 1.5;
  else if (STAPLE.test(t)) s += 2;
  const more = amountsIn(t);
  if (more) s += 2 * more;
  const verb = INFINITIVE.test(t) || ENGLISH.test(t);
  if (verb) s -= t.length > 32 ? 3.5 : 2;
  if (/[a-zäöüß)]\.\s+\p{Lu}/u.test(t)) s -= 2;
  if (t.length > 52) s -= 2;
  else if (t.length > 42) s -= 0.7;
  else if (t.length < 28) s += 0.4;
  const little = t.match(LITTLE)?.length ?? 0;
  if (little > 2) s -= 1;
  if (/^\d{1,2}[.)]?\s\p{Lu}/u.test(t) && t.length > 42) s -= 1;
  if (/[.]$/.test(t) && t.length > 20) s -= 0.7;
  return s;
}

type Kind = 'title' | 'ingredientHead' | 'stepHead' | 'servings' | 'time' | 'nutrition' | 'tip' | 'text';

function kindOf(t: string): Kind {
  if (ONLY_SERVINGS.test(t)) return 'servings';
  if (INGREDIENT_HEAD.test(t) && t.length < 60) return 'ingredientHead';
  const durations = t.match(DURATION);
  if (durations && t.length < 90 && !cooking(t.replace(TIME_TALK, ''))) {
    const rest = t.replace(DURATION, '').replace(TIME_TALK, '').match(/\p{L}{2,}/gu) ?? [];
    if (rest.length <= (TIME_WORD.test(t) || SERVINGS.some((re) => re.test(t)) ? 2 : 0)) return 'time';
  }
  if (STEP_HEAD.test(t)) return 'stepHead';
  if (NUTRITION.test(t) && t.length < 120) return 'nutrition';
  if (TIP_HEAD.test(t) || SERVE_WITH.test(t)) return 'tip';
  return 'text';
}

/* ---------- Putting lines together ---------- */

/** Continue a text in the next line: "ab-" + "spülen", "Ober-/" + "Unterhitze" */
export function glue(a: string, b: string, known?: Map<string, string>): string {
  if (!a) return b;
  if (/\p{L}[-‐]$/u.test(a)) {
    if (/^(und|oder|bzw|sowie|and|or)(?!\p{L})/iu.test(b)) return `${a} ${b}`;
    return /^\p{Ll}/u.test(b) ? a.slice(0, -1) + b : a + b;
  }
  if (/[-–/]$/.test(a) && !/\s[-–]$/.test(a)) return a + b;
  // the hyphen at the end of the line wasn't recognised: "den Lauch put" + "zen"
  const left = /(\p{L}{2,})$/u.exec(a)?.[1];
  const right = /^(\p{Ll}{2,})/u.exec(b)?.[1];
  if (known && left && right && !known.has(left.toLowerCase()) && known.has((left + right).toLowerCase())) return a + b;
  return `${a} ${b}`;
}

interface Item {
  text: string;
  rows: Row[];
}

const open = (t: string) => (t.match(/\(/g)?.length ?? 0) > (t.match(/\)/g)?.length ?? 0);
const charWidth = (rows: Row[]) => median(rows.filter((r) => r.text.length > 3).map((r) => (r.x1 - r.x0) / r.text.length)) || 10;
/** Where the lines of a paragraph end if they are full */
const rightEdge = (rows: Row[]) => Math.max(...rows.map((r) => r.x1));

/** Where the name starts behind "200 g" */
function nameStart(row: Row): number | undefined {
  const m = (QTY_UNIT.exec(row.text) ?? QTY.exec(row.text))?.[0].length;
  if (!m || m >= row.text.length - 2) return undefined;
  const line = row.lines[row.lines.length - 1];
  // amount and name were found separately
  if (row.lines.length > 1 && line.text.length >= row.text.length - m - 3 && line.text.length <= row.text.length - m + 1) return row.x1 - Math.hypot(line.right.x - line.left.x, line.right.y - line.left.y);
  return row.x0 + ((row.x1 - row.x0) * (m + 1)) / row.text.length;
}

/** Amounts in a column of their own: the names then start at the same place. Returns that place for a height on the page. */
function nameColumn(rows: Row[]): ((y: number) => number) | undefined {
  const found = rows.flatMap((r) => {
    const x = nameStart(r);
    return x === undefined ? [] : [{ y: r.y0, x, w: x - r.x0 }];
  });
  if (found.length < 4) return undefined;
  const h = median(rows.map((r) => r.h));
  const [a, b] = polyfit(found.map((f) => f.y), found.map((f) => f.x), 1);
  const off = median(found.map((f) => Math.abs(f.x - a - b * f.y)));
  // in an ordinary list the names start further right the longer the amount is
  const spread = median(found.map((f) => Math.abs(f.w - median(found.map((g) => g.w)))));
  const left = median(found.map((f) => Math.abs(f.y * 0 + f.x - f.w - median(found.map((g) => g.x - g.w)))));
  return off < 0.3 * h && Math.max(spread, left) > 1.2 * off ? (y) => a + b * y : undefined;
}

/** Does this line continue the ingredient of the line before? */
function continues(item: Item, row: Row, edge: number, cw: number, column?: (y: number) => number): boolean {
  const last = item.rows[item.rows.length - 1];
  if (open(item.text)) return true;
  if (QTY.test(row.text) && !/(ca\.|à|oder|je)$/i.test(item.text)) return false;
  if (/[,\-–/&(]$|(?<!\p{L})(und|oder|mit|aus|in|von|vom|zum|der|die|das|ca\.|à|z\.\s?B\.)$/iu.test(item.text)) return true;
  // "1 TL gemahlener" – the ingredient itself is still missing
  if (!QTY.test(row.text) && !/\p{Lu}/u.test(row.text) && /\s\p{Lu}\p{Ll}/u.test(item.text)) return true; // "gerieben"
  const noun = parseIngredient(item.text).name;
  if (QTY.test(item.text) && !/\p{Lu}/u.test(noun) && /\p{Lu}/u.test(row.text)) return true;
  // indented below the amount – but in a table "Salz, Pfeffer" starts there as well
  if (!column && row.x0 - item.rows[0].x0 > 0.55 * row.h) return true;
  const first = row.text.split(' ')[0].length + 1;
  const full = edge - last.x1 < (first + 0.5) * cw;
  return full && !STAPLE.test(row.text) && (/^[\p{Ll}(]/u.test(row.text) || /(?<!\p{L})\p{Ll}{3,}$/u.test(item.text));
}

function toItems(rows: Row[], known: Map<string, string>): Item[] {
  const edge = rightEdge(rows);
  const cw = charWidth(rows);
  const column = nameColumn(rows);
  const items: Item[] = [];
  if (amountsIn(rows.map((r) => r.text).join(' ')) >= Math.max(2, rows.length)) {
    const text = rows.reduce((t, r) => glue(t, r.text, known), '').replace(/\.$/, '');
    for (const part of text.split(/,\s+(?![^(]*\))/)) {
      const where = rows.filter((r) => part.split(' ').some((w) => w.length > 3 && r.text.includes(w.slice(0, 6))));
      // ", fein gehackt" belongs to what stands before it
      if (items.length && !QTY.test(part) && !/\p{Lu}/u.test(part)) items[items.length - 1].text += `, ${part}`;
      else items.push({ text: part, rows: where.length ? where.slice(0, 2) : rows.slice(0, 1) });
    }
    return items;
  }
  for (const row of rows) {
    const prev = items[items.length - 1];
    if (prev && !GROUP.test(row.text) && !GROUP.test(prev.text) && continues(prev, row, edge, cw, column)) {
      prev.text = glue(prev.text, row.text, known);
      prev.rows.push(row);
    } else items.push({ text: row.text, rows: [row] });
  }
  return items;
}

const tidy = (t: string) =>
  t
    .replace(/^[\s•·*▪–-]+/, '')
    .replace(/\s+([,.;:!?)])/g, '$1')
    .replace(/\(\s+/g, '(')
    .replace(/\s{2,}/g, ' ')
    .trim();

/** "500 g Kartoffeln, 2 Zwiebeln, 3 EL Öl" in one paragraph */
function splitAmounts(item: Item): Item[] {
  const parts = item.text.split(new RegExp(String.raw`\s*[•·|;]\s*|,\s+(?=${NUMBER}\s?(?:(?:${UNIT})(?!\p{L})|\p{L}))`, 'u')).filter(Boolean);
  if (parts.length < 2 || open(parts[0])) return [item];
  return parts.map((text) => ({ text, rows: item.rows }));
}

/** "Mehl 200 g" → "200 g Mehl", if the whole list is written like that */
function flip(items: Item[]): Item[] {
  const re = new RegExp(String.raw`^(\D{3,40}?)[\s.…,:]+(${NUMBER}(?:\s*[-–]\s*${NUMBER})?\s?(?:${UNIT})?\.?)$`, 'iu');
  const hits = items.filter((i) => !QTY.test(i.text) && re.test(i.text));
  if (hits.length < 3 || hits.length < items.length / 2) return items;
  return items.map((i) => (hits.includes(i) ? { ...i, text: i.text.replace(re, '$2 $1') } : i));
}

const STEP_NUMBER = /^(?:schritt\s|step\s)?(\d{1,2})(?:[.):]\s*|\s+)(?=[\p{Lu}„"“(])/iu;
const ONLY_NUMBER = /^(?:schritt\s|step\s)?(\d{1,2})[.):]?$/i;

interface Step extends Item {
  n?: number;
}

/** Paragraphs of the preparation: numbered, or separated by space, by an indent or by a short last line */
function toSteps(blocks: Row[][], known: Map<string, string>): Step[] {
  const steps: Step[] = [];
  const numberOf = (row: Row) => {
    const m = STEP_NUMBER.exec(row.text) ?? ONLY_NUMBER.exec(row.text);
    return m && !QTY_UNIT.test(row.text) ? { n: Number(m[1]), length: m[0].length } : undefined;
  };
  // steps side by side are read in the order 1, 3, 2, 4 – fine as long as the numbers are complete
  const all = blocks.flat().flatMap((r) => numberOf(r)?.n ?? []);
  const complete = all.length > 1 && new Set(all).size === all.length && Math.max(...all) === all.length;
  let count = 0;
  let last: Row | undefined;
  for (const rows of blocks) {
    const edge = rightEdge(rows);
    const cw = charWidth(rows);
    const gap = median(rows.slice(1).map((r, i) => r.y0 - rows[i].y0));
    rows.forEach((row, i) => {
      const m = numberOf(row);
      // "2 Zwiebeln" in the middle of a paragraph isn't step 2
      const numbered = !!m && (complete || m.n === count + 1 || (!count && m.n <= 9));
      const text = numbered ? row.text.slice(m.length) : row.text;
      const prev = steps[steps.length - 1];
      const before = rows[i - 1];
      const capital = /^[\p{Lu}„"“(\d]/u.test(text);
      const ended = prev && /[.!?:)“"]$/.test(prev.text);
      const below = !before && !!last && last.page === row.page && row.y0 > last.y0 && Math.min(row.x1, last.x1) - Math.max(row.x0, last.x0) > 0;
      const apart = before ? row.y0 - before.y0 > 1.25 * gap : below || ended;
      // the next word would still have fitted in
      const short = before && edge - before.x1 > (text.split(' ')[0].length + 1) * cw + 1.5 * row.h;
      const indent = before && (ended || short) && row.x0 - Math.max(before.x0, rows[i + 1]?.x0 ?? before.x0) > 0.5 * row.h;
      const paragraph = capital && ((apart && (ended || short || below)) || (!count && ((ended && short) || indent)));
      if (numbered || !prev || paragraph) {
        if (numbered) count = m.n;
        steps.push({ text, rows: [row], n: numbered ? m.n : undefined });
      } else {
        // "1. GEMÜSE RÖSTEN" above the text of the step
        const head = prev.rows.length === 1 && !ended && capital && prev.text.length < 40 && prev.text === prev.text.toUpperCase() && /\p{L}{3}/u.test(prev.text);
        prev.text = head ? `${calmTitle(prev.text, known)}: ${text}` : prev.text ? glue(prev.text, text, known) : text;
        prev.rows.push(row);
      }
      last = row;
    });
  }
  // pages with pictures for every step are read in the wrong order – the numbers know better
  if (steps.length > 1 && steps.every((s) => s.n) && new Set(steps.map((s) => s.n)).size === steps.length) steps.sort((a, b) => a.n! - b.n!);
  return steps.filter((s) => s.text.trim());
}

/* ---------- Title, time, portions ---------- */

const SMALL_WORDS = new Set('mit und in im an am auf aus von vom zum zur der die das den dem des ein eine einer einem ohne sin con alla al à la le de nach oder bei für vor über unter of with and the'.split(' '));

/** "CHILI SIN CARNE" → "Chili sin Carne" */
export function calmTitle(t: string, known?: Map<string, string>): string {
  const letters = t.replace(/[^\p{L}]/gu, '');
  if (letters.length < 4 || letters !== letters.toUpperCase()) return t;
  return t
    .toLowerCase()
    .replace(/\p{L}+/gu, (w, i: number) => (i > 0 && (SMALL_WORDS.has(w) || known?.get(w) === w) ? w : w[0].toUpperCase() + w.slice(1)));
}

function minutes(t: string): number {
  let sum = 0;
  for (const m of t.matchAll(DURATION)) {
    const n = m[2] ? Number(m[2]) : Number(m[1].replace(',', '.').replace(/\s?[½¼¾]/, (f) => ({ '½': '.5', '¼': '.25', '¾': '.75' })[f.trim()] ?? ''));
    if (Number.isFinite(n)) sum += /^(st|h)/i.test(m[3]) ? n * 60 : n;
  }
  return sum;
}

/** Working and cooking time; resting and cooling don't count */
export function parseTimes(texts: string[]): number | undefined {
  const parts = texts
    .join(' | ')
    .split(/[·•|+;/]|,\s|\splus\s|(?<=\d\s?(?:min|minuten|std|stunden?)\.?)\s*(?=\p{Lu}\p{Ll}+(?:zeit|ung)(?!\p{L}))/iu)
    .filter((p) => minutes(p) > 0);
  const total = parts.find((p) => TOTAL.test(p));
  if (total) return Math.round(minutes(total));
  return Math.round(parts.filter((p) => !WAITING.test(p)).reduce((a, p) => a + minutes(p), 0)) || undefined;
}

function parseServings(texts: string[]): number | undefined {
  for (const re of SERVINGS)
    for (const t of texts) {
      const m = re.exec(t);
      const n = m && (COUNT[m[1].toLowerCase()] ?? Number(m[1]));
      if (n && n <= 24) return n;
    }
  return undefined;
}

/* ---------- The whole page ---------- */

/**
 * Label the lines of a block as ingredient (true) or preparation (false). Single lines can be
 * misleading ("1 Tasse Kochwasser abnehmen."), so a change of the kind has to pay off.
 */
function label(rows: Row[], start: 'ingredients' | 'steps' | undefined): boolean[] {
  const CHANGE = 4;
  const costs: { from: [number, number] }[] = [];
  let ing = start === 'steps' ? CHANGE : 0;
  let step = start === 'ingredients' ? CHANGE : 0;
  for (const r of rows) {
    const s = leaning(r.text);
    const a: [number, number] = [ing <= step + CHANGE ? 1 : 0, step <= ing + CHANGE ? 0 : 1];
    const ing2 = Math.min(ing, step + CHANGE) + Math.max(0, -s);
    const step2 = Math.min(step, ing + CHANGE) + Math.max(0, s);
    ing = ing2;
    step = step2;
    costs.push({ from: a });
  }
  const out = new Array<boolean>(rows.length);
  let now = ing < step;
  for (let i = rows.length - 1; i >= 0; i--) {
    out[i] = now;
    now = now ? costs[i].from[0] === 1 : costs[i].from[1] === 1;
  }
  return out;
}

/** The row without its first characters */
const cut = (r: Row, n: number): Row => ({ ...r, text: r.text.slice(n), conf: r.conf.slice(n), alt: r.alt.slice(n), x0: r.x0 + ((r.x1 - r.x0) * n) / r.text.length });

const isNumber = (t: string) => /^\W*\d{1,3}\W*$/.test(t);

const isTitle = (r: Row, size: number) => r.h > 1.25 * size && /\p{L}{3}/u.test(r.text) && kindOf(r.text) === 'text';

/**
 * A strip of the page next to it is often in the picture as well. Its lines are cut off by the edge
 * of the photo. Returns what is left without that strip.
 */
function withoutNeighbour(blocks: Row[][], widths: number[]): Row[][] {
  const gone = new Set<Row[]>();
  for (const side of ['left', 'right'] as const)
    widths.forEach((width, page) => {
      const here = blocks.filter((b) => b[0].page === page);
      const isCut = (r: Row) => r.lines.some((l) => (side === 'left' ? l.left.x < 0.5 * l.height : l.right.x > width - 0.5 * l.height));
      const cutBlocks = here.filter((b) => b.filter(isCut).length >= Math.max(1, 0.3 * b.length));
      if (!cutBlocks.length) return;
      // everything in that strip, also its short lines that fit in completely
      const rows = cutBlocks.flat().filter(isCut);
      const h = median(rows.map((r) => r.h));
      const inner = side === 'left' ? Math.max(...rows.map((r) => r.x1)) : Math.min(...rows.map((r) => r.x0));
      const strip = here.filter((b) => b.every((r) => (side === 'left' ? r.x1 < inner + 2 * h : r.x0 > inner - 2 * h)));
      const extent = side === 'left' ? inner - Math.min(...rows.map((r) => r.x0)) : Math.max(...rows.map((r) => r.x1)) - inner;
      if (extent < 0.4 * width) strip.forEach((b) => gone.add(b));
    });
  return blocks.filter((b) => !gone.has(b));
}

/**
 * Turn the recognised lines of one or more photos into recipes. `known` is a list of cooking words,
 * `widths` are the widths of the photos.
 */
export function readRecipes(pages: TextLine[][], known: Map<string, string>, widths: number[] = []): ScannedRecipe[] {
  const everything = pages.flatMap((lines, page) => layout(lines, page).map((b) => b.map((r) => fixWords(fixNumbers(cut(r, /^(?:[\s•·*▪■●–-]|[.,'´`°](?=\s?[\d½¼¾\p{Lu}]))*/u.exec(r.text)![0].length)), known))));
  const inside = withoutNeighbour(everything, widths);
  if (inside.length < everything.length) {
    const found = separate(inside, known);
    if (found.some((r) => r.ingredients.length > 1 && r.steps.length)) return found.map((r) => ({ ...r, cutOff: true }));
  }
  return separate(everything, known);
}

function separate(blocks: Row[][], known: Map<string, string>): ScannedRecipe[] {
  const all = blocks.flat();
  const size = median(all.map((r) => r.h));
  const largest = Math.max(...all.filter((r) => isTitle(r, size)).map((r) => r.h));

  // A second title of the same size with its own ingredients: another recipe
  const parts: Row[][][] = [[]];
  for (const b of blocks) {
    if (b.some((r) => isTitle(r, size) && r.h > 0.8 * largest)) parts.push([]);
    parts[parts.length - 1].push(b);
  }
  const whole = (part: Row[][]) => part.flat().reduce((n, r) => n + (QTY_UNIT.test(r.text) ? 1 : amountsIn(r.text)), 0) > 1 && part.flat().some((r) => r.text.length > 30 && cooking(r.text));
  const recipes: Row[][][] = [];
  for (const part of parts) {
    if (!recipes.length || (whole(part) && whole(recipes[recipes.length - 1]))) recipes.push(part);
    else recipes[recipes.length - 1].push(...part);
  }
  return recipes.map((r) => readOne(r, known, size));
}

export const readRecipe = (pages: TextLine[][], known: Map<string, string>): ScannedRecipe => readRecipes(pages, known)[0];

function readOne(blocks: Row[][], known: Map<string, string>, size: number): ScannedRecipe {
  const all = blocks.flat();

  // Title: the largest line that isn't a heading
  const candidates = all.filter((r) => isTitle(r, size));
  const top = [...candidates].sort((a, b) => a.page - b.page || b.h - a.h)[0];
  const used = new Set<Row>();
  let title = '';
  const titleBlock = blocks.find((b) => b.includes(top));
  if (top && titleBlock) {
    // the first of several title lines
    let from = titleBlock.indexOf(top);
    while (from > 0 && titleBlock[from - 1].h > 0.8 * top.h && kindOf(titleBlock[from - 1].text) === 'text') from--;
    for (const r of titleBlock.slice(from)) {
      if (used.size && (r.h < 0.75 * top.h || kindOf(r.text) !== 'text')) break;
      title = glue(title, r.text);
      used.add(r);
    }
    // smaller second line: "mit Joghurt und Granatapfel"
    const next = all.find((r) => !used.has(r) && r.page === top.page && /^(mit|in|an|auf|und|aus|vom|nach|ohne)\s/.test(r.text) && r.h > 1.15 * size);
    if (next && next.y0 - [...used].pop()!.y0 < 3 * top.h) {
      title = glue(title, next.text);
      used.add(next);
    }
  }
  const titleRow = top;

  const ingredients: Item[] = [];
  const stepBlocks: Row[][] = [];
  const notes: string[] = [];
  const times: string[] = [];
  const nutrition: string[] = [];
  const heads: string[] = [];
  let mode: 'ingredients' | 'steps' | undefined;
  let tipOpen = false;

  for (const block of blocks) {
    // split the block at its headings
    const parts: { mode: typeof mode; tip?: boolean; rows: Row[] }[] = [{ mode, rows: [] }];
    let nutritionOpen = false;
    for (const row of block) {
      if (used.has(row)) continue;
      // "Für 4 Personen: 500 g Spinat, 1 Zwiebel …"
      const head = INLINE_HEAD.exec(row.text);
      let r = row;
      if (head) {
        heads.push(head[0]);
        mode = 'ingredients';
        parts.push({ mode, rows: [] });
        r = cut(row, head[0].length);
      }
      const t = r.text.trim();
      const kind = kindOf(t);
      const part = parts[parts.length - 1];
      if (kind === 'nutrition' || (nutritionOpen && !QTY_UNIT.test(t) && !/\p{L}{4}/u.test(t))) {
        nutrition.push(t);
        nutritionOpen = true;
        continue;
      }
      nutritionOpen = false;
      if (kind === 'ingredientHead' || kind === 'servings') {
        heads.push(t);
        mode = 'ingredients';
        parts.push({ mode, rows: [] });
      } else if (kind === 'stepHead') {
        mode = 'steps';
        parts.push({ mode, rows: [] });
      } else if (kind === 'time') {
        times.push(t);
        heads.push(t);
      } else if (kind === 'tip') {
        parts.push({ mode, tip: true, rows: [r] });
      } else part.rows.push(r);
    }

    for (const p of parts) {
      if (p.tip || (tipOpen && p === parts[0] && p.rows.length)) {
        const text = p.rows.reduce((s, r) => glue(s, r.text.trim(), known), '');
        // "Tipp" alone: its text stands in the next block
        tipOpen = !!p.tip && p.rows.length === 1 && text.replace(TIP_HEAD, '').length < 3 && !SERVE_WITH.test(text);
        if (!tipOpen) notes.push(p.tip ? text.replace(TIP_HEAD, (m) => `${calmTitle(m.replace(/[\s:!.–-]+$/, ''))}: `) : `Tipp: ${text}`);
        continue;
      }
      const rows = p.rows.filter((r) => !isNumber(r.text) || ONLY_NUMBER.test(r.text));
      if (!rows.length) continue;
      const kinds = label(rows, p.mode);
      let from = 0;
      for (let i = 1; i <= rows.length; i++) {
        if (i < rows.length && kinds[i] === kinds[from]) continue;
        const run = rows.slice(from, i);
        const list = p.mode === 'ingredients' || run.some((r) => QTY.test(r.text) || STAPLE.test(r.text) || amountsIn(r.text));
        if (kinds[from] && list && !run.every((r) => isTitle(r, size))) ingredients.push(...toItems(run, known));
        else if (run.some((r) => cooking(r.text)) || (p.mode === 'steps' && stepBlocks.length > 0 && run.join(' ').length > 30)) stepBlocks.push(run);
        else if (!run.every((r) => isNumber(r.text))) {
          // introduction, chapter name … – short lines above the title are only the chapter
          const text = run.reduce((s, r) => glue(s, r.text.trim(), known), '');
          const chapter = titleRow && run[0].page === titleRow.page && run[run.length - 1].y0 < titleRow.y0 && text.length < 45;
          if (!chapter && /\p{L}{3}/u.test(text)) notes.push(text);
        }
        from = i;
      }
    }
  }

  const list = flip(ingredients.flatMap(splitAmounts))
    .map((i) => {
      // "Für die Form: Butter"
      const m = /^(?:für|zum|zur|außerdem)[^:]{0,40}:\s*(\S.+)$/i.exec(i.text);
      return { ...i, text: tidy(m ? m[1] : i.text).replace(/(\p{L}{3})[.,;]$/u, '$1') };
    })
    .filter((i) => i.text && !GROUP.test(i.text) && /[\p{L}]/u.test(i.text));
  const steps = toSteps(stepBlocks, known).map((s) => ({ ...s, text: tidy(s.text).replace(/(\p{Ll}{3})$/u, (m) => (s.text.length > 25 ? `${m}.` : m)) }));
  // a line below the title: "Knusprig, schnell und perfekt für den Herbst"
  while (steps.length > 1 && !steps[0].n && !cooking(steps[0].text)) notes.unshift(steps.shift()!.text);

  const doubts: Doubt[] = [];
  const withAmount = list.filter((i) => QTY.test(i.text)).length > list.length / 2;
  list.forEach((i, index) => {
    const word = i.rows.some((r) => unsureWord(r, known));
    const amount =
      unsureAmount(i.rows[0]) ||
      new RegExp(String.raw`^[^\d½¼¾\s]\s(?:${UNIT})(?!\p{L})`, 'u').test(i.text) ||
      // "große Zwiebel" – how many?
      (withAmount && !QTY.test(i.text) && !STAPLE.test(i.text) && !/(?<!\p{L})(zum|zur|für|nach|aus der|of|to)(?!\p{L})/u.test(i.text));
    if (amount || word) doubts.push({ part: 'ingredients', index, text: i.text, why: amount ? 'amount' : 'word', page: i.rows[0].page, lines: i.rows.flatMap((r) => r.lines) });
  });
  steps.forEach((s, index) => {
    const odd = s.rows.filter((r) => unsureWord(r, known));
    if (odd.length) doubts.push({ part: 'steps', index, text: s.text, why: 'word', page: odd[0].page, lines: odd.filter((r) => r.page === odd[0].page).flatMap((r) => r.lines) });
  });

  const texts = all.map((r) => r.text);
  const length = all.reduce((n, r) => n + r.text.length, 0) || 1;
  const first = texts.find((t) => kindOf(t) === 'text' && /\p{L}{3}/u.test(t) && t.length < 60 && !QTY.test(t));
  return {
    title: tidy(calmTitle(title || first || '', known)),
    servings: parseServings([...heads, ...texts]),
    time: parseTimes(times),
    ingredients: list.map((i) => parseIngredient(i.text)),
    steps: steps.map((s) => s.text),
    notes: [...notes.map(tidy), nutrition.length ? tidy(nutrition.reduce((a, b) => glue(a, b), '')) : ''].filter(Boolean).join('\n') || undefined,
    doubts,
    sure: all.reduce((n, r) => n + r.conf.reduce((a, b) => a + b, 0), 0) / length,
  };
}
