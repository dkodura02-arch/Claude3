import { describe, expect, it } from 'vitest';
import { starterRecipes } from '../samples';
import { suggestBatch } from '../batch';
import pages from './fixtures/pages.json';
import { fixNumbers, fixWords, wordList } from './fix';
import { findLines, isSideways, turned, pointOn } from './lines';
import type { Row } from './page';
import type { TextLine } from './read';
import { calmTitle, glue, parseTimes, readRecipe, readRecipes } from './recipe';

// Own test pages, printed in the style of different cookbooks, photographed at an angle and in
// shadow, and recognised with the models in ./models
type Packed = [string, number, number, number, number, number, number, [number, number, string][]];
const unpack = (name: keyof typeof pages): TextLine[] =>
  (pages[name] as unknown as Packed[]).map(([text, sure, x0, y0, x1, y1, height, odd]) => {
    const conf = Array.from(text, () => 0.98);
    const alt = Array.from(text, () => '');
    for (const [i, c, a] of odd) {
      conf[i] = c;
      alt[i] = a;
    }
    return { text, sure, conf, alt, at: [], left: { x: x0, y: y0 }, right: { x: x1, y: y1 }, height };
  });

const known = wordList(starterRecipes().flatMap((r) => [r.title, ...r.ingredients.map((i) => i.text), ...r.steps]));
const read = (name: keyof typeof pages) => readRecipe([unpack(name)], known);
const list = (r: ReturnType<typeof read>) => r.ingredients.map((i) => i.text);

