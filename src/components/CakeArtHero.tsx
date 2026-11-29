import React, { useState } from 'react';
import { ArrowRight, Sparkles, Flame, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { CakeProduct } from '../types';

interface CakeArtHeroProps {
  featuredCakes: CakeProduct[];
  onOrderCake: (cake: CakeProduct, weight: string) => void;
  onOpenStudio: () => void;
}

const FLOATING_PARTICLES = [
  { top: '12%', left: '8%', size: 6, delay: 0, duration: 4.5, color: '#E5B97A' },
  { top: '24%', left: '88%', size: 8, delay: 0.6, duration: 5.2, color: '#FFD700' },
  { top: '68%', left: '6%', size: 5, delay: 1.1, duration: 4.8, color: '#E86C60' },
  { top: '82%', left: '91%', size: 7, delay: 0.3, duration: 5.5, color: '#E5B97A' },
  { top: '44%', left: '48%', size: 4, delay: 1.5, duration: 6.0, color: '#F6C5C0' },
  { top: '15%', left: '54%', size: 5, delay: 0.9, duration: 4.2, color: '#FFD700' },
];

export const CakeArtHero: React.FC<CakeArtHeroProps> = ({
  featuredCakes,
  onOrderCake,
  onOpenStudio,
}) => {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const showcaseCakes = featuredCakes.slice(0, 3);
  const currentCake = showcaseCakes[selectedIdx] || featuredCakes[0];

  const handlePrev = () => {
    setSelectedIdx((prev) => (prev - 1 + showcaseCakes.length) % showcaseCakes.length);
  };

  const handleNext = () => {
    setSelectedIdx((prev) => (prev + 1) % showcaseCakes.length);
  };

  return (
    <section className="relative bg-gradient-to-br from-[#19110C] via-[#261A13] to-[#120C08] text-[#FDFBF7] pt-10 md:pt-16 pb-16 md:pb-24 overflow-hidden border-b border-[#3A2B22]">
      {/* Warm Radial Atelier Spotlight & Ambient Glows */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 72% 48%, rgba(212, 163, 115, 0.18) 0%, rgba(232, 108, 96, 0.08) 35%, transparent 70%)',
        }}
      />
      <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#C68B59]/10 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 right-10 w-96 h-96 rounded-full bg-[#E86C60]/10 blur-3xl pointer-events-none" />

      {/* 3D Floating Gold-Foil & Crumb Particles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {FLOATING_PARTICLES.map((p, idx) => (
          <motion.span
            key={idx}
            animate={{
              y: [-10, 12, -10],
              x: [-4, 6, -4],
              opacity: [0.35, 0.85, 0.35],
              rotate: [0, 180, 360],
            }}
            transition={{
              repeat: Infinity,
              duration: p.duration,
              delay: p.delay,
              ease: 'easeInOut',
            }}
            className="absolute rounded-full"
            style={{
              top: p.top,
              left: p.left,
              width: p.size,
              height: p.size,
              backgroundColor: p.color,
              boxShadow: `0 0 12px ${p.color}`,
            }}
          />
        ))}
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          
          {/* Left Text Column */}
          <div className="lg:col-span-7 flex flex-col items-start">
            
            {/* Cursive Subtitle with live glowing oven badge */}
            <div className="flex items-center gap-3 mb-3 flex-wrap">
              <span className="font-script text-2xl md:text-3xl text-[#E5B97A]">
                Freshly Baked with Love in Vadodara
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C68B59]/15 border border-[#C68B59]/35 text-[#F6D5A8] text-[11px] font-bold">
                <Flame className="w-3 h-3 text-[#E86C60] animate-pulse" />
                Live Ovens Active
              </span>
            </div>

            {/* Main Headline */}
            <h1 className="font-serif text-3xl sm:text-5xl lg:text-[3.75rem] font-bold tracking-tight text-[#FDFBF7] leading-[1.12] mb-6">
              Handcrafted <span className="font-serif italic text-[#E5B97A]">100% Eggless</span> Cake Art for Unforgettable Celebrations.
            </h1>

            {/* Description */}
            <p className="text-sm sm:text-lg text-[#D8CEC6] leading-relaxed max-w-xl mb-8">
              Vadodara&apos;s premier live confectionery atelier. Dedicated pure vegetarian ovens firing freshly upon your order with Callebaut Belgian chocolate, fresh berries, and express 90-minute doorstep delivery.
            </p>

            {/* Dual Luxury Pill Action Buttons */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 sm:gap-4 w-full sm:w-auto mb-10">
              <a
                href="#shop"
                className="shimmer-hover px-8 py-4 rounded-full bg-gradient-to-r from-[#C68B59] via-[#D49B6A] to-[#B67A4B] hover:from-[#D69B69] hover:to-[#C68B59] text-white font-bold text-sm tracking-wide shadow-[0_12px_28px_rgba(198,139,89,0.35)] active:scale-98 transition-all text-center flex items-center justify-center gap-2 group"
              >
                <span>Shop All Cakes</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </a>

              <button
                onClick={onOpenStudio}
                className="px-7 py-4 rounded-full bg-white/8 hover:bg-white/14 text-[#FDFBF7] border border-[#E5B97A]/35 hover:border-[#E5B97A] font-bold text-sm transition-all backdrop-blur-md flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-[#E5B97A]" />
                <span>Design in Live Oven</span>
              </button>
            </div>

            {/* Trust Badges Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-white/12 w-full">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 flex items-center justify-center font-bold text-xs">
                  ✓
                </span>
                <div className="text-xs">
                  <div className="font-bold text-white">100% Eggless</div>
                  <div className="text-stone-400 text-[11px]">Pure Kitchen</div>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-full bg-[#E86C60]/15 border border-[#E86C60]/30 text-[#F6A59D] flex items-center justify-center font-bold text-xs">
                  ⚡
                </span>
                <div className="text-xs">
                  <div className="font-bold text-white">90 Mins</div>
                  <div className="text-stone-400 text-[11px]">Vadodara Express</div>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-full bg-[#C68B59]/20 border border-[#C68B59]/35 text-[#F6D5A8] flex items-center justify-center font-bold text-xs">
                  🌙
                </span>
                <div className="text-xs">
                  <div className="font-bold text-white">Midnight</div>
                  <div className="text-stone-400 text-[11px]">Surprise Handoff</div>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 flex items-center justify-center font-bold text-xs">
                  ★
                </span>
                <div className="text-xs">
                  <div className="font-bold text-white">4.8 Stars</div>
                  <div className="text-stone-400 text-[11px]">1,200+ Reviews</div>
                </div>
              </div>
            </div>

          </div>

          {/* Right Image Showcase Column (Interactive 3D Spotlight Cake Carousel) */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-[440px]">
              
              {/* Interactive Flavor Switcher Tabs */}
              <div className="flex items-center justify-between mb-3 px-1 sm:px-2">
                <span className="text-[10px] sm:text-[11px] font-bold text-[#E5B97A] uppercase tracking-wider flex items-center gap-1 whitespace-nowrap">
                  <Sparkles className="w-3 h-3 shrink-0" />
                  <span><span className="hidden sm:inline">Taste </span>Tasting Reel</span>
                </span>
                <div className="flex gap-1 sm:gap-1.5 shrink-0">
                  {showcaseCakes.map((cake, idx) => (
                    <button
                      key={cake.id}
                      onClick={() => setSelectedIdx(idx)}
                      className={`px-2.5 sm:px-3 py-1 rounded-full text-xs font-bold transition-all ${
                        selectedIdx === idx
                          ? 'bg-[#C68B59] text-white shadow-md'
                          : 'bg-white/10 text-stone-300 hover:text-white border border-white/15'
                      }`}
                    >
                      {idx === 0 ? 'Truffle' : idx === 1 ? 'Rasmalai' : 'Cheesecake'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Main Cake Visual Spotlight Card */}
              <div className="relative rounded-3xl overflow-hidden shadow-[0_25px_60px_rgba(0,0,0,0.65)] border border-[#E5B97A]/25 bg-[#1F1510] group">
                
                {/* Left / Right Carousel Arrows (Velvet Crumb Style) */}
                <button
                  onClick={handlePrev}
                  aria-label="Previous featured cake"
                  className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/45 hover:bg-[#C68B59] text-white border border-white/20 backdrop-blur-md flex items-center justify-center transition-all opacity-80 group-hover:opacity-100"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={handleNext}
                  aria-label="Next featured cake"
                  className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/45 hover:bg-[#C68B59] text-white border border-white/20 backdrop-blur-md flex items-center justify-center transition-all opacity-80 group-hover:opacity-100"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>

                {/* Cake Image with 3D AnimatePresence */}
                <div className="relative aspect-[4/5] sm:aspect-square overflow-hidden bg-[#160F0B]">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={currentCake.id}
                      src={currentCake.image}
                      alt={currentCake.name}
                      initial={{ opacity: 0, scale: 1.06 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.45, ease: 'easeOut' }}
                      className="w-full h-full object-cover"
                    />
                  </AnimatePresence>

                  {/* Rich Espresso Vignette Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#140D09] via-[#140D09]/25 to-transparent" />

                  {/* Pure Eggless Badge */}
                  <div className="absolute top-4 left-4 flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/55 backdrop-blur-md border border-emerald-400/35 text-emerald-300 text-[11px] font-bold shadow-sm">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    <span>100% Pure Eggless</span>
                  </div>

                  {/* Bottom Cake Info Banner on Card */}
                  <div className="absolute bottom-4 left-4 right-4 text-white z-10">
                    <span className="font-script text-2xl text-[#E5B97A] block">
                      Featured Creation
                    </span>
                    <h3 className="font-serif text-xl font-bold">
                      {currentCake.name}
                    </h3>
                    <p className="text-xs text-stone-300 line-clamp-1 mt-0.5">
                      {currentCake.tagline}
                    </p>

                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/20">
                      <div>
                        <span className="text-[10px] text-stone-300 uppercase block">Starting from</span>
                        <span className="text-xl font-bold font-serif text-white">₹{currentCake.basePrice}</span>
                      </div>

                      <button
                        onClick={() => onOrderCake(currentCake, currentCake.weights[0].weight)}
                        className="px-5 py-2.5 rounded-full bg-[#C68B59] hover:bg-[#D69B69] text-white font-bold text-xs uppercase tracking-wider transition-all shadow-md active:scale-95 flex items-center gap-1.5"
                      >
                        <span>Order Now</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

              </div>

              {/* Floating Handcrafted Stamp Badge */}
              <div className="absolute -bottom-5 left-3 sm:-left-6 bg-[#241913] p-2.5 sm:p-3 rounded-2xl shadow-2xl border border-[#E5B97A]/30 flex items-center gap-2.5 z-20">
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#C68B59]/20 border border-[#C68B59]/40 text-[#E5B97A] flex items-center justify-center font-serif text-sm sm:text-base font-bold">
                  CC
                </div>
                <div>
                  <div className="text-xs font-bold text-white">Live Baking Atelier</div>
                  <div className="text-[10px] text-[#D8CEC6]">Ovens fired upon order</div>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
