import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { itemKey, parseIngredientLines } from './ingredients';
import { withDish, withServings } from './portions';
import {
  atHome,
  dishesToShop,
  dishItems,
  FLEX_KEY,
  isUntouched,
  listRows,
  pickState,
  plannedDishes,
  removeRows,
  savePlan,
  setChecked,
  setPicks,
  setUnplannedServings,
  unplannedServings,
  type Dish,
} from './shopping';
import { store } from './store';
import type { Batch, Recipe } from './types';

const WEEK = '2027-01-04'; // a Monday
const NEXT = '2027-01-11';

const recipe = (id: string, batch: Batch, servings: number, lines: string, extra: Partial<Recipe> = {}): Recipe => ({
  id,
  title: id,
  batch,
  effort: 'leicht',
  price: 1,
  carb: 'ohne',
  servings,
  ingredients: parseIngredientLines(lines),
  steps: [],
  createdAt: 0,
  ...extra,
});

const planned = (id: string, week = WEEK): Dish => plannedDishes(store.get('plans', week), [store.get('recipes', id)!])[0];
const pick = (dish: Dish, ingredients: string[], on = true) => setPicks(dish, ingredients.map((i) => (i === FLEX_KEY ? i : itemKey(i))), on);
const stateOf = (dish: Dish, ingredient: string) => pickState(dish, itemKey(ingredient));
const rows = () => listRows(store.entries('shoppick'), store.list('plans'), store.list('recipes'));
const names = (list: { amount?: string; name: string }[]) => list.map((r) => [r.amount, r.name].filter(Boolean).join(' '));
const open = () => names(rows().open);
const done = () => names(rows().done);

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2027-01-05T10:00')); // Tuesday
  for (const coll of ['recipes', 'plans', 'shoppick'] as const) for (const [id] of store.entries(coll)) store.remove(coll, id);
  const curry = recipe('Curry', 'big', 4, '300 g Reis\n2 Zwiebeln\n1 Zitrone\nSalz', { flexVeg: { amount: '400 g' } });
  const salad = recipe('Salat', 'small', 2, '150 g Couscous\n1 Gurke\n1 Zwiebel, fein gewürfelt\n½ Bio-Zitrone\n1 kleine Dose Mais (ungesüßt)');
  for (const r of [curry, salad]) store.put('recipes', r.id, r);
  savePlan({ week: WEEK, big: 'Curry', small: 'Salat' });
});
afterEach(() => vi.useRealTimers());

describe('picking', () => {
  it('starts empty: planning a week puts nothing on the list', () => {
    expect(rows()).toEqual({ open: [], done: [] });
  });

  it('offers everything a dish needs, in the order of the recipe', () => {
    expect(names(dishItems(planned('Curry')))).toEqual(['400 g Gemüse nach Wahl', '300 g Reis', '2 Zwiebeln', '1 Zitrone', 'Salz']);
    expect(dishItems(planned('Salat')).at(-1)).toMatchObject({ name: 'Mais', amount: '1 Dose', note: 'kleine, ungesüßt' });
    // "fein gewürfelt" doesn't matter in the shop
    expect(dishItems(planned('Salat'))[2]).toMatchObject({ name: 'Zwiebel', note: undefined });
  });

  it('only what was picked is on the list, and it can be taken off again', () => {
    pick(planned('Salat'), ['Gurke']);
    expect(open()).toEqual(['1 Gurke']);
    expect(stateOf(planned('Salat'), 'Gurke')).toBe('open');
    pick(planned('Salat'), ['Gurke'], false);
    expect(open()).toEqual([]);
    expect(stateOf(planned('Salat'), 'Gurke')).toBe('none');
  });

  it('every ingredient of a dish can be picked', () => {
    for (const id of ['Curry', 'Salat']) setPicks(planned(id), dishItems(planned(id)).map((i) => i.key), true);
    expect(open()).toEqual(['2 Bio-Zitrone', '150 g Couscous', '400 g Gemüse nach Wahl', '1 Gurke', '1 Dose Mais', '300 g Reis', 'Salz', '3 Zwiebeln']);
  });
});

describe('hints', () => {
  it('tells what is at home, and what is only similar', () => {
    const [couscous, cucumber, onion] = dishItems(planned('Salat'));
    const pantry = ['Couscous', 'Gurken', 'rote Zwiebeln'];
    expect(atHome(couscous, pantry)).toEqual({ same: true, hint: 'habt ihr da' });
    expect(atHome(cucumber, pantry)).toEqual({ same: true, hint: 'habt ihr da' });
    expect(atHome(onion, pantry)).toEqual({ same: false, hint: undefined });
    expect(atHome({ key: itemKey('Cherrytomaten'), name: 'Cherrytomaten' }, ['Tomaten'])).toEqual({ same: false, hint: 'ihr habt: Tomaten' });
  });

  it('knows for which dish nothing has been decided yet', () => {
    pick(planned('Salat'), ['Gurke']);
    expect(['Curry', 'Salat'].map((id) => isUntouched(planned(id)))).toEqual([true, false]);
    setChecked(rows().open, true);
    expect(isUntouched(planned('Salat'))).toBe(false);
  });
});

