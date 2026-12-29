import { describe, expect, it } from 'vitest';
import { missingIngredients } from './check';
import { parseIngredientLines } from './ingredients';
import { starterRecipes } from './samples';

const r = (ingredients: string, ...steps: string[]) => ({ ingredients: parseIngredientLines(ingredients), steps });

describe('ingredient check', () => {
  it('finds ingredients that only appear in the text (couscous salad without cucumber and tomato)', () => {
    expect(
      missingIngredients(r('150 g Couscous\n1 Bund Minze\n1 Zitrone\n250 g Halloumi', 'Couscous quellen lassen.', 'Gurke und Tomaten würfeln, Minze hacken, alles mit Zitronensaft und Öl mischen.', 'Halloumi braten.')),
    ).toEqual(['Gurke', 'Tomaten']);
  });

  it('accepts other names for the same thing', () => {
    expect(missingIngredients(r('200 g Cherrytomaten\n1 Salatgurke\n250 g Penne\n80 g Gouda\n2 Eier', 'Nudeln kochen.', 'Tomaten und Gurke schneiden, Käse und Eier zugeben.'))).toEqual([]);
  });

  it('ignores examples and serving suggestions', () => {
    expect(missingIngredients(r('200 g Reis', 'Reis kochen (z. B. mit Möhren).', 'Dazu passt ein Gurkensalat oder Joghurt.'))).toEqual([]);
    expect(missingIngredients({ ...r('200 g Reis', 'Zucchini und Paprika anbraten.'), flexVeg: { amount: '400 g' } })).toEqual([]);
  });

  it('says nothing when there is no list to compare with', () => {
    expect(missingIngredients(r('', 'Gurke schneiden.'))).toEqual([]);
  });

  it('every recipe of the collection lists what its text uses', () => {
    const bad = starterRecipes()
      .map((x) => [x.title, missingIngredients(x)] as const)
      .filter(([, m]) => m.length);
    expect(bad).toEqual([]);
  });
});
