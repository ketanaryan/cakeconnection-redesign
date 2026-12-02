import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { useScrollFrames } from '../hooks/useScrollFrames';

/* -------------------------------------------------------------------------- */
/*  Story                                                                      */
/* -------------------------------------------------------------------------- */

interface Chapter {
  eyebrow: string;
  title: string;
  body: string;
  spec: string;
}

/** Ordered to match what the camera reveals: berries → the pour → the filling → the crust. */
const CHAPTERS: Chapter[] = [
  {
    eyebrow: 'The crown',
    title: 'Wild Canadian Blueberries',
    body: 'Plump, hand-sorted berries crown every cake, with a tart-sweet compote folded through.',
    spec: 'Hand-sorted · Tart & jammy',
  },
  {
    eyebrow: 'The pour',
    title: 'Belgian Ganache, Poured Warm',
    body: 'Callebaut dark chocolate poured slowly over the top until it spills into a glossy mirror drip.',
    spec: '54% Callebaut cocoa · Mirror-gloss finish',
  },
  {
    eyebrow: 'The heart',
    title: 'Philadelphia Cream Cheese',
    body: 'Slow-baked New York style for a dense, silky, crack-free set. 100% eggless.',
    spec: 'Slow-baked · Silky & rich',
  },
  {
    eyebrow: 'The base',
    title: 'Buttery Graham Crust',
    body: 'Toasted crumb, hand-pressed for a crisp, golden snap under every slice.',
    spec: 'Hand-pressed · Golden snap',
  },
];

/* -------------------------------------------------------------------------- */
/*  Choreography                                                               */
/* -------------------------------------------------------------------------- */

const SCROLL_TO_FRAME: [number, number][] = [
  [0, 0],
  [0.06, 0.02],
  [0.5, 0.52],
  [0.88, 1],
  [1, 1],
];

/** Horizontal centre of the cheesecake (0..1 of the frame) measured across the push-in. */
const CAKE_CENTER_KEYS: [number, number][] = [
  [0, 0.733],
  [0.29, 0.713],
  [0.39, 0.69],
  [0.49, 0.637],
  [0.58, 0.597],
  [0.68, 0.573],
  [0.78, 0.536],
  [1, 0.534],
];

const INTRO_OUT: [number, number] = [0.08, 0.14];
const CHAPTER_RANGES: [number, number][] = [
  [0.14, 0.33],
  [0.33, 0.52],
  [0.52, 0.7],
  [0.7, 0.86],
];
const FADE = 0.035;
const CTA_IN: [number, number] = [0.87, 0.93];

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

/* -------------------------------------------------------------------------- */

interface CheesecakeStoryShowcaseProps {
  framesPath?: string;
  /** Sticky header height overlapping the stage. */
  topInset?: number;
  /** Colour of the page below; the stage fades into it. */
  pageColor?: string;
  priceLabel?: string;
  onOrder?: () => void;
  onCustomize?: () => void;
}

