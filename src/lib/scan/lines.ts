/**
 * Geometry of the text recognition: turns the "where is text?" map of the detection model
 * into text lines and cuts each line out of the photo – straightened, because the pages of
 * an open book are never flat.
 */

export interface Gray {
  w: number;
  h: number;
  px: Uint8ClampedArray;
}

/** A line of text in the photo. Positions are in pixels of the detection map. */
export interface Strip {
  /** Centre and direction of the line */
  cx: number;
  cy: number;
  dx: number;
  dy: number;
  /** Range along the direction, including a margin for the outer letters */
  from: number;
  to: number;
  /** Bend: distance of the centre line from the straight axis, as polynomial of the position */
  bend: number[];
  /** Line height at position t: height[0] + height[1] * t */
  height: [number, number];
  score: number;
}

export interface Point {
  x: number;
  y: number;
}

const THRESHOLD = 0.2;
const MIN_SCORE = 0.4;
/** The model marks only the core of a line – this is how much it has to grow back */
const GROW = 1.4;

interface Blob {
  xs: number[];
  ys: number[];
  score: number;
}

/** Connected areas above the threshold (8 neighbours). */
function blobs(map: Float32Array, w: number, h: number): Blob[] {
  const seen = new Uint8Array(w * h);
  const stack: number[] = [];
  const out: Blob[] = [];
  for (let start = 0; start < map.length; start++) {
    if (seen[start] || map[start] <= THRESHOLD) continue;
    const xs: number[] = [];
    const ys: number[] = [];
    let sum = 0;
    seen[start] = 1;
    stack.push(start);
    while (stack.length) {
      const i = stack.pop()!;
      const x = i % w;
      const y = (i - x) / w;
      xs.push(x);
      ys.push(y);
      sum += map[i];
      for (let ny = Math.max(0, y - 1); ny <= Math.min(h - 1, y + 1); ny++)
        for (let nx = Math.max(0, x - 1); nx <= Math.min(w - 1, x + 1); nx++) {
          const n = ny * w + nx;
          if (!seen[n] && map[n] > THRESHOLD) {
            seen[n] = 1;
            stack.push(n);
          }
        }
    }
    out.push({ xs, ys, score: sum / xs.length });
  }
  return out;
}

/** Least squares polynomial through (t, v), lowest coefficient first. */
export function polyfit(ts: number[], vs: number[], degree: number): number[] {
  const n = degree + 1;
  // scale t so that high powers stay small
  const scale = Math.max(1, ...ts.map(Math.abs));
  const a = Array.from({ length: n }, () => new Array<number>(n + 1).fill(0));
  ts.forEach((t0, k) => {
    const t = t0 / scale;
    const pow = [1];
    for (let i = 1; i < 2 * n; i++) pow.push(pow[i - 1] * t);
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) a[r][c] += pow[r + c];
      a[r][n] += pow[r] * vs[k];
    }
  });
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(a[r][c]) > Math.abs(a[p][c])) p = r;
    [a[c], a[p]] = [a[p], a[c]];
    if (Math.abs(a[c][c]) < 1e-9) continue;
    for (let r = 0; r < n; r++) {
      if (r === c) continue;
      const f = a[r][c] / a[c][c];
      for (let k = c; k <= n; k++) a[r][k] -= f * a[c][k];
    }
  }
  return a.map((row, i) => (Math.abs(row[i]) < 1e-9 ? 0 : row[n] / row[i] / scale ** i));
}

const poly = (c: number[], t: number) => c.reduceRight((sum, k) => sum * t + k, 0);
const slope = (c: number[], t: number) => c.slice(1).reduceRight((sum, k, i) => sum * t + k * (i + 1), 0);

