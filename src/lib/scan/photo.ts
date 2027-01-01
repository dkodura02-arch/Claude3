/** Longest side that is read – more pixels cost memory on the phone but don't help */
const PHOTO_SIDE = 3300;
/** Longest side for finding the text */
const SMALL_SIDE = 1280;

/** Picture at w × h in the upper left corner of an image that may be a little larger */
function draw(img: CanvasImageSource, w: number, h: number, fullW = w, fullH = h): ImageData {
  const canvas = document.createElement('canvas');
  canvas.width = fullW;
  canvas.height = fullH;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Canvas nicht verfügbar');
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, fullW, fullH);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, fullW, fullH);
  canvas.width = canvas.height = 0; // gives the memory back right away on iPhones
  return data;
}

/** The model needs sides that are multiples of 32. Fill up instead of stretching, so that one scale fits both directions. */
const up32 = (n: number) => Math.max(32, Math.ceil(n / 32) * 32);

export interface Prepared {
  /** The page in reading size */
  photo: ImageData;
  /** Small version in which the text is located */
  small: ImageData;
  /** Pixels of the photo per pixel of the small version */
  scale: number;
}

export function preparePhoto(
  img: CanvasImageSource,
  width: number,
  height: number,
  side = PHOTO_SIDE,
  smallSide = SMALL_SIDE,
): Prepared {
  const long = Math.max(width, height);
  const k = Math.min(1, side / long);
  const s = Math.min(1, smallSide / long);
  return {
    photo: draw(img, Math.round(width * k), Math.round(height * k)),
    small: draw(img, width * s, height * s, up32(width * s), up32(height * s)),
    scale: k / s,
  };
}

/** Turn by quarter turns clockwise. `w` and `h` say how much of the image is picture, the rest is filled up again. */
function turnImage(img: ImageData, quarter: number, w = img.width, h = img.height, fill = false): ImageData {
  const [nw, nh] = quarter % 2 ? [h, w] : [w, h];
  const out = new ImageData(fill ? up32(nw) : nw, fill ? up32(nh) : nh);
  const from = new Uint32Array(img.data.buffer);
  const to = new Uint32Array(out.data.buffer).fill(0xff808080);
  for (let y = 0; y < nh; y++)
    for (let x = 0; x < nw; x++) {
      const [sx, sy] = quarter === 1 ? [y, h - 1 - x] : quarter === 2 ? [w - 1 - x, h - 1 - y] : [w - 1 - y, x];
      to[y * out.width + x] = from[sy * img.width + sx];
    }
  return out;
}

export function rotate(p: Prepared, quarter: 1 | 2 | 3): Prepared {
  const w = Math.min(p.small.width, Math.round(p.photo.width / p.scale));
  const h = Math.min(p.small.height, Math.round(p.photo.height / p.scale));
  return { photo: turnImage(p.photo, quarter), small: turnImage(p.small, quarter, w, h, true), scale: p.scale };
}