export const CheesecakeStoryShowcase: React.FC<CheesecakeStoryShowcaseProps> = ({
  framesPath = '/sequences/cheesecake-story',
  topInset = 0,
  pageColor,
  priceLabel,
  onOrder,
  onCustomize,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const posterRef = useRef<HTMLImageElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);
  const chapterRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mobileCardRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);
  const hudRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const navRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const [activeChapter, setActiveChapter] = useState(-1);
  const live = useRef({ lastActive: -2, lastPct: -1, mouseX: 0, mouseY: 0, parX: 0, parY: 0 });

  const { status, bg } = useScrollFrames({
    sectionRef,
    stageRef,
    canvasRef,
    framesPath,
    eager: true,
    readyFrames: 16,
    progressToFrame: (p) => piecewise(SCROLL_TO_FRAME, p),
    layout: ({ cssW, cssH, frameW, frameH, isWide, frameFrac }) => {
      // Full-bleed cover; keep the cheesecake framed right of centre on desktop (copy lives left),
      // centred on phones, following it as the camera pushes in.
      const c = piecewise(CAKE_CENTER_KEYS, frameFrac);
      if (cssW / cssH >= 1) {
        // Landscape: full-bleed cover.
        const scale = Math.max(cssW / frameW, cssH / frameH);
        const dw = frameW * scale;
        const dh = frameH * scale;
        const want = (isWide ? 0.66 : 0.5) * cssW - c * dw;
        return { scale, offX: Math.max(cssW - dw, Math.min(0, want)), offY: (cssH - dh) / 2 };
      }
      // Portrait: a calmer zoom anchored to the bottom; the clean studio wall continues above
      // (edge-extended by the engine) and hosts the heading.
      const scale = (cssH * 0.7) / frameH;
      const dw = frameW * scale;
      const want = 0.5 * cssW - c * dw;
      return { scale, offX: Math.max(cssW - dw, Math.min(0, want)), offY: cssH - frameH * scale };
    },
    onUpdate: (p, _idx, _frac, geo) => {
      const L = live.current;

      const poster = posterRef.current;
      if (poster && poster.style.opacity !== '0') {
        poster.style.left = `${geo.offX}px`;
        poster.style.top = `${geo.offY}px`;
        poster.style.width = `${geo.frameW * geo.scale}px`;
        poster.style.height = `${geo.frameH * geo.scale}px`;
      }

      const intro = introRef.current;
      if (intro) {
        const o = 1 - smooth(ramp(p, INTRO_OUT[0], INTRO_OUT[1]));
        intro.style.opacity = String(o);
        intro.style.transform = `translate3d(0, ${(-22 * (1 - o)).toFixed(1)}px, 0)`;
        intro.style.visibility = o < 0.01 ? 'hidden' : 'visible';
        intro.style.pointerEvents = o > 0.6 ? 'auto' : 'none';
        if (cueRef.current) cueRef.current.style.opacity = String(Math.max(0, o * 1.4 - 0.4));
      }

      let active = -1;
      CHAPTER_RANGES.forEach(([a, b], i) => {
        const vin = smooth(ramp(p, a, a + FADE));
        const vout = i === CHAPTER_RANGES.length - 1 ? 1 - smooth(ramp(p, b - 0.01, b + FADE)) : 1 - smooth(ramp(p, b - FADE, b));
        const o = vin * vout;
        if (p >= a && p < b) active = i;
        const el = chapterRefs.current[i];
        if (el) {
          el.style.opacity = String(o);
          el.style.transform = `translate3d(0, ${(18 * (1 - vin) - 18 * (1 - vout)).toFixed(1)}px, 0)`;
          el.style.visibility = o < 0.01 ? 'hidden' : 'visible';
        }
        const nav = navRefs.current[i];
        if (nav) nav.style.transform = `scaleY(${p >= a ? clamp01((p - a) / (b - a)).toFixed(3) : '0'})`;
      });
      if (active !== L.lastActive) {
        L.lastActive = active;
        setActiveChapter(active);
      }
      const card = mobileCardRef.current;
      if (card) {
        const [a] = CHAPTER_RANGES[0];
        const b = CHAPTER_RANGES[CHAPTER_RANGES.length - 1][1];
        const o = smooth(ramp(p, a, a + FADE)) * (1 - smooth(ramp(p, b - 0.01, b + FADE)));
        card.style.opacity = String(o);
        card.style.transform = `translate3d(0, ${(16 * (1 - o)).toFixed(1)}px, 0)`;
        card.style.visibility = o < 0.01 ? 'hidden' : 'visible';
      }

      const cta = ctaRef.current;
      if (cta) {
        const o = smooth(ramp(p, CTA_IN[0], CTA_IN[1]));
        cta.style.opacity = String(o);
        cta.style.transform = `translate3d(0, ${(26 * (1 - o)).toFixed(1)}px, 0)`;
        cta.style.visibility = o < 0.01 ? 'hidden' : 'visible';
        cta.style.pointerEvents = o > 0.6 ? 'auto' : 'none';
      }

      if (railRef.current) railRef.current.style.transform = `scaleY(${p.toFixed(4)})`;
      const pct = Math.round(p * 100);
      if (pct !== L.lastPct && pctRef.current) {
        L.lastPct = pct;
        pctRef.current.textContent = String(pct).padStart(2, '0');
      }
      L.parX += (L.mouseX - L.parX) * 0.06;
      L.parY += (L.mouseY - L.parY) * 0.06;
      if (glowRef.current)
        glowRef.current.style.transform = `translate3d(${(-L.parX * 10).toFixed(2)}px, ${(-L.parY * 10 - p * 8).toFixed(2)}px, 0)`;
      if (hudRef.current)
        hudRef.current.style.transform = `translate3d(${(-L.parX * 4).toFixed(2)}px, ${(-L.parY * 4).toFixed(2)}px, 0)`;
    },
  });

  // Hide the instant poster once the live canvas has taken over.
  useEffect(() => {
    if (status === 'ready' && posterRef.current) {
      const el = posterRef.current;
      const t = window.setTimeout(() => (el.style.opacity = '0'), 700);
      return () => clearTimeout(t);
    }
  }, [status]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      live.current.mouseX = e.clientX / window.innerWidth - 0.5;
      live.current.mouseY = e.clientY / window.innerHeight - 0.5;
    };
    stage.addEventListener('pointermove', onPointer, { passive: true });
    return () => stage.removeEventListener('pointermove', onPointer);
  }, []);

  const activeNote = activeChapter >= 0 ? CHAPTERS[activeChapter] : null;

  return (
    <>
      <section
        ref={sectionRef}
        id="cheesecake-story"
        aria-label="The art of perfect cheesecake: the ganache pour"
        className="relative w-full"
        style={{ height: '420vh', backgroundColor: bg }}
      >
        <div ref={stageRef} className="sticky top-0 h-svh w-full overflow-hidden" style={{ backgroundColor: bg }}>
          {/* Instant first paint (frame 1) while the sequence streams in */}
          <img
            ref={posterRef}
            src={`${framesPath}/frame_0001.webp`}
            alt=""
            aria-hidden="true"
            fetchPriority="high"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover transition-opacity duration-500"
            style={{ objectPosition: '78% 50%' }}
          />
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className={`absolute inset-0 h-full w-full transition-opacity duration-700 ${
              status === 'ready' ? 'opacity-100' : 'opacity-0'
            }`}
          />

          {/* Readability scrims: left column on desktop, top/bottom on phones */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden min-[1100px]:block"
            style={{ background: `linear-gradient(90deg, ${bg}F2 0%, ${bg}CC 24%, ${bg}00 50%)` }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 min-[1100px]:hidden"
            style={{
              background: `linear-gradient(180deg, ${bg}E6 0%, ${bg}00 24%, ${bg}00 84%, ${bg}80 100%)`,
            }}
          />

          {/* Ambient warm studio glow */}
          <div
            ref={glowRef}
            aria-hidden="true"
            className="pointer-events-none absolute -inset-6 mix-blend-soft-light will-change-transform"
            style={{
              background:
                'radial-gradient(ellipse 36% 48% at 66% 46%, rgba(255,246,228,0.5) 0%, rgba(255,246,228,0) 70%), radial-gradient(ellipse 28% 30% at 18% 20%, rgba(255,236,205,0.3) 0%, transparent 70%)',
            }}
          />

          {/* Editorial HUD */}
          <div
            ref={hudRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-5 z-10 hidden items-start justify-between will-change-transform sm:flex sm:inset-x-8"
            style={{ top: topInset + 22 }}
          >
            <div className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#8C735C]">
              Signature Cheesecake <span className="mx-1.5 text-[#B8875A]">//</span> The Ganache Pour
            </div>
            <div className="flex items-start gap-3 text-[#8C735C]">
              <div className="text-right">
                <span ref={pctRef} className="font-mono text-[13px] font-semibold tabular-nums text-[#2B2523]">
                  00
                </span>
                <span className="font-mono text-[10px]">%</span>
                <div className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.28em]">Poured</div>
              </div>
              <div className="h-24 w-px overflow-hidden bg-[#2B2523]/12">
                <div ref={railRef} className="h-full w-full origin-top bg-[#5A3A26]" style={{ transform: 'scaleY(0)' }} />
              </div>
            </div>
          </div>

          {/* 0–14%: Intro */}
          <div
            className="absolute inset-x-0 top-[var(--intro-top)] z-10 px-6 min-[1100px]:inset-x-auto min-[1100px]:left-[7%] min-[1100px]:top-1/2 min-[1100px]:max-w-[520px] min-[1100px]:-translate-y-1/2 min-[1100px]:px-0"
            style={{ ['--intro-top' as string]: `calc(${topInset}px + 6vh)` }}
          >
            <div ref={introRef} className="text-center will-change-transform min-[1100px]:text-left">
              <span className="mb-4 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.32em] text-[#9A7B5C]">
                <span className="h-px w-6 bg-[#B8875A]" /> Cacao & Cream · 100% Eggless
              </span>
              <h2 className="font-serif text-[clamp(2.1rem,5.4vw,4.6rem)] font-bold leading-[0.98] tracking-tight text-[#2B2523]">
                The Art of Perfect <span className="italic text-[#5A3A26]">Cheesecake</span>
              </h2>
              <p className="mx-auto mt-5 max-w-md text-sm leading-relaxed text-[#4A3F39] sm:text-base min-[1100px]:mx-0">
                Rich, creamy and bursting with wild blueberries under a warm pour of Belgian dark chocolate ganache.
              </p>
              <div className="mt-7 hidden flex-wrap items-center gap-3 min-[1100px]:flex">
                <button
                  type="button"
                  onClick={onOrder}
                  className="flex items-center gap-2 rounded-full bg-[#2B2523] px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-white shadow-lg transition-colors hover:bg-[#3F3633]"
                >
                  Order Now <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <span className="text-xs font-semibold text-[#6B5A4C]">or scroll to watch the pour</span>
              </div>
            </div>
          </div>
          <div
            ref={cueRef}
            className="pointer-events-none absolute inset-x-0 bottom-7 z-10 flex flex-col items-center gap-2 text-[#6B5A4C]"
          >
            <span className="text-[10px] font-bold uppercase tracking-[0.32em]">Scroll to pour</span>
            <span className="relative h-9 w-[18px] rounded-full border border-current/40">
              <span className="absolute left-1/2 top-1.5 h-1.5 w-[3px] -translate-x-1/2 animate-bounce rounded-full bg-current" />
            </span>
          </div>

          {/* 14–86%: Chapters — desktop editorial column */}
          <div className="pointer-events-none absolute left-[7%] top-1/2 z-10 hidden w-[440px] -translate-y-1/2 min-[1100px]:block">
            <div className="relative h-[300px]">
              {CHAPTERS.map((c, i) => (
                <div
                  key={c.title}
                  ref={(el) => {
                    chapterRefs.current[i] = el;
                  }}
                  className="absolute inset-x-0 top-0 will-change-transform"
                  style={{ opacity: 0, visibility: 'hidden' }}
                >
                  <div className="mb-4 flex items-center gap-3 font-mono text-[11px] font-semibold tracking-[0.22em] text-[#B8875A]">
                    0{i + 1} <span className="h-px w-10 bg-[#B8875A]/50" /> 0{CHAPTERS.length}
                  </div>
                  <div className="mb-2 text-[10px] font-bold uppercase tracking-[0.3em] text-[#9A7B5C]">{c.eyebrow}</div>
                  <h3 className="font-serif text-[clamp(2rem,3.2vw,3rem)] font-bold leading-[1.04] tracking-tight text-[#2B2523]">
                    {c.title}
                  </h3>
                  <p className="mt-4 max-w-[400px] text-[15px] leading-relaxed text-[#4A3F39]">{c.body}</p>
                  <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#B8875A]/35 bg-[#FBF7F1]/70 px-3.5 py-1.5 text-[11px] font-semibold tracking-wide text-[#7A4B2E] backdrop-blur">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#B8875A]" /> {c.spec}
                  </div>
                </div>
              ))}
            </div>
            {/* Chapter progress */}
            <div className="mt-8 flex gap-2">
              {CHAPTERS.map((c, i) => (
                <span key={c.title} className="relative h-[2px] w-14 overflow-hidden rounded-full bg-[#2B2523]/12">
                  <span
                    ref={(el) => {
                      navRefs.current[i] = el;
                    }}
                    className="absolute inset-0 origin-left bg-[#5A3A26]"
                    style={{ transform: 'scaleX(0)' }}
                  />
                </span>
              ))}
            </div>
          </div>

          {/* 14–86%: Chapters — phones/tablets single card */}
          <div
            ref={mobileCardRef}
            className="absolute inset-x-4 bottom-5 z-10 mx-auto max-w-md rounded-2xl border border-white/70 bg-[#FBF7F1]/88 px-5 py-4 shadow-[0_12px_32px_rgba(60,40,20,0.12)] backdrop-blur-md min-[1100px]:hidden"
            style={{ opacity: 0, visibility: 'hidden' }}
            aria-live="polite"
          >
            {activeNote && (
              <>
                <div className="mb-1 flex items-center justify-between font-mono text-[10px] font-semibold tracking-[0.2em] text-[#B8875A]">
                  <span>
                    0{activeChapter + 1} / 0{CHAPTERS.length}
                  </span>
                  <span className="font-sans text-[9px] uppercase tracking-[0.28em] text-[#9A7B5C]">{activeNote.eyebrow}</span>
                </div>
                <div className="font-serif text-lg font-bold leading-snug text-[#2B2523]">{activeNote.title}</div>
                <p className="mt-1 text-[13px] leading-relaxed text-[#6B5A4C]">{activeNote.body}</p>
                <p className="mt-1.5 text-[11px] font-semibold tracking-wide text-[#7A4B2E]">{activeNote.spec}</p>
              </>
            )}
          </div>

          {/* 87–100%: Action state */}
          <div className="pointer-events-none absolute inset-x-4 bottom-6 z-20 mx-auto max-w-xl sm:bottom-10 min-[1100px]:inset-x-auto min-[1100px]:bottom-auto min-[1100px]:left-[7%] min-[1100px]:top-1/2 min-[1100px]:w-[420px] min-[1100px]:-translate-y-1/2">
            <div ref={ctaRef} className="will-change-transform" style={{ opacity: 0, visibility: 'hidden', pointerEvents: 'none' }}>
              <div className="rounded-2xl border border-white/70 bg-[#FBF7F1]/88 px-6 py-5 shadow-[0_18px_44px_rgba(60,40,20,0.14)] backdrop-blur-md min-[1100px]:p-8">
                <div className="mb-2 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.28em] text-[#9A7B5C]">
                  <Sparkles className="h-3 w-3" /> Chilled & ready · 100% eggless
                </div>
                <p className="font-serif text-xl font-bold leading-snug text-[#2B2523] min-[1100px]:text-[30px]">
                  Wild Blueberry Baked Cheesecake
                </p>
                {priceLabel && <p className="mt-1 text-sm font-semibold text-[#7A4B2E]">{priceLabel}</p>}
                <p className="mt-2 hidden text-[13px] leading-relaxed text-[#6B5A4C] min-[1100px]:block">
                  Philadelphia cream cheese, a buttery graham crust and wild blueberries, finished with our Belgian
                  ganache pour.
                </p>
                <div className="mt-4 flex gap-2.5">
                  <button
                    type="button"
                    onClick={onOrder}
                    className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#2B2523] px-5 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-lg transition-colors hover:bg-[#3F3633]"
                  >
                    Order Now <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={onCustomize}
                    className="flex-1 rounded-full border border-[#2B2523]/20 bg-white/70 px-5 py-3 text-xs font-bold uppercase tracking-wider text-[#2B2523] transition-colors hover:bg-white"
                  >
                    Size & Message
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

export default CheesecakeStoryShowcase;
