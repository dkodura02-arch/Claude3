import type { Recipe } from './types';

interface Shipped {
  /** Fingerprint of ingredients + steps as first shipped */
  text: string;
  /** Other values that were corrected, as first shipped */
  was?: Partial<Pick<Recipe, 'servings' | 'time' | 'price' | 'effort' | 'notes'>>;
}

/**
 * Collection recipes that were corrected after people had already loaded them. A stored recipe
 * that still has the shipped fingerprint was never edited, so the corrected version may replace it
 * (see updateStoredStarterRecipes in samples.ts).
 */
export const SHIPPED: Record<string, Shipped> = {
  'sample-1': { text: 'h3yezf' },
  'sample-2': { text: 'eksesa' },
  'sample-3': { text: '1mvt8rb', was: { time: 50 } },
  'sample-4': { text: 'zhy3y0' },
  'sample-5': { text: 'ystpjy', was: { time: 70 } },
  'sample-6': { text: '1f4rueq', was: { price: 3 } },
  'sample-7': { text: '14lm8ne' },
  'sample-8': { text: 'muyfq1' },
  'sample-10': { text: 'gu0o4f', was: { price: 2 } },
  'sample-11': { text: 'hp5a4n' },
  'start-kichererbsen-curry': { text: '94ij35', was: { notes: 'Slow Cooker: Alles außer Spinat und Reis 4–6 Std. auf LOW garen, den Spinat zum Schluss unterrühren.' } },
  'start-kartoffelsuppe': { text: 'gh7jsr' },
  'start-linseneintopf': { text: '164pzwn', was: { time: 50 } },
  'start-ratatouille': { text: 'yephgj' },
  'start-gefuellte-paprika': { text: '1i98t3q' },
  'start-shepherds-pie': { text: '1mzi679', was: { time: 75 } },
  'start-nudelauflauf': { text: 'pe9rj3' },
  'start-minestrone': { text: '1uzye6q' },
  'start-blumenkohl-curry': { text: '19nmiay' },
  'start-quinoa-bowl': { text: '1xslaty' },
  'start-gruenkohl': { text: '12wz3qv', was: { notes: 'Slow Cooker: Alles außer den Haferflocken 6–7 Std. auf LOW garen, zum Schluss binden und abschmecken.' } },
  'start-cannelloni': { text: '1ossdx8' },
  'start-gebratener-reis': { text: 'f6yy7k' },
  'start-bratkartoffeln': { text: '1dzlk9', was: { time: 35 } },
  'start-aglio-olio': { text: '2czq1f' },
  'start-kaesespaetzle': { text: '1517ub', was: { effort: 'mittel' } },
  'start-flammkuchen': { text: 'f4uavk' },
  'start-baerlauch-pasta': { text: 'c1o0hz' },
  'start-linsensalat': { text: '1dr7jyt' },
  'start-gnocchi-pfanne': { text: '16em2um' },
  'start-bohnen-wraps': { text: '10mqjux', was: { servings: 2 } },
  'start-tomatensuppe': { text: '1a94nsm' },
};
