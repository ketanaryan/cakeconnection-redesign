import React, { useEffect, useRef } from 'react';

export interface HeroSequenceConfig {
  /** Folder under /public holding sheet_1.webp … sheet_N.webp */
  path: string;
  sheetCount: number;
  /** Real frame count (last sheet may be partially filled). Defaults to sheetCount * cols * rows. */
  frameCount?: number;
  cols?: number;
  rows?: number;
  frameWidth: number;
  frameHeight: number;
  /** Duration of one forward play-through in ms. */
  playMs?: number;
  /** 'cinematic' = slow build then glide (cake layers); 'smooth' = gentle ease-in-out. */
  easing?: 'cinematic' | 'smooth';
  /**
   * Horizontal focal point (0 = left, 0.5 = centre, 1 = right) used when a narrow/portrait
   * screen has to crop the frame. Same semantics as CSS object-position X.
   */
  focusX?: number;
}

interface HeroSpriteCanvasProps {
  sequence: HeroSequenceConfig;
  posterSrc: string;
  posterAlt: string;
  bgHex: string;
  isPaused: boolean;
  isActive: boolean;
  onCycleComplete?: () => void;
  scrubOffsetRef?: React.MutableRefObject<number>;
  isScrubbingRef?: React.MutableRefObject<boolean>;
  /** Shared framing classes so poster and canvas line up pixel-for-pixel. */
  mediaClassName?: string;
}

/* -------------------------------------------------------------------------- */
/*  Frame store (module-level, shared across slide remounts)                  */
/* -------------------------------------------------------------------------- */

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Frame {
  src: CanvasImageSource;
  sx: number;
  sy: number;
  sw: number;
  sh: number;
  /** Region of the original frame (in frame px) this image covers. */
  crop: Rect;
  bitmap?: ImageBitmap;
}

interface Store {
  frames: (Frame | null)[];
  crop: Rect;
  bitmapW: number;
  generation: number;
  users: number;
  releaseTimer: number | null;
  listeners: Set<(idx: number) => void>;
  /** Number of frames decoded contiguously from frame 0 (playback buffer). */
  contiguous: number;
  building: boolean;
}

const STORES = new Map<string, Store>();
const RELEASE_DELAY_MS = 1800;

const frameCountOf = (s: HeroSequenceConfig) =>
  s.frameCount ?? s.sheetCount * (s.cols ?? 3) * (s.rows ?? 3);

const sheetUrl = (s: HeroSequenceConfig, i: number) => `${s.path}/sheet_${i + 1}.webp`;

const supportsBitmapCrop = typeof window !== 'undefined' && typeof window.createImageBitmap === 'function';

/** Warm the HTTP cache for a sequence without decoding it (cheap; used for the next slide). */
const PREFETCHED = new Set<string>();
export function prefetchHeroSequence(seq: HeroSequenceConfig) {
  if (typeof document === 'undefined' || PREFETCHED.has(seq.path)) return;
  PREFETCHED.add(seq.path);
  for (let i = 0; i < seq.sheetCount; i++) {
    const link = document.createElement('link');
    link.rel = 'prefetch';
    link.as = 'image';
    link.href = sheetUrl(seq, i);
    document.head.appendChild(link);
  }
}

function releaseStore(path: string) {
  const store = STORES.get(path);
  if (!store) return;
  store.generation++;
  store.frames.forEach((f) => f?.bitmap?.close());
  STORES.delete(path);
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => (img.decode ? img.decode().then(() => resolve(img), () => resolve(img)) : resolve(img));
    img.onerror = reject;
    img.src = url;
  });
}

/**
 * Decode a sequence into per-frame bitmaps that contain only the visible (cover-cropped) region,
 * scaled to what the screen actually needs. Memory scales with visible pixels, not source pixels.
 */
async function buildStore(seq: HeroSequenceConfig, store: Store) {
  store.building = true;
  const gen = store.generation;
  try {
    await buildFrames(seq, store, gen);
  } finally {
    if (store.generation === gen) store.building = false;
  }
}