describe('Kochbuchseite → Rezept', () => {
  it('Zutatenspalte links, nummerierte Schritte rechts, Tipp und Nährwerte', () => {
    const r = read('curry');
    expect(r.title).toBe('Kichererbsen-Curry mit Spinat');
    expect([r.servings, r.time]).toEqual([4, 35]);
    expect(list(r)).toHaveLength(14);
    expect(list(r)).toContain('2 EL Rapsöl');
    expect(list(r)).toContain('2 Dosen Kichererbsen (à 240 g Abtropfgewicht)');
    expect(r.steps).toHaveLength(4);
    expect(r.steps[0]).toBe('Die Zwiebeln und den Knoblauch schälen und fein würfeln. Den Ingwer schälen und fein reiben. Die Kichererbsen in ein Sieb abgießen, kalt abspülen und abtropfen lassen.');
    expect(r.notes).toContain('Tipp: Ohne den Spinat');
  });

  it('Mengen in eigener Spalte; fehlende Mengen werden zum Prüfen markiert', () => {
    const r = read('suppe');
    expect(list(r)).toContain('1,2 l Gemüsebrühe');
    expect(list(r)).toContain('½ Bund Petersilie');
    expect(list(r)).toContain('Salz, Pfeffer, Muskatnuss');
    expect(r.doubts.map((d) => d.text)).toEqual(expect.arrayContaining(['große Zwiebel', 'Lorbeerblatt']));
    expect(r.steps).toHaveLength(3);
  });

  it('alte Ziffern, mehrzeiliger Titel, umbrochene Zutaten', () => {
    const r = read('aubergine');
    expect(r.title).toBe('Ofen-Auberginen mit Joghurt und Granatapfel');
    expect(list(r)).toContain('2 große Auberginen (à ca. 350 g)');
    expect(list(r)).toContain('200 g griechischer Joghurt');
    expect(list(r)).toContain('1 kleine Knoblauchzehe, fein gerieben');
    expect(r.doubts.some((d) => d.text.includes('Zimt') && d.why === 'amount')).toBe(true);
  });

  it('Schritt läuft in der zweiten Spalte weiter', () => {
    const r = read('chili');
    expect(r.title).toBe('Chili sin Carne');
    expect([r.servings, r.time]).toEqual([6, 60]);
    expect(list(r)).toHaveLength(16);
    expect(r.steps).toHaveLength(4);
    expect(r.steps[1]).toContain('Tomatenmark, Paprikapulver');
  });

  it('Zutaten als Fließtext, Zubereitung im Passiv', () => {
    const r = read('knoedel');
    expect(list(r)).toHaveLength(12);
    expect(list(r)).toContain('100 g geriebener Bergkäse');
    expect(r.steps).toHaveLength(3);
  });

  it('Mengen rechts, Schritte im Raster, englisches Buch', () => {
    expect(list(read('pfannkuchen'))).toContain('150 g Buchweizenmehl');
    const bowl = read('bowl');
    expect(list(bowl)).toContain('150 g Quinoa');
    expect(bowl.steps.map((s) => s.split(':')[0])).toEqual(['Gemüse rösten', 'Quinoa kochen', 'Dressing rühren', 'Anrichten']);
    const en = read('english');
    expect([en.title, en.servings, en.time, en.steps.length]).toEqual(['Smoky Black Bean Stew', 4, 50, 3]);
  });

  it('zwei Rezepte auf einer Seite', () => {
    const both = readRecipes([unpack('zwei')], known);
    expect(both.map((r) => [r.title, r.ingredients.length, r.servings])).toEqual([
      ['Linsensalat mit Ziegenkäse', 8, 4],
      ['Gurkensalat mit Dill', 5, 2],
    ]);
  });

  it('Rezept über zwei Fotos', () => {
    const all = unpack('suppe');
    const cut = all.findIndex((l) => l.text.startsWith('Zubereitung:'));
    const top = all.filter((l) => l.left.y < all[cut].left.y - 10);
    const r = readRecipe([top, all.filter((l) => !top.includes(l))], known);
    expect([r.ingredients.length, r.steps.length]).toEqual([12, 3]);
  });

  it('Streifen der Nachbarseite am Bildrand wird weggelassen', () => {
    const page = unpack('curry').map((l) => ({ ...l, left: { ...l.left, x: l.left.x + 260 }, right: { ...l.right, x: l.right.x + 260 } }));
    const strip = unpack('chili')
      .filter((l) => l.left.x < 400 && l.text.length > 14)
      .map((l) => ({ ...l, text: l.text.slice(-12), conf: l.conf.slice(-12), alt: l.alt.slice(-12), left: { x: 1, y: l.left.y }, right: { x: 210, y: l.right.y } }));
    const [r] = readRecipes([[...strip, ...page]], known, [2000]);
    expect(r).toMatchObject({ title: 'Kichererbsen-Curry mit Spinat', cutOff: true });
    expect([r.ingredients.length, r.steps.length]).toEqual([14, 4]);
  });

  it('unleserliche und leere Fotos', () => {
    expect(read('unleserlich').sure).toBeLessThan(0.93);
    expect(read('curry').sure).toBeGreaterThan(0.95);
    expect(readRecipe([[]], known)).toMatchObject({ title: '', ingredients: [], steps: [] });
  });
});

