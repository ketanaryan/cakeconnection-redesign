import { useEffect, useRef, useState, type RefObject } from 'react';

/**
 * Shared engine for scroll-scrubbed image-sequence stories (Apple-style pinned canvas).
 *
 * - Reads `<framesPath>/manifest.json` (written by scripts/extract-exploded-frames.mjs), so the
 *   frame count is never hardcoded.
 * - Loads opening frames first, then coarse-to-fine so any scroll position has a near frame.
 * - Lerp-smoothed scroll progress, rAF loop only while the section is near the viewport.
 * - DPR-aware canvas; if the frame doesn't cover the stage, the clean studio edges of frame 0
 *   are extended and faded into the backdrop so no box edge is ever visible.
 * - Overlays are driven by `onUpdate` via direct DOM writes (zero React re-renders per frame).
 */

export interface FrameGeometry {
  cssW: number;
  cssH: number;
  scale: number;
  offX: number;
  offY: number;
  frameW: number;
  frameH: number;
  isWide: boolean;
}

export interface LayoutInput {
  cssW: number;
  cssH: number;
  frameW: number;
  frameH: number;
  isWide: boolean;
  /** Smoothed scroll progress 0..1 */
  p: number;
  /** Current frame as a 0..1 fraction of the sequence */
  frameFrac: number;
}

export interface ScrollFramesOptions {
  sectionRef: RefObject<HTMLElement | null>;
  stageRef: RefObject<HTMLDivElement | null>;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  framesPath: string;
  /** Scroll progress (0..1) → frame fraction (0..1). */
  progressToFrame: (p: number) => number;
  /** Where to place the frame. Called every tick, so it may animate. */
  layout: (input: LayoutInput) => { scale: number; offX: number; offY: number };
  /** Drive overlays. Called every tick while the section is near the viewport. */
  onUpdate?: (p: number, frameIdx: number, frameFrac: number, geo: FrameGeometry) => void;
  /** Frames that must be decoded before the canvas is shown. */
  readyFrames?: number;
  /** Start downloading immediately (first section) instead of when approaching. */
  eager?: boolean;
  wideBreakpoint?: number;
  /** Backdrop colour until frame 1 has been sampled. */
  initialBg?: string;
}

export type ScrollFramesStatus = 'loading' | 'ready' | 'missing';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

function loadOrder(count: number, first: number): number[] {
  const order: number[] = [];
  const seen = new Set<number>();
  const push = (i: number) => {
    if (i >= 0 && i < count && !seen.has(i)) {
      seen.add(i);
      order.push(i);
    }
  };
  for (let i = 0; i < Math.min(first, count); i++) push(i);
  for (const stride of [16, 8, 4, 2, 1]) for (let i = 0; i < count; i += stride) push(i);
  return order;
}