async function buildFrames(seq: HeroSequenceConfig, store: Store, gen: number) {
  const cols = seq.cols ?? 3;
  const rows = seq.rows ?? 3;
  const perSheet = cols * rows;
  const total = frameCountOf(seq);
  const { crop, bitmapW } = store;
  const bitmapH = Math.round((bitmapW / crop.w) * crop.h);

  const publish = (idx: number, frame: Frame) => {
    if (store.generation !== gen) {
      frame.bitmap?.close();
      return;
    }
    const prev = store.frames[idx];
    store.frames[idx] = frame;
    if (prev?.bitmap && prev.bitmap !== frame.bitmap) prev.bitmap.close();
    while (store.contiguous < store.frames.length && store.frames[store.contiguous]) store.contiguous++;
    store.listeners.forEach((fn) => fn(idx));
  };

  const processSheet = async (s: number) => {
    const url = sheetUrl(seq, s);
    const count = Math.min(perSheet, total - s * perSheet);
    if (count <= 0 || store.generation !== gen) return;
    // Already decoded at the current framing (e.g. resuming after a pause): skip the sheet.
    let done = true;
    for (let k = 0; k < count; k++) {
      if (store.frames[s * perSheet + k]?.crop !== crop) {
        done = false;
        break;
      }
    }
    if (done) return;

    // Fast path: decode the whole sheet ONCE off the main thread, then cut cheap per-frame crops.
    // (Cropping directly from an <img> makes Chrome re-decode the full sheet per frame: ~80x slower.)
    let sheetBitmap: ImageBitmap | null = null;
    if (supportsBitmapCrop) {
      try {
        const blob = await fetch(url).then((r) => {
          if (!r.ok) throw new Error(String(r.status));
          return r.blob();
        });
        if (store.generation !== gen) return;
        sheetBitmap = await createImageBitmap(blob);
      } catch {
        sheetBitmap = null;
      }
    }
    if (store.generation !== gen) {
      sheetBitmap?.close();
      return;
    }

    if (sheetBitmap) {
      const sb = sheetBitmap;
      const opts: ImageBitmapOptions =
        bitmapW < crop.w ? { resizeWidth: bitmapW, resizeHeight: bitmapH, resizeQuality: 'high' } : {};
      await Promise.all(
        Array.from({ length: count }, (_, k) => {
          const idx = s * perSheet + k;
          const fx = (k % cols) * seq.frameWidth + crop.x;
          const fy = Math.floor(k / cols) * seq.frameHeight + crop.y;
          return createImageBitmap(sb, fx, fy, crop.w, crop.h, opts)
            .then((bmp) => publish(idx, { src: bmp, sx: 0, sy: 0, sw: bmp.width, sh: bmp.height, crop, bitmap: bmp }))
            .catch(() => undefined);
        })
      );
      sb.close();
      return;
    }

    // Fallback (very old browsers): draw straight from the decoded <img> sheet.
    try {
      const sheet = await loadImage(url);
      if (store.generation !== gen) return;
      for (let k = 0; k < count; k++) {
        const fx = (k % cols) * seq.frameWidth + crop.x;
        const fy = Math.floor(k / cols) * seq.frameHeight + crop.y;
        publish(s * perSheet + k, { src: sheet, sx: fx, sy: fy, sw: crop.w, sh: crop.h, crop });
      }
    } catch {
      /* skip missing sheet */
    }
  };

  // Sheets are claimed in order (opening frames first) and decoded by a few parallel workers,
  // so multi-core devices fill the playback buffer several times faster.
  const cores = navigator.hardwareConcurrency || 4;
  const workers = Math.max(1, Math.min(3, Math.floor(cores / 2)));
  let next = 0;
  await Promise.all(
    Array.from({ length: workers }, async () => {
      while (next < seq.sheetCount && store.generation === gen) {
        await processSheet(next++);
      }
    })
  );
}

/** Visible region of a cover-fitted frame inside a box of the given aspect (object-position: focusX 50%). */
function coverCrop(fw: number, fh: number, boxAspect: number, focusX = 0.5): Rect {
  const frameAspect = fw / fh;
  if (boxAspect >= frameAspect) {
    const h = Math.min(fh, Math.ceil(fw / boxAspect) + 2);
    return { x: 0, y: Math.floor((fh - h) / 2), w: fw, h };
  }
  const w = Math.min(fw, Math.ceil(fh * boxAspect) + 2);
  return { x: Math.floor((fw - w) * focusX), y: 0, w, h: fh };
}

