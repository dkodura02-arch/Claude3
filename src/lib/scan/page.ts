import { median } from './lines';
import type { TextLine } from './read';

/** A printed line, turned so that text runs horizontally (x to the right, y downwards) */
export interface Row {
  text: string;
  /** Per character: how sure (0 … 1), and the second guess */
  conf: number[];
  alt: string[];
  x0: number;
  x1: number;
  /** Height on the page at the left and the right end */
  y0: number;
  y1: number;
  h: number;
  /** Photo this line comes from */
  page: number;
  /** The pieces it was read from, for showing the place in the photo */
  lines: TextLine[];
}

/** "200 g", "1 Stange", "½", "2 große" – an amount waiting for its ingredient, or the number of a step */
const AMOUNT =
  /^(ca\.?|etwa|je)?\s*[\dIlıoOz½¼¾.,/–-]{1,7}\s*(x\s*)?((g|kg|ml|cl|dl|l|EL|TL|Msp|Prisen?|Stücke?|Stk|St|Bund|Bd|Dosen?|Packung(en)?|Pck|Pkg|Päckchen|Zehen?|Becher|Tassen?|Glas|Gläser|Scheiben?|Handvoll|Kopf|Stangen?|Zweige?|Blatt|Blätter|Stängel|Stiele?|Knollen?|Würfel|Spritzer|Kugeln?|Rollen?|Beutel|kleiner?s?|großer?s?|mittelgroße|tbsp|tsp|cups?)\.?)?[.):]?$/i;
const mid = (r: Row) => (r.y0 + r.y1) / 2;
const at = (r: Row, x: number) => (r.x1 === r.x0 ? r.y0 : r.y0 + ((r.y1 - r.y0) * (x - r.x0)) / (r.x1 - r.x0));

function toRows(lines: TextLine[], page: number): Row[] {
  const long = lines.filter((l) => l.right.x - l.left.x > 6 * l.height);
  const turn = median((long.length ? long : lines).map((l) => Math.atan2(l.right.y - l.left.y, l.right.x - l.left.x)));
  const cos = Math.cos(turn);
  const sin = Math.sin(turn);
  return lines
    .filter((l) => l.sure > 0.5 && /[\p{L}\d½¼¾]/u.test(l.text) && (l.text.trim().length > 1 || /[\d½¼¾Il]/.test(l.text)))
    .map((l) => ({
      text: l.text,
      conf: l.conf,
      alt: l.alt,
      x0: l.left.x * cos + l.left.y * sin,
      y0: l.left.y * cos - l.left.x * sin,
      x1: l.right.x * cos + l.right.y * sin,
      y1: l.right.y * cos - l.right.x * sin,
      h: l.height,
      page,
      lines: [l],
    }));
}

function join(a: Row, b: Row): Row {
  // a step number in the margin can be much bigger than its text
  const number = /^\d{1,2}[.)]?$/.test(a.text);
  return {
    text: `${a.text} ${b.text}`,
    conf: [...a.conf, 1, ...b.conf],
    alt: [...a.alt, '', ...b.alt],
    x0: a.x0,
    y0: number ? b.y0 : a.y0,
    x1: b.x1,
    y1: b.y1,
    h: number ? b.h : Math.max(a.h, b.h),
    page: a.page,
    lines: [...a.lines, ...b.lines],
  };
}

/** "Mehl ........ 200 g": a column of amounts on the right. Put the amount in front, like everywhere else. */
function flipAmounts(rows: Row[]): Row[] {
  const level = (a: Row, b: Row) => Math.abs(b.y0 - a.y1) < 0.5 * Math.min(a.h, b.h);
  const pairs = new Map<Row, Row>();
  for (const b of rows) {
    if (!AMOUNT.test(b.text.trim()) || !/[\d½¼¾]/.test(b.text)) continue;
    // an amount with something right behind it belongs to that
    if (rows.some((c) => c !== b && c.x0 > b.x0 && c.x0 - b.x1 < 4 * b.h && level(b, c))) continue;
    const a = rows.filter((c) => c !== b && c.x1 < b.x0 && level(c, b)).sort((p, q) => q.x1 - p.x1)[0];
    if (a && a.text.length < 40 && /\p{L}{3}/u.test(a.text) && !/^[\d½¼¾]/.test(a.text)) pairs.set(a, b);
  }
  if (pairs.size < 3) return rows;
  const amounts = new Set(pairs.values());
  return rows.filter((r) => !amounts.has(r)).map((a) => {
    const b = pairs.get(a);
    return b ? { ...join(b, a), x0: a.x0, y0: a.y0, x1: b.x1, y1: b.y1, h: a.h } : a;
  });
}

