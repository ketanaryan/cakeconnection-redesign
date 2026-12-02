import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';

/* -------------------------------------------------------------------------- */
/*  Content                                                                    */
/* -------------------------------------------------------------------------- */

interface LayerNote {
  title: string;
  note: string;
  /** Extra tasting spec revealed when the card is hovered / selected. */
  detail: string;
  side: 'left' | 'right';
}

const LAYERS: LayerNote[] = [
  {
    title: 'Belgian Dark Chocolate Ganache & Raspberry Crown',
    note: 'Glossy dark chocolate drip, fresh raspberries and a gold-leaf finish.',
    detail: '54% Callebaut cocoa · Silky set · Pairs with espresso',
    side: 'right',
  },
  {
    title: 'Single-Origin Cacao Sponge',
    note: 'Rich, moist dark cocoa crumb.',
    detail: 'Deep cocoa · Tender, syrup-soaked crumb',
    side: 'left',
  },
  {
    title: 'Mascarpone & Berry Infusion',
    note: 'Light, velvety berry-mascarpone mousse.',
    detail: 'Bright & tangy · Cloud-light texture',
    side: 'right',
  },
  {
    title: 'Madagascar Vanilla Bean Sponge',
    note: 'Soft, aromatic vanilla sponge.',
    detail: 'Real bean flecks · Buttery, fine crumb',
    side: 'left',
  },
  {
    title: 'Hazelnut Praline Crunch Base',
    note: 'Crisp roasted hazelnut praline above the stand.',
    detail: 'Roasted hazelnut · Caramelised snap',
    side: 'right',
  },
];

/* -------------------------------------------------------------------------- */
/*  Choreography (authored against the 240-frame source; rescaled to manifest)  */
/* -------------------------------------------------------------------------- */

const DESIGN_FRAMES = 240;

/** Scroll progress → source frame. The clip explodes (0–60), holds apart (60–156), re-assembles (156–228). */
const SCROLL_TO_FRAME: [number, number][] = [
  [0, 0],
  [0.12, 10],
  [0.3, 72],
  [0.76, 150],
  [0.9, 228],
  [1, 239],
];

/** Layer anchor Y (source px) measured from the clip at key frames; interpolated in between. */
const ANCHOR_KEYS: [number, number[]][] = [
  [0, [330, 385, 430, 474, 524]],
  [36, [272, 350, 440, 482, 528]],
  [60, [156, 295, 385, 452, 512]],
  [96, [140, 266, 358, 432, 500]],
  [156, [184, 285, 378, 448, 520]],
  [192, [282, 345, 425, 474, 530]],
  [228, [320, 380, 428, 472, 524]],
  [239, [320, 380, 428, 472, 524]],
];

const CAKE_CENTER_X = 638; // source px
const CAKE_CENTER_Y = 330;
const CAKE_LEFT_X = 418;
const CAKE_RIGHT_X = 860;
const CAKE_WIDTH = 470;

const INTRO_OUT: [number, number] = [0.09, 0.15];
const CALLOUT_START = 0.26;
const CALLOUT_STEP = 0.085;
const CALLOUT_IN = 0.05;
const CALLOUTS_OUT: [number, number] = [0.76, 0.8];
const CTA_IN: [number, number] = [0.86, 0.92];
const READY_FRAMES = 25;
const LOAD_CONCURRENCY = 6;

/* -------------------------------------------------------------------------- */

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const ramp = (v: number, a: number, b: number) => clamp01((v - a) / (b - a));
const smooth = (t: number) => t * t * (3 - 2 * t);

function piecewise(points: [number, number][], x: number) {
  if (x <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i++) {
    const [x1, y1] = points[i];
    const [x0, y0] = points[i - 1];
    if (x <= x1) return y0 + ((x - x0) / (x1 - x0)) * (y1 - y0);
  }
  return points[points.length - 1][1];
}

function anchorsAt(designFrame: number): number[] {
  for (let i = 1; i < ANCHOR_KEYS.length; i++) {
    const [f1, a1] = ANCHOR_KEYS[i];
    const [f0, a0] = ANCHOR_KEYS[i - 1];
    if (designFrame <= f1) {
      const t = (designFrame - f0) / (f1 - f0);
      return a0.map((v, k) => v + (a1[k] - v) * t);
    }
  }
  return ANCHOR_KEYS[ANCHOR_KEYS.length - 1][1];
}

