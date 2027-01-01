import { CHARS, RUNS, SPACE } from './alphabet';
import { LINE_HEIGHT, type Point } from './lines';

/** A recognised line of text with its place in the photo (pixels of the photo) */
export interface TextLine {
  text: string;
  /** 0 … 1 */
  sure: number;
  /** Centre line from the first to the last letter */
  left: Point;
  right: Point;
  height: number;
  /** Position of every character along the line, 0 … 1 */
  at: number[];
  /** How sure the model is for every character */
  conf: number[];
  /** Second guess for every character; '' = there may be no character at all */
  alt: string[];
}

const CODES: number[] = RUNS.flatMap(([first, count]) => Array.from({ length: count }, (_, i) => first + i));
const LETTERS = Array.from(CHARS);

const SAME: Record<string, string> = {
  '①': '1', '②': '2', '③': '3', '④': '4', '⑤': '5', '⑥': '6', '⑦': '7', '⑧': '8', '⑨': '9', '⑩': '10', '⑪': '11', '⑫': '12',
  '■': '•', '□': '•', '▪': '•', '●': '•', '○': '•', '◆': '•', '—': '–', '‘': '’', '”': '“', '✔': '✓',
};

/** Picture of a line as input of the recognition model (three equal colour channels, -1 … 1) */
export function toInput(w: number, px: Float32Array): Float32Array {
  // stretch the contrast: shadows make the paper of some lines rather dark
  const sorted = Float32Array.from(px).sort();
  const lo = sorted[Math.floor(sorted.length * 0.01)];
  const hi = sorted[Math.floor(sorted.length * 0.99)];
  const range = Math.max(40, hi - lo);
  const n = w * LINE_HEIGHT;
  const out = new Float32Array(3 * n);
  for (let i = 0; i < n; i++) {
    const v = Math.max(0, Math.min(1, (px[i] - lo) / range)) * 2 - 1;
    out[i] = v;
    out[n + i] = v;
    out[2 * n + i] = v;
  }
  return out;
}

/** Turn the model's output (probability per position and character) into text. */
export function decode(
  data: Float32Array,
  steps: number,
  classes: number,
  codes = CODES,
  letters = LETTERS,
  space = SPACE,
): Pick<TextLine, 'text' | 'at' | 'conf' | 'alt' | 'sure'> {
  let text = '';
  const at: number[] = [];
  const conf: number[] = [];
  const alt: string[] = [];
  let last = -1;
  for (let s = 0; s < steps; s++) {
    const o = s * classes;
    let best = 0;
    let p = data[o];
    let letter = '';
    let second = '';
    let p2 = 0;
    const offer = (code: number, c: string) => {
      const q = data[o + code];
      if (q > p) {
        second = letter;
        p2 = p;
        best = code;
        p = q;
        letter = c;
      } else if (q > p2) {
        second = c;
        p2 = q;
      }
    };
    offer(space, ' ');
    for (let i = 0; i < codes.length; i++) offer(codes[i], letters[i]);
    if (best !== 0 && best !== last) {
      for (const c of SAME[letter] ?? letter) {
        text += c;
        at.push((s + 0.5) / steps);
        conf.push(p);
        alt.push(SAME[second] ?? second);
      }
    } else if (best !== 0 && p > conf[conf.length - 1]) {
      // the same letter over several positions counts with its clearest one
      conf[conf.length - 1] = p;
      alt[alt.length - 1] = SAME[second] ?? second;
    }
    last = best;
  }
  const solid = conf.filter((_, i) => text[i] !== ' ');
  return { text, at, conf, alt, sure: solid.length ? solid.reduce((a, b) => a + b, 0) / solid.length : 0 };
}
