import type { Batch, Ingredient } from './types';

export interface BatchGuess {
  batch: Batch;
  /** Short reason for the editor, e.g. "lässt sich gut aufwärmen" */
  reason: string;
}

interface Dish {
  title: string;
  ingredients: Ingredient[];
  steps: string[];
  notes?: string;
  servings?: number;
}

const LEFTOVERS =
  /eintopf|topf(?!en)|suppe|curry|dal(?!\p{L})|dhal|chili|gulasch|lasagne|cannelloni|auflauf|gratin|ragout|ragù|bolognese|stew|moussaka|sugo|masala|korma|minestrone|ratatouille|caponata|tajine|tagine|schmor|geschmort|frikassee|stroganoff|sambar|ramen-?brühe|ofengemüse|makkaroni|mac (and|&|'n) cheese|paprikasch|überbacken|paella/iu;
const KEEPS = /(nudel|kartoffel|linsen|bulgur|couscous|quinoa|reis|bohnen|kichererbsen|graupen|schicht)-?\s?salat|tabouleh|taboulé|bowl|pilaw|pilaf|reispfanne|frikadellen|bratlinge|quiche|bällchen|pasta al forno/iu;
const FRESH =
  /burger|pizza|flammkuchen|risotto|pfannkuchen|pfannekuchen|crêpe|crepe|galette|omelett?e?|rührei|spiegelei|shakshuka|puffer|reibekuchen|rösti|sandwich|toast|stulle|wrap|taco|burrito(?!-bowl)|quesadilla|crostini|bruschetta|spargel|carbonara|cacio|aglio|knödel|tempura|frittiert|schnitzel|soufflé|sushi|sommerrolle|frühlingsrolle|fondue|raclette|blattsalat|feldsalat|rucola|caesar|pesto|gnocchi|ravioli|maultaschen|hasselback|arme ritter|kaiserschmarrn|schmarrn|halloumi|carpaccio|tatar|piccata/iu;

/**
 * Cook for the week or for the weekend? Cookbooks nearly always write for four, so the number of
 * portions says little – what counts is whether the dish still tastes good on Wednesday.
 */
export function suggestBatch(d: Dish): BatchGuess {
  const points: { n: number; reason: string }[] = [];
  const add = (n: number, reason: string) => points.push({ n, reason });
  const text = [...d.steps, d.notes ?? ''].join(' ');
  const s = d.servings;

  if (LEFTOVERS.test(d.title)) add(3, 'lässt sich gut aufwärmen');
  else if (KEEPS.test(d.title)) add(2, 'hält sich ein paar Tage');
  else if (FRESH.test(d.title)) add(-3, 'schmeckt frisch am besten');
  if (/(sofort|gleich|direkt|umgehend|heiß)\s+(servieren|essen|genießen)|serve (immediately|at once)/iu.test(text)) add(-1, 'wird sofort serviert');
  if (/einfrieren|nächsten tag|vorbereiten lässt|aufwärmen|meal.?prep|freez|im kühlschrank .{0,20}tage/iu.test(text)) add(2, 'lässt sich gut aufwärmen');
  const simmer = [...text.matchAll(/(\d+)\s*(?:(?:[-–]|bis)\s*(\d+)\s*)?(min|std|stunde)\p{L}*\.?[^.]{0,40}(köcheln|kochen|schmoren|garen|simmer)|(?:köcheln|schmoren|simmer)[^.]{0,30}?(\d+)\s*(?:(?:[-–]|bis)\s*\d+\s*)?(min|std|stunde)/giu)]
    .map((m) => Number(m[2] ?? m[1] ?? m[5]) * (/^st/i.test(m[3] ?? m[6]) ? 60 : 1));
  if (Math.max(0, ...simmer) >= 20) add(1, 'köchelt von allein');

  if (s !== undefined) {
    if (s >= 6) add(2.5, `reicht für ${s} Portionen`);
    else if (s >= 4) add(0.5, `reicht für ${s} Portionen`);
    else if (s <= 2) add(-2, s === 1 ? 'ist nur eine Portion' : 'ist für 2 Portionen gedacht');
  }

  const sum = points.reduce((a, p) => a + p.n, 0);
  // four portions alone are no sign: nearly every cookbook recipe has them
  const batch: Batch = sum > 0.5 ? 'big' : 'small';
  const best = points.filter((p) => (batch === 'big' ? p.n > 0 : p.n < 0)).sort((a, b) => Math.abs(b.n) - Math.abs(a.n))[0];
  return { batch, reason: best?.reason ?? 'keine klaren Hinweise im Rezept' };
}
