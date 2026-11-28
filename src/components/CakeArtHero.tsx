import React, { useState } from 'react';
import { ArrowRight, Sparkles, Clock, ShieldCheck, Star, Heart, Flame } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { CakeProduct } from '../types';

interface CakeArtHeroProps {
  featuredCakes: CakeProduct[];
  onOrderCake: (cake: CakeProduct, weight: string) => void;
  onOpenStudio: () => void;
}

export const CakeArtHero: React.FC<CakeArtHeroProps> = ({
  featuredCakes,
  onOrderCake,
  onOpenStudio,
}) => {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const currentCake = featuredCakes[selectedIdx] || featuredCakes[0];

  return (
    <section className="relative bg-gradient-to-b from-[#FDFBF7] via-[#FAF7F2] to-[#F5EFEB] pt-12 md:pt-16 pb-16 md:pb-24 overflow-hidden border-b border-[#EFEAE4]">
      {/* Decorative floral & bakery ambient shapes */}
      <div className="absolute top-10 left-10 w-96 h-96 rounded-full bg-[#FCEBE9]/60 blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-96 h-96 rounded-full bg-[#FFF2DE]/70 blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          
          {/* Left Text Column */}
          <div className="lg:col-span-7 flex flex-col items-start">
            
            {/* Cursive Subtitle with bakery oven live badge */}
            <div className="flex items-center gap-3 mb-3 flex-wrap">
              <span className="font-script text-2xl md:text-3xl text-[#E86C60]">
                Freshly Baked with Love in Vadodara
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-700 text-[11px] font-bold">
                <Flame className="w-3 h-3 text-amber-600 animate-pulse" />
                Live Ovens Active
              </span>
            </div>

            {/* Main Headline */}
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.8rem] font-bold tracking-tight text-[#2B2523] leading-[1.12] mb-6">
              Handcrafted <span className="font-serif italic text-[#E86C60]">100% Eggless</span> Cake Art for Unforgettable Celebrations.
            </h1>

            {/* Description */}
            <p className="text-base sm:text-lg text-[#5E524D] leading-relaxed max-w-xl mb-8">
              Vadodara&apos;s premier live confectionery atelier. Dedicated pure vegetarian ovens firing freshly upon your order with Callebaut Belgian chocolate, fresh fruits, and express 90-minute doorstep delivery.
            </p>

            {/* Action Buttons (Cake Art Button Styles) */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full sm:w-auto mb-10">
              <a
                href="#shop"
                className="shimmer-hover px-8 py-4 rounded-full bg-[#E86C60] hover:bg-[#D65549] text-white font-bold text-sm tracking-wide shadow-[0_10px_25px_rgba(232,108,96,0.35)] active:scale-98 transition-all text-center flex items-center justify-center gap-2 group"
              >
                <span>Explore Cake Art Shop</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </a>

              <button
                onClick={onOpenStudio}
                className="px-7 py-4 rounded-full bg-[#FFFFFF] hover:bg-[#FDF2F0] text-[#2B2523] hover:text-[#E86C60] border border-[#EFEAE4] hover:border-[#F6C5C0] font-bold text-sm transition-all shadow-sm flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-[#E86C60]" />
                <span>3D Custom Cake Studio</span>
              </button>
            </div>

            {/* Trust Badges Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-[#E8DCD5] w-full">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-full bg-[#EBF7EE] text-[#2E7D32] flex items-center justify-center font-bold text-xs shadow-xs">
                  ✓
                </span>
                <div className="text-xs">
                  <div className="font-bold text-[#2B2523]">100% Eggless</div>
                  <div className="text-stone-500 text-[11px]">Pure Kitchen</div>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-full bg-[#FDF2F0] text-[#E86C60] flex items-center justify-center font-bold text-xs shadow-xs">
                  ⚡
                </span>
                <div className="text-xs">
                  <div className="font-bold text-[#2B2523]">90 Mins</div>
                  <div className="text-stone-500 text-[11px]">Vadodara Express</div>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-full bg-[#FFF2DE] text-[#C68B59] flex items-center justify-center font-bold text-xs shadow-xs">
                  🌙
                </span>
                <div className="text-xs">
                  <div className="font-bold text-[#2B2523]">Midnight</div>
                  <div className="text-stone-500 text-[11px]">Surprise Handoff</div>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-full bg-[#FFF7E6] text-amber-500 flex items-center justify-center font-bold text-xs shadow-xs">
                  ★
                </span>
                <div className="text-xs">
                  <div className="font-bold text-[#2B2523]">4.8 Stars</div>
                  <div className="text-stone-500 text-[11px]">1,200+ Reviews</div>
                </div>
              </div>
            </div>

          </div>

          {/* Right Image Showcase Column (Interactive Cake Tasting Reel) */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-[440px]">
              
              {/* Interactive Flavor Switcher Tabs */}
              <div className="flex items-center justify-between mb-3 px-1 sm:px-2">
                <span className="text-[10px] sm:text-[11px] font-bold text-[#E86C60] uppercase tracking-wider flex items-center gap-1 whitespace-nowrap">
                  <Sparkles className="w-3 h-3 shrink-0" />
                  <span><span className="hidden sm:inline">Taste </span>Tasting Reel</span>
                </span>
                <div className="flex gap-1 sm:gap-1.5 shrink-0">
                  {featuredCakes.slice(0, 3).map((cake, idx) => (
                    <button
                      key={cake.id}
                      onClick={() => setSelectedIdx(idx)}
                      className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
                        selectedIdx === idx
                          ? 'bg-[#E86C60] text-white shadow-sm'
                          : 'bg-white text-stone-600 hover:text-[#E86C60] border border-[#EFEAE4]'
                      }`}
                    >
                      {idx === 0 ? 'Truffle' : idx === 1 ? 'Rasmalai' : 'Cheesecake'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Outer Card with Float Animation */}
              <div className="animate-float relative p-3 rounded-3xl bg-[#FFFFFF] border-2 border-[#EFEAE4] shadow-[0_25px_60px_rgba(43,37,35,0.09)]">
                
                <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-stone-100">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={currentCake.id}
                      src={currentCake.image}
                      alt={currentCake.name}
                      initial={{ opacity: 0, scale: 1.05 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={{ duration: 0.4 }}
                      className="w-full h-full object-cover"
                    />
                  </AnimatePresence>
                  
                  {/* Subtle Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#2B2523]/85 via-transparent to-transparent" />

                  {/* Top Badges */}
                  <div className="absolute top-4 left-4 flex items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-[#E86C60] text-white text-xs font-bold tracking-wide shadow-md">
                      Chef&apos;s Signature
                    </span>
                    <span className="px-3 py-1 rounded-full bg-white/95 backdrop-blur-md text-[#2E7D32] text-xs font-bold flex items-center gap-1 border border-emerald-200 shadow-sm">
                      <span className="w-2 h-2 rounded-full bg-[#2E7D32]" />
                      100% Eggless
                    </span>
                  </div>

                  {/* Bottom Cake Info Banner on Card */}
                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <span className="font-script text-2xl text-[#F6C5C0] block">
                      Featured Creation
                    </span>
                    <h3 className="font-serif text-xl font-bold">
                      {currentCake.name}
                    </h3>
                    <p className="text-xs text-stone-200 line-clamp-1 mt-0.5">
                      {currentCake.tagline}
                    </p>

                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/20">
                      <div>
                        <span className="text-[10px] text-stone-300 uppercase block">Starting from</span>
                        <span className="text-xl font-bold font-serif text-white">₹{currentCake.basePrice}</span>
                      </div>

                      <button
                        onClick={() => onOrderCake(currentCake, currentCake.weights[0].weight)}
                        className="px-5 py-2.5 rounded-full bg-[#E86C60] hover:bg-[#D65549] text-white font-bold text-xs uppercase tracking-wider transition-all shadow-md active:scale-95 flex items-center gap-1.5"
                      >
                        <span>Order Now</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

              </div>

              {/* Floating Handcrafted Stamp Badge */}
              <div className="absolute -bottom-5 left-3 sm:-left-6 bg-[#FFFFFF] p-2.5 sm:p-3 rounded-2xl shadow-xl border border-[#EFEAE4] flex items-center gap-2.5 z-20">
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#FDF2F0] text-[#E86C60] flex items-center justify-center font-serif text-sm sm:text-base font-bold shadow-xs">
                  CC
                </div>
                <div>
                  <div className="text-xs font-bold text-[#2B2523]">Live Baking Atelier</div>
                  <div className="text-[10px] text-[#5E524D]">Ovens fired upon order</div>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
