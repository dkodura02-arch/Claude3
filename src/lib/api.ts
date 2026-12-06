export interface ApiConfig {
  url: string;
  password: string;
}

export class ApiError extends Error {
  constructor(
    public code: string,
    message: string,
  ) {
    super(message);
  }
}

const MESSAGES: Record<string, string> = {
  unauthorized: 'Falsches Haushalts-Passwort.',
  no_password: 'Im Google-Script ist noch kein Passwort festgelegt – bitte in den Einstellungen einmal auf „Verbinden“ tippen.',
  password_too_short: 'Das Haushalts-Passwort braucht mindestens 4 Zeichen.',
  network: 'Keine Verbindung zum Google-Script. Seid ihr online, und ist die Web-App für „Jeder“ freigegeben?',
  bad_response: 'Das Google-Script antwortet nicht wie erwartet. Ist die URL die der Web-App (endet auf /exec)?',
  bad_url: 'Ungültiger Link.',
  bad_type: 'Dateityp wird nicht unterstützt.',
  too_large: 'Die Datei ist zu groß.',
};

export function errorMessage(e: unknown): string {
  if (e instanceof ApiError) return e.message;
  if (e instanceof Error) return e.message;
  return String(e);
}

export async function callApi<T = Record<string, unknown>>(cfg: ApiConfig, body: Record<string, unknown>): Promise<T> {
  let res: Response;
  try {
    // text/plain keeps this a "simple" request (no CORS preflight, which Apps Script can't answer)
    res = await fetch(cfg.url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ ...body, password: cfg.password }),
      redirect: 'follow',
    });
  } catch {
    throw new ApiError('network', MESSAGES.network);
  }
  const text = await res.text();
  let json: { ok?: boolean; error?: string; message?: string } & Record<string, unknown>;
  try {
    json = JSON.parse(text);
  } catch {
    throw new ApiError('bad_response', MESSAGES.bad_response);
  }
  if (!json.ok) {
    const code = json.error ?? 'unknown';
    throw new ApiError(code, MESSAGES[code] ?? `Fehler im Google-Script: ${json.message ?? code}`);
  }
  return json as T;
}

const WEB_APP_URL = /^https:\/\/script\.google\.com\/(?:a\/macros\/[^/\s]+|macros)\/s\/[A-Za-z0-9_-]+\/exec$/;
const WHERE_TO_COPY =
  'Bitte im Script oben „Bereitstellen“ → „Bereitstellungen verwalten“ öffnen und dort bei „Web-App“ die URL kopieren. Sie beginnt mit https://script.google.com/macros/s/ und endet auf /exec.';

/**
 * Turns whatever was pasted into the web-app URL, or explains what was pasted instead
 * (editor address, the googleusercontent address after the redirect, the /dev test URL, …).
 */
export function normalizeScriptUrl(input: string): { url: string } | { error: string } {
  const s = input.trim();
  if (!s) return { error: 'Bitte die Web-App-URL einfügen.' };
  const m = s.match(/https:\/\/script\.google\.com\/(?:a\/macros\/[^/\s]+|macros)\/s\/([A-Za-z0-9_-]+)\/(exec|dev)\b/);
  if (m) {
    if (m[2] === 'dev') return { error: `Das ist die Test-Adresse (endet auf /dev), die nur im eigenen Google-Konto funktioniert. ${WHERE_TO_COPY}` };
    return { url: m[0] };
  }
  if (/googleusercontent\.com/i.test(s)) {
    return { error: `Das ist die Adresse aus der Browserzeile nach der Weiterleitung (…googleusercontent.com…), nicht die Web-App-URL. ${WHERE_TO_COPY}` };
  }
  if (/script\.google\.com\/(?:u\/\d+\/)?home|\/edit\b|\/projects\//i.test(s)) {
    return { error: `Das ist die Adresse des Script-Editors, nicht die der Web-App. ${WHERE_TO_COPY}` };
  }
  // only the deployment ID was copied ("AKfycb…")
  const id = s.match(/^AKfy[A-Za-z0-9_-]{20,}$/);
  if (id) return { url: `https://script.google.com/macros/s/${id[0]}/exec` };
  return { error: `Das sieht nicht wie eine Web-App-URL aus. ${WHERE_TO_COPY}` };
}

export function isConfigured(cfg: ApiConfig | null): cfg is ApiConfig {
  return !!cfg && WEB_APP_URL.test(cfg.url) && !!cfg.password;
}

/** After a failed connect: is the web app reachable at all (doGet answers without a password)? */
export async function probeWebApp(url: string): Promise<boolean> {
  try {
    const res = await fetch(url, { redirect: 'follow' });
    const json = (await res.json()) as { app?: string };
    return json.app === 'kochplaner';
  } catch {
    return false;
  }
}
