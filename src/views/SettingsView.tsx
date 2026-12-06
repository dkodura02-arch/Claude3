import { useRef, useState } from 'react';
import { CheckCircle2, Cloud, Copy, Download, HardDrive, Link2, Loader2, RefreshCw, Trash2, Type, Upload } from 'lucide-react';
import { useApp } from '../AppState';
import { ApiError, callApi, errorMessage, normalizeScriptUrl, probeWebApp } from '../lib/api';
import { useStoreVersion } from '../lib/hooks';
import { store } from '../lib/store';
import { getFontSize, setFontSize, type FontSize } from '../lib/prefs';
import { addStarterRecipes, missingStarterCount } from '../lib/samples';
// one-line version: survives the phone editor, which pastes as if typing (see scripts/build-script.mjs)
import scriptCode from '../../apps-script/Code.min.gs?raw';

function hashParam(name: string): string {
  const q = location.hash.split('?')[1] ?? '';
  return new URLSearchParams(q).get(name) ?? '';
}

export function SettingsView() {
  useStoreVersion();
  const { showToast } = useApp();
  const [url, setUrl] = useState(store.config?.url || hashParam('script'));
  const [password, setPassword] = useState(store.config?.password ?? '');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; text: string; folderUrl?: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [font, setFont] = useState<FontSize>(getFontSize());
  const samples = store.list('recipes').filter((r) => r.sample && !r.favorite);
  const missing = missingStarterCount({ includeDeleted: true });

  const connect = async () => {
    const checked = normalizeScriptUrl(url);
    if ('error' in checked) {
      setResult({ ok: false, text: checked.error });
      return;
    }
    setUrl(checked.url);
    const cfg = { url: checked.url, password };
    if (!cfg.password) {
      setResult({ ok: false, text: 'Bitte das Haushalts-Passwort eingeben.' });
      return;
    }
    setBusy(true);
    setResult(null);
    try {
      const res = await callApi<{ folderUrl?: string; passwordSet?: boolean }>(cfg, { op: 'ping' });
      store.setConfig(cfg);
      setResult({
        ok: true,
        text: res.passwordSet
          ? 'Verbunden! Euer Haushalts-Passwort ist jetzt festgelegt – auf dem zweiten Handy genau dasselbe eingeben.'
          : 'Verbunden! Eure Daten werden jetzt in Google Drive gespeichert.',
        folderUrl: res.folderUrl,
      });
    } catch (e) {
      if (e instanceof ApiError && e.code === 'network') {
        // tell apart "nothing answers there" from "the script answers, but the request from the app got lost"
        const reachable = await probeWebApp(cfg.url);
        setResult({
          ok: false,
          text: reachable
            ? 'Das Script ist unter dieser Adresse erreichbar, aber die Anfrage der App kam nicht an. Bitte noch einmal „Verbinden“ tippen; klappt es wieder nicht, einen Screenshot von dieser Meldung schicken.'
            : 'Unter dieser Adresse antwortet kein Kochplaner-Script. Ist es die Web-App-URL aus „Bereitstellen → Bereitstellungen verwalten“, und steht der Zugriff auf „Jeder“?',
        });
      } else {
        setResult({ ok: false, text: errorMessage(e) });
      }
    } finally {
      setBusy(false);
    }
  };

  const copy = async (text: string, msg: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(msg);
    } catch {
      showToast('Kopieren nicht möglich');
    }
  };

  const exportData = () => {
    const blob = new Blob([store.exportJson()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `kochplaner-sicherung-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const importData = async (file?: File) => {
    if (!file) return;
    try {
      const n = store.importJson(await file.text());
      showToast(`${n} Einträge importiert`);
    } catch (e) {
      showToast(errorMessage(e));
    }
  };

  const inviteLink = store.config ? `${location.origin}${location.pathname}#/einstellungen?script=${encodeURIComponent(store.config.url)}` : '';

  return (
    <div className="page">
      <section className="card card-pad stack">
        <div className="row">
          <Type size={22} className="muted" />
          <h2 style={{ flex: 1 }}>Schriftgröße</h2>
        </div>
        <div className="segmented font-picker" role="radiogroup" aria-label="Schriftgröße">
          {(
            [
              ['normal', 'Normal', 16],
              ['gross', 'Groß', 20],
              ['sehr-gross', 'Sehr groß', 25],
            ] as [FontSize, string, number][]
          ).map(([id, label, px]) => (
            <button
              key={id}
              role="radio"
              aria-checked={font === id}
              className={font === id ? 'on' : ''}
              onClick={() => {
                setFont(id);
                setFontSize(id);
              }}
            >
              <span style={{ fontSize: px, fontFamily: 'var(--font-head)', lineHeight: 1 }}>A</span>
              <small>{label}</small>
            </button>
          ))}
        </div>
        <p className="hint" style={{ margin: 0 }}>
          Gilt nur für dieses Gerät.
        </p>
      </section>

      <section className="card card-pad stack">
        <div className="row">
          {store.online ? <Cloud size={22} className="muted" /> : <HardDrive size={22} className="muted" />}
          <h2 style={{ flex: 1 }}>Google Drive</h2>
        </div>

        {store.online ? (
          <>
            <div className={`notice ${store.status === 'error' || store.status === 'offline' ? 'err' : 'ok'}`}>
              {store.status === 'syncing' ? <Loader2 size={18} className="spin" /> : <CheckCircle2 size={18} />}
              <div>
                {store.status === 'error' || store.status === 'offline' ? (
                  store.error
                ) : (
                  <>
                    Verbunden – Daten liegen im Drive-Ordner „Kochplaner“.
                    {store.lastSync && <div className="small muted">Zuletzt abgeglichen: {new Date(store.lastSync).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}</div>}
                  </>
                )}
                {store.pendingCount > 0 && <div className="small muted">{store.pendingCount} Änderung(en) warten auf Abgleich</div>}
              </div>
            </div>
            <div className="row wrap">
              <button className="btn soft" onClick={() => store.sync()}>
                <RefreshCw size={16} /> Jetzt abgleichen
              </button>
              <button className="btn soft" onClick={() => copy(inviteLink, 'Link kopiert – an Partner:in schicken')}>
                <Link2 size={16} /> Link für Partner:in
              </button>
            </div>
            <p className="hint" style={{ margin: 0 }}>
              Der Link enthält die Script-Adresse, aber nicht das Passwort – das gebt ihr auf dem zweiten Handy selbst ein.
            </p>
          </>
        ) : (
          <div className="notice">
            <HardDrive size={18} />
            <div>
              Gerade speichert die App nur auf diesem Gerät. Verbindet Google Drive, damit ihr beide dieselben Rezepte, Pläne und Einkaufslisten seht – und Rezepte per Link importieren könnt.
            </div>
          </div>
        )}

        <div className="field">
          <label htmlFor="surl">Web-App-URL des Google-Scripts</label>
          <input id="surl" className="input" placeholder="https://script.google.com/macros/s/…/exec" value={url} onChange={(e) => setUrl(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="spw">Haushalts-Passwort</label>
          <input id="spw" className="input" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <span className="hint">Beim allerersten Verbinden legt ihr das Passwort hier fest (mindestens 4 Zeichen). Danach gilt nur noch dieses.</span>
        </div>
        {result && (
          <div className={`notice ${result.ok ? 'ok' : 'err'}`}>
            {result.text}
            {result.folderUrl && (
              <>
                {' '}
                <a href={result.folderUrl} target="_blank" rel="noreferrer">
                  Ordner öffnen
                </a>
              </>
            )}
          </div>
        )}
        <div className="row wrap">
          <button className="btn primary" onClick={connect} disabled={busy}>
            {busy ? <Loader2 size={18} className="spin" /> : <Cloud size={18} />} {store.online ? 'Neu verbinden' : 'Verbinden'}
          </button>
          {store.online && (
            <button
              className="btn ghost"
              onClick={() => {
                if (confirm('Verbindung trennen? Die Daten bleiben in Drive und auf diesem Gerät erhalten.')) store.setConfig(null);
              }}
            >
              Trennen
            </button>
          )}
        </div>
      </section>

      <details className="card collapse" open={!store.online}>
        <summary>Anleitung: Google Drive einrichten (ca. 10 Minuten, geht auch am Handy)</summary>
        <div className="card-pad guide stack" style={{ paddingTop: 0 }}>
          <ol>
            <li>
              Hier auf <strong>Script-Code kopieren</strong> tippen.
              <div style={{ marginTop: 8 }}>
                <button className="btn soft sm" onClick={() => copy(scriptCode, 'Script-Code kopiert')}>
                  <Copy size={14} /> Script-Code kopieren
                </button>
              </div>
            </li>
            <li>
              Im Browser (Chrome oder Safari, nicht in der Drive-App){' '}
              <a href="https://script.google.com/home/projects/create" target="_blank" rel="noreferrer">
                script.google.com
              </a>{' '}
              öffnen, mit dem Google-Konto für die Daten. Am Handy die <strong>Desktop-Ansicht</strong> einschalten (Chrome: Menü ⋮ → „Desktopwebsite“, Safari: „aA“ bzw. „…“ → „Desktop-Website anfordern“).
            </li>
            <li>
              Im Editor steht schon <code>function myFunction() {'{'} … {'}'}</code>. Hinter die letzte Klammer <code>{'}'}</code> tippen, einmal Enter (neue Zeile), dann lange drücken → <strong>Einfügen</strong>. Der Code ist <strong>eine einzige lange Zeile</strong> – das ist Absicht. Mit dem Disketten-Symbol speichern; oben darf danach nicht „Nicht gespeicherte Änderungen“ stehen bleiben.
            </li>
            <li>
              Oben rechts <strong>Bereitstellen</strong> → <strong>Neue Bereitstellung</strong> → Zahnrad neben „Typ auswählen“ → <strong>Web-App</strong>. Bei Zugriff <strong>Jeder</strong> wählen → <strong>Bereitstellen</strong> → <strong>Zugriff autorisieren</strong> → Konto wählen → <strong>Erweitert</strong> → <strong>… wechseln (unsicher)</strong> → <strong>Zulassen</strong>. Die Warnung ist bei eigenen Scripts normal.
            </li>
            <li>
              Bei <strong>Web-App-URL</strong> auf <strong>Kopieren</strong> tippen. Hier oben einfügen, ein Passwort ausdenken → <strong>Verbinden</strong>. Auf dem zweiten Handy: „Link für Partner:in“ schicken, dort nur das Passwort eingeben.
            </li>
          </ol>
          <p className="hint" style={{ margin: 0 }}>
            Falls das Script später einmal aktualisiert werden muss: Code ersetzen → Bereitstellen → Bereitstellungen verwalten → Stift → Version „Neue Version“ → Bereitstellen. Die URL bleibt gleich.
          </p>
        </div>
      </details>

      <section className="card card-pad stack">
        <h2>Daten</h2>
        <div className="row wrap">
          <button className="btn soft" onClick={exportData}>
            <Download size={16} /> Sicherung herunterladen
          </button>
          <button className="btn soft" onClick={() => fileRef.current?.click()}>
            <Upload size={16} /> Sicherung einspielen
          </button>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(e) => importData(e.target.files?.[0])} />
        </div>
        {store.online && <p className="hint" style={{ margin: 0 }}>Zusätzlich legt das Script täglich eine Sicherung im Drive-Ordner „Kochplaner/Backups“ an.</p>}
      </section>

      <section className="card card-pad stack">
        <h2>Rezeptsammlung</h2>
        <p className="hint" style={{ margin: 0 }}>
          Einfache, günstige Gerichte ohne Fleisch zum Starten. Einzelne Rezepte löscht ihr direkt beim Rezept; gelöschte kommen nicht wieder.
        </p>
        {missing > 0 && (
          <button
            className="btn soft"
            onClick={() => {
              const n = addStarterRecipes({ includeDeleted: true });
              showToast(`${n} Rezepte hinzugefügt`);
            }}
          >
            <Upload size={16} /> {missing} Rezepte aus der Sammlung hinzufügen
          </button>
        )}
        {samples.length > 0 && (
          <button
            className="btn danger"
            onClick={() => {
              if (!confirm(`${samples.length} Sammlungs-Rezepte löschen? Favoriten und eure eigenen Rezepte bleiben.`)) return;
              store.batch(() => samples.forEach((r) => store.remove('recipes', r.id)));
              showToast('Sammlung entfernt – Favoriten sind geblieben');
            }}
          >
            <Trash2 size={16} /> Sammlung entfernen (außer Favoriten)
          </button>
        )}
      </section>

      <p className="tiny muted" style={{ textAlign: 'center' }}>
        Kochplaner · Version {__APP_VERSION__}
      </p>
    </div>
  );
}