/** Load order: opening frames first (instant start), then coarse-to-fine so any scroll position has a near frame. */
function loadOrder(count: number): number[] {
  const order: number[] = [];
  const seen = new Set<number>();
  const push = (i: number) => {
    if (i >= 0 && i < count && !seen.has(i)) {
      seen.add(i);
      order.push(i);
    }
  };
  for (let i = 0; i < Math.min(READY_FRAMES, count); i++) push(i);
  for (const stride of [16, 8, 4, 2, 1]) for (let i = 0; i < count; i += stride) push(i);
  return order;
}

interface Manifest {
  frameCount: number;
  width: number;
  height: number;
}

interface ExplodedCakeShowcaseProps {
  framesPath?: string;
  onCustomize?: () => void;
  onOrder?: () => void;
  /** Height (px) of a sticky site header overlapping the stage, so nothing hides under it. */
  topInset?: number;
  /** Page colour above / below the section; the stage fades into it so there's no hard seam. */
  pageColor?: string;
}

type Status = 'loading' | 'ready' | 'missing';

/* -------------------------------------------------------------------------- */

export const ExplodedCakeShowcase: React.FC<ExplodedCakeShowcaseProps> = ({
  framesPath = '/frames',
  onCustomize,
  onOrder,
  topInset = 0,
  pageColor,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);
  const hudRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const calloutRefs = useRef<(HTMLDivElement | null)[]>([]);
  const dotRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const mobileCardRef = useRef<HTMLDivElement>(null);

  const [status, setStatus] = useState<Status>('loading');
  const [loadPct, setLoadPct] = useState(0);
  const [activeLayer, setActiveLayer] = useState(-1);
  const [bg, setBg] = useState('#ECE0C9');
  const [hoverLayer, setHoverLayer] = useState<number | null>(null);
  const [pinnedLayer, setPinnedLayer] = useState<number | null>(null);
  const focusLayer = hoverLayer ?? pinnedLayer;

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!section || !stage || !canvas) return;

    let disposed = false;
    let frames: (HTMLImageElement | null)[] = [];
    let total = 0;
    let fw = 1280;
    let fh = 720;
    let bgColor = '#ECE0C9';
    let ready = false;
    let edges: { top: HTMLCanvasElement; bottom: HTMLCanvasElement; left: HTMLCanvasElement; right: HTMLCanvasElement } | null =
      null;

    const ctx = canvas.getContext('2d', { alpha: false });
    let cssW = 0;
    let cssH = 0;
    let scale = 1;
    let baseOffX = 0;
    let offX = 0;
    let offY = 0;
    let shiftX = 0;
    let isWide = false;

    let targetP = 0;
    let smoothP = 0;
    let lastTs: number | null = null;
    let raf: number | null = null;
    let inView = false;
    let drawnFrame = -1;
    let lastActive = -2;
    let lastPct = -1;
    let mouseX = 0;
    let mouseY = 0;
    let parX = 0;
    let parY = 0;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------------- layout ---------------- */
    const layout = () => {
      cssW = stage.clientWidth;
      cssH = stage.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      isWide = cssW >= 1100;
      // Fit the cake (not the whole frame): by height, but never wider than ~88% of a narrow screen.
      const usableH = Math.max(200, cssH - topInset);
      const byHeight = (usableH * (isWide ? 0.92 : 0.8)) / fh;
      const byWidth = (cssW * (isWide ? 0.5 : 0.86)) / CAKE_WIDTH;
      scale = Math.min(byHeight, byWidth);
      baseOffX = cssW / 2 - CAKE_CENTER_X * scale;
      offX = baseOffX + shiftX;
      offY = topInset + usableH * (isWide ? 0.5 : 0.45) - CAKE_CENTER_Y * scale;
      drawnFrame = -1;
    };

    /* ---------------- drawing ---------------- */
    const nearestLoaded = (idx: number) => {
      if (frames[idx]) return frames[idx];
      for (let d = 1; d < total; d++) {
        if (frames[idx - d]) return frames[idx - d];
        if (frames[idx + d]) return frames[idx + d];
      }
      return null;
    };

    const draw = (frameIdx: number) => {
      if (!ctx || !ready) return;
      const img = nearestLoaded(frameIdx);
      if (!img) return;
      const dpr = canvas.width / cssW;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, cssW, cssH);
      const dw = fw * scale;
      const dh = fh * scale;
      ctx.drawImage(img, offX, offY, dw, dh);

      // Seamless backdrop: extend the clean studio edges of frame 0 (the camera never moves) into any
      // uncovered margin, blend each frame's border into that extension, then fade to the page colour.
      if (edges) {
        const BAND = 18;
        const blend = (strip: HTMLCanvasElement, horizontal: boolean, at: number, dir: 1 | -1) => {
          const steps = 9;
          for (let k = 0; k < steps; k++) {
            ctx.globalAlpha = 1 - k / steps;
            const o = at + dir * k * (BAND / steps);
            if (horizontal) ctx.drawImage(strip, offX, dir === 1 ? o : o - BAND / steps, dw, BAND / steps + 0.5);
            else ctx.drawImage(strip, dir === 1 ? o : o - BAND / steps, offY, BAND / steps + 0.5, dh);
          }
          ctx.globalAlpha = 1;
        };
        const fade = (x0: number, y0: number, x1: number, y1: number, rx: number, ry: number, rw: number, rh: number) => {
          const g = ctx.createLinearGradient(x0, y0, x1, y1);
          g.addColorStop(0, `${bgColor}00`);
          g.addColorStop(1, bgColor);
          ctx.fillStyle = g;
          ctx.fillRect(rx, ry, rw, rh);
        };
        if (offY > 0) {
          ctx.drawImage(edges.top, offX, 0, dw, offY + 1);
          blend(edges.top, true, offY, 1);
          fade(0, offY, 0, offY - Math.min(offY, cssH * 0.2), offX, 0, dw, offY + 1);
        }
        if (offY + dh < cssH) {
          const y = offY + dh;
          ctx.drawImage(edges.bottom, offX, y - 1, dw, cssH - y + 1);
          blend(edges.bottom, true, y, -1);
          fade(0, y, 0, y + Math.min(cssH - y, cssH * 0.2), offX, y - 1, dw, cssH - y + 1);
        }
        const top = Math.max(0, offY);
        const bottom = Math.min(cssH, offY + dh);
        if (offX > 0) {
          ctx.drawImage(edges.left, 0, offY, offX + 1, dh);
          blend(edges.left, false, offX, 1);
          fade(offX, 0, offX - Math.min(offX, cssW * 0.14), 0, 0, top, offX + 1, bottom - top);
        }
        if (offX + dw < cssW) {
          const x = offX + dw;
          ctx.drawImage(edges.right, x - 1, offY, cssW - x + 1, dh);
          blend(edges.right, false, x, -1);
          fade(x, 0, x + Math.min(cssW - x, cssW * 0.14), 0, x - 1, top, cssW - x + 1, bottom - top);
        }
      }
      // Corners (outside both extents) are plain backdrop.
      ctx.fillStyle = bgColor;
      if (offY > 0 && offX > 0) ctx.fillRect(0, 0, offX, offY);
      if (offY > 0 && offX + dw < cssW) ctx.fillRect(offX + dw, 0, cssW - offX - dw, offY);
      if (offY + dh < cssH && offX > 0) ctx.fillRect(0, offY + dh, offX, cssH - offY - dh);
      if (offY + dh < cssH && offX + dw < cssW) ctx.fillRect(offX + dw, offY + dh, cssW - offX - dw, cssH - offY - dh);
    };

    /* ---------------- overlays (direct DOM, no re-renders) ---------------- */
    const updateOverlays = (p: number, frameIdx: number) => {
      const designFrame = (frameIdx / Math.max(1, total - 1)) * (DESIGN_FRAMES - 1);
      const ys = anchorsAt(designFrame);

      const intro = introRef.current;
      if (intro) {
        const o = 1 - smooth(ramp(p, INTRO_OUT[0], INTRO_OUT[1]));
        intro.style.opacity = String(o);
        intro.style.transform = `translate3d(0, ${(-24 * (1 - o)).toFixed(1)}px, 0)`;
        intro.style.visibility = o < 0.01 ? 'hidden' : 'visible';
        if (cueRef.current) cueRef.current.style.opacity = String(Math.max(0, o * 1.4 - 0.4));
      }

      const out = 1 - smooth(ramp(p, CALLOUTS_OUT[0], CALLOUTS_OUT[1]));
      let active = -1;
      LAYERS.forEach((layer, i) => {
        const start = CALLOUT_START + i * CALLOUT_STEP;
        const a = smooth(ramp(p, start, start + CALLOUT_IN)) * out;
        if (p >= start && out > 0.5) active = i;
        const y = offY + ys[i] * scale;

        const el = calloutRefs.current[i];
        if (el) {
          const x = offX + (layer.side === 'right' ? CAKE_RIGHT_X : CAKE_LEFT_X) * scale;
          el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
          el.style.opacity = a < 0.01 ? '0' : '1';
          el.style.visibility = a < 0.01 ? 'hidden' : 'visible';
          el.style.pointerEvents = a > 0.85 ? 'auto' : 'none';
          el.style.setProperty('--line', String(clamp01(a * 1.8)));
          el.style.setProperty('--card', String(clamp01(a * 1.8 - 0.8)));
        }
        const dot = dotRefs.current[i];
        if (dot) {
          const x = offX + (layer.side === 'right' ? CAKE_RIGHT_X - 30 : CAKE_LEFT_X + 30) * scale;
          dot.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
          dot.style.opacity = String(a);
        }
      });

      if (active !== lastActive) {
        lastActive = active;
        setActiveLayer(active);
      }
      const card = mobileCardRef.current;
      if (card) {
        const o = active >= 0 ? out : 0;
        card.style.opacity = String(o);
        card.style.transform = `translate3d(0, ${(16 * (1 - o)).toFixed(1)}px, 0)`;
        card.style.visibility = o < 0.01 ? 'hidden' : 'visible';
      }

      const cta = ctaRef.current;
      if (cta) {
        const o = smooth(ramp(p, CTA_IN[0], CTA_IN[1]));
        cta.style.opacity = String(o);
        cta.style.transform = `translate3d(0, ${(28 * (1 - o)).toFixed(1)}px, 0)`;
        cta.style.visibility = o < 0.01 ? 'hidden' : 'visible';
        cta.style.pointerEvents = o > 0.6 ? 'auto' : 'none';
      }

      if (railRef.current) railRef.current.style.transform = `scaleY(${p.toFixed(4)})`;
      const pct = Math.round(p * 100);
      if (pct !== lastPct && pctRef.current) {
        lastPct = pct;
        pctRef.current.textContent = String(pct).padStart(2, '0');
      }
      // Gentle depth: ambient glow drifts up to ~10px, HUD ~4px, opposite to pointer + scroll.
      if (glowRef.current)
        glowRef.current.style.transform = `translate3d(${(-parX * 10).toFixed(2)}px, ${(-parY * 10 - p * 8).toFixed(2)}px, 0)`;
      if (hudRef.current)
        hudRef.current.style.transform = `translate3d(${(-parX * 4).toFixed(2)}px, ${(-parY * 4).toFixed(2)}px, 0)`;
    };

    /* ---------------- loop ---------------- */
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
      if (!reduceMotion) {
        parX += (mouseX - parX) * 0.06;
        parY += (mouseY - parY) * 0.06;
      }
      if (Math.abs(targetP - smoothP) < 0.0002) smoothP = targetP;

      const frameF = (piecewise(SCROLL_TO_FRAME, smoothP) / (DESIGN_FRAMES - 1)) * Math.max(0, total - 1);
      const frameIdx = Math.max(0, Math.min(total - 1, Math.round(frameF)));

      // Wide screens: glide the re-assembled cake left so the action card sits beside it.
      const nextShift = isWide ? -cssW * 0.13 * smooth(ramp(smoothP, CALLOUTS_OUT[1], CTA_IN[1])) : 0;
      if (Math.abs(nextShift - shiftX) > 0.2) {
        shiftX = nextShift;
        offX = baseOffX + shiftX;
        drawnFrame = -1;
      }
      if (frameIdx !== drawnFrame || !frames[drawnFrame]) {
        draw(frameIdx);
        if (frames[frameIdx]) drawnFrame = frameIdx;
      }
      updateOverlays(smoothP, frameIdx);

      if (inView || smoothP !== targetP) raf = requestAnimationFrame(tick);
      else lastTs = null;
    };
    const kick = () => {
      if (raf === null) raf = requestAnimationFrame(tick);
    };

    /* ---------------- loading ---------------- */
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

        // Low-res (=> naturally blurred when stretched) edge strips from the clean opening frame.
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
          top: strip(48, 1, 0, 0, W, 6),
          bottom: strip(48, 1, 0, H - 6, W, 6),
          left: strip(1, 27, 0, 0, 6, H),
          right: strip(1, 27, W - 6, 0, 6, H),
        };
        drawnFrame = -1;
      } catch {
        /* keep default */
      }
    };

    const start = async () => {
      let manifest: Manifest | null = null;
      try {
        const res = await fetch(`${framesPath}/manifest.json`, { cache: 'no-cache' });
        if (res.ok) manifest = await res.json();
      } catch {
        manifest = null;
      }
      if (disposed) return;
      if (!manifest || !manifest.frameCount) {
        console.warn(
          `[ExplodedCakeShowcase] No frames found at ${framesPath}/. Run \`npm run frames\` ` +
            '(needs ffmpeg) or: ffmpeg -i "scroll scake.mp4" -vf "scale=\'min(1280,iw)\':-2" ' +
            '-c:v libwebp -quality 82 public/frames/frame_%04d.webp'
        );
        setStatus('missing');
        return;
      }

      total = manifest.frameCount;
      fw = manifest.width;
      fh = manifest.height;
      frames = Array(total).fill(null);
      layout();

      const order = loadOrder(total);
      const readyTarget = Math.min(READY_FRAMES, total);
      let loaded = 0;
      let cursor = 0;

      const loadOne = (idx: number) =>
        new Promise<void>((resolve) => {
          const img = new Image();
          img.decoding = 'async';
          img.src = `${framesPath}/frame_${String(idx + 1).padStart(4, '0')}.webp`;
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
                drawnFrame = -1;
                kick();
              }
            } else if (Math.abs(idx - drawnFrame) < 3) {
              drawnFrame = -1;
              kick();
            }
            resolve();
          };
          img.onload = () => (img.decode ? img.decode().then(done, done) : done());
          img.onerror = () => resolve();
        });

      await Promise.all(
        Array.from({ length: LOAD_CONCURRENCY }, async () => {
          while (cursor < order.length && !disposed) await loadOne(order[cursor++]);
        })
      );
      if (!disposed && loaded === 0) setStatus('missing');
    };

    /* ---------------- wiring ---------------- */
    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView) kick();
      },
      { rootMargin: '200px 0px' }
    );
    io.observe(section);

    // Only start downloading frames when the visitor is approaching the section.
    // (or once the page has settled), so it never competes with the hero's first paint.
    let started = false;
    const begin = () => {
      if (started || disposed) return;
      started = true;
      loadIo.disconnect();
      start();
    };
    const loadIo = new IntersectionObserver(([entry]) => entry.isIntersecting && begin(), { rootMargin: '60% 0px' });
    loadIo.observe(section);
    const idleTimer = window.setTimeout(begin, 3500);

    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      mouseX = e.clientX / window.innerWidth - 0.5;
      mouseY = e.clientY / window.innerHeight - 0.5;
    };
    stage.addEventListener('pointermove', onPointer, { passive: true });

    const onScroll = () => kick();
    const ro = new ResizeObserver(() => {
      layout();
      kick();
    });
    ro.observe(stage);
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      disposed = true;
      io.disconnect();
      loadIo.disconnect();
      clearTimeout(idleTimer);
      stage.removeEventListener('pointermove', onPointer);
      ro.disconnect();
      window.removeEventListener('scroll', onScroll);
      if (raf !== null) cancelAnimationFrame(raf);
      frames = [];
    };
  }, [framesPath, topInset]);

  const activeNote = activeLayer >= 0 ? LAYERS[activeLayer] : null;

  return (
    <>
    {pageColor && (
      <div aria-hidden="true" className="h-[14vh] w-full" style={{ background: `linear-gradient(${pageColor}, ${bg})` }} />
    )}
    <section
      ref={sectionRef}
      id="exploded-cake"
      aria-label="Signature layer cake, layer by layer"
      className="relative w-full"
      style={{ height: '450vh', backgroundColor: bg }}
    >
      <div ref={stageRef} className="sticky top-0 h-svh w-full overflow-hidden" style={{ backgroundColor: bg }}>
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className={`absolute inset-0 h-full w-full transition-opacity duration-700 ${
            status === 'ready' ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Soft studio vignette so the stage melts into the page */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ background: `radial-gradient(ellipse 75% 70% at 50% 46%, transparent 55%, ${bg} 100%)` }}
        />

        {/* Ambient studio glow (drifts a few px with pointer + scroll for depth) */}
        <div
          ref={glowRef}
          aria-hidden="true"
          className="pointer-events-none absolute -inset-6 mix-blend-soft-light will-change-transform"
          style={{
            background:
              'radial-gradient(ellipse 38% 46% at 50% 44%, rgba(255,246,228,0.55) 0%, rgba(255,246,228,0) 70%), radial-gradient(ellipse 30% 30% at 82% 18%, rgba(255,236,205,0.35) 0%, transparent 70%)',
          }}
        />

        {/* Editorial HUD */}
        <div
          ref={hudRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-5 z-10 hidden items-start justify-between will-change-transform sm:flex sm:inset-x-8"
          style={{ top: topInset + 22, opacity: status === 'ready' ? 1 : 0, transition: 'opacity .6s' }}
        >
          <div className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#8C735C]">
            Signature Edition <span className="mx-1.5 text-[#B8875A]">//</span> Layer Deconstruction
          </div>
          <div className="flex items-start gap-3 text-[#8C735C]">
            <div className="text-right">
              <span ref={pctRef} className="font-mono text-[13px] font-semibold tabular-nums text-[#2B2523]">
                00
              </span>
              <span className="font-mono text-[10px]">%</span>
              <div className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.28em]">Explored</div>
            </div>
            <div className="h-24 w-px overflow-hidden bg-[#2B2523]/12">
              <div ref={railRef} className="h-full w-full origin-top bg-[#9C5B3B]" style={{ transform: 'scaleY(0)' }} />
            </div>
          </div>
        </div>

        {/* Loading */}
        {status === 'loading' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-[#6B5A4C]">
            <div className="relative h-10 w-10">
              <svg viewBox="0 0 40 40" className="h-10 w-10 -rotate-90">
                <circle cx="20" cy="20" r="17" fill="none" stroke="currentColor" strokeOpacity="0.15" strokeWidth="1.5" />
                <circle
                  cx="20"
                  cy="20"
                  r="17"
                  fill="none"
                  stroke="#B8875A"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 17}
                  strokeDashoffset={2 * Math.PI * 17 * (1 - loadPct / 100)}
                  className="transition-[stroke-dashoffset] duration-300"
                />
              </svg>
            </div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em]">Preparing the atelier</p>
          </div>
        )}

        {/* Missing frames fallback */}
        {status === 'missing' && (
          <div className="absolute inset-0 flex items-center justify-center p-6">
            <div className="max-w-md rounded-2xl border border-[#D9CBB2] bg-white/70 p-6 text-center text-[#4A3F39] backdrop-blur">
              <p className="font-serif text-xl font-bold">Frames not generated yet</p>
              <p className="mt-2 text-sm">
                Run <code className="rounded bg-[#F3EDE4] px-1.5 py-0.5">npm run frames</code> (requires ffmpeg) to extract
                the exploded-cake video into <code className="rounded bg-[#F3EDE4] px-1.5 py-0.5">public/frames/</code>.
              </p>
            </div>
          </div>
        )}

        {/* 0–15%: Intro */}
        <div
          ref={introRef}
          className="pointer-events-none absolute inset-x-0 z-10 flex flex-col items-center px-6 text-center will-change-transform"
          style={{ top: `calc(${topInset}px + 7vh)` }}
        >
          <span className="mb-3 text-[10px] font-bold uppercase tracking-[0.34em] text-[#9A7B5C]">
            The Signature Layer Cake
          </span>
          <h2 className="font-serif text-[clamp(2rem,5.2vw,4.25rem)] font-bold leading-[1.02] tracking-tight text-[#2B2523]">
            Crafted Layer <span className="italic text-[#9C5B3B]">by</span> Layer
          </h2>
        </div>
        <div
          ref={cueRef}
          className="pointer-events-none absolute inset-x-0 bottom-7 z-10 flex flex-col items-center gap-2 text-[#6B5A4C]"
          style={{ opacity: 0 }}
        >
          <span className="text-[10px] font-bold uppercase tracking-[0.32em]">Scroll to explode</span>
          <span className="relative h-9 w-[18px] rounded-full border border-current/40">
            <span className="absolute left-1/2 top-1.5 h-1.5 w-[3px] -translate-x-1/2 animate-bounce rounded-full bg-current" />
          </span>
        </div>

        {/* 15–85%: Desktop callouts with leader lines */}
        <div className="pointer-events-none absolute inset-0 z-10 hidden min-[1100px]:block">
          {LAYERS.map((layer, i) => (
            <div
              key={layer.title}
              ref={(el) => {
                calloutRefs.current[i] = el;
              }}
              className="absolute left-0 top-0 will-change-transform"
              style={{ opacity: 0, visibility: 'hidden', ['--line' as string]: 0, ['--card' as string]: 0 }}
            >
              <div
                className={`flex -translate-y-1/2 items-center transition-opacity duration-300 ${
                  layer.side === 'left' ? 'flex-row-reverse -translate-x-full' : ''
                } ${focusLayer !== null && focusLayer !== i ? 'opacity-45' : 'opacity-100'}`}
                onMouseEnter={() => setHoverLayer(i)}
                onMouseLeave={() => setHoverLayer(null)}
                onClick={() => setPinnedLayer((cur) => (cur === i ? null : i))}
              >
                <span
                  className={`relative z-10 grid h-3 w-3 shrink-0 place-items-center rounded-full border border-[#B8875A] bg-[#FBF6EE] transition-transform duration-300 ${
                    focusLayer === i ? 'scale-150' : ''
                  }`}
                >
                  <span className="h-1 w-1 rounded-full bg-[#B8875A]" />
                  {focusLayer === i && <span className="absolute inset-0 animate-ping rounded-full border border-[#B8875A]/60" />}
                </span>
                <span
                  className="block h-px w-[72px] bg-[#B8875A]/80"
                  style={{
                    transform: 'scaleX(var(--line))',
                    transformOrigin: layer.side === 'left' ? 'right' : 'left',
                  }}
                />
                <div
                  role="button"
                  tabIndex={-1}
                  aria-pressed={pinnedLayer === i}
                  className={`w-[264px] cursor-pointer rounded-xl border px-4 py-3 backdrop-blur-md transition-[border-color,box-shadow,background-color] duration-300 ${
                    layer.side === 'left' ? 'text-right' : ''
                  } ${
                    focusLayer === i
                      ? 'border-[#B8875A] bg-[#FFFBF5]/95 shadow-[0_14px_36px_rgba(120,80,40,0.18)]'
                      : 'border-white/70 bg-[#FBF7F1]/80 shadow-[0_10px_30px_rgba(60,40,20,0.10)]'
                  }`}
                  style={{
                    opacity: 'var(--card)',
                    transform: `translateX(calc((1 - var(--card)) * ${layer.side === 'left' ? 10 : -10}px))`,
                  }}
                >
                  <div className="mb-1 font-mono text-[10px] font-semibold tracking-[0.2em] text-[#B8875A]">
                    0{i + 1} / 0{LAYERS.length}
                  </div>
                  <div className="font-serif text-[15px] font-bold leading-snug text-[#2B2523]">{layer.title}</div>
                  <p className="mt-1 text-[12px] leading-relaxed text-[#6B5A4C]">{layer.note}</p>
                  <div
                    className={`grid transition-[grid-template-rows,opacity] duration-300 ${
                      focusLayer === i ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="mt-2 border-t border-[#B8875A]/25 pt-2 text-[11px] font-semibold tracking-wide text-[#9C5B3B]">
                        {layer.detail}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* 15–85%: Narrow screens — dots on the layers + one card at a time */}
        <div className="pointer-events-none absolute inset-0 z-10 min-[1100px]:hidden">
          {LAYERS.map((layer, i) => (
            <span
              key={layer.title}
              ref={(el) => {
                dotRefs.current[i] = el;
              }}
              className="absolute left-0 top-0 -ml-[7px] -mt-[7px] grid h-[14px] w-[14px] place-items-center rounded-full will-change-transform"
              style={{ opacity: 0 }}
            >
              <span
                className={`absolute inset-0 rounded-full border transition-all duration-300 ${
                  activeLayer === i ? 'scale-110 border-[#9C5B3B] bg-white/90' : 'border-white/90 bg-white/50'
                }`}
              />
              <span
                className={`relative h-1.5 w-1.5 rounded-full ${activeLayer === i ? 'bg-[#9C5B3B]' : 'bg-[#B8875A]'}`}
              />
            </span>
          ))}
          <div
            ref={mobileCardRef}
            className="absolute inset-x-4 bottom-5 mx-auto max-w-md rounded-2xl border border-white/70 bg-[#FBF7F1]/85 px-5 py-4 shadow-[0_12px_32px_rgba(60,40,20,0.12)] backdrop-blur-md"
            style={{ opacity: 0, visibility: 'hidden' }}
            aria-live="polite"
          >
            {activeNote && (
              <>
                <div className="mb-1 font-mono text-[10px] font-semibold tracking-[0.2em] text-[#B8875A]">
                  0{activeLayer + 1} / 0{LAYERS.length}
                </div>
                <div className="font-serif text-base font-bold leading-snug text-[#2B2523]">{activeNote.title}</div>
                <p className="mt-1 text-[13px] leading-relaxed text-[#6B5A4C]">{activeNote.note}</p>
                <p className="mt-1.5 text-[11px] font-semibold tracking-wide text-[#9C5B3B]">{activeNote.detail}</p>
              </>
            )}
          </div>
        </div>

        {/* 85–100%: Action state */}
        <div className="pointer-events-none absolute inset-x-4 bottom-6 z-20 mx-auto max-w-xl sm:bottom-10 min-[1100px]:inset-x-auto min-[1100px]:bottom-auto min-[1100px]:right-[6%] min-[1100px]:top-1/2 min-[1100px]:w-[340px] min-[1100px]:-translate-y-1/2">
        <div
          ref={ctaRef}
          className="will-change-transform"
          style={{ opacity: 0, visibility: 'hidden', pointerEvents: 'none' }}
        >
          <div className="flex flex-col items-center gap-4 rounded-2xl border border-white/70 bg-[#FBF7F1]/85 px-6 py-5 text-center shadow-[0_18px_44px_rgba(60,40,20,0.14)] backdrop-blur-md sm:max-[1099px]:flex-row sm:text-left min-[1100px]:items-stretch min-[1100px]:p-7">
            <div className="flex-1">
              <div className="mb-1 flex items-center justify-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.28em] text-[#9A7B5C] sm:justify-start">
                <Sparkles className="h-3 w-3" /> Made to order · 100% eggless
              </div>
              <p className="font-serif text-lg font-bold leading-snug text-[#2B2523] min-[1100px]:text-[26px]">Five layers. One celebration.</p>
              <p className="mt-2 hidden text-[13px] leading-relaxed text-[#6B5A4C] min-[1100px]:block">
                Ganache, cacao, berry mascarpone, vanilla bean and hazelnut praline — baked fresh and finished by hand in Vadodara.
              </p>
            </div>
            <div className="flex shrink-0 gap-2.5 min-[1100px]:w-full min-[1100px]:flex-col">
              <button
                type="button"
                onClick={onCustomize}
                className="rounded-full border border-[#2B2523]/20 bg-white/70 px-5 py-3 text-xs font-bold uppercase tracking-wider text-[#2B2523] transition-colors hover:bg-white min-[1100px]:order-2"
              >
                Customize Your Cake
              </button>
              <button
                type="button"
                onClick={onOrder}
                className="flex items-center justify-center gap-2 rounded-full bg-[#2B2523] px-5 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-lg transition-colors hover:bg-[#3F3633]"
              >
                Order Now <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
        </div>

      </div>
    </section>
    {pageColor && (
      <div aria-hidden="true" className="h-[14vh] w-full" style={{ background: `linear-gradient(${bg}, ${pageColor})` }} />
    )}
    </>
  );
};

export default ExplodedCakeShowcase;
