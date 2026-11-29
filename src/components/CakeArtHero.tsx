import React, { useState, useRef } from 'react';
import { ArrowRight, Sparkles, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from 'motion/react';
import { CakeProduct } from '../types';

interface CakeArtHeroProps {
  featuredCakes: CakeProduct[];
  onOrderCake: (cake: CakeProduct, weight: string) => void;
  onOpenStudio: () => void;
}

interface HeroScene {
  id: string;
  theme: 'dark' | 'cream' | 'taupe';
  image: string;
  eyebrow: string;
  titleLine1: string;
  titleLine2: string;
  subtitle: string;
  ctaLabel: string;
  cakeIndex: number;
  align: 'left' | 'bottom-left';
}

const HERO_SCENES: HeroScene[] = [
  {
    id: 'velvet-crumb',
    theme: 'dark',
    image: '/images/hero-velvet-crumb.jpg',
    eyebrow: 'Cake Connection • 100% Pure Eggless',
    titleLine1: 'BAKED TO BE',
    titleLine2: 'REMEMBERED.',
    subtitle:
      '54% Callebaut Belgian chocolate drip, 24K gold leaf, and fresh berries. Baked live in Vadodara with 90-min express delivery.',
    ctaLabel: 'Shop All Cakes',
    cakeIndex: 0,
    align: 'left',
  },
  {
    id: 'perfect-cheesecake',
    theme: 'cream',
    image: '/images/hero-cheesecake-pour.jpg',
    eyebrow: 'Signature Collection • 100% Eggless',
    titleLine1: 'THE ART OF PERFECT',
    titleLine2: 'CHEESECAKE',
    subtitle:
      'Rich, creamy & bursting with wild blueberries under warm pouring Belgian dark chocolate ganache.',
    ctaLabel: 'Order Now',
    cakeIndex: 2,
    align: 'left',
  },
  {
    id: 'cacao-floral',
    theme: 'taupe',
    image: '/images/hero-floral-3d.jpg',
    eyebrow: '3D Couture Tiers • Vadodara Atelier',
    titleLine1: 'OUR BAKERY',
    titleLine2: 'CREATIONS',
    subtitle:
      'Grand 3-tier floral wedding centerpieces crafted with pure dairy cream, French macarons & artisanal finesse.',
    ctaLabel: 'Design Your Cake',
    cakeIndex: 1,
    align: 'bottom-left',
  },
];

export const CakeArtHero: React.FC<CakeArtHeroProps> = ({
  featuredCakes,
  onOrderCake,
  onOpenStudio,
}) => {
  const [sceneIdx, setSceneIdx] = useState(0);
  const containerRef = useRef<HTMLElement>(null);

  // Subtle 3D mouse-tracking camera parallax
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 70, damping: 22 });
  const smoothY = useSpring(mouseY, { stiffness: 70, damping: 22 });

  const imgX = useTransform(smoothX, [-0.5, 0.5], [14, -14]);
  const imgY = useTransform(smoothY, [-0.5, 0.5], [10, -10]);
  const textX = useTransform(smoothX, [-0.5, 0.5], [-6, 6]);
  const textY = useTransform(smoothY, [-0.5, 0.5], [-4, 4]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const scene = HERO_SCENES[sceneIdx];
  const activeCake = featuredCakes[scene.cakeIndex] || featuredCakes[0];
  const isDark = scene.theme === 'dark';

  const handlePrev = () => setSceneIdx((prev) => (prev - 1 + HERO_SCENES.length) % HERO_SCENES.length);
  const handleNext = () => setSceneIdx((prev) => (prev + 1) % HERO_SCENES.length);

  return (
    <section
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative w-full h-[540px] sm:h-[620px] lg:h-[700px] overflow-hidden flex items-center transition-colors duration-700 ${
        isDark ? 'bg-[#120B07]' : scene.theme === 'cream' ? 'bg-[#EFE8DD]' : 'bg-[#D8CBB8]'
      }`}
    >
      {/* FULL-BLEED BESPOKE 3D STUDIO PHOTOGRAPHY */}
      <AnimatePresence mode="wait">
        <motion.div
          key={scene.id}
          initial={{ opacity: 0, scale: 1.06 }}
          animate={{ opacity: 1, scale: 1.03 }}
          exit={{ opacity: 0, scale: 1.01 }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          style={{ x: imgX, y: imgY }}
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          <img
            src={scene.image}
            alt={`${scene.titleLine1} ${scene.titleLine2}`}
            className="w-full h-full object-cover object-center sm:object-[60%_center]"
          />

          {/* Subtle Left-Side Readability Scrim (Leaves Cake 100% Unobstructed) */}
          <div
            className="absolute inset-0"
            style={{
              background: isDark
                ? 'linear-gradient(90deg, rgba(16,10,6,0.88) 0%, rgba(16,10,6,0.52) 38%, rgba(16,10,6,0.05) 75%)'
                : 'linear-gradient(90deg, rgba(242,235,224,0.92) 0%, rgba(242,235,224,0.68) 34%, rgba(242,235,224,0) 68%)',
            }}
          />
          {/* Mobile Bottom Scrim for Legibility */}
          <div
            className="absolute inset-0 sm:hidden"
            style={{
              background: isDark
                ? 'linear-gradient(0deg, rgba(16,10,6,0.88) 0%, rgba(16,10,6,0.35) 55%, transparent 100%)'
                : 'linear-gradient(0deg, rgba(242,235,224,0.92) 0%, rgba(242,235,224,0.35) 55%, transparent 100%)',
            }}
          />
        </motion.div>
      </AnimatePresence>

      {/* Left / Right Minimalist Carousel Arrows (Video 1 Style) */}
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

      {/* EDITORIAL FLOATING TYPOGRAPHY OVERLAY (Positioned Cleanly on Left) */}
      <div className="max-w-7xl mx-auto px-12 sm:px-16 lg:px-20 w-full relative z-20 flex flex-col justify-end sm:justify-center h-full pb-14 sm:pb-0">
        <AnimatePresence mode="wait">
          <motion.div
            key={scene.id}
            style={{ x: textX, y: textY }}
            initial={{ opacity: 0, y: 18 }}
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
                className={`shimmer-hover px-7 py-3 rounded-full font-bold text-xs uppercase tracking-wider shadow-xl active:scale-95 transition-all flex items-center gap-2 ${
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
                className={`px-6 py-3 rounded-full font-bold text-xs uppercase tracking-wider border backdrop-blur-md transition-all flex items-center gap-1.5 ${
                  isDark
                    ? 'bg-white/10 hover:bg-white/20 text-white border-white/25'
                    : 'bg-white/75 hover:bg-white text-[#2B2523] border-[#2B2523]/20'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-[#E86C60]" />
                <span>Live Oven Studio</span>
              </button>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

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
