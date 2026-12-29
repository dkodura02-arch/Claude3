import type { Recipe } from './types';

/** Short hash of ingredients + steps – tells whether a stored collection recipe was edited. */
export function fingerprint(r: Pick<Recipe, 'ingredients' | 'steps'>): string {
  const s = `${r.ingredients.map((i) => i.text).join('\n')}|${r.steps.join('\n')}`;
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
  return h.toString(36);
}
