import type { Row } from './page';

/**
 * Typical misreadings: "zoo g" is 200 g, "1,21 Gemüsebrühe" is 1,2 l, "Mohren" are Möhren.
 * Figures are corrected by rules, words with the help of a word list – but only where the
 * recognition itself wasn't sure.
 */

const UNITS = 'kg|g|ml|cl|dl|l|EL|TL|cm|mm|Msp|Min|Minuten|Std|Stunden?|kcal|kJ|°C|°|%';
const LIQUID = /^(heiße[sr]?|kalte[sr]?|warme[sr]?|lauwarme[sr]?|kochende[sr]?|trockener?|fettarme)?\s*\p{L}*(brühe|wasser|milch|wein|sahne|saft|fond|öl|essig|bier|most|suppe|cidre|buttermilch)\b/iu;

const DIGIT: Record<string, string> = { o: '0', O: '0', Ö: '0', z: '2', Z: '2', l: '1', I: '1', ı: '1', i: '1', '|': '1', S: '5', s: '5', B: '8' };

/** Replace characters of a row and keep the list of uncertain places in step. */
function edit(row: Row, from: number, to: number, text: string, sure = 1, doubt = ''): Row {
  const old = row.text.slice(from, to);
  if (old === text) return row;
  const keep = text.length === old.length;
  return {
    ...row,
    text: row.text.slice(0, from) + text + row.text.slice(to),
    conf: [...row.conf.slice(0, from), ...Array.from(text, (c, i) => (keep && c === old[i] ? row.conf[from + i] : sure)), ...row.conf.slice(to)],
    alt: [...row.alt.slice(0, from), ...Array.from(text, (c, i) => (keep && c === old[i] ? row.alt[from + i] : doubt)), ...row.alt.slice(to)],
  };
}

function replace(row: Row, re: RegExp, by: (m: RegExpExecArray) => string): Row {
  let out = row;
  const all = new RegExp(re.source, re.flags.includes('g') ? re.flags : `${re.flags}g`);
  for (let m = all.exec(out.text); m; m = all.exec(out.text)) {
    const text = by(m);
    if (text !== m[0]) out = edit(out, m.index, m.index + m[0].length, text);
    all.lastIndex = m.index + Math.max(1, text.length);
  }
  return out;
}

const digits = (s: string) => Array.from(s, (c) => DIGIT[c] ?? c).join('');

