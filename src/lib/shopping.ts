import { currentWeek, fromISODate, planningWeek } from './dates';
import { aggregate, itemKey, matchesPantry, type AggregatedItem, type Category } from './ingredients';
import { baseServings, plannedServings, scaledText } from './portions';
import { store } from './store';
import type { Recipe, ShopPick, WeekPlan } from './types';

/*
 * Nothing gets onto the shopping list by itself – people pick what they have to buy. A pick only
 * remembers week, recipe and ingredient. The amounts come from the plan, so the list follows when
 * the portions change, and a dish that gets swapped takes its ingredients off the list again.
 */

/** Stands in for the week of recipes that aren't planned */
const UNPLANNED = 'frei';
/** Stands in for the ingredient of "vegetables of your choice" */
export const FLEX_KEY = '*gemuese';

const SLOTS = ['big', 'small'] as const;

/** A recipe the way it is going to be cooked */
export interface Dish {
  recipe: Recipe;
  servings: number;
  /** Monday of the week it is planned for */
  week?: string;
}

export function slotOf(plan: WeekPlan | undefined, recipeId: string) {
  return SLOTS.find((slot) => plan?.[slot] === recipeId);
}

function plannedDish(plan: WeekPlan | undefined, recipe: Recipe | undefined): Dish | undefined {
  const slot = recipe && slotOf(plan, recipe.id);
  return plan && slot && { recipe, week: plan.week, servings: plannedServings(plan, slot, recipe) };
}

export function plannedDishes(plan: WeekPlan | undefined, recipes: Recipe[]): Dish[] {
  return SLOTS.map((slot) => plannedDish(plan, recipes.find((r) => r.id === plan?.[slot]))).filter((d) => d !== undefined);
}

/**
 * Dishes to shop for when looking at a week. At the weekend the app already plans the next week,
 * but the small batch of this weekend may still need ingredients.
 */
export function dishesToShop(week: string, plans: WeekPlan[], recipes: Recipe[]): Dish[] {
  const now = plans.find((p) => p.week === currentWeek());
  const isNextWeek = week === planningWeek() && week !== currentWeek();
  return [
    ...(now && isNextWeek ? plannedDishes({ ...now, big: undefined }, recipes) : []),
    ...plannedDishes(plans.find((p) => p.week === week), recipes),
  ];
}

export interface DishItem {
  key: string;
  name: string;
  amount?: string;
  note?: string;
}

const toItem = (it: AggregatedItem): DishItem => ({
  key: it.key,
  name: it.name,
  amount: it.amounts.join(' + ') || undefined,
  note: it.notes.join(' / ') || undefined,
});

const flexItem = ({ recipe, servings }: Dish): DishItem => ({
  key: FLEX_KEY,
  name: 'Gemüse nach Wahl',
  amount: scaledText(recipe.flexVeg?.amount, servings / baseServings(recipe)),
});

/** Everything a dish needs, in the order of the recipe and in amounts you can buy */
export function dishItems(dish: Dish): DishItem[] {
  const { recipe, servings } = dish;
  const items = aggregate([{ ingredients: recipe.ingredients, from: recipe.title, factor: servings / baseServings(recipe) }]).map(toItem);
  return recipe.flexVeg ? [flexItem(dish), ...items] : items;
}

/** What the pantry says about an ingredient. `same`: exactly that is at home, so it needn't be bought. */
export function atHome(item: DishItem, pantry: string[]): { same: boolean; hint?: string } {
  const have = pantry.filter((name) => matchesPantry(item.name, name));
  if (have.some((name) => itemKey(name) === item.key)) return { same: true, hint: 'habt ihr da' };
  return { same: false, hint: have.length ? `ihr habt: ${have.join(', ')}` : undefined };
}

// ---------- Picking ----------

const pickId = (week: string | undefined, recipeId: string, key: string) => `${week ?? UNPLANNED}|${recipeId}|${key}`;

function splitId(id: string): [week: string, recipeId: string, key: string] {
  const [week, recipeId, ...key] = id.split('|');
  return [week, recipeId, key.join('|')];
}

/**
 * When a week is over, its picks don't count any more, unless they were made just now. Without a
 * week only what was bought is forgotten; what is still missing stays on the list.
 */
function isCurrent(week: string, pick: ShopPick): boolean {
  const monday = currentWeek();
  if (pick.at >= fromISODate(monday).getTime()) return true;
  return week === UNPLANNED ? !pick.checked : week >= monday;
}

export type PickState = 'none' | 'open' | 'done';