export function useScrollFrames(opts: ScrollFramesOptions) {
  const [status, setStatus] = useState<ScrollFramesStatus>('loading');
  const [loadPct, setLoadPct] = useState(0);
  const [bg, setBg] = useState(opts.initialBg ?? '#ECE0C9');

  // Latest callbacks without re-running the engine.
  const cb = useRef(opts);
  cb.current = opts;

  const { framesPath, eager = false, readyFrames = 25, wideBreakpoint = 1100 } = opts;

  useEffect(() => {
    const section = cb.current.sectionRef.current;
    const stage = cb.current.stageRef.current;
    const canvas = cb.current.canvasRef.current;
    if (!section || !stage || !canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });

    let disposed = false;
    let frames: (HTMLImageElement | null)[] = [];
    let total = 0;
    let fw = 1280;
    let fh = 720;
    let bgColor = cb.current.initialBg ?? '#ECE0C9';
    let ready = false;
    let edges: Record<'top' | 'bottom' | 'left' | 'right', HTMLCanvasElement> | null = null;
    const maskCanvas = document.createElement('canvas');

    let cssW = 0;
    let cssH = 0;
    let isWide = false;
    let geo: FrameGeometry = { cssW: 0, cssH: 0, scale: 1, offX: 0, offY: 0, frameW: fw, frameH: fh, isWide };

    let targetP = 0;
    let smoothP = 0;
    let lastTs: number | null = null;
    let raf: number | null = null;
    let inView = false;
    let drawnKey = '';
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const resize = () => {
      cssW = stage.clientWidth;
      cssH = stage.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      isWide = cssW >= wideBreakpoint;
      drawnKey = '';
    };

    const nearestLoaded = (idx: number) => {
      if (frames[idx]) return frames[idx];
      for (let d = 1; d < total; d++) {
        if (frames[idx - d]) return frames[idx - d];
        if (frames[idx + d]) return frames[idx + d];
      }
      return null;
    };

    const draw = (frameIdx: number) => {
      if (!ctx || !ready || cssW === 0) return;
      const img = nearestLoaded(frameIdx);
      if (!img) return;
      const { scale, offX, offY } = geo;
      const dpr = canvas.width / cssW;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingQuality = 'high';
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, cssW, cssH);
      const dw = fw * scale;
      const dh = fh * scale;
      ctx.drawImage(img, offX, offY, dw, dh);

      if (edges && (offX > 0.5 || offY > 0.5 || offX + dw < cssW - 0.5 || offY + dh < cssH - 0.5)) {
        // Wider blend on bigger frames so anything crossing the edge (e.g. a pour) dissolves softly.
        const BAND = Math.max(18, Math.min(72, dh * 0.1));
        // Dissolve the frame's own border into the extended wall with a true gradient alpha mask
        // (offscreen canvas + destination-in), so there are no steps or stripes.
        const blend = (strip: HTMLCanvasElement, horizontal: boolean, at: number, dir: 1 | -1) => {
          const dprB = canvas.width / cssW;
          const bx = horizontal ? offX : dir === 1 ? at : at - BAND;
          const by = horizontal ? (dir === 1 ? at : at - BAND) : offY;
          const bw = horizontal ? dw : BAND;
          const bh = horizontal ? BAND : dh;
          const pw = Math.max(1, Math.round(bw * dprB));
          const ph = Math.max(1, Math.round(bh * dprB));
          if (maskCanvas.width !== pw || maskCanvas.height !== ph) {
            maskCanvas.width = pw;
            maskCanvas.height = ph;
          }
          const m = maskCanvas.getContext('2d');
          if (!m) return;
          m.globalCompositeOperation = 'source-over';
          m.clearRect(0, 0, pw, ph);
          // Source rect of this band inside the frame image.
          const sx = (bx - offX) / scale;
          const sy = (by - offY) / scale;
          m.drawImage(img, sx, sy, bw / scale, bh / scale, 0, 0, pw, ph);
          m.globalCompositeOperation = 'destination-in';
          const g = horizontal
            ? m.createLinearGradient(0, dir === 1 ? 0 : ph, 0, dir === 1 ? ph : 0)
            : m.createLinearGradient(dir === 1 ? 0 : pw, 0, dir === 1 ? pw : 0, 0);
          g.addColorStop(0, 'rgba(0,0,0,0)');
          g.addColorStop(1, 'rgba(0,0,0,1)');
          m.fillStyle = g;
          m.fillRect(0, 0, pw, ph);
          ctx.drawImage(strip, bx, by, bw, bh);
          ctx.drawImage(maskCanvas, bx, by, bw, bh);
        };
        const fade = (x0: number, y0: number, x1: number, y1: number, rx: number, ry: number, rw: number, rh: number) => {
          const g = ctx.createLinearGradient(x0, y0, x1, y1);
          g.addColorStop(0, `${bgColor}00`);
          g.addColorStop(1, bgColor);
          ctx.fillStyle = g;
          ctx.fillRect(rx, ry, rw, rh);
        };
        const W = cssW;
        const H = cssH;
        const right = offX + dw;
        const bottomY = offY + dh;
        // 1) Extend the wall: edges, then corners from the matching strip end pixels (no flat patches).
        if (offY > 0) {
          ctx.drawImage(edges.top, offX, 0, dw, offY + 1);
          if (offX > 0) ctx.drawImage(edges.top, 0, 0, 1, 1, 0, 0, offX + 1, offY + 1);
          if (right < W) ctx.drawImage(edges.top, 47, 0, 1, 1, right - 1, 0, W - right + 1, offY + 1);
        }
        if (bottomY < H) {
          ctx.drawImage(edges.bottom, offX, bottomY - 1, dw, H - bottomY + 1);
          if (offX > 0) ctx.drawImage(edges.bottom, 0, 0, 1, 1, 0, bottomY - 1, offX + 1, H - bottomY + 1);
          if (right < W) ctx.drawImage(edges.bottom, 47, 0, 1, 1, right - 1, bottomY - 1, W - right + 1, H - bottomY + 1);
        }
        if (offX > 0) ctx.drawImage(edges.left, 0, offY, offX + 1, dh);
        if (right < W) ctx.drawImage(edges.right, right - 1, offY, W - right + 1, dh);
        // 2) Dissolve the frame border into that wall.
        if (offY > 0) blend(edges.top, true, offY, 1);
        if (bottomY < H) blend(edges.bottom, true, bottomY, -1);
        if (offX > 0) blend(edges.left, false, offX, 1);
        if (right < W) blend(edges.right, false, right, -1);
        // 3) Fade the wall into the page colour, across the full width/height (corners included).
        if (offY > 0) fade(0, offY, 0, offY - Math.min(offY, H * 0.2), 0, 0, W, offY + 1);
        if (bottomY < H) fade(0, bottomY, 0, bottomY + Math.min(H - bottomY, H * 0.2), 0, bottomY - 1, W, H - bottomY + 1);
        if (offX > 0) fade(offX, 0, offX - Math.min(offX, W * 0.14), 0, 0, 0, offX + 1, H);
        if (right < W) fade(right, 0, right + Math.min(W - right, W * 0.14), 0, right - 1, 0, W - right + 1, H);
      }
    };

    const readProgress = () => {
      const rect = section.getBoundingClientRect();
      const span = rect.height - window.innerHeight;
      targetP = span > 0 ? clamp01(-rect.top / span) : 0;
    };

    const tick = (ts: number) => {
      raf = null;
      readProgress();
      const dt = lastTs === null ? 16.7 : Math.min(64, ts - lastTs);
      lastTs = ts;
      const k = reduceMotion ? 1 : 1 - Math.pow(1 - 0.14, dt / 16.7);
      smoothP += (targetP - smoothP) * k;
      if (Math.abs(targetP - smoothP) < 0.0002) smoothP = targetP;

      const frac = clamp01(cb.current.progressToFrame(smoothP));
      const frameIdx = total > 0 ? Math.max(0, Math.min(total - 1, Math.round(frac * (total - 1)))) : 0;

      if (cssW > 0) {
        const l = cb.current.layout({ cssW, cssH, frameW: fw, frameH: fh, isWide, p: smoothP, frameFrac: frac });
        geo = { cssW, cssH, scale: l.scale, offX: l.offX, offY: l.offY, frameW: fw, frameH: fh, isWide };
        const key = `${frameIdx}|${frames[frameIdx] ? 1 : 0}|${l.scale.toFixed(4)}|${l.offX.toFixed(1)}|${l.offY.toFixed(1)}`;
        if (key !== drawnKey) {
          draw(frameIdx);
          if (ready) drawnKey = key;
        }
        cb.current.onUpdate?.(smoothP, frameIdx, frac, geo);
      }

      if (inView || smoothP !== targetP) raf = requestAnimationFrame(tick);
      else lastTs = null;
    };
    const kick = () => {
      if (raf === null) raf = requestAnimationFrame(tick);
    };

    const sampleBackdrop = (img: HTMLImageElement) => {
      try {
        const c = document.createElement('canvas');
        c.width = 64;
        c.height = 36;
        const cx = c.getContext('2d', { willReadFrequently: true });
        if (!cx) return;
        cx.drawImage(img, 0, 0, 64, 36);
        let r = 0, g = 0, b = 0, n = 0;
        for (const [x, y, w, h] of [[0, 4, 4, 28], [60, 4, 4, 28], [16, 0, 32, 2]] as const) {
          const d = cx.getImageData(x, y, w, h).data;
          for (let i = 0; i < d.length; i += 4) {
            r += d[i];
            g += d[i + 1];
            b += d[i + 2];
            n++;
          }
        }
        const hex = (v: number) => Math.round(v / n).toString(16).padStart(2, '0');
        bgColor = `#${hex(r)}${hex(g)}${hex(b)}`;
        setBg(bgColor);
        const strip = (w: number, h: number, sx: number, sy: number, sw: number, sh: number) => {
          const c2 = document.createElement('canvas');
          c2.width = w;
          c2.height = h;
          c2.getContext('2d')?.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
          return c2;
        };
        const W = img.naturalWidth;
        const H = img.naturalHeight;
        edges = {
          // Sampled a few px inside the border so stray letterbox rows/columns are never stretched.
          top: strip(48, 1, 0, 4, W, 6),
          bottom: strip(48, 1, 0, H - 10, W, 6),
          left: strip(1, 27, 4, 0, 6, H),
          right: strip(1, 27, W - 10, 0, 6, H),
        };
        drawnKey = '';
      } catch {
        /* keep defaults */
      }
    };

    const start = async () => {
      let manifest: { frameCount: number; width: number; height: number; version?: string } | null = null;
      try {
        const res = await fetch(`${framesPath}/manifest.json`, { cache: 'no-cache' });
        if (res.ok) manifest = await res.json();
      } catch {
        manifest = null;
      }
      if (disposed) return;
      if (!manifest || !manifest.frameCount) {
        console.warn(
          `[scroll story] No frames found at ${framesPath}/. Generate them with \`npm run frames\` ` +
            '(or `npm run frames:cheesecake`); requires ffmpeg.'
        );
        setStatus('missing');
        return;
      }
      total = manifest.frameCount;
      // Cache-bust with the manifest version so regenerated frames are never served stale.
      const version = manifest.version ? `?v=${manifest.version}` : '';
      fw = manifest.width;
      fh = manifest.height;
      frames = Array(total).fill(null);
      resize();

      const order = loadOrder(total, readyFrames);
      const readyTarget = Math.min(readyFrames, total);
      let loaded = 0;
      let cursor = 0;

      const loadOne = (idx: number) =>
        new Promise<void>((resolve) => {
          const img = new Image();
          img.decoding = 'async';
          img.src = `${framesPath}/frame_${String(idx + 1).padStart(4, '0')}.webp${version}`;
          const done = () => {
            if (disposed) return resolve();
            frames[idx] = img;
            loaded++;
            if (idx === 0) sampleBackdrop(img);
            if (!ready) {
              let contiguous = 0;
              while (contiguous < readyTarget && frames[contiguous]) contiguous++;
              setLoadPct(Math.round((contiguous / readyTarget) * 100));
              if (contiguous >= readyTarget) {
                ready = true;
                setStatus('ready');
                drawnKey = '';
                kick();
              }
            } else {
              drawnKey = '';
              kick();
            }
            resolve();
          };
          img.onload = () => (img.decode ? img.decode().then(done, done) : done());
          img.onerror = () => resolve();
        });

      await Promise.all(
        Array.from({ length: 6 }, async () => {
          while (cursor < order.length && !disposed) await loadOne(order[cursor++]);
        })
      );
      if (!disposed && loaded === 0) setStatus('missing');
    };

    // Downloads begin when approaching the section (or once the page has settled), unless eager.
    let started = false;
    const begin = () => {
      if (started || disposed) return;
      started = true;
      loadIo.disconnect();
      start();
    };
    const loadIo = new IntersectionObserver(([e]) => e.isIntersecting && begin(), { rootMargin: '60% 0px' });
    loadIo.observe(section);
    const idleTimer = window.setTimeout(begin, eager ? 0 : 3500);

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView) kick();
      },
      { rootMargin: '200px 0px' }
    );
    io.observe(section);

    const onScroll = () => kick();
    const ro = new ResizeObserver(() => {
      resize();
      kick();
    });
    ro.observe(stage);
    window.addEventListener('scroll', onScroll, { passive: true });
    resize();
    kick();

    return () => {
      disposed = true;
      io.disconnect();
      loadIo.disconnect();
      ro.disconnect();
      clearTimeout(idleTimer);
      window.removeEventListener('scroll', onScroll);
      if (raf !== null) cancelAnimationFrame(raf);
      frames = [];
    };
  }, [framesPath, eager, readyFrames, wideBreakpoint]);

  return { status, loadPct, bg };
}
