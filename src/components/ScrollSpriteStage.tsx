import React, { useRef, useState, useEffect } from 'react';
import { motion, useScroll, useMotionValueEvent, AnimatePresence } from 'motion/react';
import { ArrowRight, Sparkles, ChevronDown } from 'lucide-react';

export interface ScrollChapter {
  step: string;
  eyebrow: string;
  titleLead: string;
  titleAccent: string;
  description: string;
}

interface ScrollSpriteStageProps {
  id: string;
  theme: 'light' | 'dark';
  bgHex: string;
  borderClass: string;
  sequenceBasePath: string; // e.g. '/sequences/floral'
  posterSrc: string;
  sheetCount?: number; // 7 sheets * 9 frames = 63 frames
  cols?: number;
  rows?: number;
  frameWidth?: number;
  frameHeight?: number;
  chapters: ScrollChapter[];
  ctaLabel: string;
  onCtaClick: () => void;
  progressLabel: string; // e.g. 'Bloom' or 'Craft'
  scrollCueText: string;
}

/**
 * Apple-grade zero-lag scroll-scrubbed 3D sequence stage.
 * Uses pre-decoded WebP sprite sheets drawn to an opaque <canvas> ONLY when scroll frame changes.
 * Zero video decoder stalls, zero eternal rAF loops, zero React re-renders per scroll frame.
 */
