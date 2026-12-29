import { describe, expect, it } from 'vitest';
import { aggregate, categorize, parseIngredient, parseIngredientLines } from './ingredients';
import { baseServings, clampServings, plannedServings, scaledQty, scaledText, withDish, withServings } from './portions';
import { recipeSeason, recipeSeasonMonths } from './season';
import { shuffleWeek } from './shuffle';
import { starterRecipes, updateStoredStarterRecipes } from './samples';
import { SHIPPED } from './collection-shipped';
import { fingerprint } from './fingerprint';
import { store } from './store';
import type { Recipe, WeekPlan } from './types';

describe('portions', () => {
  it('uses the recipe portions, or 4 / 2 when none are given', () => {
    expect(baseServings({ batch: 'big', servings: 6 })).toBe(6);
    expect(baseServings({ batch: 'big' })).toBe(4);
    expect(baseServings({ batch: 'small' })).toBe(2);
    expect([clampServings(0), clampServings(99)]).toEqual([1, 24]);
  });

  it('scales to amounts you can measure', () => {
    expect(scaledQty(150, 'g', 1.5)).toBe('225 g');
    expect(scaledQty(400, 'g', 3)).toBe('1,2 kg');
    expect(scaledQty(1, undefined, 1.5)).toBe('1,5');
    expect(scaledQty(1, 'EL', 0.25)).toBe('0,5 EL');
    expect(scaledQty(333, 'g', 1)).toBe('333 g'); // unchanged portions stay exactly as written
    expect(scaledText('400 g', 2)).toBe('800 g');
    expect(scaledText('eine Handvoll', 2)).toBe('eine Handvoll');
  });

  it('shopping list follows the planned portions and rounds pieces up', () => {
    const salad = parseIngredientLines('150 g Couscous\n1 Gurke\n200 g Cherrytomaten\n½ Bund Minze');
    const at = (factor: number) => Object.fromEntries(aggregate([{ ingredients: salad, from: 'Salat', factor }]).map((i) => [i.name, i.amounts[0]]));
    expect(at(1)).toEqual({ Couscous: '150 g', Gurke: '1', Cherrytomaten: '200 g', Minze: '1 Bund' });
    expect(at(1.5)).toEqual({ Couscous: '225 g', Gurke: '2', Cherrytomaten: '300 g', Minze: '1 Bund' });
    // two halves are one, not two
    expect(aggregate([{ ingredients: parseIngredientLines('½ Gurke'), from: 'A' }, { ingredients: parseIngredientLines('½ Gurke'), from: 'B' }])[0].amounts).toEqual(['1']);
  });

  it('a different dish does not inherit the portions of the previous one', () => {
    const plan: WeekPlan = withServings({ week: 'w', big: 'a', small: 's' }, 'big', 9);
    expect(plannedServings(plan, 'big', { batch: 'big', servings: 4 })).toBe(9);
    expect(withDish(plan, 'big', 'a').bigServings).toBe(9);
    expect(withDish(plan, 'big', 'b').bigServings).toBeUndefined();
    expect(withDish(plan, 'big', undefined)).toEqual({ week: 'w', small: 's' });

    const r = (id: string): Recipe => ({ id, title: id, batch: 'big', effort: 'leicht', price: 1, carb: 'ohne', ingredients: [], steps: [], createdAt: 0 });
    const res = shuffleWeek({ recipes: [r('a'), r('b')], plans: [], week: '2027-01-04', pantry: [] }, { week: '2027-01-04', big: 'a', bigServings: 9 }, 'big');
    expect(res.plan.big).toBe('b');
    expect(res.plan.bigServings).toBeUndefined();
  });
});

describe('shopping categories', () => {
  it.each([
    ['mehligkochende Kartoffeln', 'gemuese'], ['kleiner Wirsing', 'gemuese'], ['Pak Choi', 'gemuese'], ['grüne Bohnen', 'gemuese'],
    ['weiße Bohnen', 'konserven'], ['stückige Tomaten', 'konserven'], ['Preiselbeeren', 'konserven'], ['schwarze Oliven', 'konserven'],
    ['geriebener Gouda', 'kuehl'], ['Crème fraîche', 'kuehl'], ['Hummus', 'kuehl'], ['Baguette', 'backen'], ['Farfalle', 'trocken'],
    ['Kümmel', 'gewuerze'], ['Kräuter der Provence', 'gewuerze'], ['TK-Erbsen', 'tk'], ['Cherrytomaten', 'gemuese'],
  ])('%s -> %s', (name, cat) => expect(categorize(name)).toBe(cat));

  it('puts every ingredient of the collection into a real aisle', () => {
    const odd = starterRecipes().flatMap((r) => r.ingredients.filter((i) => categorize(i.name) === 'sonstiges').map((i) => i.name));
    expect(odd).toEqual([]);
  });

  it('understands a size in front of the unit', () => {
    expect(parseIngredient('1 kleine Dose Mais')).toMatchObject({ qty: 1, unit: 'Dose', name: 'Mais', note: 'kleine' });
    expect(parseIngredient('4 große Zucchini')).toMatchObject({ qty: 4, name: 'große Zucchini' });
  });
});

describe('season', () => {
  it('all twelve months by hand means all year', () => {
    const r = { ingredients: parseIngredientLines('1 kg Spargel'), seasonMonths: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] };
    expect(recipeSeason(r, 12)).toMatchObject({ strictMiss: false, strictHit: false });
    expect(recipeSeasonMonths(r)).toBeUndefined();
  });
  it('jarred plums are not seasonal', () => {
    expect(recipeSeasonMonths({ ingredients: parseIngredientLines('1 Glas Zwetschgenröster') })).toBeUndefined();
  });
});

describe('corrections reach recipes that are already loaded', () => {
  const current = (id: string) => starterRecipes().find((r) => r.id === id)!;

  it('replaces untouched text and never overwrites own edits', () => {
    // "Linsen-Bolognese" as first shipped: the Parmesan had no amount
    const now = current('sample-2');
    const shipped: Recipe = { ...now, favorite: true, price: 5, ingredients: now.ingredients.map((i) => (i.name === 'Parmesan' ? parseIngredient('Parmesan') : i)) };
    expect(fingerprint(shipped)).toBe(SHIPPED['sample-2'].text); // only meaningful if this really is the shipped text
    store.put('recipes', now.id, shipped);
    const edited: Recipe = { ...current('start-bohnen-wraps'), servings: 2, steps: ['Unsere eigene Version.'] };
    store.put('recipes', edited.id, edited);

    expect(updateStoredStarterRecipes()).toBe(1);
    expect(store.get('recipes', now.id)).toEqual({ ...now, favorite: true, price: 5 });
    expect(store.get('recipes', edited.id)).toEqual(edited);
    expect(updateStoredStarterRecipes()).toBe(0);
  });

  it('corrects notes, but keeps notes somebody wrote', () => {
    const now = current('start-gruenkohl');
    store.put('recipes', now.id, { ...now, notes: SHIPPED[now.id].was!.notes });
    expect(updateStoredStarterRecipes()).toBe(1);
    expect(store.get('recipes', now.id)?.notes).toBe(now.notes);
    store.put('recipes', now.id, { ...now, notes: 'Mit Omas Senf!' });
    expect(updateStoredStarterRecipes()).toBe(0);
    expect(store.get('recipes', now.id)?.notes).toBe('Mit Omas Senf!');
  });
});