/** Numbers and units */
export function fixNumbers(row: Row): Row {
  let r = row;
  // the letter O, Z or L inside a number: "35o g", "2zo °C", "40Og"
  r = replace(r, new RegExp(String.raw`(?<![\p{L}\d])(?=[\dzZoOlIı]*\d|[zZ][oO0]{2}|[lIı][oO0]{2})[\dzZoOlIısSB]{2,4}(?=\s?(?:${UNITS})(?![\p{L}]))`, 'gu'), (m) => digits(m[0]));
  // a lone "I" or "l" in front of a unit or an ingredient: "ı TL Salz", "I kleine Zwiebel"
  r = replace(r, new RegExp(String.raw`(?<![\p{L}\d.,/½¼¾])[Ilı|](?=\s(?:${UNITS}|Prise|Bund|Dose|Packung|Pck|Stück|Stange|Zweig|Becher|Glas|Tasse)(?![\p{L}]))`, 'gu'), () => '1');
  r = replace(r, /^[Ilı|!](?=\s\p{L}{3})/u, () => '1');
  // something odd in front of a unit, but the second guess is a number: "Á Bund" (½)
  const first = Array.from(r.text)[0];
  if (r.alt[0] && /[\d½¼¾]/.test(r.alt[0]) && !/[\d½¼¾]/.test(first) && new RegExp(String.raw`^\S\s(?:${UNITS}|Prise|Bund|Dose|Packung|Pck|Stück|Stange|Becher|Glas|Tasse)(?!\p{L})`, 'u').test(r.text))
    r = edit(r, 0, first.length, r.alt[0], r.conf[0] * 0.9);
  // "½4 TL" stands for ¼ or ½ – the user has to look
  const fraction = /[½¼¾]\d(?!\d)/.exec(r.text);
  if (fraction) r = edit(r, fraction.index, fraction.index + 2, fraction[0][1] === '4' ? '¼' : fraction[0][0], 0.5, '?');
  r = replace(r, /(?<=^\d+\s)keine(?=[rsn]?\s)/u, () => 'kleine');
  r = replace(r, /(?<=\p{L})fß/gu, () => 'ß');
  // separator read as a letter: "SERVES 4I Prep 15 mins"
  r = replace(r, /(?<=\d|\bmins?|\bMinuten|\bPersonen)\s?[Il|](?=\s?\p{Lu}\p{Ll})/gu, () => ' |');
  // "11/2 TL" is one and a half
  r = replace(r, /^1(?=(1\/2|1\/4|3\/4|1\/3|2\/3)(?!\d))/, () => '1 ');
  // litre read as 1: "1,21 Gemüsebrühe", "1 1 Milch", "½ 1 Wasser"
  const litre = /^(\d{1,2}(?:[.,]\d{1,2})?|\d?\s?[½¼¾]|1\/[248]|3\/4)\s?[1Iı|](?=\s)/.exec(r.text);
  if (litre && LIQUID.test(r.text.slice(litre[0].length).trim()) && /[.,½¼¾/\s]/.test(litre[0])) r = edit(r, 0, litre[0].length, `${litre[1]} l`);
  // gram read as 8: "150 8 Mehl"
  r = replace(r, /^(\d{2,4}) ?[89](?=\s\p{Lu}\p{Ll}{2})/u, (m) => (/\s/.test(m[0]) ? `${m[1]} g` : m[0]));
  // degrees: "200 C", "200 C°"
  r = replace(r, /(\d{2,3}) ?[°º˚]? ?C(?![\p{L}])°?/u, (m) => `${m[1]} °C`);
  // "2ELÖ1", "1ELHonig" – no space at all
  r = replace(r, /(?<=^(?:\d+|[½¼¾]))\s?([ET])[Ll1I](?=\s?[\p{Lu}oö]\p{Ll}*[l1I]?)(?!\p{Ll}*\s\p{Ll})/u, (m) => ` ${m[1].toUpperCase()}L `);
  r = replace(r, /(?<=^(?:\d+|[½¼¾]))\s?(el|tl)\s?(?=\p{L}{2})/u, (m) => ` ${m[1].toUpperCase()} `);
  r = replace(r, /(?<=[ET]L ) +/, () => '');
  // oil read as "Ö1", "Rapsö1", "OI"
  r = replace(r, /(?<=(?:^|\s|\p{Ll}))([ÖöOo])[1Ii](?![\p{L}\d])/u, (m) => (m.index === 0 || /\s/.test(r.text[m.index - 1]) ? 'Öl' : 'öl'));
  r = replace(r, /(?<=(?:^|\s))Ol(?!\p{L})/u, () => 'Öl');
  // "800g", "1TL" – space between number and unit
  r = replace(r, /(?<![\p{L}\d])(\d+|[½¼¾])(?=(?:kg|g|ml|cl|dl|l|EL|TL|cm|Min|Std)(?![\p{L}]))/u, (m) => `${m[0]} `);
  return replace(r, /(?<=\S)([·|•])(?=\S)|(?<=\S)([·•])(?=\s)|(?<=\s)([·•])(?=\S)/, (m) => m[0].replace(/[·|•]/, (c) => `${/\S/.test(r.text[m.index - 1] ?? ' ') ? ' ' : ''}${c}${/\S/.test(r.text[m.index + 1] ?? ' ') ? ' ' : ''}`));
}

/** Words of a list of texts: lower case → as written */
export function wordList(texts: string[]): Map<string, string> {
  const out = new Map<string, string>();
  for (const t of texts)
    for (const w of t.match(/\p{L}{3,}/gu) ?? []) {
      const key = w.toLowerCase();
      // nouns win over words that only stood at the beginning of a sentence
      if (!out.has(key) || w === key) out.set(key, w);
    }
  return out;
}

const UNSURE = 0.85;

