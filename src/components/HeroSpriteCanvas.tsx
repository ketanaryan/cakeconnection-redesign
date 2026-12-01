import React, { useEffect, useRef } from 'react';

interface HeroSpriteCanvasProps {
  sequenceBasePath: string;
  posterSrc: string;
  bgHex: string;
  isPaused: boolean;
  isActive: boolean;
  onCycleComplete?: () => void;
  scrubOffsetRef?: React.MutableRefObject<number>;
  isScrubbingRef?: React.MutableRefObject<boolean>;
  sheetCount?: number;
  cols?: number;
  rows?: number;
  frameWidth?: number;
  frameHeight?: number;
}

// Persistent module-level sprite-sheet cache so switching slides never re-fetches or re-decodes
const SHEET_CACHE = new Map<string, (HTMLImageElement | null)[]>();

/**
 * High-FPS WebP sprite-sheet canvas for Hero slides.
 * Uses cached decoded sheets, cached 2D context, capped native canvas resolution (matching 960x540 frames),
 * and zero React re-renders during playback or drag-scrubbing.
 */
export const HeroSpriteCanvas: React.FC<HeroSpriteCanvasProps> = ({
  sequenceBasePath,
  posterSrc,
  bgHex,
  isPaused,
  isActive,
  onCycleComplete,
  scrubOffsetRef,
  isScrubbingRef,
  sheetCount = 12,
  cols = 3,
  rows = 3,
  frameWidth = 960,
  frameHeight = 540,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  const lastFrameRef = useRef(-1);
  const currentFrameRef = useRef(0);
  const elapsedRef = useRef(0);
  const lastTsRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const visibleRef = useRef(true);
  const completedOnceRef = useRef(false);
  const lastScrubValRef = useRef(0);

  const totalFrames = sheetCount * cols * rows;
  const PLAY_MS = 12500;
  const HOLD_MS = 1500;
  const FADE_MS = 700;
  const CYCLE_MS = PLAY_MS + HOLD_MS + FADE_MS;

  if (!SHEET_CACHE.has(sequenceBasePath)) {
    SHEET_CACHE.set(sequenceBasePath, Array(sheetCount).fill(null));
  }
  const sheets = SHEET_CACHE.get(sequenceBasePath)!;

  const drawFrame = (frameIdx: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const framesPerSheet = cols * rows;
    const sheetIdx = Math.min(sheetCount - 1, Math.floor(frameIdx / framesPerSheet));
    const sheet = sheets[sheetIdx];
    if (!sheet || !sheet.complete || sheet.naturalWidth === 0) return;

    if (!ctxRef.current) {
      ctxRef.current = canvas.getContext('2d', { alpha: false });
    }
    const ctx = ctxRef.current;
    if (!ctx) return;

    const localIdx = frameIdx % framesPerSheet;
    const col = localIdx % cols;
    const row = Math.floor(localIdx / cols);
    const sx = col * frameWidth;
    const sy = row * frameHeight;

    const cw = canvas.width;
    const ch = canvas.height;
    if (cw === 0 || ch === 0) return;

    const frameAspect = frameWidth / frameHeight;
    const canvasAspect = cw / ch;
    let dw = cw;
    let dh = ch;
    let dx = 0;
    let dy = 0;

    if (canvasAspect > frameAspect) {
      dw = cw;
      dh = cw / frameAspect;
      dy = (ch - dh) / 2;
    } else {
      dh = ch;
      dw = ch * frameAspect;
      const shiftRatio = window.innerWidth >= 640 ? 0.08 : 0;
      dx = (cw - dw) / 2 + cw * shiftRatio;
    }

    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, cw, ch);
    ctx.drawImage(sheet, sx, sy, frameWidth, frameHeight, dx, dy, dw, dh);
    lastFrameRef.current = frameIdx;
  };

  // Preload and pre-decode sprite sheets once globally
  useEffect(() => {
    let mounted = true;
    for (let i = 0; i < sheetCount; i++) {
      if (sheets[i]?.complete) continue;
      const img = new Image();
      img.decoding = 'async';
      img.src = `${sequenceBasePath}/sheet_${i + 1}.webp`;
      img.onload = () => {
        const finalize = () => {
          sheets[i] = img;
          if (!mounted) return;
          if (
            lastFrameRef.current === -1 ||
            Math.floor(currentFrameRef.current / (cols * rows)) === i
          ) {
            drawFrame(currentFrameRef.current);
          }
        };
        if (typeof img.decode === 'function') {
          img.decode().then(finalize).catch(finalize);
        } else {
          finalize();
        }
      };
    }
    return () => {
      mounted = false;
    };
  }, [sequenceBasePath, sheetCount, cols, rows]);

  // Size canvas cleanly (1x CSS pixel ratio keeps GPU fillrate 2.25x faster & matches 960x540 frames)
  useEffect(() => {
    const updateSize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const targetW = Math.min(1366, Math.round(rect.width));
      const targetH = Math.min(768, Math.round(rect.height));
      if (targetW > 0 && targetH > 0 && (canvas.width !== targetW || canvas.height !== targetH)) {
        canvas.width = targetW;
        canvas.height = targetH;
        ctxRef.current = canvas.getContext('2d', { alpha: false });
        drawFrame(currentFrameRef.current);
      }
    };
    updateSize();
    window.addEventListener('resize', updateSize, { passive: true });
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  // Reset timeline when slide becomes active
  useEffect(() => {
    if (isActive) {
      elapsedRef.current = 0;
      lastTsRef.current = null;
      completedOnceRef.current = false;
      currentFrameRef.current = 0;
      lastScrubValRef.current = 0;
      drawFrame(0);
    }
  }, [isActive]);

  // Smooth slow-mo loop + interactive drag scrub
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !isActive) return;

    const obs = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    obs.observe(canvas);

    const tick = (ts: number) => {
      if (!visibleRef.current) {
        lastTsRef.current = null;
        rafRef.current = requestAnimationFrame(tick);
        return;
      }
      if (lastTsRef.current === null) {
        lastTsRef.current = ts;
      }
      const dt = Math.min(50, ts - lastTsRef.current);
      lastTsRef.current = ts;

      const isScrubbing = Boolean(isScrubbingRef?.current);
      const scrubVal = scrubOffsetRef?.current ?? 0;

      if (isScrubbing) {
        const deltaScrub = scrubVal - lastScrubValRef.current;
        lastScrubValRef.current = scrubVal;
        elapsedRef.current = Math.max(0, Math.min(PLAY_MS - 1, elapsedRef.current + deltaScrub * PLAY_MS));
      } else {
        lastScrubValRef.current = scrubVal;
        elapsedRef.current += dt;
        if (elapsedRef.current >= CYCLE_MS) {
          elapsedRef.current = elapsedRef.current % CYCLE_MS;
          if (!isPaused && !completedOnceRef.current && onCycleComplete) {
            completedOnceRef.current = true;
            onCycleComplete();
          }
        }
      }

      const t = elapsedRef.current;
      if (t <= PLAY_MS) {
        const raw = t / PLAY_MS;
        let eased: number;
        if (isScrubbing) {
          eased = raw;
        } else if (raw < 0.34) {
          const u = raw / 0.34;
          const smoothU = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
          eased = smoothU * 0.45;
        } else {
          const u = (raw - 0.34) / 0.66;
          const smoothU = 1 - Math.pow(1 - u, 1.45);
          eased = 0.45 + smoothU * 0.55;
        }
        if (canvas.style.opacity !== '1') canvas.style.opacity = '1';
        const frameIdx = Math.min(totalFrames - 1, Math.floor(eased * 0.999 * totalFrames));
        currentFrameRef.current = frameIdx;
        if (frameIdx !== lastFrameRef.current) drawFrame(frameIdx);
      } else if (t <= PLAY_MS + HOLD_MS) {
        if (canvas.style.opacity !== '1') canvas.style.opacity = '1';
        const frameIdx = totalFrames - 1;
        currentFrameRef.current = frameIdx;
        if (frameIdx !== lastFrameRef.current) drawFrame(frameIdx);
      } else {
        const fadeT = (t - PLAY_MS - HOLD_MS) / FADE_MS;
        const opacity = fadeT < 0.5 ? 1 - fadeT * 1.6 : (fadeT - 0.5) * 1.6 + 0.2;
        canvas.style.opacity = String(Math.max(0.2, Math.min(1, opacity)));
        if (fadeT >= 0.5 && lastFrameRef.current !== 0) {
          currentFrameRef.current = 0;
          drawFrame(0);
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      obs.disconnect();
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    };
  }, [isActive, isPaused, onCycleComplete, totalFrames, scrubOffsetRef, isScrubbingRef]);

  return (
    <>
      <img
        src={posterSrc}
        alt="The Art of The Cake"
        loading="eager"
        decoding="sync"
        className="w-full h-full object-cover object-center sm:translate-x-[6%] lg:translate-x-[8%] scale-[1.06] pointer-events-none"
      />
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
      />
    </>
  );
};
