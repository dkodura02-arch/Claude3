import { useState } from 'react';
import { ArrowLeft, CalendarPlus, ExternalLink, Heart, Pencil, Trash2 } from 'lucide-react';
import { navigate, useApp } from '../AppState';
import { MissingHint } from '../components/MissingHint';
import { PickButton } from '../components/Picks';
import { PortionStepper } from '../components/Portions';
import { RecipeBadges, RecipeImage } from '../components/ui';
import { currentWeek, isoWeekNumber, weekMonth, weeksBetween } from '../lib/dates';
import { useCollection, useDoc } from '../lib/hooks';
import { itemKey } from '../lib/ingredients';
import { MONTHS_SHORT } from '../lib/labels';
import { baseServings, hasAmounts, scaledQty, scaledText, withDish, withServings } from '../lib/portions';
import { formatMonths, produceInSeason, recipeSeason, recipeSeasonMonths } from '../lib/season';
import { FLEX_KEY, plannedDishes, savePlan, setUnplannedServings, slotOf, unplannedServings, type Dish } from '../lib/shopping';
import { isVegetable } from '../lib/shuffle';
import { store } from '../lib/store';

export function RecipeDetail({ id }: { id: string }) {
  const { week, showToast } = useApp();
  const recipe = useDoc('recipes', id);
  const plans = useCollection('plans');
  const pantry = useCollection('pantry');
  useCollection('shoppick');
  const month = weekMonth(week);
  const [chosen, setChosen] = useState<number | null>(null);

  if (!recipe) {
    return (
      <div className="page">
        <div className="empty">
          <p>Rezept nicht gefunden.</p>
          <button className="btn" onClick={() => navigate({ name: 'rezepte' })}>
            Zu den Rezepten
          </button>
        </div>
      </div>
    );
  }

  const cookedWeeks = plans
    .filter((p) => p.big === id || p.small === id)
    .map((p) => p.week)
    .sort()
    .reverse();
  const lastPast = cookedWeeks.find((w) => w <= week);
  const season = recipeSeason(recipe, month);
  const seasonMonths = recipeSeasonMonths(recipe);
  const strictNames = [...season.hits, ...season.misses].filter((p) => p.strict).map((p) => p.name);

  // Planned for the week on screen or the running one (at weekends the app already shows the next)?
  // Then portions and picked ingredients belong to that plan, otherwise only to this recipe.
  const planned = [week, currentWeek()].map((w) => plans.find((p) => p.week === w)).find((p) => slotOf(p, id));
  const base = baseServings(recipe);
  const dish: Dish = plannedDishes(planned, [recipe])[0] ?? { recipe, servings: chosen ?? unplannedServings(id) ?? base };
  const { servings } = dish;
  const factor = servings / base;
  const setServings = (n: number) => {
    setChosen(n);
    if (planned) store.put('plans', planned.week, withServings(planned, slotOf(planned, id)!, n));
    else setUnplannedServings(id, n);
  };

  const planIt = () => {
    savePlan(withDish(plans.find((p) => p.week === week) ?? { week }, recipe.batch, id, servings));
    showToast(`Für KW ${isoWeekNumber(week)} eingeplant · ${servings} ${servings === 1 ? 'Portion' : 'Portionen'}`);
  };

  const remove = () => {
    if (!confirm(`„${recipe.title}“ wirklich löschen?`)) return;
    store.trashImage(recipe.image?.driveId);
    store.remove('recipes', recipe.id);
    navigate({ name: 'rezepte' }, true);
    showToast('Rezept gelöscht');
  };

  return (
    <div>
      <div className="hero">
        <RecipeImage recipe={recipe} />
        <div className="hero-actions">
          <button className="icon-btn solid" onClick={() => history.back()} aria-label="Zurück">
            <ArrowLeft size={20} />
          </button>
          <div className="row">
            <button
              className={`icon-btn solid fav-btn ${recipe.favorite ? 'on' : ''}`}
              onClick={() => store.put('recipes', recipe.id, { ...recipe, favorite: !recipe.favorite })}
              aria-label={recipe.favorite ? 'Kein Favorit mehr' : 'Als Favorit markieren'}
              aria-pressed={!!recipe.favorite}
            >
              <Heart size={20} fill={recipe.favorite ? 'currentColor' : 'none'} />
            </button>
            <button className="icon-btn solid" onClick={() => navigate({ name: 'bearbeiten', id })} aria-label="Bearbeiten">
              <Pencil size={18} />
            </button>
          </div>
        </div>
      </div>

      <div className="detail-head">
        <h1>{recipe.title}</h1>
        <RecipeBadges recipe={recipe} month={month} batch />
        <div className="meta-grid">
          <div className="meta">
            <small>Portionen</small>
            <strong>{servings}</strong>
          </div>
          <div className="meta">
            <small>Zeit</small>
            <strong>{recipe.time ? `${recipe.time} min` : '–'}</strong>
          </div>
          <div className="meta">
            <small>Zuletzt</small>
            <strong>{lastPast ? lastLabel(weeksBetween(lastPast, week)) : 'noch nie'}</strong>
          </div>
        </div>
        <div className="row wrap">
          {planned && <span className="badge season">In KW {isoWeekNumber(planned.week)} eingeplant</span>}
          {planned?.week !== week && (
            <button className="btn primary" onClick={planIt}>
              <CalendarPlus size={18} /> In KW {isoWeekNumber(week)} einplanen
            </button>
          )}
          {recipe.sourceUrl && (
            <a className="btn soft" href={recipe.sourceUrl} target="_blank" rel="noreferrer">
              <ExternalLink size={16} /> Quelle
            </a>
          )}
        </div>
        {seasonMonths && (
          <p className="small muted" style={{ margin: 0 }}>
            🍃 Saison: {formatMonths(seasonMonths, MONTHS_SHORT)}
            {season.manual ? ' (manuell festgelegt)' : strictNames.length ? ` – wegen ${strictNames.join(', ')}` : ''}
          </p>
        )}
      </div>

      <div className="page" style={{ paddingTop: 20 }}>
        <section className="card card-pad stack">
          <h2>Zutaten</h2>
          <PortionStepper value={servings} onChange={setServings} />
          {factor !== 1 && (
            <div className="row small muted" style={{ justifyContent: 'space-between' }}>
              <span>Umgerechnet von {base} auf {servings}. Garzeiten können etwas abweichen.</span>
              <button className="btn ghost sm" onClick={() => setServings(base)}>
                Zurück auf {base}
              </button>
            </div>
          )}
          <MissingHint recipe={recipe} />
          {(recipe.ingredients.length > 0 || recipe.flexVeg) && (
            <p className="hint" style={{ margin: 0 }}>
              <strong>+</strong> setzt eine Zutat auf die Einkaufsliste.
            </p>
          )}
          {recipe.flexVeg && <FlexVegBox dish={dish} month={month} pantry={pantry.map((p) => p.name)} factor={factor} />}
          {recipe.ingredients.length ? (
            <ul className="ing-list">
              {recipe.ingredients.map((ing, i) => (
                <li key={i}>
                  <span className="ing-name">
                    {ing.qty !== undefined && <span className="ing-qty">{scaledQty(ing.qty, ing.unit, factor)}</span>} {ing.name}
                    {ing.note && <span className="ing-note"> · {ing.note}</span>}
                  </span>
                  <PickButton dish={dish} itemKey={itemKey(ing.name)} name={ing.name} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted small">Keine Zutaten eingetragen.</p>
          )}
        </section>

        {recipe.steps.length > 0 && (
          <section className="card card-pad stack">
            <h2>Zubereitung</h2>
            {factor !== 1 && hasAmounts(recipe.steps) && (
              <p className="hint" style={{ margin: 0 }}>
                Mengen im Text gelten weiter für {base} {base === 1 ? 'Portion' : 'Portionen'}.
              </p>
            )}
            <ol className="steps">
              {recipe.steps.map((s, i) => (
                <li key={i} className={s.endsWith(':') && s.length < 60 ? 'heading' : ''}>
                  <span>{s}</span>
                </li>
              ))}
            </ol>
          </section>
        )}

        {recipe.notes && (
          <section className="card card-pad stack">
            <h2>Notizen</h2>
            <p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{recipe.notes}</p>
          </section>
        )}

        {cookedWeeks.length > 0 && (
          <p className="small muted" style={{ textAlign: 'center', margin: 0 }}>
            Eingeplant in KW {cookedWeeks.slice(0, 6).map(isoWeekNumber).join(', ')}
            {cookedWeeks.length > 6 ? ' …' : ''}
          </p>
        )}

        <button className="btn danger" onClick={remove}>
          <Trash2 size={16} /> Rezept löschen
        </button>
      </div>
    </div>
  );
}

function lastLabel(weeks: number) {
  if (weeks <= 0) return 'diese Woche';
  if (weeks === 1) return 'letzte Woche';
  return `vor ${weeks} Wo.`;
}

function FlexVegBox({ dish, month, pantry, factor }: { dish: Dish; month: number; pantry: string[]; factor: number }) {
  const amount = scaledText(dish.recipe.flexVeg?.amount, factor);
  const atHome = pantry.filter(isVegetable);
  const seasonal = produceInSeason(month, 'gemuese')
    .sort((a, b) => Number(!!b.strict) - Number(!!a.strict))
    .slice(0, 6)
    .map((p) => p.name);
  return (
    <div className="flex-box row">
      <div style={{ flex: 1 }}>
        <strong>{amount ? `${amount} ` : ''}Gemüse nach Wahl</strong>
        {atHome.length > 0 && <div>Habt ihr da: {atHome.join(', ')}</div>}
        <div className="small">Gerade Saison: {seasonal.join(', ')}</div>
      </div>
      <PickButton dish={dish} itemKey={FLEX_KEY} name="Gemüse nach Wahl" />
    </div>
  );
}
