import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Camera as CameraIcon, Images, Plus, RotateCcw } from 'lucide-react';
import { Camera, hasCamera } from '../components/Camera';
import type { ImportedRecipe } from '../lib/importer';
import { releaseScanner, ScanError, scanPhoto, type ScannedPage, type ScanProgress } from '../lib/scan';
import { wordList } from '../lib/scan/fix';
import { readRecipes, type ScannedRecipe } from '../lib/scan/recipe';
import { starterRecipes } from '../lib/samples';
import { store } from '../lib/store';

/** Below this the print was too small or blurred (good photos are above 0.97) */
const HARD_TO_READ = 0.93;

const STEPS: Record<ScanProgress['step'], string> = {
  load: 'Texterkennung wird geladen …',
  find: 'Text wird gesucht …',
  read: 'Rezept wird gelesen …',
};

export function ScanRecipe({ onDone, onAll, onText }: { onDone: (r: ImportedRecipe) => void; onAll: (r: ImportedRecipe[]) => void; onText: () => void }) {
  const [camera, setCamera] = useState(false);
  const [pages, setPages] = useState<ScannedPage[]>([]);
  const [progress, setProgress] = useState<(ScanProgress & { nr: number; of: number }) | null>(null);
  const [error, setError] = useState<string | null>(null);
  const gallery = useRef<HTMLInputElement>(null);
  const phoneCamera = useRef<HTMLInputElement>(null);
  const abort = useRef<AbortController | null>(null);

  const known = useMemo(
    () => wordList([...starterRecipes(), ...store.list('recipes')].flatMap((r) => [r.title, ...r.ingredients.map((i) => i.text), ...r.steps])),
    [],
  );
  const recipes = useMemo(() => (pages.length ? readRecipes(pages.map((p) => p.lines), known, pages.map((p) => p.width)) : []), [pages, known]);

  // pictures of pages that aren't handed over to the editor
  const all = useRef<string[]>([]);
  const handedOver = useRef(false);
  useEffect(
    () => () => {
      abort.current?.abort();
      releaseScanner();
      if (!handedOver.current) all.current.forEach((u) => URL.revokeObjectURL(u));
    },
    [],
  );

  const read = async (files: Blob[]) => {
    if (!files.length) return;
    setError(null);
    setCamera(false);
    const ctrl = new AbortController();
    abort.current = ctrl;
    try {
      for (const [i, file] of files.entries()) {
        setProgress({ step: 'load', done: 0, nr: i + 1, of: files.length });
        const page = await scanPhoto(file, (p) => setProgress({ ...p, nr: i + 1, of: files.length }), ctrl.signal);
        all.current.push(page.url);
        setPages((l) => [...l, page]);
      }
    } catch (e) {
      if (!ctrl.signal.aborted) setError(e instanceof ScanError ? e.message : 'Das hat nicht geklappt. Bitte noch einmal versuchen.');
    }
    if (abort.current === ctrl) setProgress(null);
  };

  const pick = (input: HTMLInputElement) => {
    const files = Array.from(input.files ?? []);
    input.value = '';
    void read(files);
  };

  const openCamera = () => {
    setError(null);
    if (hasCamera()) setCamera(true);
    else phoneCamera.current?.click();
  };

  const restart = () => {
    all.current.forEach((u) => URL.revokeObjectURL(u));
    all.current = [];
    setPages([]);
    setError(null);
  };

  const toDraft = ({ doubts, sure: _, cutOff: _c, ...r }: ScannedRecipe): ImportedRecipe => ({ ...r, scan: { pages, doubts } });
  const choose = (r: ScannedRecipe) => {
    handedOver.current = true;
    onDone(toDraft(r));
  };

  const inputs = (
    <>
      <input ref={gallery} type="file" accept="image/*" multiple hidden onChange={(e) => pick(e.target)} data-testid="scan-gallery" />
      <input ref={phoneCamera} type="file" accept="image/*" capture="environment" hidden onChange={(e) => pick(e.target)} />
      {camera && (
        <Camera
          onPhoto={(b) => void read([b])}
          onClose={() => setCamera(false)}
          onError={(denied) => {
            setCamera(false);
            setError(
              denied
                ? 'Die App darf die Kamera nicht benutzen. Erlaube sie in den Browser-Einstellungen – oder mach das Foto mit der normalen Kamera-App und tippe dann auf „Foto auswählen“.'
                : 'Die Kamera lässt sich hier nicht öffnen. Mach das Foto mit der normalen Kamera-App und tippe dann auf „Foto auswählen“.',
            );
          }}
        />
      )}
    </>
  );

  if (progress) {
    const share = progress.step === 'load' ? progress.done : progress.step === 'find' ? 0.1 : 0.1 + 0.9 * progress.done;
    return (
      <div className="card card-pad stack" aria-live="polite">
        <strong>
          {STEPS[progress.step]}
          {progress.of > 1 && ` (Foto ${progress.nr} von ${progress.of})`}
        </strong>
        <div className="progress" role="progressbar" aria-valuenow={Math.round(share * 100)} aria-valuemin={0} aria-valuemax={100}>
          <div style={{ width: `${Math.max(3, share * 100)}%` }} />
        </div>
        {progress.step === 'load' && <span className="hint">Nur beim ersten Mal (etwa 10 MB). Danach klappt es auch ohne Internet.</span>}
        <button
          className="btn ghost"
          onClick={() => {
            abort.current?.abort();
            setProgress(null);
          }}
        >
          Abbrechen
        </button>
      </div>
    );
  }

  const more = (
    <div className="scan-more">
      <button className="btn soft" onClick={openCamera}>
        <Plus size={20} /> Nächste Seite
      </button>
      <button className="btn soft" onClick={() => gallery.current?.click()}>
        <Images size={20} /> Foto dazu
      </button>
    </div>
  );

  if (pages.length) {
    const found = recipes.filter((r) => r.ingredients.length || r.steps.length);
    const hard = recipes.some((r) => r.sure < HARD_TO_READ);
    return (
      <div className="stack">
        {inputs}
        {error && <div className="notice err">{error}</div>}
        {!found.length && (
          <div className="notice err">Auf dem Foto habe ich kein Rezept erkannt. Am besten klappt es mit gutem Licht, von oben und so nah, dass die Rezeptseite das Bild ausfüllt.</div>
        )}
        {found.length > 0 && hard && (
          <div className="notice err">Die Schrift ist schwer zu lesen, es sind wahrscheinlich viele Fehler drin. Geh näher ran und halte das Handy ruhig – eine Doppelseite lieber Seite für Seite.</div>
        )}
        {found.some((r) => r.cutOff) && (
          <div className="notice">Am Bildrand war Text abgeschnitten, den habe ich weggelassen. Gehört er zum Rezept, dann bitte neu aufnehmen.</div>
        )}
        {found.length > 1 && <div className="notice ok">Ich habe {found.length} Rezepte gefunden. Welches möchtest du übernehmen?</div>}
        {found.map((r, i) => (
          <div key={i} className="card card-pad stack">
            <div>
              <h3>{r.title || 'Rezept ohne Titel'}</h3>
              <p className="hint" style={{ margin: '6px 0 0' }}>
                {r.ingredients.length} {r.ingredients.length === 1 ? 'Zutat' : 'Zutaten'} · {r.steps.length} {r.steps.length === 1 ? 'Schritt' : 'Schritte'}
                {r.servings ? ` · ${r.servings} Portionen` : ''}
                {r.time ? ` · ${r.time} Min.` : ''}
              </p>
            </div>
            {found.length === 1 && !hard && (!r.ingredients.length || !r.steps.length) && (
              <div className="notice">{r.steps.length ? 'Die Zutaten' : 'Die Zubereitung'} habe ich nicht gefunden. Steht das auf einer anderen Seite? Dann nimm sie hier dazu.</div>
            )}
            <button className={`btn ${hard ? 'soft' : 'primary'} lg`} onClick={() => choose(r)}>
              Prüfen und speichern <ArrowRight size={20} />
            </button>
          </div>
        ))}
        {found.length > 1 && (
          <button className="btn soft" onClick={() => onAll(found.map(({ doubts: _d, sure: _s, cutOff: _c, ...r }) => r))}>
            Alle {found.length} übernehmen
          </button>
        )}
        {found.length === 1 && !hard && (
          <div className="stack" style={{ gap: 8 }}>
            <span className="hint">Geht das Rezept auf einer zweiten Seite weiter?</span>
            {more}
          </div>
        )}
        <button className={`btn ${hard || !found.length ? 'primary' : 'ghost'}`} onClick={restart}>
          <RotateCcw size={20} /> Neu aufnehmen
        </button>
      </div>
    );
  }

  return (
    <div className="stack">
      {inputs}
      {error && <div className="notice err">{error}</div>}
      <button className="option" onClick={openCamera}>
        <span className="ico">
          <CameraIcon size={22} />
        </span>
        <div>
          <strong>Kamera öffnen</strong>
          <span>Seite live abfotografieren</span>
        </div>
      </button>
      <button className="option" onClick={() => gallery.current?.click()}>
        <span className="ico">
          <Images size={22} />
        </span>
        <div>
          <strong>Foto auswählen</strong>
          <span>Ein Bild, das schon auf dem Gerät ist – bei zwei Seiten beide antippen</span>
        </div>
      </button>
      <div className="notice">
        <span>
          <strong>So klappt es am besten:</strong> Buch flach hinlegen, gutes Licht, von oben fotografieren. Die Rezeptseite soll das Bild ausfüllen.
        </span>
      </div>
      {error && (
        <button className="btn ghost" onClick={onText}>
          Stattdessen Text einfügen
        </button>
      )}
    </div>
  );
}