export const ScrollSpriteStage: React.FC<ScrollSpriteStageProps> = ({
  id,
  theme,
  bgHex,
  borderClass,
  sequenceBasePath,
  posterSrc,
  sheetCount = 12,
  cols = 3,
  rows = 3,
  frameWidth = 960,
  frameHeight = 540,
  chapters,
  ctaLabel,
  onCtaClick,
  progressLabel,
  scrollCueText,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pctBadgeRef = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);
  const sheetsRef = useRef<(HTMLImageElement | null)[]>(Array(sheetCount).fill(null));
  const lastFrameRef = useRef(-1);
  const currentFrameRef = useRef(0);
  const targetProgressRef = useRef(0);
  const displayProgressRef = useRef(0);
  const animRafRef = useRef<number | null>(null);
  const hasStartedLoadRef = useRef(false);

  const [chapterIdx, setChapterIdx] = useState(0);
  const chapterIdxRef = useRef(0);

  const totalFrames = sheetCount * cols * rows;
  const isDark = theme === 'dark';

  // Draw a specific frame index onto the canvas with crisp object-cover centering + subtle desktop offset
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

    // Cover calculation matching object-cover + right editorial balance on desktop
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
      // On desktop/tablet keep focal center slightly right so left editorial copy stays uncluttered
      const shiftRatio = window.innerWidth >= 640 ? 0.08 : 0;
      dx = (cw - dw) / 2 + cw * shiftRatio;
    }

    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, cw, ch);
    ctx.drawImage(sheet, sx, sy, frameWidth, frameHeight, dx, dy, dw, dh);
    lastFrameRef.current = frameIdx;
  };

  // Resize canvas to crisp CSS size (capped DPR 1.5 for razor-sharp visuals without 4K fillrate cost)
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

  // Lazy-load and pre-decode sprite sheets ONLY when user approaches section (within 900px)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasStartedLoadRef.current) {
          hasStartedLoadRef.current = true;
          for (let i = 0; i < sheetCount; i++) {
            const img = new Image();
            img.decoding = 'async';
            img.src = `${sequenceBasePath}/sheet_${i + 1}.webp`;
            img.onload = () => {
              // Pre-decode off main thread so scroll drawImage has 0ms decode hitch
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
          observer.disconnect();
        }
      },
      { rootMargin: '900px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [sequenceBasePath, sheetCount, cols, rows]);

  // Direct scroll tracking + demand-driven lerp so wheel ticks glide sequentially through every frame (0% idle CPU)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const stepInterpolation = () => {
    const target = targetProgressRef.current;
    const current = displayProgressRef.current;
    const diff = target - current;

    if (Math.abs(diff) < 0.0008) {
      displayProgressRef.current = target;
      animRafRef.current = null;
    } else {
      // Smooth velocity-weighted easing: glides slowly across intermediate frames with luxury weight
      displayProgressRef.current = current + diff * 0.11;
      animRafRef.current = requestAnimationFrame(stepInterpolation);
    }

    const p = Math.max(0, Math.min(0.999, displayProgressRef.current));
    const targetFrame = Math.min(totalFrames - 1, Math.floor(p * totalFrames));
    currentFrameRef.current = targetFrame;

    if (targetFrame !== lastFrameRef.current) {
      drawFrame(targetFrame);
    }

    const pct = Math.round(p * 100);
    if (pctBadgeRef.current) {
      pctBadgeRef.current.textContent = `${progressLabel} ${pct}%`;
    }
    if (cueRef.current) {
      cueRef.current.style.opacity = pct > 8 ? '0' : '0.85';
    }

    const nextChapter = p < 0.34 ? 0 : p < 0.72 ? 1 : 2;
    if (nextChapter !== chapterIdxRef.current) {
      chapterIdxRef.current = nextChapter;
      setChapterIdx(nextChapter);
    }
  };

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    targetProgressRef.current = Math.max(0, Math.min(0.999, latest));
    if (animRafRef.current === null) {
      animRafRef.current = requestAnimationFrame(stepInterpolation);
    }
  });

  useEffect(() => {
    return () => {
      if (animRafRef.current !== null) {
        cancelAnimationFrame(animRafRef.current);
      }
    };
  }, []);

  const chapter = chapters[chapterIdx];

  return (
    <section
      ref={containerRef}
      id={id}
      style={{ backgroundColor: bgHex }}
      className={`relative h-[300vh] md:h-[360vh] border-b ${borderClass} ${
        isDark ? 'text-[#FDFBF7]' : 'text-[#2B2523]'
      }`}
    >
      {/* Sticky Viewport */}
      <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center">
        {/* Instant Poster Fallback underneath Canvas */}
        <img
          src={posterSrc}
          alt={chapter.titleAccent}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover object-center sm:translate-x-[8%] pointer-events-none"
        />

        {/* Hardware-Accelerated Sprite Canvas (0ms seek latency) */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none"
        />

        {/* Seamless Corner Mask to blend bottom-right Gemini mark cleanly */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: isDark
              ? 'radial-gradient(circle at 95% 93%, rgba(18,14,12,0.98) 0%, rgba(18,14,12,0.75) 7%, transparent 16%)'
              : 'radial-gradient(circle at 96% 94%, rgba(234,227,215,0.98) 0%, rgba(234,227,215,0.75) 7%, transparent 16%)',
          }}
        />

        {/* Edge-only Desktop Readability Scrim (Zero milky wash on centerpiece) */}
        <div
          className="hidden sm:block absolute inset-0 pointer-events-none"
          style={{
            background: isDark
              ? 'linear-gradient(90deg, rgba(18,14,12,0.88) 0%, rgba(18,14,12,0.45) 24%, rgba(18,14,12,0) 44%)'
              : 'linear-gradient(90deg, rgba(234,227,215,0.78) 0%, rgba(234,227,215,0.34) 22%, rgba(234,227,215,0) 42%)',
          }}
        />

        {/* Compact Mobile Bottom Scrim */}
        <div
          className="sm:hidden absolute inset-0 pointer-events-none"
          style={{
            background: isDark
              ? 'linear-gradient(0deg, rgba(18,14,12,0.94) 0%, rgba(18,14,12,0.58) 30%, rgba(18,14,12,0) 48%)'
              : 'linear-gradient(0deg, rgba(234,227,215,0.90) 0%, rgba(234,227,215,0.48) 28%, rgba(234,227,215,0) 46%)',
          }}
        />

        {/* Editorial Content Overlay */}
        <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-14 w-full relative z-20 flex flex-col justify-end sm:justify-center h-full pb-16 sm:pb-0">
          <div className="max-w-md">
            <AnimatePresence mode="wait">
              <motion.div
                key={chapter.step}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
              >
                <div
                  className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-[10px] font-bold uppercase tracking-[0.2em] mb-3.5 shadow-xs ${
                    isDark
                      ? 'bg-[#211A16]/90 border-[#E5B97A]/35 text-[#E5B97A]'
                      : 'bg-white/90 border-[#D4C5B6]/70 text-[#9A5B2F]'
                  }`}
                >
                  <Sparkles className={`w-3 h-3 ${isDark ? 'text-[#E5B97A]' : 'text-[#E86C60]'}`} />
                  <span>{chapter.eyebrow}</span>
                </div>

                <h2
                  className={`font-serif text-3xl sm:text-5xl font-bold tracking-tight leading-[1.06] mb-3 ${
                    isDark
                      ? 'text-[#FDFBF7] drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]'
                      : 'text-[#2B2523]'
                  }`}
                >
                  {chapter.titleLead}
                  <span
                    className={`block italic font-semibold ${
                      isDark ? 'text-[#E5B97A]' : 'text-[#9A5B2F]'
                    }`}
                  >
                    {chapter.titleAccent}
                  </span>
                </h2>

                <p
                  className={`text-xs sm:text-sm leading-relaxed mb-6 max-w-sm ${
                    isDark
                      ? 'text-[#EAE0D5] drop-shadow-[0_1px_8px_rgba(0,0,0,0.85)]'
                      : 'text-[#4A3F39]'
                  }`}
                >
                  {chapter.description}
                </p>
              </motion.div>
            </AnimatePresence>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={onCtaClick}
                className={`shimmer-hover px-6 py-3 rounded-full text-white font-bold text-xs uppercase tracking-wider shadow-lg active:scale-95 transition-all flex items-center gap-2 ${
                  isDark
                    ? 'bg-[#C68B59] hover:bg-[#D69B69]'
                    : 'bg-[#2B2523] hover:bg-[#E86C60]'
                }`}
              >
                <span>{ctaLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              {/* Direct-DOM updated progress badge (0 React re-renders) */}
              <div
                ref={pctBadgeRef}
                className={`px-3.5 py-2.5 rounded-full border text-[11px] font-bold tabular-nums ${
                  isDark
                    ? 'bg-[#211A16]/90 border-white/15 text-[#FDFBF7]'
                    : 'bg-white/90 border-[#D4C5B6]/70 text-[#2B2523]'
                }`}
              >
                {progressLabel} 0%
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Scroll Cue */}
        <div
          ref={cueRef}
          className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1 transition-opacity duration-300 pointer-events-none opacity-85"
        >
          <span
            className={`text-[10px] font-bold uppercase tracking-[0.25em] ${
              isDark ? 'text-[#D8CBB8]' : 'text-[#6B5B53]'
            }`}
          >
            {scrollCueText}
          </span>
          <ChevronDown
            className={`w-4 h-4 animate-bounce ${
              isDark ? 'text-[#E5B97A]' : 'text-[#9A5B2F]'
            }`}
          />
        </div>

        {/* Right-Edge Chapter Progress Dots */}
        <div className="hidden sm:flex flex-col items-center gap-2.5 absolute right-6 lg:right-10 top-1/2 -translate-y-1/2 z-20">
          {chapters.map((c, idx) => (
            <div
              key={c.step}
              className={`rounded-full transition-all duration-300 ${
                idx === chapterIdx
                  ? `w-2.5 h-7 ${isDark ? 'bg-[#E5B97A]' : 'bg-[#2B2523]'}`
                  : `w-2 h-2 ${isDark ? 'bg-white/25' : 'bg-[#2B2523]/25'}`
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
