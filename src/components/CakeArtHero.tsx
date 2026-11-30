import React, { useState, useRef, useEffect, lazy, Suspense } from 'react';
import { ArrowRight, RotateCw, Film, Sparkles } from 'lucide-react';
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform, useScroll } from 'motion/react';
import { CakeProduct } from '../types';
import type { HeroSceneId } from './Hero3DCanvas';

const Hero3DCanvas = lazy(() =>
  import('./Hero3DCanvas').then((m) => ({ default: m.Hero3DCanvas }))
);

interface CakeArtHeroProps {
  featuredCakes: CakeProduct[];
  onOrderCake: (cake: CakeProduct, weight: string) => void;
}

interface HeroSceneConfig {
  id: string;
  scene3DId: HeroSceneId;
  theme: 'dark' | 'cream' | 'taupe';
  image: string;
  video?: string;
  eyebrow: string;
  titleLine1: string;
  titleLine2: string;
  subtitle: string;
  ctaLabel: string;
  cakeIndex: number;
}

const HERO_SCENES: HeroSceneConfig[] = [
  {
    id: 'perfect-cheesecake',
    scene3DId: 'perfect-cheesecake',
    theme: 'cream',
    image: '/images/hero-cheesecake-pour.jpg',
    video: '/videos/hero-cheesecake-pour.mp4',
    eyebrow: 'Cacao & Cream • 100% Eggless',
    titleLine1: 'THE ART OF PERFECT',
    titleLine2: 'CHEESECAKE',
    subtitle:
      'Rich, creamy & bursting with wild blueberries under warm pouring Belgian dark chocolate ganache.',
    ctaLabel: 'Order Now',
    cakeIndex: 2,
  },
  {
    id: 'cacao-floral',
    scene3DId: 'cacao-floral',
    theme: 'taupe',
    image: '/images/hero-floral-3d.jpg',
    video: '/videos/hero-floral-3d.mp4',
    eyebrow: '3D Couture Tiers • Vadodara Atelier',
    titleLine1: 'OUR BAKERY',
    titleLine2: 'CREATIONS',
    subtitle:
      'Grand 3-tier floral celebration cake surrounded by French macarons, croissants & pure dairy cream.',
    ctaLabel: 'Design Your Cake',
    cakeIndex: 1,
  },
  {
    id: 'velvet-crumb',
    scene3DId: 'velvet-crumb',
    theme: 'dark',
    image: '/images/hero-velvet-crumb.jpg',
    video: '/videos/hero-velvet-crumb.mp4',
    eyebrow: 'Velvet Atelier • 100% Pure Eggless',
    titleLine1: 'BAKED TO BE',
    titleLine2: 'REMEMBERED.',
    subtitle:
      '54% Callebaut Belgian chocolate drip, 24K edible gold leaf, and fresh berries. Baked live in Vadodara with 90-min express delivery.',
    ctaLabel: 'Shop All Cakes',
    cakeIndex: 0,
  },
];

