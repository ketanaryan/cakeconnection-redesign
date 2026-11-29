import React, { useState, useRef } from 'react';
import { ArrowRight, Sparkles, ChevronLeft, ChevronRight, Flame } from 'lucide-react';
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from 'motion/react';
import { CakeProduct } from '../types';

interface CakeArtHeroProps {
  featuredCakes: CakeProduct[];
  onOrderCake: (cake: CakeProduct, weight: string) => void;
  onOpenStudio: () => void;
}

interface HeroScene {
  id: string;
  theme: 'dark' | 'taupe' | 'cream';
  bgClass: string;
  eyebrow: string;
  title: string;
  highlight: string;
  subtitle: string;
  ctaLabel: string;
  cakeIndex: number;
  image: string;
  hasChocolatePour?: boolean;
}

const HERO_SCENES: HeroScene[] = [
  {
    id: 'velvet-crumb',
    theme: 'dark',
    bgClass: 'from-[#19110C] via-[#281B13] to-[#120C08] text-[#FDFBF7]',
    eyebrow: 'Velvet Atelier • 100% Pure Eggless',
    title: 'BAKED TO BE',
    highlight: 'REMEMBERED.',
    subtitle:
      'Live-baked in Vadodara upon your order with 54% Callebaut couverture, fresh berries, gold leaf flakes, and 90-minute chilled doorstep delivery.',
    ctaLabel: 'Shop All Cakes',
    cakeIndex: 0,
    image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1000&q=85',
  },
  {
    id: 'perfect-cheesecake',
    theme: 'cream',
    bgClass: 'from-[#F7F3EC] via-[#EFE8DD] to-[#E5DBCC] text-[#2B2523]',
    eyebrow: 'Cacao & Cream • 100% Eggless',
    title: 'THE ART OF PERFECT',
    highlight: 'CHEESECAKE',
    subtitle:
      'Rich, creamy New York baked cheesecake crowned with warm pouring Belgian chocolate ganache and bursting wild blueberries.',
    ctaLabel: 'Order Now',
    cakeIndex: 2,
    image: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=1000&q=85',
    hasChocolatePour: true,
  },
  {
    id: 'cacao-floral',
    theme: 'taupe',
    bgClass: 'from-[#DED3C4] via-[#EFE7DC] to-[#D4C5B2] text-[#2B2523]',
    eyebrow: '3D Couture Wedding & Milestone Tiers',
    title: 'OUR BAKERY',
    highlight: 'CREATIONS',
    subtitle:
      'Sculpted multi-tier floral cakes surrounded by levitating macarons, croissants, cocoa truffles, and pure dairy cream.',
    ctaLabel: 'Design in Live Oven',
    cakeIndex: 1,
    image: 'https://images.unsplash.com/photo-1535254973040-607b474cb50d?auto=format&fit=crop&w=1000&q=85',
  },
];