export function median(list: number[]): number {
  if (!list.length) return 0;
  const s = [...list].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

/** Main direction of a blob, always pointing to the right */
function direction(b: Blob, mx: number, my: number): { dx: number; dy: number; ratio: number } {
  let xx = 0;
  let yy = 0;
  let xy = 0;
  for (let i = 0; i < b.xs.length; i++) {
    const x = b.xs[i] - mx;
    const y = b.ys[i] - my;
    xx += x * x;
    yy += y * y;
    xy += x * y;
  }
  const angle = 0.5 * Math.atan2(2 * xy, xx - yy);
  const spread = Math.sqrt((xx - yy) ** 2 + 4 * xy * xy);
  const ratio = Math.sqrt((xx + yy + spread) / Math.max(1e-6, xx + yy - spread));
  return { dx: Math.cos(angle), dy: Math.sin(angle), ratio };
}

/** Does the text run from top to bottom? Then the phone was held sideways. */
export function isSideways(map: Float32Array, w: number, h: number): boolean {
  let flat = 0;
  let upright = 0;
  for (const b of blobs(map, w, h)) {
    if (b.xs.length < 12 || b.score < MIN_SCORE) continue;
    const cx = b.xs.reduce((a, x) => a + x, 0) / b.xs.length;
    const cy = b.ys.reduce((a, y) => a + y, 0) / b.ys.length;
    const d = direction(b, cx, cy);
    if (d.ratio < 4) continue;
    if (Math.abs(d.dx) > 0.7) flat += b.xs.length;
    else upright += b.xs.length;
  }
  return upright > 2 * flat;
}

/** The same line, read from the other end – for photos that stand on their head */
export function turned(l: Strip): Strip {
  return { ...l, dx: -l.dx, dy: -l.dy, from: -l.to, to: -l.from, bend: l.bend.map((b, k) => (k % 2 ? b : -b)), height: [l.height[0], -l.height[1]] };
}

/** Text lines from the probability map of the detection model. */
export function findLines(map: Float32Array, w: number, h: number): Strip[] {
  const found = blobs(map, w, h)
    .filter((b) => b.xs.length >= 12 && b.score >= MIN_SCORE)
    .map((b) => {
      const cx = b.xs.reduce((a, x) => a + x, 0) / b.xs.length;
      const cy = b.ys.reduce((a, y) => a + y, 0) / b.ys.length;
      return { b, cx, cy, ...direction(b, cx, cy) };
    });
  // Short pieces ("1", "g") have no direction of their own – they follow the long lines around them
  const long = found.filter((f) => f.ratio > 4 && Math.abs(f.dx) > 0.7);

  const strips: Strip[] = [];
  for (const f of found) {
    let { dx, dy } = f;
    if (f.ratio < 2.5 || Math.abs(dx) < 0.7) {
      const near = [...long]
        .sort((p, q) => Math.hypot(p.cx - f.cx, 3 * (p.cy - f.cy)) - Math.hypot(q.cx - f.cx, 3 * (q.cy - f.cy)))
        .slice(0, 5);
      const angle = median(near.map((l) => Math.atan2(l.dy, l.dx)));
      dx = Math.cos(angle);
      dy = Math.sin(angle);
    }
    // upper and lower edge of the blob along its direction
    const edges = new Map<number, [number, number]>();
    f.b.xs.forEach((x, i) => {
      const px = x - f.cx;
      const py = f.b.ys[i] - f.cy;
      const t = Math.round(px * dx + py * dy);
      const s = py * dx - px * dy;
      const e = edges.get(t);
      if (!e) edges.set(t, [s, s]);
      else {
        if (s < e[0]) e[0] = s;
        if (s > e[1]) e[1] = s;
      }
    });
    const ts = [...edges.keys()].sort((a, b) => a - b);
    const mids = ts.map((t) => (edges.get(t)![0] + edges.get(t)![1]) / 2);
    const thick = ts.map((t) => edges.get(t)![1] - edges.get(t)![0] + 1);
    const core = median(thick);
    const length = ts[ts.length - 1] - ts[0] + 1;
    if (core < 2 || length < 2) continue;
    const aspect = length / core;
    const bend = polyfit(ts, mids, aspect > 14 ? 3 : aspect > 7 ? 2 : aspect > 3 ? 1 : 0);
    // pages lean away from the camera: letters get smaller towards one end
    const tilt = aspect > 14 ? Math.max(-0.3, Math.min(0.3, (polyfit(ts, thick, 1)[1] * length) / core)) / length : 0;
    const grow = (core * length * GROW) / (2 * (core + length));
    const full = (core + 2 * grow) / core;
    strips.push({
      cx: f.cx,
      cy: f.cy,
      dx,
      dy,
      from: ts[0] - grow,
      to: ts[ts.length - 1] + grow,
      bend,
      height: [core * full, core * full * tilt],
      score: f.b.score,
    });
  }
  return strips;
}

/** Position in the map: t along the line, s across (0 = centre, -0.5 = upper edge, 0.5 = lower edge). */
export function pointOn(l: Strip, t: number, s: number): Point {
  const k = slope(l.bend, t);
  const n = Math.hypot(1, k);
  const v = s * (l.height[0] + l.height[1] * t);
  const along = t - (k / n) * v;
  const across = poly(l.bend, t) + v / n;
  return { x: l.cx + along * l.dx - across * l.dy, y: l.cy + along * l.dy + across * l.dx };
}

/** Half the size, averaged – so that big headings don't flicker when they are scaled down. */
export function halve(g: Gray): Gray {
  const w = g.w >> 1;
  const h = g.h >> 1;
  const px = new Uint8ClampedArray(w * h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = 2 * y * g.w + 2 * x;
      px[y * w + x] = (g.px[i] + g.px[i + 1] + g.px[i + g.w] + g.px[i + g.w + 1] + 2) >> 2;
    }
  return { w, h, px };
}

function sample(g: Gray, x: number, y: number): number {
  const cx = Math.max(0, Math.min(g.w - 1.001, x));
  const cy = Math.max(0, Math.min(g.h - 1.001, y));
  const x0 = Math.floor(cx);
  const y0 = Math.floor(cy);
  const fx = cx - x0;
  const fy = cy - y0;
  const i = y0 * g.w + x0;
  const a = g.px[i] + (g.px[i + 1] - g.px[i]) * fx;
  const b = g.px[i + g.w] + (g.px[i + g.w + 1] - g.px[i + g.w]) * fx;
  return a + (b - a) * fy;
}

export const LINE_HEIGHT = 48;
const MAX_WIDTH = 2400;

/**
 * Cut a line out of the photo, straightened and scaled to the height the recognition expects.
 * `levels` is the photo in full, half, quarter … size; `scale` = photo pixels per map pixel.
 */
export function cutLine(levels: Gray[], scale: number, l: Strip): { w: number; px: Float32Array } {
  const h = LINE_HEIGHT;
  const w = Math.max(16, Math.min(MAX_WIDTH, Math.round(((l.to - l.from) / l.height[0]) * h)));
  const perPixel = (l.height[0] * scale) / h;
  let level = 0;
  while (level < levels.length - 1 && perPixel / 2 ** level > 1.6) level++;
  const img = levels[level];
  const k = scale / 2 ** level;
  const px = new Float32Array(w * h);
  for (let u = 0; u < w; u++) {
    const t = l.from + ((u + 0.5) / w) * (l.to - l.from);
    const a = pointOn(l, t, -0.5);
    const b = pointOn(l, t, 0.5);
    for (let v = 0; v < h; v++) {
      const f = (v + 0.5) / h;
      px[v * w + u] = sample(img, (a.x + (b.x - a.x) * f + 0.5) * k - 0.5, (a.y + (b.y - a.y) * f + 0.5) * k - 0.5);
    }
  }
  return { w, px };
}