export const CakeArtHero: React.FC<CakeArtHeroProps> = ({
  featuredCakes,
  onOrderCake,
}) => {
  const [sceneIdx, setSceneIdx] = useState(0);
  const [viewMode, setViewMode] = useState<'3d' | 'video'>('3d');
  const [spotlightPos, setSpotlightPos] = useState({ x: 65, y: 45 });
  const [isPaused, setIsPaused] = useState(false);
  const containerRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Pause hero video when scrolled offscreen so slow phones free 100% GPU video decoding
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        const vid = videoRef.current;
        if (!vid) return;
        if (entry.isIntersecting) {
          vid.play().catch(() => {});
        } else {
          vid.pause();
        }
      },
      { threshold: 0.05 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [sceneIdx, viewMode]);

  // Auto-advance carousel every 14s (pauses on hover)
  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setSceneIdx((prev) => (prev + 1) % HERO_SCENES.length);
    }, 14000);
    return () => clearInterval(timer);
  }, [isPaused]);

  // Smooth 3D perspective & depth parallax
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 75, damping: 22 });
  const smoothY = useSpring(mouseY, { stiffness: 75, damping: 22 });

  const bgRotateX = useTransform(smoothY, [-0.5, 0.5], [2.5, -2.5]);
  const bgRotateY = useTransform(smoothX, [-0.5, 0.5], [-3.5, 3.5]);
  const bgTranslateX = useTransform(smoothX, [-0.5, 0.5], [18, -18]);
  const bgTranslateY = useTransform(smoothY, [-0.5, 0.5], [12, -12]);

  const fgParticleX = useTransform(smoothX, [-0.5, 0.5], [-32, 32]);
  const fgParticleY = useTransform(smoothY, [-0.5, 0.5], [-24, 24]);

  // Scroll-driven depth parallax (background glides slower, text lifts gently)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });
  const scrollBgY = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const scrollBgScale = useTransform(scrollYProgress, [0, 1], [1, 1.08]);
  const scrollTextY = useTransform(scrollYProgress, [0, 1], [0, -45]);
  const scrollTextOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.15]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!containerRef.current || window.innerWidth < 768) return;
    const rect = containerRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    mouseX.set(nx - 0.5);
    mouseY.set(ny - 0.5);
    setSpotlightPos({ x: nx * 100, y: ny * 100 });
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
    setSpotlightPos({ x: 65, y: 45 });
  };

  const scene = HERO_SCENES[sceneIdx];
  const activeCake = featuredCakes[scene.cakeIndex] || featuredCakes[0];
  const isDark = scene.theme === 'dark';

  return (
    <section
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => { handleMouseLeave(); setIsPaused(false); }}
      onMouseEnter={() => setIsPaused(true)}
      className={`relative w-full h-[560px] sm:h-[640px] lg:h-[720px] overflow-hidden flex items-center transition-colors duration-700 ${
        isDark ? 'bg-[#120B07]' : scene.theme === 'cream' ? 'bg-[#EFE8DD]' : 'bg-[#D8CBB8]'
      }`}
      style={{ perspective: '1200px' }}
    >
      {/* Top Right Luxury View Mode Switcher: 3D Atelier vs Cinema Reel */}
      <div className="absolute top-4 right-4 sm:top-5 sm:right-8 z-40 flex items-center bg-white/80 dark:bg-black/60 backdrop-blur-md p-1 rounded-full border border-stone-200/70 dark:border-stone-700/60 shadow-lg">
        <button
          onClick={() => setViewMode('3d')}
          className={`px-3 sm:px-3.5 py-1.5 rounded-full text-[11px] sm:text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
            viewMode === '3d'
              ? isDark
                ? 'bg-[#E5B97A] text-[#120B07] shadow-sm'
                : 'bg-[#2B2523] text-white shadow-sm'
              : isDark
              ? 'text-stone-300 hover:text-white'
              : 'text-stone-600 hover:text-[#2B2523]'
          }`}
        >
          <RotateCw className="w-3.5 h-3.5" />
          <span>3D Model 360°</span>
        </button>
        <button
          onClick={() => setViewMode('video')}
          className={`px-3 sm:px-3.5 py-1.5 rounded-full text-[11px] sm:text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
            viewMode === 'video'
              ? isDark
                ? 'bg-[#E5B97A] text-[#120B07] shadow-sm'
                : 'bg-[#2B2523] text-white shadow-sm'
              : isDark
              ? 'text-stone-300 hover:text-white'
              : 'text-stone-600 hover:text-[#2B2523]'
          }`}
        >
          <Film className="w-3.5 h-3.5" />
          <span>Cinema Reel</span>
        </button>
      </div>

      {viewMode === '3d' ? (
        /* INTERACTIVE 3D WEBGL ATELIER STAGE (OPTION 1) */
        <div className="absolute inset-0 w-full h-full flex items-center justify-end overflow-hidden z-10 pointer-events-auto">
          {/* Subtle Ambient Radial Lighting Gradient matching theme */}
          <div
            className="absolute inset-0 pointer-events-none transition-colors duration-700"
            style={{
              background: isDark
                ? 'radial-gradient(circle at 68% 50%, rgba(55, 32, 18, 0.45) 0%, rgba(18, 11, 7, 0.95) 75%)'
                : scene.theme === 'cream'
                ? 'radial-gradient(circle at 68% 50%, rgba(255, 248, 238, 0.85) 0%, rgba(239, 232, 221, 0.95) 75%)'
                : 'radial-gradient(circle at 68% 50%, rgba(245, 238, 228, 0.85) 0%, rgba(216, 203, 184, 0.95) 75%)',
            }}
          />

          {/* 3D WebGL Canvas Stage */}
          <div className="w-full md:w-[62%] lg:w-[65%] h-[58%] md:h-full relative flex items-center justify-center">
            <Suspense
              fallback={
                <div className="flex items-center justify-center w-full h-full">
                  <div className="w-12 h-12 rounded-full border-2 border-[#E5B97A] border-t-transparent animate-spin" />
                </div>
              }
            >
              <Hero3DCanvas sceneId={scene.scene3DId} />
            </Suspense>

            {/* 360° Drag Cue Indicator Badge */}
            <div className="absolute bottom-5 md:bottom-8 right-6 md:right-12 z-20 pointer-events-none">
              <div
                className={`px-3.5 py-1.5 rounded-full backdrop-blur-md text-[11px] font-semibold flex items-center gap-2 shadow-lg border transition-all ${
                  isDark
                    ? 'bg-black/60 text-[#E5B97A] border-[#E5B97A]/30'
                    : 'bg-white/85 text-[#2B2523] border-[#EFEAE4]'
                }`}
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span>Drag 360° to rotate cake</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* FULL-BLEED 8K CINEMA VIDEO LOOP */
        <motion.div
          style={{ y: scrollBgY, scale: scrollBgScale }}
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={scene.id}
              initial={{ opacity: 0, scale: 1.09 }}
              animate={{ opacity: 1, scale: 1.05 }}
              exit={{ opacity: 0, scale: 1.02 }}
              transition={{ duration: 0.75, ease: 'easeOut' }}
              style={{
                rotateX: bgRotateX,
                rotateY: bgRotateY,
                x: bgTranslateX,
                y: bgTranslateY,
                transformStyle: 'preserve-3d',
              }}
              className="absolute inset-0 w-full h-full pointer-events-none"
            >
              {scene.video ? (
                <video
                  ref={videoRef}
                  key={scene.video}
                  src={scene.video}
                  poster={scene.image}
                  autoPlay
                  muted
                  playsInline
                  preload="metadata"
                  onEnded={() => setSceneIdx((prev) => (prev + 1) % HERO_SCENES.length)}
                  className="w-full h-full object-cover object-center sm:translate-x-[6%] lg:translate-x-[8%] scale-[1.08]"
                />
              ) : (
                <motion.img
                  src={scene.image}
                  alt={`${scene.titleLine1} ${scene.titleLine2}`}
                  animate={{ scale: [1, 1.035, 1] }}
                  transition={{ repeat: Infinity, duration: 14, ease: 'easeInOut' }}
                  className="w-full h-full object-cover object-center sm:object-[62%_center]"
                />
              )}

              {/* Subtle Corner Vignette */}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background: isDark
                    ? 'radial-gradient(circle at 96% 94%, rgba(18,11,7,0.96) 0%, rgba(18,11,7,0.6) 8%, transparent 18%)'
                    : scene.theme === 'cream'
                    ? 'radial-gradient(circle at 96% 94%, rgba(235,223,205,0.96) 0%, rgba(235,223,205,0.65) 8%, transparent 18%)'
                    : 'radial-gradient(circle at 96% 94%, rgba(216,203,184,0.96) 0%, rgba(216,203,184,0.65) 8%, transparent 18%)',
                }}
              />

              {/* Subtle Specular Studio Light */}
              {isDark && (
                <div
                  className="hidden sm:block absolute inset-0 transition-opacity duration-300 mix-blend-soft-light"
                  style={{
                    background: `radial-gradient(circle 380px at ${spotlightPos.x}% ${spotlightPos.y}%, rgba(255, 232, 185, 0.35) 0%, transparent 72%)`,
                  }}
                />
              )}

              {/* Left-Side Readability Scrim */}
              <div
                className="hidden sm:block absolute inset-0"
                style={{
                  background: isDark
                    ? 'linear-gradient(90deg, rgba(16,10,6,0.78) 0%, rgba(16,10,6,0.32) 32%, rgba(16,10,6,0) 56%)'
                    : 'linear-gradient(90deg, rgba(242,235,224,0.52) 0%, rgba(242,235,224,0.18) 26%, rgba(242,235,224,0) 46%)',
                }}
              />

              {/* Mobile Bottom Scrim */}
              <div
                className="absolute inset-0 sm:hidden"
                style={{
                  background: isDark
                    ? 'linear-gradient(0deg, rgba(14,8,5,0.94) 0%, rgba(14,8,5,0.78) 36%, rgba(14,8,5,0.28) 58%, transparent 76%)'
                    : 'linear-gradient(0deg, rgba(242,235,224,0.68) 0%, rgba(242,235,224,0.16) 30%, transparent 50%)',
                }}
              />
            </motion.div>
          </AnimatePresence>
        </motion.div>
      )}

      {/* Foreground Depth Layer — Floating Ambient Gold / Sugar Dust Particles (Desktop Only) */}
      <motion.div
        style={{ x: fgParticleX, y: fgParticleY }}
        className="hidden sm:block absolute inset-0 pointer-events-none z-10 overflow-hidden"
      >
        {[
          { top: '22%', left: '54%', size: 4, delay: 0 },
          { top: '38%', left: '84%', size: 5, delay: 0.6 },
          { top: '70%', left: '48%', size: 3, delay: 1.1 },
          { top: '60%', left: '78%', size: 4, delay: 0.3 },
          { top: '18%', left: '72%', size: 3, delay: 0.9 },
        ].map((dot, idx) => (
          <motion.span
            key={idx}
            animate={{ y: [-10, 10, -10], opacity: [0.3, 0.85, 0.3] }}
            transition={{ repeat: Infinity, duration: 4 + idx * 0.5, delay: dot.delay }}
            className="absolute rounded-full"
            style={{
              top: dot.top,
              left: dot.left,
              width: dot.size,
              height: dot.size,
              backgroundColor: isDark ? '#FFE28A' : '#FFFFFF',
              boxShadow: isDark ? '0 0 10px #FFD700' : '0 0 10px rgba(255,255,255,0.9)',
            }}
          />
        ))}
      </motion.div>

      {/* EDITORIAL TYPOGRAPHY OVERLAY */}
      <motion.div
        style={{ y: scrollTextY, opacity: scrollTextOpacity }}
        className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-14 w-full relative z-20 flex flex-col justify-end sm:justify-center h-full pb-14 sm:pb-0"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={scene.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="max-w-md lg:max-w-lg"
          >
            <h1
              className={`font-serif text-3xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight leading-[1.06] mb-3.5 ${
                isDark ? 'text-[#FDFBF7] drop-shadow-[0_2px_14px_rgba(0,0,0,0.85)]' : 'text-[#2B2523]'
              }`}
            >
              {scene.titleLine1}
              <span
                className={`block ${
                  isDark ? 'text-[#E5B97A] italic' : 'text-[#2B2523]'
                }`}
              >
                {scene.titleLine2}
              </span>
            </h1>

            <p
              className={`text-xs sm:text-sm lg:text-base leading-relaxed mb-6 max-w-sm ${
                isDark ? 'text-[#F5EFE9] drop-shadow-[0_1px_10px_rgba(0,0,0,0.9)]' : 'text-[#3D332E]'
              }`}
            >
              {scene.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => onOrderCake(activeCake, activeCake.weights[0].weight)}
                className={`shimmer-hover px-7 py-3.5 rounded-full font-bold text-xs uppercase tracking-wider shadow-xl active:scale-95 transition-all flex items-center gap-2 ${
                  isDark
                    ? 'bg-[#C68B59] hover:bg-[#D69B69] text-white'
                    : 'bg-[#2B2523] hover:bg-[#3F3633] text-white'
                }`}
              >
                <span>Order Now</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {/* Bottom Pagination Dots */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2">
        {HERO_SCENES.map((s, idx) => (
          <button
            key={s.id}
            onClick={() => setSceneIdx(idx)}
            aria-label={`View ${s.titleLine1}`}
            className={`h-2 rounded-full transition-all duration-300 ${
              sceneIdx === idx
                ? isDark
                  ? 'w-8 bg-[#E5B97A]'
                  : 'w-8 bg-[#2B2523]'
                : isDark
                ? 'w-2 bg-white/35 hover:bg-white/70'
                : 'w-2 bg-black/25 hover:bg-black/50'
            }`}
          />
        ))}
      </div>
    </section>
  );
};
