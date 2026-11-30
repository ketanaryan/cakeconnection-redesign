import React, { useRef, useState, useEffect } from 'react';
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useMotionValue,
  useMotionValueEvent,
  AnimatePresence,
} from 'motion/react';
import { ArrowRight, Sparkles, ChevronDown } from 'lucide-react';

interface CakeLayerScrollShowcaseProps {
  onExploreTruffles: () => void;
}

const CRAFT_CHAPTERS = [
  {
    step: '01',
    eyebrow: 'Layer by Layer • Scroll to Craft',
    titleLead: 'SPONGE &',
    titleAccent: 'VELVET SOUL',
    description:
      '100% Eggless Belgian cocoa sponge baked fresh to order—stacked with airy Madagascar vanilla bean cream.',
  },
  {
    step: '02',
    eyebrow: '54% Callebaut Pour',
    titleLead: 'SILKEN DARK',
    titleAccent: 'GANACHE',
    description:
      'Keep scrolling as warm, glossy Belgian dark chocolate cascades over three rich tiers in slow, hypnotic ribbons.',
  },
  {
    step: '03',
    eyebrow: 'Atelier Masterpiece',
    titleLead: 'THE ART OF',
    titleAccent: 'THE CAKE',
    description:
      'Crowned with hand-curled dark chocolate shards and whipped cream rosettes—delivered chilled in 90 minutes across Vadodara.',
  },
];

