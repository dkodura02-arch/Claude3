import { useState } from 'react';
import { Check, ChevronRight, Plus, Share2, ShoppingBasket, Trash2 } from 'lucide-react';
import { navigate, useApp } from '../AppState';
import { MissingHint } from '../components/MissingHint';
import { PickRow } from '../components/Picks';
import { PortionStepper } from '../components/Portions';
import { Segmented } from '../components/ui';
import { WeekSwitch } from '../components/WeekSwitch';
import { currentWeek, weekMonth } from '../lib/dates';
import { uid, useCollection, useStoreVersion } from '../lib/hooks';
import { CATEGORY_LABELS, CATEGORY_ORDER } from '../lib/ingredients';
import { withServings } from '../lib/portions';
import { produceInSeason } from '../lib/season';
import { atHome, dishesToShop, dishItems, FLEX_KEY, isUntouched, listRows, pickState, removeRows, setChecked, setPicks, slotOf, type Dish, type ListRow } from '../lib/shopping';
import { isVegetable } from '../lib/shuffle';
import { store } from '../lib/store';
import type { ShopItem } from '../lib/types';

type Tab = 'auswahl' | 'liste';

export function ShoppingView() {
  useStoreVersion();
  return store.ready ? <Shopping /> : null;
}

function Shopping() {
  const plans = useCollection('plans');
  const recipes = useCollection('recipes');
  const { open, done } = listRows(store.entries('shoppick'), plans, recipes);
  const own = store.entries('shopitem').sort(([, a], [, b]) => a.createdAt - b.createdAt);
  const count = open.length + own.filter(([, o]) => !o.checked).length;
  // in the shop: straight to the list; at home with an empty list: straight to picking
  const [tab, setTab] = useState<Tab>(count ? 'liste' : 'auswahl');
  const show = (t: Tab) => {
    setTab(t);
    window.scrollTo(0, 0);
  };

  return (
    <div className="page">
      <Segmented
        value={tab}
        onChange={show}
        options={[
          { id: 'auswahl', label: 'Auswählen' },
          { id: 'liste', label: count ? `Einkaufsliste (${count})` : 'Einkaufsliste' },
        ]}
      />
      {tab === 'auswahl' ? <Choose count={count} onDone={() => show('liste')} /> : <List open={open} done={done} own={own} onChoose={() => show('auswahl')} />}
    </div>
  );
}

function useDishes(): Dish[] {
  const { week } = useApp();
  return dishesToShop(week, useCollection('plans'), useCollection('recipes'));
}

/** What could go into "vegetables of your choice" */
function useFlexHint() {
  const { week } = useApp();
  const vegetables = useCollection('pantry').map((p) => p.name).filter(isVegetable);
  if (vegetables.length) return `ihr habt: ${vegetables.join(', ')}`;
  const seasonal = produceInSeason(weekMonth(week), 'gemuese').sort((a, b) => Number(!!b.strict) - Number(!!a.strict));
  return `Saison: ${seasonal.slice(0, 5).map((p) => p.name).join(', ')}`;
}

// ---------- Auswählen ----------

function Choose({ count, onDone }: { count: number; onDone: () => void }) {
  const { week, setWeek } = useApp();
  const dishes = useDishes();
  return (
    <>
      <WeekSwitch week={week} setWeek={setWeek} />
      {dishes.length === 0 ? (
        <div className="card empty">
          <div className="big-emoji">🛒</div>
          <h2>Noch nichts geplant</h2>
          <p>Würfelt zuerst eure Woche. Danach tippt ihr hier an, was ihr dafür kaufen müsst.</p>
          <button className="btn primary" onClick={() => navigate({ name: 'woche' })}>
            Zur Woche
          </button>
        </div>
      ) : (
        <>
          <p className="hint" style={{ margin: 0 }}>
            Tippt an, was ihr kaufen müsst. <strong>Nur das</strong> kommt auf die Einkaufsliste.
          </p>
          {dishes.map((d) => (
            <DishCard key={`${d.week}|${d.recipe.id}`} dish={d} note={dishes.some((o) => o.week !== week) ? (d.week === week ? 'nächste Woche' : 'dieses Wochenende') : undefined} />
          ))}
        </>
      )}
      {count > 0 && (
        <div className="sticky-actions">
          <button className="btn primary lg" onClick={onDone}>
            <ShoppingBasket size={20} /> Zur Einkaufsliste ({count})
          </button>
        </div>
      )}
    </>
  );
}

