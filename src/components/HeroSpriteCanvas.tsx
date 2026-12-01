import React, { useEffect, useRef } from 'react';

interface HeroSpriteCanvasProps {
  sequenceBasePath: string;
  posterSrc: string;
  bgHex: string;
  isPaused: boolean;
  isActive: boolean;
  onCycleComplete?: () => void;
  /** Live scrub offset [-1..+1] from drag or scroll; updated smoothly via ref to avoid React re-renders */
  scrubOffsetRef?: React.MutableRefObject<number>;
  isScrubbingRef?: React.MutableRefObject<boolean>;
  sheetCount?: number;
  cols?: number;
  rows?: number;
  frameWidth?: number;
  frameHeight?: number;
}

/**
 * Slow-motion WebP sprite-sheet canvas for Hero slides.
 * Supports silky autonomous slow-mo playback, live drag-to-scrub 3D inspection,
 * and zero-jank off-thread decoded WebP drawing.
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
  const sheetsRef = useRef<(HTMLImageElement | null)[]>(Array(sheetCount).fill(null));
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
  const HOLD_MS = 1600;
  const FADE_MS = 750;
  const CYCLE_MS = PLAY_MS + HOLD_MS + FADE_MS;

  const drawFrame = (frameIdx: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const framesPerSheet = cols * rows;
    const sheetIdx = Math.min(sheetCount - 1, Math.floor(frameIdx / framesPerSheet));
    const sheet = sheetsRef.current[sheetIdx];
    if (!sheet || !sheet.complete || sheet.naturalWidth === 0) return;

    const ctx = canvas.getContext('2d', { alpha: false });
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

  // Preload and decode sprite sheets once
  useEffect(() => {
    for (let i = 0; i < sheetCount; i++) {
      const img = new Image();
      img.decoding = 'async';
      img.src = `${sequenceBasePath}/sheet_${i + 1}.webp`;
      img.onload = () => {
        const finalize = () => {
          sheetsRef.current[i] = img;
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
  }, [sequenceBasePath, sheetCount, cols, rows]);

  // Size canvas cleanly
  useEffect(() => {
    const updateSize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const rect = canvas.getBoundingClientRect();
      const targetW = Math.round(rect.width * dpr);
      const targetH = Math.round(rect.height * dpr);
      if (targetW > 0 && targetH > 0 && (canvas.width !== targetW || canvas.height !== targetH)) {
        canvas.width = targetW;
        canvas.height = targetH;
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

  // Slow-mo loop + interactive drag/scroll scrubbing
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
      const dt = Math.min(64, ts - lastTsRef.current);
      lastTsRef.current = ts;

      const isScrubbing = Boolean(isScrubbingRef?.current);
      const scrubVal = scrubOffsetRef?.current ?? 0;

      if (isScrubbing) {
        // Apply live pointer drag delta directly to elapsed timeline for instant 3D scrub feel
        const deltaScrub = scrubVal - lastScrubValRef.current;
        lastScrubValRef.current = scrubVal;
        const shifted = elapsedRef.current + deltaScrub * PLAY_MS;
        elapsedRef.current = Math.max(0, Math.min(PLAY_MS - 1, shifted));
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
          // Linear 1:1 scrub feel while dragging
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
        canvas.style.opacity = '1';
        const frameIdx = Math.min(totalFrames - 1, Math.floor(eased * 0.999 * totalFrames));
        currentFrameRef.current = frameIdx;
        if (frameIdx !== lastFrameRef.current) drawFrame(frameIdx);
      } else if (t <= PLAY_MS + HOLD_MS) {
        canvas.style.opacity = '1';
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
        decoding="async"
        className="w-full h-full object-cover object-center sm:translate-x-[6%] lg:translate-x-[8%] scale-[1.08] pointer-events-none"
      />
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none transition-opacity duration-200"
      />
    </>
  );
};
