import { formatQty, parseIngredient } from './ingredients';
import type { Batch, Recipe, WeekPlan } from './types';

export const MAX_SERVINGS = 24;
const FALLBACK: Record<Batch, number> = { big: 4, small: 2 };

/** Portions the recipe is written for (recipes without a number: 4 for Big Batch, 2 for Small Batch). */
export function baseServings(r: Pick<Recipe, 'servings' | 'batch'>): number {
  return r.servings && r.servings > 0 ? r.servings : FALLBACK[r.batch];
}

type Slot = 'big' | 'small';
const servingsKey = (slot: Slot) => (slot === 'big' ? 'bigServings' : 'smallServings') as 'bigServings' | 'smallServings';

/** Portions planned for a dish of the week – what the recipe says unless changed. */
export function plannedServings(plan: WeekPlan, slot: Slot, r: Pick<Recipe, 'servings' | 'batch'>): number {
  return plan[servingsKey(slot)] ?? baseServings(r);
}

/** Put a recipe into a slot. A different dish starts with its own portions again. */
export function withDish(plan: WeekPlan, slot: Slot, recipeId: string | undefined, servings?: number): WeekPlan {
  const next = { ...plan };
  if (recipeId !== plan[slot]) delete next[servingsKey(slot)];
  if (recipeId) next[slot] = recipeId;
  else delete next[slot];
  if (recipeId && servings) next[servingsKey(slot)] = servings;
  return next;
}

export function withServings(plan: WeekPlan, slot: Slot, servings: number): WeekPlan {
  return { ...plan, [servingsKey(slot)]: clampServings(servings) };
}

export const clampServings = (n: number) => Math.min(MAX_SERVINGS, Math.max(1, Math.round(n)));

/** Round to something you can actually measure: 5 g steps, half spoons, half onions. */
export function roundForCooking(qty: number, unit?: string): number {
  const step = (s: number) => Math.max(s, Math.round(qty / s) * s);
  switch (unit) {
    case 'g':
    case 'ml':
      return qty < 20 ? step(1) : qty < 250 ? step(5) : step(10);
    case 'kg':
    case 'l':
      return step(0.05);
    default:
      return step(0.5);
  }
}

/** Amount for the recipe view, e.g. "375 g". Unchanged portions show exactly what was entered. */
export function scaledQty(qty: number, unit: string | undefined, factor: number): string {
  return formatQty(factor === 1 ? qty : roundForCooking(qty * factor, unit), unit ?? '');
}

const AMOUNT = /(?:\d|[½¼¾⅓⅔])\s*(?:g|kg|ml|cl|dl|l|el|tl|esslöffel|teelöffel|tassen?|becher|dosen?|eier)(?![a-zäöüß])/i;

/** Does the cooking text name amounts? Only the ingredient list is scaled, the text isn't. */
export const hasAmounts = (steps: string[]) => steps.some((s) => AMOUNT.test(s));

/** Scale a free-text amount such as the flexible vegetables' "400 g". */
export function scaledText(text: string | undefined, factor: number): string | undefined {
  if (!text || factor === 1) return text;
  const p = parseIngredient(`${text} x`);
  return p.qty === undefined ? text : scaledQty(p.qty, p.unit, factor);
}
