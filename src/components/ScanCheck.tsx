import { useState } from 'react';
import { Check, Image as ImageIcon } from 'lucide-react';
import { PageCrop, PageSheet } from './PagePhoto';
import type { ImportedRecipe } from '../lib/importer';

type Scan = NonNullable<ImportedRecipe['scan']>;

interface Open {
  key: number;
  /** Text as it stands in the ingredient list or the steps right now */
  text: string;
}

/**
 * Places the text recognition wasn't sure about: the print above, the recognised text below.
 * Corrections go straight into the fields of the editor.
 */
export function ScanCheck({ scan, lists, onReplace }: { scan: Scan; lists: Record<'ingredients' | 'steps', string>; onReplace: (part: 'ingredients' | 'steps', from: string, to: string) => void }) {
  const [open, setOpen] = useState<Open[]>(() => scan.doubts.map((d, key) => ({ key, text: d.text })));
  const [photo, setPhoto] = useState(false);
  // what was changed or deleted in the big fields meanwhile needs no check any more
  const left = open.filter((o) => lists[scan.doubts[o.key].part].split('\n').includes(o.text));
  const done = (key: number) => setOpen((l) => l.filter((o) => o.key !== key));

  return (
    <div className="card card-pad stack scan-check">
      <div>
        <strong>{left.length ? `Bitte prüfen: ${left.length} ${left.length === 1 ? 'Stelle' : 'Stellen'}` : 'Aus dem Foto übernommen'}</strong>
        <p className="hint" style={{ margin: '4px 0 0' }}>
          {left.length ? 'Hier war die Schrift nicht eindeutig. Oben steht das Gedruckte, darunter das Erkannte – einfach verbessern.' : 'Schau vor dem Speichern kurz über Mengen und Schritte.'}
        </p>
      </div>
      {left.map((o) => {
        const d = scan.doubts[o.key];
        const change = (text: string) => {
          if (text.includes('\n')) return;
          onReplace(d.part, o.text, text);
          setOpen((l) => l.map((x) => (x.key === o.key ? { ...x, text } : x)));
        };
        const label = d.part === 'steps' ? `Schritt ${d.index + 1}: ein Wort ist unsicher` : d.why === 'amount' ? 'Stimmt die Menge?' : 'Richtig gelesen?';
        return (
          <div key={o.key} className="doubt">
            <span className="field-label">{label}</span>
            <PageCrop page={scan.pages[d.page]} lines={d.lines} />
            {d.part === 'steps' ? (
              <textarea className="textarea" rows={5} value={o.text} onChange={(e) => change(e.target.value)} aria-label={label} />
            ) : (
              <input className="input" value={o.text} onChange={(e) => change(e.target.value)} aria-label={label} />
            )}
            <button type="button" className="btn soft" onClick={() => done(o.key)}>
              <Check size={20} /> Stimmt so
            </button>
          </div>
        );
      })}
      <button type="button" className="btn ghost" onClick={() => setPhoto(true)}>
        <ImageIcon size={20} /> Foto der Seite ansehen
      </button>
      {photo && <PageSheet pages={scan.pages} onClose={() => setPhoto(false)} />}
    </div>
  );
}
