import { useEffect, useRef, useState } from 'react';
import { ZoomIn, ZoomOut } from 'lucide-react';
import { Sheet } from './ui';
import type { ScannedPage } from '../lib/scan';
import type { TextLine } from '../lib/scan/read';

/** The printed lines, cut out of the photo – to compare them with the recognised text */
export function PageCrop({ page, lines }: { page: ScannedPage; lines: TextLine[] }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let gone = false;
    const img = new Image();
    img.onload = () => {
      const canvas = ref.current;
      if (gone || !canvas || !lines.length) return;
      const long = [...lines].sort((a, b) => b.right.x - b.left.x - (a.right.x - a.left.x))[0];
      const angle = Math.atan2(long.right.y - long.left.y, long.right.x - long.left.x);
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      // corners in the turned system, in which the lines are level
      const pts = lines.flatMap((l) => [l.left, l.right].map((p) => ({ x: p.x * cos + p.y * sin, y: p.y * cos - p.x * sin, h: l.height })));
      const x0 = Math.min(...pts.map((p) => p.x - 0.4 * p.h));
      const x1 = Math.max(...pts.map((p) => p.x + 0.4 * p.h));
      const y0 = Math.min(...pts.map((p) => p.y - 0.68 * p.h));
      const y1 = Math.max(...pts.map((p) => p.y + 0.68 * p.h));
      const k = Math.min(2, 1400 / (x1 - x0));
      canvas.width = Math.round((x1 - x0) * k);
      canvas.height = Math.round((y1 - y0) * k);
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.scale(k, k);
      ctx.translate(-x0, -y0);
      ctx.rotate(-angle);
      ctx.drawImage(img, 0, 0);
    };
    img.src = page.url;
    return () => {
      gone = true;
    };
  }, [page, lines]);
  return <canvas ref={ref} className="page-crop" role="img" aria-label="Ausschnitt aus dem Foto" />;
}

/** Whole page, can be enlarged */
export function PageSheet({ pages, onClose }: { pages: ScannedPage[]; onClose: () => void }) {
  const [zoom, setZoom] = useState(1);
  return (
    <Sheet title="Foto der Seite" onClose={onClose}>
      <div className="row" style={{ marginBottom: 10 }}>
        <button className="btn soft" style={{ flex: 1 }} onClick={() => setZoom(Math.max(1, zoom - 0.75))} disabled={zoom <= 1}>
          <ZoomOut size={20} /> Kleiner
        </button>
        <button className="btn soft" style={{ flex: 1 }} onClick={() => setZoom(Math.min(4, zoom + 0.75))} disabled={zoom >= 4}>
          <ZoomIn size={20} /> Größer
        </button>
      </div>
      <div className="page-photo">
        {pages.map((p, i) => (
          <img key={p.url} src={p.url} alt={`Fotografierte Seite ${i + 1}`} style={{ width: `${zoom * 100}%`, maxWidth: 'none' }} />
        ))}
      </div>
    </Sheet>
  );
}