function DishCard({ dish, note }: { dish: Dish; note?: string }) {
  const pantry = useCollection('pantry').map((p) => p.name);
  const plan = useCollection('plans').find((p) => p.week === dish.week)!;
  const slot = slotOf(plan, dish.recipe.id)!;
  const flexHint = useFlexHint();
  const items = dishItems(dish).map((it) => ({ ...it, home: it.key === FLEX_KEY ? { same: false, hint: flexHint } : atHome(it, pantry) }));
  const needed = items.filter((it) => !it.home.same);
  const allPicked = needed.length > 0 && needed.every((it) => pickState(dish, it.key) !== 'none');

  return (
    <section className="card">
      <div className="pick-head">
        <div>
          <span className={`slot-kind ${slot}`}>{slot === 'big' ? 'Big Batch' : 'Small Batch'}</span>
          {note && <span className="slot-when"> · {note}</span>}
          <button className="pick-title" onClick={() => navigate({ name: 'rezept', id: dish.recipe.id })}>
            {dish.recipe.title}
          </button>
        </div>
        <div className="row wrap" style={{ justifyContent: 'space-between' }}>
          <PortionStepper
            value={dish.servings}
            onChange={(n) => store.put('plans', plan.week, withServings(plan, slot, n))}
            label={`Portionen ${dish.recipe.title}`}
          />
          {needed.length > 0 && (
            <button
              className="btn soft"
              onClick={() => (allPicked ? setPicks(dish, items.map((it) => it.key), false) : setPicks(dish, needed.map((it) => it.key), true))}
            >
              {allPicked ? 'Keine' : 'Alle'}
            </button>
          )}
        </div>
        <MissingHint recipe={dish.recipe} />
      </div>
      {items.map((it) => (
        <PickRow key={it.key} dish={dish} item={it} hint={it.home.hint} />
      ))}
      {items.length === 0 && <p className="muted small card-pad" style={{ margin: 0 }}>Bei diesem Rezept sind keine Zutaten eingetragen.</p>}
    </section>
  );
}

// ---------- Einkaufsliste ----------