export const CakeLayerScrollShowcase: React.FC<CakeLayerScrollShowcaseProps> = ({
  onExploreTruffles,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const targetTimeRef = useRef(0);
  const [chapterIdx, setChapterIdx] = useState(0);
  const [scrollPct, setScrollPct] = useState(0);

  // Scroll progress across the pinned 260vh stage
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 24,
    restDelta: 0.0005,
  });

  // 3D Mouse Tilt & Foreground Gold Dust Parallax
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothMouseX = useSpring(mouseX, { stiffness: 70, damping: 20 });
  const smoothMouseY = useSpring(mouseY, { stiffness: 70, damping: 20 });

  const stageRotateX = useTransform(smoothMouseY, [-0.5, 0.5], [3.5, -3.5]);
  const stageRotateY = useTransform(smoothMouseX, [-0.5, 0.5], [-4.5, 4.5]);
  const fgLayerX = useTransform(smoothMouseX, [-0.5, 0.5], [-30, 30]);
  const fgLayerY = useTransform(smoothMouseY, [-0.5, 0.5], [-22, 22]);
  const stageScale = useTransform(smoothProgress, [0, 0.5, 1], [1, 1.015, 1]);

  useMotionValueEvent(smoothProgress, 'change', (latest) => {
    const vid = videoRef.current;
    const clamped = Math.max(0, Math.min(0.995, latest));
    setScrollPct(Math.round(clamped * 100));

    const nextChapter = clamped < 0.34 ? 0 : clamped < 0.72 ? 1 : 2;
    if (nextChapter !== chapterIdx) {
      setChapterIdx(nextChapter);
    }

    if (vid && vid.duration && !Number.isNaN(vid.duration)) {
      targetTimeRef.current = clamped * vid.duration;
    }
  });

  // 60fps requestAnimationFrame loop for instant, zero-stutter frame seeking
  useEffect(() => {
    let rafId = 0;
    const syncFrame = () => {
      const vid = videoRef.current;
      if (vid && vid.readyState >= 2 && !vid.seeking) {
        const diff = Math.abs(vid.currentTime - targetTimeRef.current);
        if (diff > 0.015) {
          vid.currentTime = targetTimeRef.current;
        }
      }
      rafId = requestAnimationFrame(syncFrame);
    };
    rafId = requestAnimationFrame(syncFrame);
    return () => cancelAnimationFrame(rafId);
  }, []);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.pause();
    vid.currentTime = 0.05;
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!containerRef.current || window.innerWidth < 768) return;
    const rect = containerRef.current.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const chapter = CRAFT_CHAPTERS[chapterIdx];

  return (
    <section
      ref={containerRef}
      id="cake-craft"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative h-[240vh] md:h-[280vh] bg-[#120E0C] text-[#FDFBF7] border-b border-[#2A201B]"
    >
      {/* Sticky 100vh 3D Stage */}
      <div
        className="sticky top-0 h-screen w-full overflow-hidden flex items-center"
        style={{ perspective: '1200px' }}
      >
        {/* 3D Tilting Video Stage */}
        <motion.div
          style={{
            rotateX: stageRotateX,
            rotateY: stageRotateY,
            scale: stageScale,
            transformStyle: 'preserve-3d',
          }}
          className="absolute inset-0 w-full h-full pointer-events-none will-change-transform"
        >
          <video
            ref={videoRef}
            src="/videos/cake-layers-3d.mp4"
            poster="/images/cake-layers-poster.jpg"
            muted
            playsInline
            preload="auto"
            className="w-full h-full object-cover object-center sm:translate-x-[8%] lg:translate-x-[10%] contrast-[1.05] saturate-[1.05]"
          />

          {/* Seamless Obsidian Corner Mask (hides bottom-right watermark cleanly) */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at 95% 93%, rgba(18,14,12,0.98) 0%, rgba(18,14,12,0.75) 7%, transparent 16%)',
            }}
          />

          {/* Left Desktop Readability Scrim (Edge-only — zero wash on cake) */}
          <div
            className="hidden sm:block absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(18,14,12,0.86) 0%, rgba(18,14,12,0.45) 24%, rgba(18,14,12,0) 44%)',
            }}
          />

          {/* Mobile Bottom Scrim */}
          <div
            className="sm:hidden absolute inset-0"
            style={{
              background:
                'linear-gradient(0deg, rgba(18,14,12,0.94) 0%, rgba(18,14,12,0.58) 30%, rgba(18,14,12,0) 48%)',
            }}
          />
        </motion.div>

        {/* Foreground 3D Parallax 24K Gold Dust Specks */}
        <motion.div
          style={{ x: fgLayerX, y: fgLayerY }}
          className="hidden sm:block absolute inset-0 pointer-events-none z-10 overflow-hidden"
        >
          {[
            { top: '22%', left: '58%', size: 5, color: 'rgba(229,185,122,0.65)' },
            { top: '38%', left: '84%', size: 6, color: 'rgba(255,223,115,0.55)' },
            { top: '72%', left: '52%', size: 4, color: 'rgba(229,185,122,0.50)' },
            { top: '65%', left: '80%', size: 5, color: 'rgba(255,223,115,0.60)' },
            { top: '18%', left: '74%', size: 3, color: 'rgba(255,255,255,0.55)' },
          ].map((dot, idx) => (
            <span
              key={idx}
              className="absolute rounded-full"
              style={{
                top: dot.top,
                left: dot.left,
                width: dot.size,
                height: dot.size,
                backgroundColor: dot.color,
                boxShadow: '0 0 10px rgba(229,185,122,0.65)',
              }}
            />
          ))}
        </motion.div>

        {/* Editorial Content Overlay */}
        <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-14 w-full relative z-20 flex flex-col justify-end sm:justify-center h-full pb-16 sm:pb-0">
          <div className="max-w-md">
            <AnimatePresence mode="wait">
              <motion.div
                key={chapter.step}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
              >
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-sm border border-[#E5B97A]/35 text-[10px] font-bold uppercase tracking-[0.2em] text-[#E5B97A] mb-3.5 shadow-xs">
                  <Sparkles className="w-3 h-3 text-[#E5B97A]" />
                  <span>{chapter.eyebrow}</span>
                </div>

                <h2 className="font-serif text-3xl sm:text-5xl font-bold text-[#FDFBF7] tracking-tight leading-[1.06] mb-3 drop-shadow-[0_2px_14px_rgba(0,0,0,0.85)]">
                  {chapter.titleLead}
                  <span className="block italic font-semibold text-[#E5B97A]">
                    {chapter.titleAccent}
                  </span>
                </h2>

                <p className="text-xs sm:text-sm text-[#EAE0D5] leading-relaxed mb-6 max-w-sm drop-shadow-[0_1px_8px_rgba(0,0,0,0.85)]">
                  {chapter.description}
                </p>
              </motion.div>
            </AnimatePresence>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={onExploreTruffles}
                className="shimmer-hover px-6 py-3 rounded-full bg-[#C68B59] hover:bg-[#D69B69] text-white font-bold text-xs uppercase tracking-wider shadow-xl active:scale-95 transition-all flex items-center gap-2"
              >
                <span>Explore Belgian Truffles</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              {/* Live Craft Progress Pill */}
              <div className="px-3.5 py-2.5 rounded-full bg-white/10 backdrop-blur-sm border border-white/15 text-[11px] font-bold text-[#FDFBF7] tabular-nums">
                Craft {scrollPct}%
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Scroll Cue */}
        <div
          className={`absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1 transition-opacity duration-300 pointer-events-none ${
            scrollPct > 12 ? 'opacity-0' : 'opacity-85'
          }`}
        >
          <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#D8CBB8]">
            Scroll to Layer
          </span>
          <ChevronDown className="w-4 h-4 text-[#E5B97A] animate-bounce" />
        </div>

        {/* Right-Edge Chapter Progress Dots */}
        <div className="hidden sm:flex flex-col items-center gap-2.5 absolute right-6 lg:right-10 top-1/2 -translate-y-1/2 z-20">
          {CRAFT_CHAPTERS.map((c, idx) => (
            <div
              key={c.step}
              className={`rounded-full transition-all duration-300 ${
                idx === chapterIdx ? 'w-2.5 h-7 bg-[#E5B97A]' : 'w-2 h-2 bg-white/25'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