export const CakeArtHero: React.FC<CakeArtHeroProps> = ({
  featuredCakes,
  onOrderCake,
  onOpenStudio,
}) => {
  const [sceneIdx, setSceneIdx] = useState(0);
  const containerRef = useRef<HTMLElement>(null);

  // Smooth 3D mouse-tracking parallax values
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 90, damping: 20 });
  const smoothY = useSpring(mouseY, { stiffness: 90, damping: 20 });

  const cakeRotateX = useTransform(smoothY, [-0.5, 0.5], [6, -6]);
  const cakeRotateY = useTransform(smoothX, [-0.5, 0.5], [-8, 8]);
  const floatFarX = useTransform(smoothX, [-0.5, 0.5], [-28, 28]);
  const floatFarY = useTransform(smoothY, [-0.5, 0.5], [-22, 22]);
  const floatNearX = useTransform(smoothX, [-0.5, 0.5], [22, -22]);
  const floatNearY = useTransform(smoothY, [-0.5, 0.5], [18, -18]);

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
      className={`relative bg-gradient-to-br ${scene.bgClass} min-h-[600px] lg:min-h-[680px] flex items-center py-12 md:py-16 overflow-hidden transition-colors duration-700 border-b ${
        isDark ? 'border-[#3A2B22]' : 'border-[#E2D6C8]'
      }`}
      style={{ perspective: '1200px' }}
    >
      {/* Dramatic Studio Radial Spotlight */}
      <div
        className="absolute inset-0 pointer-events-none transition-opacity duration-700"
        style={{
          background: isDark
            ? 'radial-gradient(circle at 60% 48%, rgba(212, 163, 115, 0.24) 0%, rgba(232, 108, 96, 0.08) 32%, transparent 68%)'
            : 'radial-gradient(circle at 60% 48%, rgba(255, 255, 255, 0.8) 0%, rgba(198, 139, 89, 0.12) 45%, transparent 75%)',
        }}
      />

      {/* Flour / Sugar / Gold Dust Exploding Cloud Rings */}
      <motion.div
        style={{ x: floatFarX, y: floatFarY }}
        className="absolute inset-0 pointer-events-none flex items-center justify-center"
      >
        <div
          className={`w-[520px] h-[520px] sm:w-[680px] sm:h-[680px] rounded-full blur-3xl opacity-35 ${
            isDark ? 'bg-[#C68B59]/25' : 'bg-white/85'
          }`}
        />
      </motion.div>

      {/* Left / Right Full-Bleed Carousel Arrows */}
      <button
        onClick={handlePrev}
        aria-label="Previous 3D Hero Scene"
        className={`absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-30 w-10 h-10 sm:w-11 sm:h-11 rounded-full border backdrop-blur-md flex items-center justify-center transition-all shadow-lg ${
          isDark
            ? 'bg-black/40 hover:bg-[#C68B59] text-white border-white/20'
            : 'bg-white/75 hover:bg-[#2B2523] text-[#2B2523] hover:text-white border-[#2B2523]/15'
        }`}
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <button
        onClick={handleNext}
        aria-label="Next 3D Hero Scene"
        className={`absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-30 w-10 h-10 sm:w-11 sm:h-11 rounded-full border backdrop-blur-md flex items-center justify-center transition-all shadow-lg ${
          isDark
            ? 'bg-black/40 hover:bg-[#C68B59] text-white border-white/20'
            : 'bg-white/75 hover:bg-[#2B2523] text-[#2B2523] hover:text-white border-[#2B2523]/15'
        }`}
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* FLOATING 3D LEVITATING PASTRY & BERRY ELEMENTS (Mouse Parallax) */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-20">
        {/* Top-Left Floating 3D Blueberry */}
        <motion.div
          style={{ x: floatFarX, y: floatFarY }}
          animate={{ y: [-8, 10, -8], rotate: [0, 12, 0] }}
          transition={{ repeat: Infinity, duration: 5.5, ease: 'easeInOut' }}
          className="hidden sm:flex absolute top-[16%] left-[12%] lg:left-[18%] flex-col items-center"
        >
          <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#4F5D8C] via-[#2C3559] to-[#14192E] shadow-[0_14px_25px_rgba(0,0,0,0.35)] border border-white/20 relative">
            <div className="absolute top-2 left-2.5 w-3 h-2 rounded-full bg-white/40 blur-[1px]" />
          </div>
        </motion.div>

        {/* Top-Right Floating 3D Pastel Macaron */}
        <motion.div
          style={{ x: floatNearX, y: floatNearY }}
          animate={{ y: [10, -10, 10], rotate: [-8, 8, -8] }}
          transition={{ repeat: Infinity, duration: 6.2, ease: 'easeInOut' }}
          className="hidden sm:flex absolute top-[18%] right-[12%] lg:right-[16%] flex-col items-center"
        >
          <div className="w-14 h-5 rounded-t-full bg-gradient-to-b from-[#F9D5D3] to-[#E89B96] shadow-md border-b border-white/40" />
          <div className="w-13 h-2.5 bg-[#FFF7EE] rounded-sm" />
          <div className="w-14 h-4 rounded-b-full bg-gradient-to-t from-[#D6827D] to-[#F3B7B4] shadow-xl" />
        </motion.div>

        {/* Bottom-Left Floating 3D Golden Cocoa & Gold Foil */}
        <motion.div
          style={{ x: floatNearX, y: floatFarY }}
          animate={{ y: [-6, 12, -6], rotate: [5, -10, 5] }}
          transition={{ repeat: Infinity, duration: 4.8, ease: 'easeInOut' }}
          className="hidden md:flex absolute bottom-[22%] left-[16%] lg:left-[22%]"
        >
          <div className="w-9 h-9 rounded-2xl rotate-12 bg-gradient-to-br from-[#FFE382] via-[#D4A373] to-[#8C5B2E] shadow-[0_12px_25px_rgba(0,0,0,0.4)] border border-white/30" />
        </motion.div>

        {/* Bottom-Right Floating 3D Berry */}
        <motion.div
          style={{ x: floatFarX, y: floatNearY }}
          animate={{ y: [8, -12, 8], rotate: [-12, 6, -12] }}
          transition={{ repeat: Infinity, duration: 5.2, ease: 'easeInOut' }}
          className="hidden md:flex absolute bottom-[20%] right-[15%] lg:right-[20%]"
        >
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#E86C60] via-[#B82D24] to-[#6E120C] shadow-[0_14px_28px_rgba(0,0,0,0.4)] border border-white/20 relative">
            <div className="absolute top-2 left-2 w-2.5 h-2 rounded-full bg-white/45 blur-[1px]" />
          </div>
        </motion.div>

        {/* Floating Sugar / Gold Dust Sparkles */}
        {[
          { top: '28%', left: '34%', size: 6, delay: 0 },
          { top: '34%', left: '68%', size: 8, delay: 0.5 },
          { top: '62%', left: '30%', size: 5, delay: 1.0 },
          { top: '58%', left: '72%', size: 7, delay: 0.3 },
          { top: '14%', left: '52%', size: 5, delay: 0.8 },
          { top: '76%', left: '46%', size: 6, delay: 1.3 },
        ].map((dot, idx) => (
          <motion.span
            key={idx}
            animate={{
              y: [-8, 10, -8],
              opacity: [0.3, 0.9, 0.3],
              scale: [0.8, 1.2, 0.8],
            }}
            transition={{ repeat: Infinity, duration: 3.5 + idx * 0.4, delay: dot.delay }}
            className="absolute rounded-full pointer-events-none"
            style={{
              top: dot.top,
              left: dot.left,
              width: dot.size,
              height: dot.size,
              backgroundColor: isDark ? '#E5B97A' : '#FFFFFF',
              boxShadow: isDark ? '0 0 12px #FFD700' : '0 0 12px rgba(255,255,255,0.9)',
            }}
          />
        ))}
      </div>

      {/* MAIN CONTENT STAGE */}
      <div className="max-w-7xl mx-auto px-4 sm:px-10 relative z-20 w-full">
        <AnimatePresence mode="wait">
          <motion.div
            key={scene.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center text-center lg:text-left"
          >
            {/* Left Copy & CTA Column */}
            <div className="lg:col-span-6 flex flex-col items-center lg:items-start">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border mb-4 text-[11px] font-bold tracking-wider uppercase backdrop-blur-md shadow-xs bg-black/10 border-current/15">
                <Flame className="w-3.5 h-3.5 text-[#E86C60] animate-pulse" />
                <span>{scene.eyebrow}</span>
              </div>

              <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.7rem] font-bold tracking-tight leading-[1.06] mb-4">
                {scene.title}{' '}
                <span
                  className={`block italic ${
                    isDark ? 'text-[#E5B97A]' : 'text-[#8C552E]'
                  }`}
                >
                  {scene.highlight}
                </span>
              </h1>

              <p
                className={`text-sm sm:text-base leading-relaxed max-w-lg mb-7 ${
                  isDark ? 'text-[#D8CEC6]' : 'text-[#5E524D]'
                }`}
              >
                {scene.subtitle}
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 w-full sm:w-auto mb-8">
                <button
                  onClick={() =>
                    scene.id === 'cacao-floral'
                      ? onOpenStudio()
                      : onOrderCake(activeCake, activeCake.weights[0].weight)
                  }
                  className={`shimmer-hover px-8 py-3.5 rounded-full font-bold text-xs sm:text-sm uppercase tracking-wider shadow-xl active:scale-95 transition-all flex items-center justify-center gap-2 ${
                    isDark
                      ? 'bg-gradient-to-r from-[#C68B59] to-[#D49B6A] text-white'
                      : 'bg-[#2B2523] hover:bg-[#3D3430] text-white'
                  }`}
                >
                  <span>{scene.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  onClick={onOpenStudio}
                  className={`px-7 py-3.5 rounded-full font-bold text-xs sm:text-sm uppercase tracking-wider border transition-all flex items-center justify-center gap-2 backdrop-blur-md ${
                    isDark
                      ? 'bg-white/10 hover:bg-white/18 text-white border-[#E5B97A]/35'
                      : 'bg-white/80 hover:bg-white text-[#2B2523] border-[#2B2523]/20 shadow-sm'
                  }`}
                >
                  <Sparkles className="w-4 h-4 text-[#E86C60]" />
                  <span>Design in Live Oven</span>
                </button>
              </div>

              {/* Compact Trust Strip */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2 text-xs font-semibold opacity-90">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  100% Pure Eggless
                </span>
                <span>•</span>
                <span>⚡ 90m Express Vadodara</span>
                <span>•</span>
                <span>★ 4.8 (1,200+ Reviews)</span>
              </div>
            </div>

            {/* Right 3D Centerpiece Pedestal Stage */}
            <div className="lg:col-span-6 flex flex-col items-center justify-center relative">
              <motion.div
                style={{
                  rotateX: cakeRotateX,
                  rotateY: cakeRotateY,
                  transformStyle: 'preserve-3d',
                }}
                className="relative w-full max-w-[380px] sm:max-w-[440px] flex flex-col items-center"
              >
                {/* Signature Animated Chocolate Ganache Pour Stream (Reel 2 0:04-0:08) */}
                {scene.hasChocolatePour && (
                  <div className="absolute -top-12 left-1/2 -translate-x-1/2 z-30 pointer-events-none flex flex-col items-center">
                    <motion.div
                      initial={{ height: 0, opacity: 0.4 }}
                      animate={{ height: [0, 95, 85], opacity: [0.6, 1, 0.95] }}
                      transition={{ duration: 1.8, repeat: Infinity, repeatDelay: 2.5, ease: 'easeInOut' }}
                      className="w-4 rounded-b-full bg-gradient-to-b from-[#2A140D] via-[#4A2416] to-[#1A0B06] shadow-[0_0_15px_rgba(42,20,13,0.5)]"
                    />
                    {/* Animated Splash Crown Droplets */}
                    <motion.div
                      initial={{ scale: 0.4, opacity: 0 }}
                      animate={{ scale: [0.5, 1.25, 0.9], opacity: [0, 1, 0] }}
                      transition={{ duration: 1.8, repeat: Infinity, repeatDelay: 2.5, delay: 0.5 }}
                      className="flex gap-3 -mt-2"
                    >
                      <span className="w-2.5 h-2.5 rounded-full bg-[#3D1E14] shadow-md" />
                      <span className="w-3 h-3 rounded-full bg-[#2A140D] shadow-md -mt-2" />
                      <span className="w-2 h-2 rounded-full bg-[#4A2416] shadow-md" />
                    </motion.div>
                  </div>
                )}

                {/* Monumental Cake Visual */}
                <div className="relative w-72 h-72 sm:w-96 sm:h-96 rounded-full p-2.5 bg-gradient-to-tr from-[#E5B97A]/40 via-white/30 to-[#E86C60]/30 shadow-[0_30px_70px_rgba(0,0,0,0.45)] backdrop-blur-sm">
                  <div className="w-full h-full rounded-full overflow-hidden relative border-2 border-white/40 bg-[#1B120D]">
                    <img
                      src={scene.image}
                      alt={activeCake.name}
                      className="w-full h-full object-cover scale-105 hover:scale-110 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

                    {/* Floating Price & Name Overlay inside Stage */}
                    <div className="absolute bottom-5 inset-x-5 text-center text-white">
                      <span className="font-script text-xl sm:text-2xl text-[#E5B97A] block leading-none">
                        {activeCake.name}
                      </span>
                      <span className="text-xs font-mono font-bold text-white/90 mt-1 inline-block px-3 py-0.5 rounded-full bg-black/50 backdrop-blur-md border border-white/15">
                        From ₹{activeCake.basePrice} • 100% Eggless
                      </span>
                    </div>
                  </div>
                </div>

                {/* 3D Porcelain Pedestal Base */}
                <div className="w-56 sm:w-64 h-4 rounded-full bg-gradient-to-r from-[#D5CBC0] via-white to-[#C9BEB2] shadow-xl -mt-3 relative z-10 border border-white/60" />
                <div className="w-24 h-6 rounded-b-2xl bg-gradient-to-b from-[#BEB3A7] to-[#8C8074] shadow-lg -mt-1" />
                <div className="w-48 h-3 rounded-full bg-black/30 blur-md -mt-1" />
              </motion.div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Scene Pagination Dots */}
        <div className="flex items-center justify-center gap-2.5 mt-8">
          {HERO_SCENES.map((s, idx) => (
            <button
              key={s.id}
              onClick={() => setSceneIdx(idx)}
              aria-label={`View ${s.highlight}`}
              className={`h-2 rounded-full transition-all duration-300 ${
                sceneIdx === idx
                  ? isDark
                    ? 'w-8 bg-[#E5B97A]'
                    : 'w-8 bg-[#2B2523]'
                  : isDark
                  ? 'w-2 bg-white/30 hover:bg-white/60'
                  : 'w-2 bg-black/20 hover:bg-black/40'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