describe('the list', () => {
  it('merges an ingredient of both dishes and ticks it once', () => {
    pick(planned('Curry'), ['Zwiebel']);
    pick(planned('Salat'), ['Zwiebel']);
    expect(rows().open).toMatchObject([{ amount: '3', from: ['Curry', 'Salat'], category: 'gemuese' }]);
    setChecked(rows().open, true);
    expect([open(), done()]).toEqual([[], ['3 Zwiebeln']]);
    expect(stateOf(planned('Curry'), 'Zwiebel')).toBe('done');
    setChecked(rows().done, false);
    expect(open()).toEqual(['3 Zwiebeln']);
    removeRows(rows().open);
    expect(rows()).toEqual({ open: [], done: [] });
  });

  it('something picked later is still to buy, even if the other dish got its share', () => {
    pick(planned('Curry'), ['Zwiebel']);
    setChecked(rows().open, true);
    pick(planned('Salat'), ['Zwiebel']);
    expect([open(), done()]).toEqual([['1 Zwiebel'], ['2 Zwiebeln']]);
  });

  it('"everything" does not put bought ingredients back on the list', () => {
    pick(planned('Curry'), ['Reis']);
    setChecked(rows().open, true);
    pick(planned('Curry'), ['Reis', 'Salz']);
    expect([open(), done()]).toEqual([['Salz'], ['300 g Reis']]);
  });

  it('follows the portions', () => {
    pick(planned('Curry'), ['Reis', FLEX_KEY]);
    store.put('plans', WEEK, withServings(store.get('plans', WEEK)!, 'big', 6));
    expect(open()).toEqual(['600 g Gemüse nach Wahl', '450 g Reis']);
  });

  it('a dish that gets swapped takes its ingredients off the list', () => {
    pick(planned('Salat'), ['Gurke']);
    pick(planned('Curry'), ['Reis']);
    savePlan(withDish(store.get('plans', WEEK)!, 'small', undefined));
    expect(open()).toEqual(['300 g Reis']);
    store.remove('recipes', 'Curry');
    expect(open()).toEqual([]);
  });
});

describe('weeks', () => {
  it('keeps this week on the list when the app moves on to the next at the weekend', () => {
    pick(planned('Salat'), ['Gurke']);
    vi.setSystemTime(new Date('2027-01-09T10:00')); // Saturday, the small batch is cooked now
    savePlan({ week: NEXT, big: 'Curry' });
    pick(planned('Curry', NEXT), ['Reis']);
    expect(open()).toEqual(['1 Gurke', '300 g Reis']);
    vi.setSystemTime(new Date('2027-01-11T08:00')); // Monday: last week is over
    expect(open()).toEqual(['300 g Reis']);
  });

  it('at the weekend this small batch is offered along with the next week', () => {
    const offered = (week: string) => dishesToShop(week, store.list('plans'), store.list('recipes')).map((d) => `${d.week} ${d.recipe.id}`);
    savePlan({ week: NEXT, big: 'Curry', small: 'Salat' });
    expect(offered(WEEK)).toEqual([`${WEEK} Curry`, `${WEEK} Salat`]);
    expect(offered(NEXT)).toEqual([`${NEXT} Curry`, `${NEXT} Salat`]); // Tuesday, just looking ahead
    vi.setSystemTime(new Date('2027-01-09T10:00')); // Saturday
    expect(offered(NEXT)).toEqual([`${WEEK} Salat`, `${NEXT} Curry`, `${NEXT} Salat`]);
    expect(offered(WEEK)).toEqual([`${WEEK} Curry`, `${WEEK} Salat`]);
  });

  it('a past week can still be picked from', () => {
    vi.setSystemTime(new Date('2027-01-12T10:00'));
    pick(planned('Salat'), ['Gurke']);
    expect(open()).toEqual(['1 Gurke']);
  });
});

describe('recipes that are not planned', () => {
  const loose = (servings: number): Dish => ({ recipe: store.get('recipes', 'Suppe')!, servings });
  beforeEach(() => store.put('recipes', 'Suppe', recipe('Suppe', 'big', 4, '1 kg Möhren\n200 ml Sahne')));

  it('go on the list with their own portions', () => {
    pick(loose(2), ['Möhren', 'Sahne']);
    expect(open()).toEqual(['500 g Möhren', '100 ml Sahne']);
    expect(unplannedServings('Suppe')).toBe(2);
    setUnplannedServings('Suppe', 6);
    expect(open()).toEqual(['1,5 kg Möhren', '300 ml Sahne']);
  });

  it('keep their picks when they get planned afterwards', () => {
    pick(loose(4), ['Möhren', 'Sahne']);
    setChecked(rows().open.filter((r) => r.name === 'Sahne'), true);
    savePlan(withDish({ week: NEXT }, 'big', 'Suppe', 8));
    expect([open(), done()]).toEqual([['2 kg Möhren'], ['400 ml Sahne']]);
    expect(stateOf(planned('Suppe', NEXT), 'Möhren')).toBe('open');
    expect(unplannedServings('Suppe')).toBeUndefined();
  });

  it('what is missing stays, what was bought is forgotten after the week', () => {
    pick(loose(2), ['Möhren', 'Sahne']);
    setChecked(rows().open.filter((r) => r.name === 'Sahne'), true);
    vi.setSystemTime(new Date('2027-01-20T10:00'));
    expect([open(), done()]).toEqual([['500 g Möhren'], []]);
    expect(stateOf(loose(2), 'Sahne')).toBe('none');
    pick(loose(2), ['Sahne']);
    expect(open()).toEqual(['500 g Möhren', '100 ml Sahne']);
  });
});
