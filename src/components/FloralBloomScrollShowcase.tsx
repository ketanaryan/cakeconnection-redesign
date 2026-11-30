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

interface FloralBloomScrollShowcaseProps {
  onExploreWedding: () => void;
}

const CHAPTERS = [
  {
    step: '01',
    eyebrow: 'Floral Couture • Scroll to Bloom',
    titleLead: 'PETALS THAT',
    titleAccent: 'TELL A STORY',
    description:
      'Every celebration begins with delicate botanicals and French pastry artistry—captured in sunlit 3D motion.',
  },
  {
    step: '02',
    eyebrow: 'Handcrafted Assembly',
    titleLead: 'WOVEN IN',
    titleAccent: 'PURE LUXURY',
    description:
      'Keep scrolling as blush English roses, white lilies, and pastel tulips gather organically into a bespoke centerpiece.',
  },
  {
    step: '03',
    eyebrow: 'The Royal Collection',
    titleLead: 'DESIGNED FOR',
    titleAccent: 'MILESTONES',
    description:
      'Pair our 100% eggless couture tier cakes with fresh handcrafted floral bouquets for unforgettable Vadodara celebrations.',
  },
];

export const FloralBloomScrollShowcase: React.FC<FloralBloomScrollShowcaseProps> = ({
  onExploreWedding,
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

  // Smooth spring-damped progress so mouse wheel & touch scrub like butter
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 24,
    restDelta: 0.0005,
  });

  // 3D Mouse Tilt & Foreground Parallax
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothMouseX = useSpring(mouseX, { stiffness: 70, damping: 20 });
  const smoothMouseY = useSpring(mouseY, { stiffness: 70, damping: 20 });

  const stageRotateX = useTransform(smoothMouseY, [-0.5, 0.5], [3.5, -3.5]);
  const stageRotateY = useTransform(smoothMouseX, [-0.5, 0.5], [-4.5, 4.5]);
  const fgLayerX = useTransform(smoothMouseX, [-0.5, 0.5], [-28, 28]);
  const fgLayerY = useTransform(smoothMouseY, [-0.5, 0.5], [-20, 20]);

  // Subtle 3D zoom-in & depth lift without stretching pixels
  const stageScale = useTransform(smoothProgress, [0, 0.5, 1], [1, 1.015, 1]);

  // Sync video currentTime with smoothProgress via requestAnimationFrame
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

  // Dedicated rAF loop for ultra-smooth frame-accurate seeking without flooding decoder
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

  // Ensure mobile Safari / Chrome loads metadata & first frame immediately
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

  const chapter = CHAPTERS[chapterIdx];

  return (
    <section
      ref={containerRef}
      id="floral-couture"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative h-[240vh] md:h-[280vh] bg-[#EAE3D7] text-[#2B2523] border-b border-[#DFD5C5]"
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
            src="/videos/floral-bloom-3d.mp4"
            poster="/images/floral-bloom-poster.jpg"
            muted
            playsInline
            preload="auto"
            className="w-full h-full object-cover object-center sm:translate-x-[8%] lg:translate-x-[10%] contrast-[1.04] saturate-[1.06]"
          />

          {/* Seamless Cream Corner Mask (blends bottom-right watermark into #EAE3D7) */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at 96% 94%, rgba(234,227,215,0.98) 0%, rgba(234,227,215,0.75) 7%, transparent 16%)',
            }}
          />

          {/* Left Desktop Readability Scrim (Tight edge-only — zero milky haze over bouquet) */}
          <div
            className="hidden sm:block absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(234,227,215,0.72) 0%, rgba(234,227,215,0.32) 22%, rgba(234,227,215,0) 42%)',
            }}
          />

          {/* Mobile Bottom Scrim (Compact bottom-only — keeps bouquet 100% crisp) */}
          <div
            className="sm:hidden absolute inset-0"
            style={{
              background:
                'linear-gradient(0deg, rgba(234,227,215,0.88) 0%, rgba(234,227,215,0.45) 28%, rgba(234,227,215,0) 46%)',
            }}
          />
        </motion.div>

        {/* Foreground 3D Parallax Floating Gold & Petal Specks (Z-Depth Layer) */}
        <motion.div
          style={{ x: fgLayerX, y: fgLayerY }}
          className="hidden sm:block absolute inset-0 pointer-events-none z-10 overflow-hidden"
        >
          {[
            { top: '20%', left: '62%', size: 6, color: 'rgba(232,108,96,0.35)' },
            { top: '34%', left: '82%', size: 8, color: 'rgba(229,185,122,0.55)' },
            { top: '68%', left: '54%', size: 5, color: 'rgba(232,108,96,0.30)' },
            { top: '74%', left: '84%', size: 7, color: 'rgba(255,255,255,0.75)' },
            { top: '16%', left: '76%', size: 4, color: 'rgba(229,185,122,0.50)' },
          ].map((dot, idx) => (
            <span
              key={idx}
              className="absolute rounded-full blur-[0.5px]"
              style={{
                top: dot.top,
                left: dot.left,
                width: dot.size,
                height: dot.size,
                backgroundColor: dot.color,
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
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/75 backdrop-blur-sm border border-[#D4C5B6]/60 text-[10px] font-bold uppercase tracking-[0.2em] text-[#9A5B2F] mb-3.5 shadow-xs">
                  <Sparkles className="w-3 h-3 text-[#E86C60]" />
                  <span>{chapter.eyebrow}</span>
                </div>

                <h2 className="font-serif text-3xl sm:text-5xl font-bold text-[#2B2523] tracking-tight leading-[1.06] mb-3">
                  {chapter.titleLead}
                  <span className="block italic font-semibold text-[#9A5B2F]">
                    {chapter.titleAccent}
                  </span>
                </h2>

                <p className="text-xs sm:text-sm text-[#4A3F39] leading-relaxed mb-6 max-w-sm">
                  {chapter.description}
                </p>
              </motion.div>
            </AnimatePresence>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={onExploreWedding}
                className="shimmer-hover px-6 py-3 rounded-full bg-[#2B2523] hover:bg-[#E86C60] text-white font-bold text-xs uppercase tracking-wider shadow-lg active:scale-95 transition-all flex items-center gap-2"
              >
                <span>Explore Wedding &amp; Gifting</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              {/* Live Bloom Progress Pill */}
              <div className="px-3.5 py-2.5 rounded-full bg-white/70 backdrop-blur-sm border border-[#D4C5B6]/60 text-[11px] font-bold text-[#2B2523] tabular-nums">
                Bloom {scrollPct}%
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Scroll Cue (Fades out once user starts blooming) */}
        <div
          className={`absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1 transition-opacity duration-300 pointer-events-none ${
            scrollPct > 12 ? 'opacity-0' : 'opacity-80'
          }`}
        >
          <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#6B5B53]">
            Scroll to Bloom
          </span>
          <ChevronDown className="w-4 h-4 text-[#9A5B2F] animate-bounce" />
        </div>

        {/* Right-Edge Chapter Progress Dots */}
        <div className="hidden sm:flex flex-col items-center gap-2.5 absolute right-6 lg:right-10 top-1/2 -translate-y-1/2 z-20">
          {CHAPTERS.map((c, idx) => (
            <div
              key={c.step}
              className={`rounded-full transition-all duration-300 ${
                idx === chapterIdx ? 'w-2.5 h-7 bg-[#2B2523]' : 'w-2 h-2 bg-[#2B2523]/25'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
