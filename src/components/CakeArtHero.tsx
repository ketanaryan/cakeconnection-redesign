import React, { useState, useRef, useEffect } from 'react';
import { ArrowRight, Sparkles, ChevronLeft, ChevronRight, Star, Shield, Clock3 } from 'lucide-react';
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform, useScroll } from 'motion/react';
import { CakeProduct } from '../types';

interface CakeArtHeroProps {
  featuredCakes: CakeProduct[];
  onOrderCake: (cake: CakeProduct, weight: string) => void;
  onOpenStudio: () => void;
}

interface HeroSceneConfig {
  id: string;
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
  onOpenStudio,
}) => {
  const [sceneIdx, setSceneIdx] = useState(0);
  const [spotlightPos, setSpotlightPos] = useState({ x: 65, y: 45 });
  const [isPaused, setIsPaused] = useState(false);
  const containerRef = useRef<HTMLElement>(null);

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
    if (!containerRef.current) return;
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

  const handlePrev = () => { setSceneIdx((prev) => (prev - 1 + HERO_SCENES.length) % HERO_SCENES.length); setIsPaused(false); };
  const handleNext = () => { setSceneIdx((prev) => (prev + 1) % HERO_SCENES.length); setIsPaused(false); };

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
      {/* FULL-BLEED 8K PHOTOREALISTIC 3D PERSPECTIVE STAGE + SCROLL PARALLAX */}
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
          {/* Full-Bleed Cinema Video Loop (when available) or Ken Burns Photo */}
          {scene.video ? (
            <video
              key={scene.video}
              src={scene.video}
              poster={scene.image}
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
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

          {/* Subtle Corner Vignette (blends edges & hides bottom-right AI watermark cleanly) */}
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

          {/* Interactive Real-Time Specular Studio Light Following Cursor */}
          <div
            className="absolute inset-0 transition-opacity duration-300 mix-blend-soft-light"
            style={{
              background: `radial-gradient(circle 420px at ${spotlightPos.x}% ${spotlightPos.y}%, rgba(255, 232, 185, 0.55) 0%, transparent 75%)`,
            }}
          />

          {/* Left-Side Readability Scrim (Keeps Real Cake 100% Crisp) */}
          <div
            className="absolute inset-0"
            style={{
              background: isDark
                ? 'linear-gradient(90deg, rgba(16,10,6,0.88) 0%, rgba(16,10,6,0.48) 38%, rgba(16,10,6,0.02) 72%)'
                : 'linear-gradient(90deg, rgba(242,235,224,0.92) 0%, rgba(242,235,224,0.65) 34%, rgba(242,235,224,0) 66%)',
            }}
          />

          {/* Mobile Bottom Scrim */}
          <div
            className="absolute inset-0 sm:hidden"
            style={{
              background: isDark
                ? 'linear-gradient(0deg, rgba(16,10,6,0.9) 0%, rgba(16,10,6,0.35) 55%, transparent 100%)'
                : 'linear-gradient(0deg, rgba(242,235,224,0.92) 0%, rgba(242,235,224,0.35) 55%, transparent 100%)',
            }}
          />
        </motion.div>
      </AnimatePresence>
      </motion.div>

      {/* Foreground Depth Layer — Floating Ambient Gold / Sugar Dust Particles */}
      <motion.div
        style={{ x: fgParticleX, y: fgParticleY }}
        className="absolute inset-0 pointer-events-none z-10 overflow-hidden"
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

      {/* Minimalist Carousel Arrows (Video 1 Style) */}
      <button
        onClick={handlePrev}
        aria-label="Previous Hero Scene"
        className={`absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-30 w-10 h-10 sm:w-11 sm:h-11 rounded-full border backdrop-blur-md flex items-center justify-center transition-all shadow-lg ${
          isDark
            ? 'bg-black/35 hover:bg-[#C68B59] text-white border-white/20'
            : 'bg-white/65 hover:bg-[#2B2523] text-[#2B2523] hover:text-white border-[#2B2523]/15'
        }`}
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <button
        onClick={handleNext}
        aria-label="Next Hero Scene"
        className={`absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-30 w-10 h-10 sm:w-11 sm:h-11 rounded-full border backdrop-blur-md flex items-center justify-center transition-all shadow-lg ${
          isDark
            ? 'bg-black/35 hover:bg-[#C68B59] text-white border-white/20'
            : 'bg-white/65 hover:bg-[#2B2523] text-[#2B2523] hover:text-white border-[#2B2523]/15'
        }`}
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* EDITORIAL TYPOGRAPHY OVERLAY */}
      <motion.div
        style={{ y: scrollTextY, opacity: scrollTextOpacity }}
        className="max-w-7xl mx-auto px-12 sm:px-16 lg:px-20 w-full relative z-20 flex flex-col justify-end sm:justify-center h-full pb-14 sm:pb-0"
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
            <span
              className={`text-[11px] font-bold uppercase tracking-[0.2em] block mb-2.5 ${
                isDark ? 'text-[#E5B97A]' : 'text-[#8C552E]'
              }`}
            >
              {scene.eyebrow}
            </span>

            <h1
              className={`font-serif text-3xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight leading-[1.06] mb-3.5 ${
                isDark ? 'text-[#FDFBF7]' : 'text-[#2B2523]'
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
                isDark ? 'text-[#E5DDD5]' : 'text-[#4E433E]'
              }`}
            >
              {scene.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() =>
                  scene.id === 'cacao-floral'
                    ? onOpenStudio()
                    : onOrderCake(activeCake, activeCake.weights[0].weight)
                }
                className={`shimmer-hover px-7 py-3.5 rounded-full font-bold text-xs uppercase tracking-wider shadow-xl active:scale-95 transition-all flex items-center gap-2 ${
                  isDark
                    ? 'bg-[#C68B59] hover:bg-[#D69B69] text-white'
                    : 'bg-[#2B2523] hover:bg-[#3F3633] text-white'
                }`}
              >
                <span>{scene.ctaLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={onOpenStudio}
                className={`px-6 py-3.5 rounded-full font-bold text-xs uppercase tracking-wider border backdrop-blur-md transition-all flex items-center gap-1.5 ${
                  isDark
                    ? 'bg-white/10 hover:bg-white/20 text-white border-white/25'
                    : 'bg-white/75 hover:bg-white text-[#2B2523] border-[#2B2523]/20'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-[#E86C60]" />
                <span>Live Oven Studio</span>
              </button>
            </div>

            {/* Trust Strip */}
            <div className={`mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] font-semibold uppercase tracking-widest ${isDark ? 'text-white/75' : 'text-[#2B2523]/70'}`}>
              <span className="flex items-center gap-1.5">
                <Star className="w-3 h-3 text-[#E5B97A] fill-[#E5B97A]" />
                4.9★ — 2,400+ Deliveries
              </span>
              <span className={`w-px h-3 ${isDark ? 'bg-white/20' : 'bg-black/15'}`} />
              <span className="flex items-center gap-1.5">
                <Clock3 className="w-3 h-3" />
                90-min Express
              </span>
              <span className={`w-px h-3 ${isDark ? 'bg-white/20' : 'bg-black/15'}`} />
              <span className="flex items-center gap-1.5">
                <Shield className="w-3 h-3" />
                100% Eggless Certified
              </span>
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