function targetBitmapWidth(crop: Rect, cssWidth: number) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const lowMem = ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8) <= 2;
  const want = Math.ceil(cssWidth * dpr * (lowMem ? 0.7 : 1));
  return Math.max(64, Math.min(crop.w, want));
}

const easeCinematic = (raw: number) => {
  if (raw < 0.34) {
    const u = raw / 0.34;
    return (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2) * 0.45;
  }
  const u = (raw - 0.34) / 0.66;
  return 0.45 + (1 - Math.pow(1 - u, 1.45)) * 0.55;
};
const easeSmooth = (raw: number) => 0.5 - Math.cos(Math.PI * raw) / 2;

/* -------------------------------------------------------------------------- */

/**
 * Image-sequence hero stage: plays a video-derived frame sequence on a canvas with
 * sub-frame crossfade blending (silky motion at any speed), drag-to-scrub, viewport-sized
 * decoding, reduced-motion support and zero React re-renders during playback.
 */
export const HeroSpriteCanvas: React.FC<HeroSpriteCanvasProps> = ({
  sequence,
  posterSrc,
  posterAlt,
  bgHex,
  isPaused,
  isActive,
  onCycleComplete,
  scrubOffsetRef,
  isScrubbingRef,
  mediaClassName = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  const posRef = useRef(0); // current fractional frame position
  const drawnKeyRef = useRef('');
  const hasDrawnRef = useRef(false);
  const elapsedRef = useRef(0);
  const lastTsRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const visibleRef = useRef(true);
  const completedOnceRef = useRef(false);
  const lastScrubValRef = useRef(0);
  const onCycleCompleteRef = useRef(onCycleComplete);
  const isPausedRef = useRef(isPaused);
  onCycleCompleteRef.current = onCycleComplete;
  isPausedRef.current = isPaused;

  const total = frameCountOf(sequence);
  const PLAY_MS = sequence.playMs ?? 12500;
  const HOLD_MS = 1500;
  const FADE_MS = 700;
  const CYCLE_MS = PLAY_MS + HOLD_MS + FADE_MS;
  const ease = sequence.easing === 'smooth' ? easeSmooth : easeCinematic;
  const focusX = sequence.focusX ?? 0.5;

  const getStore = () => STORES.get(sequence.path);

  /** Nearest decoded frame at or before idx (keeps playback moving while later sheets stream in). */
  const frameAt = (store: Store, idx: number): Frame | null => {
    for (let i = idx; i >= 0; i--) {
      const f = store.frames[i];
      if (f) return f;
    }
    return null;
  };

  const paint = (ctx: CanvasRenderingContext2D, f: Frame, alpha: number) => {
    const canvas = ctx.canvas;
    const cw = canvas.width;
    const ch = canvas.height;
    const s = Math.max(cw / sequence.frameWidth, ch / sequence.frameHeight);
    const ox = (cw - sequence.frameWidth * s) * focusX;
    const oy = (ch - sequence.frameHeight * s) / 2;
    ctx.globalAlpha = alpha;
    ctx.drawImage(f.src, f.sx, f.sy, f.sw, f.sh, ox + f.crop.x * s, oy + f.crop.y * s, f.crop.w * s, f.crop.h * s);
  };

  const draw = (pos: number, force = false) => {
    const canvas = canvasRef.current;
    const store = getStore();
    if (!canvas || !store || canvas.width === 0) return;

    const clamped = Math.max(0, Math.min(total - 1, pos));
    const i0 = Math.floor(clamped);
    const i1 = Math.min(total - 1, i0 + 1);
    // Shaped crossfade: hold each frame crisp for most of its slot and dissolve only in the
    // middle 50%, so motion stays fluid without double-image ghosting on fast moves.
    const raw = clamped - i0;
    const lin = Math.max(0, Math.min(1, (raw - 0.25) / 0.5));
    const t = lin * lin * (3 - 2 * lin);
    const a = frameAt(store, i0);
    if (!a) return;
    const b = t > 0.02 && store.frames[i1] ? store.frames[i1] : null;

    const key = `${i0}|${b ? Math.round(t * 32) : 0}|${a === store.frames[i0] ? 1 : 0}`;
    if (!force && key === drawnKeyRef.current) return;
    drawnKeyRef.current = key;

    if (!ctxRef.current) {
      ctxRef.current = canvas.getContext('2d', { alpha: false });
      if (ctxRef.current) ctxRef.current.imageSmoothingQuality = 'high';
    }
    const ctx = ctxRef.current;
    if (!ctx) return;

    ctx.globalAlpha = 1;
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    paint(ctx, a, 1);
    if (b) paint(ctx, b, t);
    ctx.globalAlpha = 1;

    if (!hasDrawnRef.current) {
      hasDrawnRef.current = true;
      canvas.style.opacity = '1';
    }
  };

  // Size the canvas to the visible box and (re)build viewport-sized frames when needed.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let rebuildTimer: number | null = null;

    let store = STORES.get(sequence.path);
    if (store) {
      store.users++;
      if (store.releaseTimer !== null) {
        clearTimeout(store.releaseTimer);
        store.releaseTimer = null;
      }
    }

    const onFrame = (idx: number) => {
      const cur = Math.floor(posRef.current);
      if (idx <= cur + 1) draw(posRef.current, true);
    };

    const ensureStore = () => {
      const w = canvas.offsetWidth;
      const h = canvas.offsetHeight;
      if (w === 0 || h === 0) return;
      const crop = coverCrop(sequence.frameWidth, sequence.frameHeight, w / h, focusX);
      const bitmapW = targetBitmapWidth(crop, w);

      // Backing store: no bigger than the source detail we actually have.
      const scale = Math.min(1, bitmapW / (w * Math.min(window.devicePixelRatio || 1, 2)));
      const dprEff = Math.min(window.devicePixelRatio || 1, 2) * scale;
      const cw = Math.max(1, Math.round(w * dprEff));
      const ch = Math.max(1, Math.round(h * dprEff));
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
        ctxRef.current = null;
        drawnKeyRef.current = '';
      }

      store = STORES.get(sequence.path);
      const needsRebuild =
        !store ||
        crop.x < store.crop.x - 1 ||
        crop.y < store.crop.y - 1 ||
        crop.x + crop.w > store.crop.x + store.crop.w + 2 ||
        crop.y + crop.h > store.crop.y + store.crop.h + 2 ||
        bitmapW > store.bitmapW * 1.25;

      if (!store) {
        store = {
          frames: Array(total).fill(null),
          crop,
          bitmapW,
          generation: 0,
          users: 1,
          releaseTimer: null,
          listeners: new Set(),
          contiguous: 0,
          building: false,
        };
        STORES.set(sequence.path, store);
        store.listeners.add(onFrame);
        buildStore(sequence, store);
      } else {
        store.listeners.add(onFrame);
        if (needsRebuild) {
          // Keep showing current frames; swap in sharper/wider ones once ready.
          store.generation++;
          store.crop = crop;
          store.bitmapW = bitmapW;
          buildStore(sequence, store);
        } else if (!store.building && store.contiguous < total) {
          // Decoding was paused when this slide was hidden: resume where it left off.
          store.generation++;
          buildStore(sequence, store);
        }
      }
      draw(posRef.current, true);
    };

    ensureStore();

    const ro = new ResizeObserver(() => {
      if (rebuildTimer !== null) clearTimeout(rebuildTimer);
      rebuildTimer = window.setTimeout(ensureStore, 250);
    });
    ro.observe(canvas);

    return () => {
      ro.disconnect();
      if (rebuildTimer !== null) clearTimeout(rebuildTimer);
      const s = STORES.get(sequence.path);
      if (!s) return;
      s.listeners.delete(onFrame);
      s.users = Math.max(0, s.users - 1);
      if (s.users === 0) {
        // Stop decoding immediately so the incoming slide gets the CPU; keep finished frames briefly.
        s.generation++;
        s.building = false;
        s.releaseTimer = window.setTimeout(() => {
          const cur = STORES.get(sequence.path);
          if (cur && cur.users === 0) releaseStore(sequence.path);
        }, RELEASE_DELAY_MS);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sequence.path]);

  // Reset the timeline whenever this slide becomes active.
  useEffect(() => {
    if (!isActive) return;
    elapsedRef.current = 0;
    lastTsRef.current = null;
    completedOnceRef.current = false;
    lastScrubValRef.current = scrubOffsetRef?.current ?? 0;
    posRef.current = 0;
    draw(0, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isActive]);

  // Playback loop: eased auto-play, hold, soft loop fade, and direct drag-scrub.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !isActive) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const obs = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    obs.observe(canvas);

    const tick = (ts: number) => {
      rafRef.current = requestAnimationFrame(tick);
      if (!visibleRef.current) {
        lastTsRef.current = null;
        return;
      }
      if (lastTsRef.current === null) lastTsRef.current = ts;
      const dt = Math.min(50, ts - lastTsRef.current);
      lastTsRef.current = ts;

      const isScrubbing = Boolean(isScrubbingRef?.current);
      const scrubVal = scrubOffsetRef?.current ?? 0;

      if (isScrubbing) {
        const delta = scrubVal - lastScrubValRef.current;
        lastScrubValRef.current = scrubVal;
        elapsedRef.current = Math.max(0, Math.min(PLAY_MS - 1, elapsedRef.current + delta * PLAY_MS));
        const pos = (elapsedRef.current / PLAY_MS) * (total - 1);
        // Light smoothing so fast drags still glide between frames.
        posRef.current += (pos - posRef.current) * 0.55;
        canvas.style.opacity = '1';
        draw(posRef.current);
        return;
      }

      lastScrubValRef.current = scrubVal;
      elapsedRef.current += dt;
      if (elapsedRef.current >= CYCLE_MS) {
        elapsedRef.current %= CYCLE_MS;
        if (!isPausedRef.current && !completedOnceRef.current) {
          completedOnceRef.current = true;
          onCycleCompleteRef.current?.();
        }
      }

      // Buffering (like a video player): while the frames just ahead aren't decoded yet,
      // hold the clock on the current frame instead of skipping content. On first visits over
      // slow networks this simply extends the slide; the poster is frame 0, so it's seamless.
      const store = getStore();
      const ready = store ? store.contiguous : 0;
      if (ready < total && elapsedRef.current <= PLAY_MS) {
        const want = ease(Math.min(1, elapsedRef.current / PLAY_MS)) * (total - 1);
        if (Math.ceil(want) + 6 > ready - 1) {
          elapsedRef.current = Math.max(0, elapsedRef.current - dt);
        }
      }

      const t = elapsedRef.current;
      if (reduceMotion) {
        // Calm mode: rest on the finished hero frame (poster until it's decoded); slides still rotate.
        if (ready >= total) {
          posRef.current = total - 1;
          draw(posRef.current);
        }
        return;
      }

      if (t <= PLAY_MS) {
        if (hasDrawnRef.current && canvas.style.opacity !== '1') canvas.style.opacity = '1';
        posRef.current = ease(t / PLAY_MS) * (total - 1);
      } else if (t <= PLAY_MS + HOLD_MS) {
        posRef.current = total - 1;
      } else {
        const fadeT = (t - PLAY_MS - HOLD_MS) / FADE_MS;
        const opacity = fadeT < 0.5 ? 1 - fadeT * 1.6 : (fadeT - 0.5) * 1.6 + 0.2;
        canvas.style.opacity = String(Math.max(0.2, Math.min(1, opacity)));
        posRef.current = fadeT >= 0.5 ? 0 : total - 1;
      }
      draw(posRef.current);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      obs.disconnect();
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isActive, sequence.path, PLAY_MS, total]);

  return (
    <>
      <img
        src={posterSrc}
        alt={posterAlt}
        loading="eager"
        decoding="sync"
        fetchPriority={isActive ? 'high' : 'auto'}
        style={{ objectPosition: `${focusX * 100}% 50%` }}
        className={`w-full h-full object-cover pointer-events-none ${mediaClassName}`}
      />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{ opacity: 0 }}
        className={`absolute inset-0 w-full h-full pointer-events-none ${mediaClassName}`}
      />
    </>
  );
};
