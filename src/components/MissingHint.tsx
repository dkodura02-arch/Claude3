import { ListPlus } from 'lucide-react';
import { missingIngredients } from '../lib/check';
import { parseIngredient } from '../lib/ingredients';
import { store } from '../lib/store';
import type { Recipe } from '../lib/types';

/** "The text says cucumber, the ingredient list doesn't" – one tap adds it, so it can be put on the shopping list. */
export function MissingHint({ recipe }: { recipe: Recipe }) {
  const missing = missingIngredients(recipe).filter((m) => !recipe.checkIgnored?.includes(m));
  if (!missing.length) return null;
  const add = () => store.put('recipes', recipe.id, { ...recipe, ingredients: [...recipe.ingredients, ...missing.map(parseIngredient)] });
  const ignore = () => store.put('recipes', recipe.id, { ...recipe, checkIgnored: [...(recipe.checkIgnored ?? []), ...missing] });
  return (
    <div className="notice" style={{ flexDirection: 'column', gap: 10 }}>
      <span>
        Im Text steht auch <strong>{missing.join(', ')}</strong> – in den Zutaten fehlt das.
      </span>
      <div className="row wrap">
        <button className="btn sm primary" onClick={add}>
          <ListPlus size={16} /> Zu den Zutaten
        </button>
        <button className="btn sm ghost" onClick={ignore}>
          Passt so
        </button>
      </div>
    </div>
  );
}