/** In the list, or put together from two words of it ("Gemüsesoße") */
export function isKnown(word: string, known: Map<string, string>): boolean {
  const w = word.toLowerCase();
  if (known.has(w)) return true;
  for (let i = 4; i <= w.length - 3; i++) {
    if (!known.has(w.slice(i))) continue;
    const head = w.slice(0, i);
    if (known.has(head) || (i > 4 && /[sn]$/.test(head) && known.has(head.slice(0, -1)))) return true;
  }
  return false;
}

const DOTS: Record<string, string> = { a: 'ä', o: 'ö', u: 'ü', A: 'Ä', O: 'Ö', U: 'Ü', á: 'ä', ó: 'ö', ú: 'ü', ô: 'ö', û: 'ü', â: 'ä', i: 'î', c: 'ç' };

/** Dots are easily lost in a blurred photo: "Kurbis", "betráufeln" */
function umlauts(word: string, known: Map<string, string>): string | undefined {
  const at = Array.from(word, (_, i) => i).filter((i) => DOTS[word[i]]);
  if (at.length > 7) return undefined;
  for (let n = 1; n <= 2; n++)
    for (let mask = 1; mask < 1 << at.length; mask++) {
      const on = at.filter((_, k) => mask & (1 << k));
      if (on.length !== n) continue;
      const t = Array.from(word, (c, i) => (on.includes(i) ? DOTS[c] : c)).join('');
      if (isKnown(t, known)) return t;
    }
  return undefined;
}

/** Words: try the second guess of the recognition where that makes a known word. */
export function fixWords(row: Row, known: Map<string, string>): Row {
  let r = row;
  const re = /\p{L}{3,}/gu;
  for (let m = re.exec(r.text); m; m = re.exec(r.text)) {
    const word = m[0];
    const start = m.index;
    if (known.has(word.toLowerCase())) {
      // "CousCOus"
      const odd = /\p{Ll}\p{Lu}/u.test(word);
      if (odd) r = edit(r, start, start + word.length, match(known.get(word.toLowerCase())!, word));
      continue;
    }
    if (isKnown(word, known)) continue;
    const dots = umlauts(word, known);
    if (dots) {
      r = edit(r, start, start + word.length, dots);
      continue;
    }
    const open = Array.from(word, (_, i) => start + i).filter((i) => r.conf[i] < UNSURE && r.alt[i] !== ' ');
    if (!open.length || open.length > 4) continue;
    let best: string | undefined;
    // every combination of first and second guesses
    for (let mask = 1; mask < 1 << open.length && !best; mask++) {
      const t = Array.from(word, (c, i) => {
        const k = open.indexOf(start + i);
        return k >= 0 && mask & (1 << k) ? r.alt[start + i] : c;
      }).join('');
      if (t.length >= 3 && isKnown(t, known)) best = t;
    }
    if (best) {
      r = edit(r, start, start + word.length, /\p{Ll}\p{Lu}/u.test(best) ? best[0] + best.slice(1).toLowerCase() : best);
      re.lastIndex = start + best.length;
    }
  }
  return r;
}

/** Spelling from the word list, capital letter as in the text */
const match = (word: string, like: string) => (/^\p{Lu}/u.test(like) ? word[0].toUpperCase() + word.slice(1) : word);

/** Places where the amount may be wrong: [from, to] */
export function unsureAmount(row: Row): boolean {
  const m = /^(ca\.?\s|etwa\s)?\s*[\d½¼¾.,/–-]+(\s?\p{L}+)?/u.exec(row.text);
  if (!m) return false;
  return Array.from(m[0]).some((c, i) => /[\d½¼¾.,/]/.test(c) && row.conf[i] < (/[½¼¾]/.test(c) ? 0.96 : 0.75) && row.alt[i].trim() !== '');
}

/** Unknown words the recognition wasn't sure about */
export function unsureWord(row: Row, known: Map<string, string>): boolean {
  for (const m of row.text.matchAll(/\p{L}{3,}/gu)) {
    if (isKnown(m[0], known)) continue;
    if (Array.from(m[0]).some((_, i) => row.conf[m.index + i] < 0.6 && row.alt[m.index + i].trim() !== '')) return true;
  }
  return false;
}