/** Amounts often stand in a column of their own, and some lines are found in two pieces. */
function joinPieces(rows: Row[]): Row[] {
  const list = [...rows].sort((a, b) => a.x0 - b.x0);
  for (let i = 0; i < list.length; i++) {
    const a = list[i];
    let next = -1;
    let gap = Infinity;
    for (let k = 0; k < list.length; k++) {
      const b = list[k];
      if (k === i || b.x0 <= a.x0) continue;
      const between = b.x0 - a.x1;
      const big = Math.max(a.h, b.h);
      if (between < -1.2 * big || between > gap) continue;
      // compare where the two meet – the lines of an open book are bent
      if (Math.abs(b.y0 - a.y1) > 0.45 * Math.min(a.h, b.h) + 0.2 * (big - Math.min(a.h, b.h))) continue;
      next = k;
      gap = between;
    }
    if (next < 0) continue;
    const b = list[next];
    const near = gap < 0.5 * Math.min(a.h, b.h);
    if (!near && !(AMOUNT.test(a.text.trim()) && gap < 6 * b.h && !AMOUNT.test(b.text.trim()))) continue;
    list[i] = join(a, b);
    list.splice(next, 1);
    i = -1; // start over: the joined line may continue
  }
  return list;
}

/** Lines directly below each other belong together. */
function toBlocks(rows: Row[]): Row[][] {
  const near = (r: Row, down: boolean): { row?: Row; dist: number } => {
    let row: Row | undefined;
    let dist = Infinity;
    for (const o of rows) {
      if (o === r) continue;
      const left = Math.max(r.x0, o.x0);
      const right = Math.min(r.x1, o.x1);
      if (right - left < 0.3 * Math.min(r.x1 - r.x0, o.x1 - o.x0)) continue;
      const x = (left + right) / 2;
      const d = (at(o, x) - at(r, x)) * (down ? 1 : -1);
      if (d > 0.35 * Math.min(r.h, o.h) && d < dist) {
        dist = d;
        row = o;
      }
    }
    return { row, dist };
  };
  const above = new Map(rows.map((r) => [r, near(r, false).row]));
  const next = new Map<Row, Row>();
  for (const r of rows) {
    const { row, dist } = near(r, true);
    if (!row || above.get(row) !== r) continue;
    const big = Math.max(r.h, row.h);
    if (dist < 2.1 * big && big < 1.5 * Math.min(r.h, row.h)) next.set(r, row);
  }
  const follow = new Set(next.values());
  return rows
    .filter((r) => !follow.has(r))
    .map((first) => {
      const block: Row[] = [];
      for (let r: Row | undefined = first; r; r = next.get(r)) block.push(r);
      return block;
    });
}

interface Box {
  block: Row[];
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

/** Widest gap between the boxes along one direction */
function gapAt(boxes: Box[], a: 'x0' | 'y0', b: 'x1' | 'y1'): { size: number; head: Box[]; tail: Box[] } | undefined {
  const sorted = [...boxes].sort((p, q) => p[a] - q[a]);
  let end = sorted[0][b];
  let best: { size: number; i: number } | undefined;
  for (let i = 1; i < sorted.length; i++) {
    const size = sorted[i][a] - end;
    if (!best || size > best.size) best = { size, i };
    end = Math.max(end, sorted[i][b]);
  }
  return best && { size: best.size, head: sorted.slice(0, best.i), tail: sorted.slice(best.i) };
}

const range = (boxes: Box[], a: 'y0', b: 'y1') => [Math.min(...boxes.map((o) => o[a])), Math.max(...boxes.map((o) => o[b]))];

/** Reading order: column by column where there are columns, otherwise from top to bottom */
function inOrder(boxes: Box[], h: number): Box[] {
  if (boxes.length < 2) return boxes;
  const columns = gapAt(boxes, 'x0', 'x1');
  if (columns && columns.size > -0.5 * h) {
    const [a0, a1] = range(columns.head, 'y0', 'y1');
    const [b0, b1] = range(columns.tail, 'y0', 'y1');
    if (Math.min(a1, b1) - Math.max(a0, b0) > 0.3 * Math.min(a1 - a0, b1 - b0))
      return [...inOrder(columns.head, h), ...inOrder(columns.tail, h)];
  }
  const levels = gapAt(boxes, 'y0', 'y1');
  if (levels && levels.size > -0.5 * h) return [...inOrder(levels.head, h), ...inOrder(levels.tail, h)];
  return [...boxes].sort((p, q) => p.y0 - q.y0 || p.x0 - q.x0);
}

/** The recognised lines of one photo as paragraphs in reading order */
export function layout(lines: TextLine[], page = 0): Row[][] {
  const rows = joinPieces(flipAmounts(toRows(lines, page)));
  if (!rows.length) return [];
  const boxes = toBlocks(rows).map((block) => ({
    block,
    x0: Math.min(...block.map((r) => r.x0)),
    x1: Math.max(...block.map((r) => r.x1)),
    y0: Math.min(...block.map(mid)),
    y1: Math.max(...block.map(mid)),
  }));
  return inOrder(boxes, median(rows.map((r) => r.h))).map((b) => b.block);
}
