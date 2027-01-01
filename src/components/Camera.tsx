import { useEffect, useRef, useState } from 'react';
import { Flashlight, FlashlightOff, X } from 'lucide-react';

type Hint = 'start' | 'dark' | 'move' | 'ready';

const HINTS: Record<Hint, string> = {
  start: 'Die ganze Rezeptseite ins Bild nehmen',
  dark: 'Zu dunkel – bitte mehr Licht',
  move: 'Ruhig halten …',
  ready: 'Gut so – jetzt auslösen',
};

interface StillCamera {
  takePhoto(): Promise<Blob>;
}

/** Torch is supported on most Android phones but missing in the type definitions */
const hasTorch = (t?: MediaStreamTrack | null) => !!(t?.getCapabilities?.() as { torch?: boolean } | undefined)?.torch;

const timeout = <T,>(p: Promise<T>, ms: number) => Promise.race([p, new Promise<never>((_, no) => setTimeout(() => no(new Error('timeout')), ms))]);

export const hasCamera = () => !!navigator.mediaDevices?.getUserMedia;

/** Live picture with a big shutter button. `onError` = no permission or no camera. */
export function Camera({ onPhoto, onClose, onError }: { onPhoto: (photo: Blob) => void; onClose: () => void; onError: (denied: boolean) => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const track = useRef<MediaStreamTrack | null>(null);
  const [live, setLive] = useState(false);
  const [hint, setHint] = useState<Hint>('start');
  const [busy, setBusy] = useState(false);
  const [torch, setTorch] = useState<boolean | null>(null);
  const failed = useRef(onError);
  failed.current = onError;
  const closed = useRef(onClose);
  closed.current = onClose;

  useEffect(() => {
    let stream: MediaStream | undefined;
    let gone = false;
    navigator.mediaDevices
      .getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 3840 }, height: { ideal: 2160 } } })
      .then(async (s) => {
        stream = s;
        if (gone || !video.current) return s.getTracks().forEach((t) => t.stop());
        track.current = s.getVideoTracks()[0];
        if (hasTorch(track.current)) setTorch(false);
        video.current.srcObject = s;
        await video.current.play();
        setLive(true);
      })
      .catch((e: unknown) => {
        if (!gone) failed.current(e instanceof DOMException && e.name === 'NotAllowedError');
      });
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closed.current();
    window.addEventListener('keydown', onKey);
    // the back button of the phone closes the camera instead of leaving the page
    let pushed = false;
    const onBack = () => {
      pushed = false;
      closed.current();
    };
    const timer = setTimeout(() => {
      history.pushState(null, '');
      pushed = true;
      window.addEventListener('popstate', onBack);
    }, 50);
    const before = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      gone = true;
      clearTimeout(timer);
      window.removeEventListener('popstate', onBack);
      if (pushed) history.back();
      stream?.getTracks().forEach((t) => t.stop());
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = before;
    };
  }, []);

  // Light and movement, judged by a tiny copy of the picture
  useEffect(() => {
    if (!live) return;
    const canvas = document.createElement('canvas');
    canvas.width = 48;
    canvas.height = 64;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    let last: Float32Array | undefined;
    let calm = 0;
    const timer = setInterval(() => {
      if (!ctx || !video.current?.videoWidth) return;
      ctx.drawImage(video.current, 0, 0, 48, 64);
      const d = ctx.getImageData(0, 0, 48, 64).data;
      const px = Float32Array.from({ length: 48 * 64 }, (_, i) => (d[4 * i] * 77 + d[4 * i + 1] * 150 + d[4 * i + 2] * 29) / 256);
      const light = px.reduce((a, b) => a + b, 0) / px.length;
      const change = last ? px.reduce((a, v, i) => a + Math.abs(v - last![i]), 0) / px.length : 99;
      last = px;
      calm = change < 5 ? calm + 1 : 0;
      setHint(light < 55 ? 'dark' : calm >= 2 ? 'ready' : 'move');
    }, 350);
    return () => clearInterval(timer);
  }, [live]);

  const toggleTorch = async () => {
    const on = !torch;
    try {
      await track.current?.applyConstraints({ advanced: [{ torch: on } as MediaTrackConstraintSet] });
      setTorch(on);
    } catch {
      setTorch(null);
    }
  };

  const shoot = async () => {
    const v = video.current;
    if (!v || !live || busy) return;
    setBusy(true);
    let photo: Blob | null = null;
    // the real camera picture is sharper than the live picture – where the browser can do it
    const Still = (window as unknown as { ImageCapture?: new (t: MediaStreamTrack) => StillCamera }).ImageCapture;
    if (Still && track.current) photo = await timeout(new Still(track.current).takePhoto(), 5000).catch(() => null);
    if (!photo?.size) {
      const canvas = document.createElement('canvas');
      canvas.width = v.videoWidth;
      canvas.height = v.videoHeight;
      canvas.getContext('2d')?.drawImage(v, 0, 0);
      photo = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', 0.92));
    }
    setBusy(false);
    if (photo) onPhoto(photo);
  };

  return (
    <div className="camera" role="dialog" aria-modal="true" aria-label="Kamera">
      <video ref={video} playsInline muted />
      <div className="camera-top">
        <button className="camera-btn" onClick={onClose} aria-label="Kamera schließen">
          <X size={28} />
        </button>
        {torch !== null && (
          <button className={`camera-btn ${torch ? 'on' : ''}`} onClick={toggleTorch} aria-label={torch ? 'Licht ausschalten' : 'Licht einschalten'}>
            {torch ? <Flashlight size={26} /> : <FlashlightOff size={26} />}
          </button>
        )}
      </div>
      <div className="camera-bottom">
        <p className={`camera-hint ${hint}`} aria-live="polite">
          {!live ? 'Kamera startet …' : busy ? 'Foto wird gemacht …' : HINTS[hint]}
        </p>
        <button className="shutter" onClick={shoot} disabled={!live || busy} aria-label="Foto machen" />
      </div>
    </div>
  );
}