export function pickState(dish: Dish, key: string): PickState {
  const pick = store.get('shoppick', pickId(dish.week, dish.recipe.id, key));
  if (!pick || !isCurrent(dish.week ?? UNPLANNED, pick)) return 'none';
  return pick.checked ? 'done' : 'open';
}

/** Nobody has decided yet what to buy for this dish */
export const isUntouched = (dish: Dish): boolean => {
  const items = dishItems(dish);
  return items.length > 0 && items.every((it) => pickState(dish, it.key) === 'none');
};

/** Put ingredients of a dish on the list, or take them off */
export function setPicks(dish: Dish, keys: string[], on: boolean) {
  store.batch(() => {
    for (const key of keys) {
      const id = pickId(dish.week, dish.recipe.id, key);
      if (!on) store.remove('shoppick', id);
      else if (pickState(dish, key) === 'none') {
        store.put('shoppick', id, { checked: false, at: Date.now(), ...(dish.week ? {} : { servings: dish.servings }) });
      }
    }
  });
}

const unplannedPicks = (recipeId: string) =>
  store.entries('shoppick').filter(([id, pick]) => id.startsWith(pickId(undefined, recipeId, '')) && isCurrent(UNPLANNED, pick));

/** Portions chosen for a recipe that is on the list without being planned */
export const unplannedServings = (recipeId: string): number | undefined => unplannedPicks(recipeId)[0]?.[1].servings;

export function setUnplannedServings(recipeId: string, servings: number) {
  const picks = unplannedPicks(recipeId);
  if (picks.length) store.batch(() => picks.forEach(([id, p]) => store.put('shoppick', id, { ...p, servings })));
}

/** Save a week. What was picked from a recipe before it got planned now belongs to that week. */
export function savePlan(plan: WeekPlan) {
  store.batch(() => {
    store.put('plans', plan.week, plan);
    for (const recipeId of [plan.big, plan.small]) {
      if (!recipeId) continue;
      for (const [id, pick] of unplannedPicks(recipeId)) {
        store.remove('shoppick', id);
        store.put('shoppick', pickId(plan.week, recipeId, splitId(id)[2]), { checked: pick.checked, at: Date.now() });
      }
    }
  });
}

// ---------- The list ----------

export interface ListRow extends DishItem {
  category: Category;
  /** Dishes that need it */
  from: string[];
  /** Ids of the picks behind this row */
  picks: string[];
}

/** The shopping list: same ingredients of different dishes are merged. */
export function listRows(picks: [string, ShopPick][], plans: WeekPlan[], recipes: Recipe[]): { open: ListRow[]; done: ListRow[] } {
  const collect = (checked: boolean): ListRow[] => {
    const lists: Parameters<typeof aggregate>[0] = [];
    const ids = new Map<string, string[]>();
    const rows: ListRow[] = [];
    for (const [id, pick] of picks) {
      const [week, recipeId, key] = splitId(id);
      if (pick.checked !== checked || !isCurrent(week, pick)) continue;
      const recipe = recipes.find((r) => r.id === recipeId);
      const dish =
        week === UNPLANNED
          ? recipe && { recipe, servings: pick.servings ?? baseServings(recipe) }
          : plannedDish(plans.find((p) => p.week === week), recipe);
      if (!dish) continue;
      if (key === FLEX_KEY) {
        if (dish.recipe.flexVeg) rows.push({ ...flexItem(dish), key: id, category: 'gemuese', from: [dish.recipe.title], picks: [id] });
        continue;
      }
      lists.push({
        ingredients: dish.recipe.ingredients.filter((i) => itemKey(i.name) === key),
        from: dish.recipe.title,
        factor: dish.servings / baseServings(dish.recipe),
      });
      ids.set(key, [...(ids.get(key) ?? []), id]);
    }
    for (const it of aggregate(lists)) rows.push({ ...toItem(it), category: it.category, from: it.sources, picks: ids.get(it.key)! });
    return rows.sort((a, b) => a.name.localeCompare(b.name, 'de'));
  };
  return { open: collect(false), done: collect(true) };
}

export function setChecked(rows: ListRow[], checked: boolean) {
  store.batch(() => {
    for (const id of rows.flatMap((r) => r.picks)) {
      const pick = store.get('shoppick', id);
      if (pick) store.put('shoppick', id, { ...pick, checked, at: Date.now() });
    }
  });
}

export function removeRows(rows: ListRow[]) {
  store.batch(() => rows.flatMap((r) => r.picks).forEach((id) => store.remove('shoppick', id)));
}
