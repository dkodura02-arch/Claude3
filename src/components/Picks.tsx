import { Check, Plus } from 'lucide-react';
import { pickState, setPicks, type Dish, type DishItem } from '../lib/shopping';

/** One ingredient to tap: on the shopping list or not */
export function PickRow({ dish, item, hint }: { dish: Dish; item: DishItem; hint?: string }) {
  const state = pickState(dish, item.key);
  const sub = [item.note, state === 'done' ? 'schon gekauft' : hint].filter(Boolean).join(' · ');
  return (
    <button type="button" className={`pick-row ${state}`} aria-pressed={state !== 'none'} onClick={() => setPicks(dish, [item.key], state === 'none')}>
      <span className="shop-main">
        <span className="shop-name">{item.name}</span> {item.amount && <span className="shop-amount">{item.amount}</span>}
        {sub && <span className="shop-from">{sub}</span>}
      </span>
      <Mark on={state !== 'none'} />
    </button>
  );
}

/** The same as a round button next to an ingredient in the recipe */
export function PickButton({ dish, itemKey, name }: { dish: Dish; itemKey: string; name: string }) {
  const on = pickState(dish, itemKey) !== 'none';
  return (
    <button
      type="button"
      className={`pick-btn ${on ? 'open' : ''}`}
      aria-pressed={on}
      aria-label={on ? `${name} von der Einkaufsliste nehmen` : `${name} auf die Einkaufsliste`}
      onClick={() => setPicks(dish, [itemKey], !on)}
    >
      <Mark on={on} />
    </button>
  );
}

function Mark({ on }: { on: boolean }) {
  return <span className="pick-mark">{on ? <Check size={20} strokeWidth={3} /> : <Plus size={20} strokeWidth={2.5} />}</span>;
}