function List({ open, done, own, onChoose }: { open: ListRow[]; done: ListRow[]; own: [string, ShopItem][]; onChoose: () => void }) {
  const { showToast, week } = useApp();
  const [text, setText] = useState('');
  // so nobody goes shopping having forgotten a whole dish
  const undecided = useDishes().filter((d) => week >= currentWeek() && isUntouched(d));
  const flexHint = useFlexHint();
  const ownOpen = own.filter(([, o]) => !o.checked);
  const ownDone = own.filter(([, o]) => o.checked);
  const groups = CATEGORY_ORDER.map((cat) => ({ cat, rows: open.filter((r) => r.category === cat) })).filter((g) => g.rows.length);
  // "for which dish" only helps if there is more than one
  const severalDishes = new Set([...open, ...done].flatMap((r) => r.from)).size > 1;

  const add = () => {
    const t = text.trim();
    if (!t) return;
    store.put('shopitem', uid(), { text: t, checked: false, createdAt: Date.now() });
    setText('');
  };

  const clearDone = () => {
    removeRows(done);
    store.batch(() => ownDone.forEach(([id]) => store.remove('shopitem', id)));
  };

  const share = async () => {
    const lines = ['Einkaufsliste'];
    for (const g of groups) {
      lines.push('', CATEGORY_LABELS[g.cat], ...g.rows.map((r) => `• ${r.amount ? `${r.amount} ` : ''}${r.name}${r.note ? ` (${r.note})` : ''}`));
    }
    if (ownOpen.length) lines.push('', 'Sonstiges', ...ownOpen.map(([, o]) => `• ${o.text}`));
    const textOut = lines.join('\n');
    try {
      if (navigator.share) await navigator.share({ title: 'Einkaufsliste', text: textOut });
      else {
        await navigator.clipboard.writeText(textOut);
        showToast('Liste kopiert');
      }
    } catch {
      /* user cancelled */
    }
  };

  const row = (r: ListRow, checked: boolean) => (
    <ShopRow
      key={r.key}
      name={r.name}
      amount={r.amount}
      sub={[r.note, r.picks[0].endsWith(FLEX_KEY) && !checked ? flexHint : '', severalDishes ? r.from.join(' · ') : ''].filter(Boolean).join(' · ')}
      checked={checked}
      onToggle={() => setChecked([r], !checked)}
    />
  );
  const ownRow = ([id, o]: [string, ShopItem]) => (
    <ShopRow
      key={id}
      name={o.text}
      checked={o.checked}
      onToggle={() => store.put('shopitem', id, { ...o, checked: !o.checked })}
      onRemove={() => store.remove('shopitem', id)}
    />
  );
  const nDone = done.length + ownDone.length;

  return (
    <>
      <form
        className="pantry-input"
        onSubmit={(e) => {
          e.preventDefault();
          add();
        }}
      >
        <input className="input" placeholder="Eigener Eintrag …" value={text} onChange={(e) => setText(e.target.value)} />
        <button className="btn primary" type="submit" aria-label="Hinzufügen">
          <Plus size={18} />
        </button>
      </form>

      {open.length + ownOpen.length > 0 ? (
        <>
          {undecided.length > 0 && (
            <div className="notice wrap" style={{ alignItems: 'center' }}>
              <span style={{ flex: '1 1 10em' }}>
                Noch nichts ausgewählt für <strong>{undecided.map((d) => d.recipe.title).join(' und ')}</strong>.
              </span>
              <button className="btn soft sm" onClick={onChoose}>
                Auswählen
              </button>
            </div>
          )}
          <div className="card shop-group">
            {groups.map((g) => (
              <div key={g.cat}>
                <h3>{CATEGORY_LABELS[g.cat]}</h3>
                {g.rows.map((r) => row(r, false))}
              </div>
            ))}
            {ownOpen.length > 0 && (
              <div>
                <h3>Eigene Einträge</h3>
                {ownOpen.map(ownRow)}
              </div>
            )}
          </div>
          <button className="btn soft" onClick={share}>
            <Share2 size={18} /> Liste teilen
          </button>
        </>
      ) : (
        <div className="card empty">
          <div className="big-emoji">{nDone ? '🎉' : '🛒'}</div>
          <h2>{nDone ? 'Alles im Wagen' : 'Eure Liste ist leer'}</h2>
          {!nDone && <p>Tippt bei euren Gerichten an, was ihr kaufen müsst.</p>}
          <button className={`btn ${nDone ? 'soft' : 'primary'}`} onClick={onChoose}>
            Zutaten auswählen
          </button>
        </div>
      )}

      {nDone > 0 && (
        <details className="card collapse">
          <summary>
            <ChevronRight size={18} className="chev" />
            Erledigt ({nDone})
            <span className="spacer" />
            <button
              className="btn ghost sm"
              onClick={(e) => {
                e.preventDefault();
                clearDone();
              }}
            >
              <Trash2 size={14} /> Entfernen
            </button>
          </summary>
          <div className="shop-group">
            {done.map((r) => row(r, true))}
            {ownDone.map(ownRow)}
          </div>
        </details>
      )}
    </>
  );
}

function ShopRow({ name, amount, sub, checked, onToggle, onRemove }: { name: string; amount?: string; sub?: string; checked: boolean; onToggle: () => void; onRemove?: () => void }) {
  return (
    <div className={`shop-item ${checked ? 'done' : ''}`} onClick={onToggle} role="checkbox" aria-checked={checked}>
      <span className="check">
        <Check size={16} />
      </span>
      <div className="shop-main">
        <span className="shop-name">{name}</span> {amount && <span className="shop-amount">{amount}</span>}
        {sub && <span className="shop-from">{sub}</span>}
      </div>
      {onRemove && (
        <button
          className="icon-btn"
          style={{ width: 32, height: 32 }}
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          aria-label="Entfernen"
        >
          <Trash2 size={16} />
        </button>
      )}
    </div>
  );
}
