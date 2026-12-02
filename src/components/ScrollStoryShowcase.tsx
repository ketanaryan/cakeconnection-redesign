import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { useScrollFrames } from '../hooks/useScrollFrames';
import type { StoryConfig } from '../data/scrollStories';

/**
 * Pinned, scroll-scrubbed product story: video frames on a canvas, editorial chapters synced to
 * what the camera shows, a live HUD, and a closing order card. Content and framing come from a
 * StoryConfig (src/data/scrollStories.ts); light and dark themes share one layout.
 */

const INTRO_OUT: [number, number] = [0.07, 0.13];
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

const THEMES = {
  light: {
    text: 'text-[#2B2523]',
    body: 'text-[#4A3F39]',
    muted: 'text-[#6B5A4C]',
    eyebrow: 'text-[#9A7B5C]',
    hud: 'text-[#8C735C]',
    accent: 'text-[#5A3A26]',
    index: 'text-[#B8875A]',
    rule: 'bg-[#B8875A]',
    rail: 'bg-[#5A3A26]',
    track: 'bg-[#2B2523]/12',
    card: 'border-white/70 bg-[#FBF7F1]/88 shadow-[0_14px_36px_rgba(60,40,20,0.14)]',
    chip: 'border-[#B8875A]/35 bg-[#FBF7F1]/70 text-[#7A4B2E]',
    spec: 'text-[#7A4B2E]',
    primary: 'bg-[#2B2523] text-white hover:bg-[#3F3633]',
    secondary: 'border-[#2B2523]/20 bg-white/70 text-[#2B2523] hover:bg-white',
    glow: 'mix-blend-soft-light',
    glowColor: 'rgba(255,246,228,0.5)',
  },
  dark: {
    text: 'text-[#F7F0E8]',
    body: 'text-[#E3D6C6]',
    muted: 'text-[#CDBDA9]',
    eyebrow: 'text-[#C9A27A]',
    hud: 'text-[#B89B7C]',
    accent: 'text-[#E5B97A]',
    index: 'text-[#E5B97A]',
    rule: 'bg-[#E5B97A]',
    rail: 'bg-[#E5B97A]',
    track: 'bg-white/15',
    card: 'border-white/10 bg-[#1C140E]/80 shadow-[0_18px_44px_rgba(0,0,0,0.45)]',
    chip: 'border-[#E5B97A]/30 bg-black/30 text-[#E5B97A]',
    spec: 'text-[#E5B97A]',
    primary: 'bg-[#C68B59] text-white hover:bg-[#D69B69]',
    secondary: 'border-white/25 bg-white/5 text-[#F7F0E8] hover:bg-white/10',
    glow: 'mix-blend-screen',
    glowColor: 'rgba(255,210,150,0.10)',
  },
} as const;

interface ScrollStoryShowcaseProps {
  story: StoryConfig;
  /** Sticky header height overlapping the stage. */
  topInset?: number;
  /** Page colour around the section; the stage fades into it. */
  pageColor?: string;
  blendTop?: boolean;
  /** Colour the top blend starts from (defaults to pageColor), e.g. the previous story's backdrop. */
  topColor?: string;
  blendBottom?: boolean;
  /** Download frames immediately (use for the first section on the page). */
  eager?: boolean;
  priceLabel?: string;
  onOrder?: () => void;
  onCustomize?: () => void;
}