describe('Korrekturen', () => {
  const row = (text: string, odd: Record<number, [number, string]> = {}): Row => ({
    text,
    conf: Array.from(text, (_, i) => odd[i]?.[0] ?? 0.99),
    alt: Array.from(text, (_, i) => odd[i]?.[1] ?? ''),
    x0: 0, x1: 10 * text.length, y0: 0, y1: 0, h: 20, page: 0, lines: [],
  });
  it.each([
    ['zoo g Mehl', '200 g Mehl'],
    ['35o g Nudeln', '350 g Nudeln'],
    ['1,21 Gemüsebrühe', '1,2 l Gemüsebrühe'],
    ['ı TL Salz', '1 TL Salz'],
    ['800g Kartoffeln', '800 g Kartoffeln'],
    ['2ELÖ1', '2 EL Öl'],
    ['1ELHonig', '1 EL Honig'],
    ['bei 200 C backen', 'bei 200 °C backen'],
    ['12 Lasagneplatten', '12 Lasagneplatten'],
    ['3 Eier', '3 Eier'],
    ['1 l Milch', '1 l Milch'],
    ['500 g Linsen', '500 g Linsen'],
    ['2 EL Olivenöl', '2 EL Olivenöl'],
  ])('%s → %s', (from, to) => {
    const r = fixNumbers(row(from));
    expect(r.text).toBe(to);
    expect(r.conf).toHaveLength(to.length);
    expect(r.alt).toHaveLength(to.length);
  });
  it('Wörter: nur unsichere Zeichen und verlorene Punkte', () => {
    expect(fixWords(row('2 Mohren'), known).text).toBe('2 Möhren');
    expect(fixWords(row('2 Zwicbeln', { 5: [0.5, 'e'] }), known).text).toBe('2 Zwiebeln');
    expect(fixWords(row('2 Zwicbeln'), known).text).toBe('2 Zwicbeln');
  });
  it('Trennungen, Titel, Zeiten', () => {
    expect(glue('kalt ab-', 'spülen')).toBe('kalt abspülen');
    expect(glue('Ober-/', 'Unterhitze')).toBe('Ober-/Unterhitze');
    expect(glue('Salz-', 'und Pfeffermühle')).toBe('Salz- und Pfeffermühle');
    expect(calmTitle('CHILI SIN CARNE')).toBe('Chili sin Carne');
    expect(parseTimes(['Zubereitung: 30 Min.', 'Backzeit: 15 Min.', 'Ruhezeit: 30 Min.'])).toBe(45);
    expect(parseTimes(['Fertig in 1 ½ Stunden'])).toBe(90);
  });
});

describe('Zeilen im Foto finden', () => {
  // three "lines of text", slightly bent
  const draw = (w: number, h: number, set: (x: number, y: number) => [number, number]) => {
    const map = new Float32Array(w * h);
    for (const y of [30, 60, 90])
      for (let x = 20; x < 180; x++)
        for (let d = -3; d <= 3; d++) {
          const [a, b] = set(x, Math.round(y + ((x - 100) / 50) ** 2) + d);
          map[b * w + a] = 0.9;
        }
    return map;
  };
  it('gerade und gedreht', () => {
    const flat = draw(200, 120, (x, y) => [x, y]);
    expect(isSideways(flat, 200, 120)).toBe(false);
    const lines = findLines(flat, 200, 120);
    expect(lines).toHaveLength(3);
    expect(isSideways(draw(120, 200, (x, y) => [y, x]), 120, 200)).toBe(true);
    // read from the other end it is still the same line
    const t = lines[0].from + 20;
    const a = pointOn(lines[0], t, 0.3);
    const b = pointOn(turned(lines[0]), -t, -0.3);
    expect(b.x).toBeCloseTo(a.x, 5);
    expect(b.y).toBeCloseTo(a.y, 5);
  });
});

describe('Vorschlag Big oder Small Batch', () => {
  const guess = (title: string, servings?: number, steps: string[] = []) => suggestBatch({ title, servings, steps, ingredients: [] }).batch;
  it('nach dem Gericht, nicht nur nach Portionen', () => {
    expect(guess('Gemüselasagne', 4)).toBe('big');
    expect(guess('Linsen-Dal', 2)).toBe('big');
    expect(guess('Flammkuchen mit Kürbis', 4)).toBe('small');
    expect(guess('Pasta mit Zitrone', 4)).toBe('small');
    expect(guess('Pasta mit Zitrone', 8)).toBe('big');
  });
  it('passt bei mindestens 4 von 5 Rezepten der Sammlung, auch wenn alle für 4 Personen wären', () => {
    const all = starterRecipes();
    const hits = all.filter((r) => suggestBatch({ ...r, servings: 4 }).batch === r.batch).length;
    expect(hits / all.length).toBeGreaterThan(0.8);
  });
});
