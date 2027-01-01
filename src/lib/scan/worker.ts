/// <reference lib="webworker" />
import * as ort from 'onnxruntime-web/wasm';
import wasmUrl from 'onnxruntime-web/ort-wasm-simd-threaded.wasm?url';
import detectUrl from './models/detect.onnx?url';
import readUrl from './models/read.onnx?url';
import { cutLine, findLines, halve, isSideways, LINE_HEIGHT, pointOn, turned, type Gray, type Strip } from './lines';
import { rotate, type Prepared } from './photo';
import { decode, toInput, type TextLine } from './read';

export interface ScanRequest extends Prepared {
  id: number;
}

export type ScanMessage =
  | { id: number; type: 'progress'; step: 'load' | 'find' | 'read'; done: number }
  | { id: number; type: 'result'; lines: TextLine[]; turn: number; ms: Record<string, number> }
  | { id: number; type: 'error'; message: string };

const scope = self as unknown as DedicatedWorkerGlobalScope;
const post = (m: ScanMessage) => scope.postMessage(m);

interface Models {
  detect: ort.InferenceSession;
  read: ort.InferenceSession;
}

let models: Promise<Models> | undefined;

/** Download with progress – about 10 MB, once per device (the service worker keeps it). */
async function download(urls: string[], onProgress: (share: number) => void): Promise<Uint8Array[]> {
  const sizes = urls.map(() => 0);
  const loaded = urls.map(() => 0);
  const report = () => {
    const total = sizes.reduce((a, b) => a + b, 0);
    if (sizes.every(Boolean)) onProgress(Math.min(1, loaded.reduce((a, b) => a + b, 0) / total));
  };
  return Promise.all(
    urls.map(async (url, i) => {
      const res = await fetch(url);
      if (!res.ok || !res.body) throw new Error('load');
      sizes[i] = Number(res.headers.get('content-length')) || 1;
      const reader = res.body.getReader();
      const parts: Uint8Array[] = [];
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        parts.push(value);
        loaded[i] += value.length;
        report();
      }
      const all = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
      let pos = 0;
      for (const p of parts) {
        all.set(p, pos);
        pos += p.length;
      }
      return all;
    }),
  );
}

async function load(onProgress: (share: number) => void): Promise<Models> {
  const [wasm, detect, read] = await download([wasmUrl, detectUrl, readUrl], onProgress);
  ort.env.wasm.wasmBinary = wasm.buffer as ArrayBuffer;
  ort.env.wasm.numThreads = 1;
  const options: ort.InferenceSession.SessionOptions = { executionProviders: ['wasm'], graphOptimizationLevel: 'all' };
  return { detect: await ort.InferenceSession.create(detect, options), read: await ort.InferenceSession.create(read, options) };
}

function toGray(img: ImageData): Gray {
  const px = new Uint8ClampedArray(img.width * img.height);
  const d = img.data;
  for (let i = 0, k = 0; i < px.length; i++, k += 4) px[i] = (d[k] * 77 + d[k + 1] * 150 + d[k + 2] * 29) >> 8;
  return { w: img.width, h: img.height, px };
}

async function detect(m: Models, img: ImageData): Promise<Float32Array> {
  const { width: w, height: h, data } = img;
  const n = w * h;
  const input = new Float32Array(3 * n);
  // blue, green, red – the order the model was trained with
  const mean = [0.485, 0.456, 0.406];
  const std = [0.229, 0.224, 0.225];
  for (let i = 0; i < n; i++)
    for (let c = 0; c < 3; c++) input[c * n + i] = (data[4 * i + 2 - c] / 255 - mean[c]) / std[c];
  const out = await m.detect.run({ [m.detect.inputNames[0]]: new ort.Tensor('float32', input, [1, 3, h, w]) });
  return out[m.detect.outputNames[0]].data as Float32Array;
}

async function recognise(m: Models, levels: Gray[], scale: number, l: Strip): Promise<TextLine> {
  const { w, px } = cutLine(levels, scale, l);
  const input = new ort.Tensor('float32', toInput(w, px), [1, 3, LINE_HEIGHT, w]);
  const out = (await m.read.run({ [m.read.inputNames[0]]: input }))[m.read.outputNames[0]];
  const read = decode(out.data as Float32Array, out.dims[1], out.dims[2]);
  const place = (t: number) => {
    const p = pointOn(l, t, 0);
    return { x: p.x * scale, y: p.y * scale };
  };
  return { ...read, left: place(l.from), right: place(l.to), height: l.height[0] * scale };
}

const MIN_SURE = 0.9;

/** Quarter turns (clockwise) until the text stands upright, and the lines found then */
async function upright(m: Models, p: Prepared): Promise<{ turn: number; page: Prepared; levels: Gray[]; strips: Strip[] }> {
  let page = p;
  let turn = 0;
  const pyramid = () => {
    const levels = [toGray(page.photo)];
    while (levels.length < 4) levels.push(halve(levels[levels.length - 1]));
    return levels;
  };
  let map = await detect(m, page.small);
  if (isSideways(map, page.small.width, page.small.height)) {
    page = rotate(page, 1);
    turn = 1;
    map = await detect(m, page.small);
  }
  let strips = findLines(map, page.small.width, page.small.height);
  let levels = pyramid();
  // upside down? Letters standing on their head can't be read with any certainty.
  const test = [...strips].filter((s) => s.to - s.from > 6 * s.height[0]).sort((a, b) => b.score - a.score).slice(0, 6);
  const sure = async (list: Strip[]) => {
    let sum = 0;
    for (const s of list) sum += (await recognise(m, levels, page.scale, s)).sure;
    return sum / list.length;
  };
  if (test.length) {
    const now = await sure(test);
    if (now < MIN_SURE && (await sure(test.map(turned))) > now + 0.03) {
      page = rotate(page, 2);
      turn += 2;
      strips = findLines(await detect(m, page.small), page.small.width, page.small.height);
      levels = pyramid();
    }
  }
  return { turn, page, levels, strips };
}

scope.onmessage = async (e: MessageEvent<ScanRequest>) => {
  const { id, ...photo } = e.data;
  const ms: Record<string, number> = {};
  let t = performance.now();
  const lap = (name: string) => {
    ms[name] = Math.round(performance.now() - t);
    t = performance.now();
  };
  try {
    models ??= load((done) => post({ id, type: 'progress', step: 'load', done }));
    const m = await models;
    lap('load');
    post({ id, type: 'progress', step: 'find', done: 0 });
    const { turn, page, levels, strips } = await upright(m, photo);
    lap('find');
    const lines: TextLine[] = [];
    for (const [i, s] of strips.entries()) {
      const line = await recognise(m, levels, page.scale, s);
      if (line.text.trim()) lines.push(line);
      post({ id, type: 'progress', step: 'read', done: (i + 1) / strips.length });
    }
    lap('read');
    post({ id, type: 'result', lines, turn, ms });
  } catch (err) {
    models = undefined;
    post({ id, type: 'error', message: err instanceof Error ? err.message : String(err) });
  }
};