export const ScrollStoryShowcase: React.FC<ScrollStoryShowcaseProps> = ({
  story,
  topInset = 0,
  pageColor,
  blendTop = false,
  topColor,
  blendBottom = true,
  eager = false,
  priceLabel,
  onOrder,
  onCustomize,
}) => {
  const t = THEMES[story.theme];

  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const posterRef = useRef<HTMLImageElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const introScrimRef = useRef<HTMLDivElement>(null);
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
  const ranges = story.chapterRanges;

  const { status, bg } = useScrollFrames({
    sectionRef,
    stageRef,
    canvasRef,
    framesPath: story.framesPath,
    eager,
    initialBg: story.initialBg,
    readyFrames: 16,
    progressToFrame: (p) => piecewise(story.scrollToFrame, p),
    layout: (input) => story.layout(input, piecewise(story.subjectKeys, input.frameFrac), topInset),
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
        if (introScrimRef.current) introScrimRef.current.style.opacity = String(o);
      }

      let active = -1;
      ranges.forEach(([a, b], i) => {
        const vin = smooth(ramp(p, a, a + FADE));
        const vout = i === ranges.length - 1 ? 1 - smooth(ramp(p, b - 0.01, b + FADE)) : 1 - smooth(ramp(p, b - FADE, b));
        const o = vin * vout;
        if (p >= a && p < b) active = i;
        const el = chapterRefs.current[i];
        if (el) {
          el.style.opacity = String(o);
          el.style.transform = `translate3d(0, ${(18 * (1 - vin) - 18 * (1 - vout)).toFixed(1)}px, 0)`;
          el.style.visibility = o < 0.01 ? 'hidden' : 'visible';
        }
        const nav = navRefs.current[i];
        if (nav) nav.style.transform = `scaleX(${p >= a ? clamp01((p - a) / (b - a)).toFixed(3) : '0'})`;
      });
      if (active !== L.lastActive) {
        L.lastActive = active;
        setActiveChapter(active);
      }
      const card = mobileCardRef.current;
      if (card) {
        const a = ranges[0][0];
        const b = ranges[ranges.length - 1][1];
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
      const timer = window.setTimeout(() => (el.style.opacity = '0'), 700);
      return () => clearTimeout(timer);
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

  const activeNote = activeChapter >= 0 ? story.chapters[activeChapter] : null;
  const n = story.chapters.length;

  return (
    <>
      {pageColor && blendTop && (
        <div aria-hidden="true" className="h-[14vh] w-full" style={{ background: `linear-gradient(${topColor ?? pageColor}, ${bg})` }} />
      )}
      <section
        ref={sectionRef}
        id={story.id}
        aria-label={story.ariaLabel}
        className="relative w-full"
        style={{ height: `${story.heightVh}vh`, backgroundColor: bg }}
      >
        <div ref={stageRef} className="sticky top-0 h-svh w-full overflow-hidden" style={{ backgroundColor: bg }}>
          {/* Instant first paint (frame 1) while the sequence streams in */}
          <img
            ref={posterRef}
            src={`${story.framesPath}/frame_0001.webp`}
            alt=""
            aria-hidden="true"
            fetchPriority={eager ? 'high' : 'auto'}
            loading={eager ? 'eager' : 'lazy'}
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover transition-opacity duration-500"
          />
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className={`absolute inset-0 h-full w-full transition-opacity duration-700 ${
              status === 'ready' ? 'opacity-100' : 'opacity-0'
            }`}
          />

          {/* Readability scrims: copy column on desktop, top/bottom on phones */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden min-[1100px]:block"
            style={{
              background: `linear-gradient(90deg, ${bg}F2 0%, ${bg}C7 24%, ${bg}00 50%), linear-gradient(180deg, ${bg}00 80%, ${bg} 100%)`,
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 min-[1100px]:hidden"
            style={{ background: `linear-gradient(180deg, ${bg}E6 0%, ${bg}00 24%, ${bg}00 84%, ${bg}80 100%)` }}
          />
          {/* Phones: soft backdrop behind the opening heading, fades out with the intro */}
          <div
            ref={introScrimRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[52%] min-[1100px]:hidden"
            style={{ background: `linear-gradient(180deg, ${bg}F5 0%, ${bg}E0 55%, ${bg}00 100%)` }}
          />

          {/* Ambient studio glow */}
          <div
            ref={glowRef}
            aria-hidden="true"
            className={`pointer-events-none absolute -inset-6 will-change-transform ${t.glow}`}
            style={{
              background: `radial-gradient(ellipse 36% 48% at 62% 46%, ${t.glowColor} 0%, transparent 70%)`,
            }}
          />

          {/* Editorial HUD */}
          <div
            ref={hudRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-5 z-10 hidden items-start justify-between will-change-transform sm:flex sm:inset-x-8"
            style={{ top: topInset + 22 }}
          >
            <div className={`text-[10px] font-semibold uppercase tracking-[0.3em] ${t.hud}`}>
              {story.hud.label} <span className={`mx-1.5 ${t.index}`}>//</span> {story.hud.section}
            </div>
            <div className={`flex items-start gap-3 ${t.hud}`}>
              <div className="text-right">
                <span ref={pctRef} className={`font-mono text-[13px] font-semibold tabular-nums ${t.text}`}>
                  00
                </span>
                <span className="font-mono text-[10px]">%</span>
                <div className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.28em]">{story.hud.progressWord}</div>
              </div>
              <div className={`h-24 w-px overflow-hidden ${t.track}`}>
                <div ref={railRef} className={`h-full w-full origin-top ${t.rail}`} style={{ transform: 'scaleY(0)' }} />
              </div>
            </div>
          </div>

          {/* Intro */}
          <div
            className="absolute inset-x-0 top-[var(--intro-top)] z-10 px-6 min-[1100px]:inset-x-auto min-[1100px]:left-[7%] min-[1100px]:top-1/2 min-[1100px]:max-w-[520px] min-[1100px]:-translate-y-1/2 min-[1100px]:px-0"
            style={{ ['--intro-top' as string]: `calc(${topInset}px + 6vh)` }}
          >
            <div ref={introRef} className="text-center will-change-transform min-[1100px]:text-left">
              <span className={`mb-4 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.32em] ${t.eyebrow}`}>
                <span className={`h-px w-6 ${t.rule}`} /> {story.intro.eyebrow}
              </span>
              <h2 className={`font-serif text-[clamp(2.1rem,5.4vw,4.6rem)] font-bold leading-[0.98] tracking-tight ${t.text}`}>
                {story.intro.titleLead} <span className={`italic ${t.accent}`}>{story.intro.titleAccent}</span>
              </h2>
              <p className={`mx-auto mt-5 max-w-md text-sm leading-relaxed sm:text-base min-[1100px]:mx-0 ${t.body}`}>
                {story.intro.body}
              </p>
              <div className="mt-7 hidden flex-wrap items-center gap-3 min-[1100px]:flex">
                <button
                  type="button"
                  onClick={onOrder}
                  className={`flex items-center gap-2 rounded-full px-6 py-3.5 text-xs font-bold uppercase tracking-wider shadow-lg transition-colors ${t.primary}`}
                >
                  Order Now <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <span className={`text-xs font-semibold ${t.muted}`}>or {story.intro.cue.toLowerCase()}</span>
              </div>
            </div>
          </div>
          <div
            ref={cueRef}
            className={`pointer-events-none absolute inset-x-0 bottom-7 z-10 flex flex-col items-center gap-2 ${t.muted}`}
          >
            <span className="text-[10px] font-bold uppercase tracking-[0.32em]">{story.intro.cue}</span>
            <span className="relative h-9 w-[18px] rounded-full border border-current/40">
              <span className="absolute left-1/2 top-1.5 h-1.5 w-[3px] -translate-x-1/2 animate-bounce rounded-full bg-current" />
            </span>
          </div>

          {/* Chapters — desktop editorial column */}
          <div className="pointer-events-none absolute left-[7%] top-1/2 z-10 hidden w-[440px] -translate-y-1/2 min-[1100px]:block">
            <div className="relative h-[300px]">
              {story.chapters.map((c, i) => (
                <div
                  key={c.title}
                  ref={(el) => {
                    chapterRefs.current[i] = el;
                  }}
                  className="absolute inset-x-0 top-0 will-change-transform"
                  style={{ opacity: 0, visibility: 'hidden' }}
                >
                  <div className={`mb-4 flex items-center gap-3 font-mono text-[11px] font-semibold tracking-[0.22em] ${t.index}`}>
                    0{i + 1} <span className={`h-px w-10 opacity-50 ${t.rule}`} /> 0{n}
                  </div>
                  <div className={`mb-2 text-[10px] font-bold uppercase tracking-[0.3em] ${t.eyebrow}`}>{c.eyebrow}</div>
                  <h3 className={`font-serif text-[clamp(2rem,3.2vw,3rem)] font-bold leading-[1.04] tracking-tight ${t.text}`}>
                    {c.title}
                  </h3>
                  <p className={`mt-4 max-w-[400px] text-[15px] leading-relaxed ${t.body}`}>{c.body}</p>
                  <div
                    className={`mt-5 inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[11px] font-semibold tracking-wide backdrop-blur ${t.chip}`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${t.rule}`} /> {c.spec}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-8 flex gap-2">
              {story.chapters.map((c, i) => (
                <span key={c.title} className={`relative h-[2px] w-12 overflow-hidden rounded-full ${t.track}`}>
                  <span
                    ref={(el) => {
                      navRefs.current[i] = el;
                    }}
                    className={`absolute inset-0 origin-left ${t.rail}`}
                    style={{ transform: 'scaleX(0)' }}
                  />
                </span>
              ))}
            </div>
          </div>

          {/* Chapters — phones/tablets single card */}
          <div
            ref={mobileCardRef}
            className={`absolute inset-x-4 bottom-5 z-10 mx-auto max-w-md rounded-2xl border px-5 py-4 backdrop-blur-md min-[1100px]:hidden ${t.card}`}
            style={{ opacity: 0, visibility: 'hidden' }}
            aria-live="polite"
          >
            {activeNote && (
              <>
                <div className={`mb-1 flex items-center justify-between font-mono text-[10px] font-semibold tracking-[0.2em] ${t.index}`}>
                  <span>
                    0{activeChapter + 1} / 0{n}
                  </span>
                  <span className={`font-sans text-[9px] uppercase tracking-[0.28em] ${t.eyebrow}`}>{activeNote.eyebrow}</span>
                </div>
                <div className={`font-serif text-lg font-bold leading-snug ${t.text}`}>{activeNote.title}</div>
                <p className={`mt-1 text-[13px] leading-relaxed ${t.muted}`}>{activeNote.body}</p>
                <p className={`mt-1.5 text-[11px] font-semibold tracking-wide ${t.spec}`}>{activeNote.spec}</p>
              </>
            )}
          </div>

          {/* Action state */}
          <div className="pointer-events-none absolute inset-x-4 bottom-6 z-20 mx-auto max-w-xl sm:bottom-10 min-[1100px]:inset-x-auto min-[1100px]:bottom-auto min-[1100px]:left-[7%] min-[1100px]:top-1/2 min-[1100px]:w-[420px] min-[1100px]:-translate-y-1/2">
            <div ref={ctaRef} className="will-change-transform" style={{ opacity: 0, visibility: 'hidden', pointerEvents: 'none' }}>
              <div className={`rounded-2xl border px-6 py-5 backdrop-blur-md min-[1100px]:p-8 ${t.card}`}>
                <div className={`mb-2 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.28em] ${t.eyebrow}`}>
                  <Sparkles className="h-3 w-3" /> {story.cta.eyebrow}
                </div>
                <p className={`font-serif text-xl font-bold leading-snug min-[1100px]:text-[30px] ${t.text}`}>{story.cta.title}</p>
                {priceLabel && <p className={`mt-1 text-sm font-semibold ${t.spec}`}>{priceLabel}</p>}
                <p className={`mt-2 hidden text-[13px] leading-relaxed min-[1100px]:block ${t.muted}`}>{story.cta.body}</p>
                <div className="mt-4 flex gap-2.5">
                  <button
                    type="button"
                    onClick={onOrder}
                    className={`flex flex-1 items-center justify-center gap-2 rounded-full px-5 py-3 text-xs font-bold uppercase tracking-wider shadow-lg transition-colors ${t.primary}`}
                  >
                    Order Now <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={onCustomize}
                    className={`flex-1 rounded-full border px-5 py-3 text-xs font-bold uppercase tracking-wider transition-colors ${t.secondary}`}
                  >
                    {story.cta.secondaryLabel}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      {pageColor && blendBottom && (
        <div aria-hidden="true" className="h-[14vh] w-full" style={{ background: `linear-gradient(${bg}, ${pageColor})` }} />
      )}
    </>
  );
};

export default ScrollStoryShowcase;
