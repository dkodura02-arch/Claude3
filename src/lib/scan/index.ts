import type { TextLine } from './read';
import { preparePhoto } from './photo';
import type { ScanMessage, ScanRequest } from './worker';

/** A photo of a cookbook page with its recognised text. Positions of the lines refer to this picture. */
export interface ScannedPage {
  url: string;
  width: number;
  height: number;
  lines: TextLine[];
}

export interface ScanProgress {
  step: 'load' | 'find' | 'read';
  /** 0 … 1 */
  done: number;
}

export class ScanError extends Error {
  constructor(
    public readonly reason: 'photo' | 'load' | 'failed',
    message: string,
  ) {
    super(message);
  }
}

/** No sign of life for this long: give up (a worker that crashes for lack of memory doesn't always say so) */
const SILENCE = { load: 60_000, find: 60_000, read: 45_000 };

let worker: Worker | undefined;
let count = 0;

/** Ends the recognition and gives its memory back */
export function releaseScanner() {
  worker?.terminate();
  worker = undefined;
}

function recognise(req: Omit<ScanRequest, 'id'>, onProgress: (p: ScanProgress) => void, signal?: AbortSignal): Promise<{ lines: TextLine[]; turn: number }> {
  const w = (worker ??= new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' }));
  const id = ++count;
  return new Promise((resolve, reject) => {
    let timer: ReturnType<typeof setTimeout>;
    let step: ScanProgress['step'] = 'load';
    const end = () => {
      clearTimeout(timer);
      w.removeEventListener('message', onMessage);
      w.removeEventListener('error', onError);
      signal?.removeEventListener('abort', onAbort);
    };
    const fail = (e: Error) => {
      end();
      releaseScanner();
      reject(e);
    };
    const alive = () => {
      clearTimeout(timer);
      timer = setTimeout(
        () => fail(step === 'load' ? new ScanError('load', LOAD_FAILED) : new ScanError('failed', FAILED)),
        SILENCE[step],
      );
    };
    const onError = () => fail(step === 'load' ? new ScanError('load', LOAD_FAILED) : new ScanError('failed', FAILED));
    const onAbort = () => fail(new DOMException('abgebrochen', 'AbortError'));
    const onMessage = (e: MessageEvent<ScanMessage>) => {
      const m = e.data;
      if (m.id !== id) return;
      if (m.type === 'progress') {
        step = m.step;
        alive();
        onProgress({ step: m.step, done: m.done });
      } else if (m.type === 'result') {
        end();
        resolve({ lines: m.lines, turn: m.turn });
      } else onError();
    };
    if (signal?.aborted) return onAbort();
    w.addEventListener('message', onMessage);
    w.addEventListener('error', onError);
    signal?.addEventListener('abort', onAbort);
    alive();
    w.postMessage({ id, ...req } satisfies ScanRequest, [req.photo.data.buffer, req.small.data.buffer]);
  });
}

const LOAD_FAILED = 'Die Texterkennung konnte nicht geladen werden. Beim ersten Mal braucht sie Internet (am besten WLAN) – bitte noch einmal versuchen.';
const FAILED = 'Beim Lesen ist etwas schiefgegangen. Bitte noch einmal versuchen – notfalls die App kurz schließen und neu öffnen.';

async function open(file: Blob): Promise<{ img: HTMLImageElement; free: () => void }> {
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.src = url;
  try {
    await img.decode();
  } catch {
    URL.revokeObjectURL(url);
    throw new ScanError('photo', 'Dieses Bild lässt sich nicht öffnen. Bitte ein normales Foto (JPG oder PNG) nehmen.');
  }
  return { img, free: () => URL.revokeObjectURL(url) };
}

/** Upright copy of the photo for checking the text against the page */
async function uprightCopy(img: HTMLImageElement, width: number, height: number, turn: number): Promise<{ url: string; width: number; height: number }> {
  const [w, h] = turn % 2 ? [height, width] : [width, height];
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new ScanError('failed', FAILED);
  ctx.translate(w / 2, h / 2);
  ctx.rotate((turn * Math.PI) / 2);
  ctx.drawImage(img, -width / 2, -height / 2, width, height);
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', 0.85));
  canvas.width = canvas.height = 0;
  if (!blob) throw new ScanError('failed', FAILED);
  return { url: URL.createObjectURL(blob), width: w, height: h };
}

/** Read the text on a photo of a page. Everything happens on the device. */
export async function scanPhoto(file: Blob, onProgress: (p: ScanProgress) => void, signal?: AbortSignal): Promise<ScannedPage> {
  const { img, free } = await open(file);
  try {
    const prepared = preparePhoto(img, img.naturalWidth, img.naturalHeight);
    const { width, height } = prepared.photo;
    const { lines, turn } = await recognise(prepared, onProgress, signal);
    return { ...(await uprightCopy(img, width, height, turn)), lines };
  } finally {
    free();
  }
}
