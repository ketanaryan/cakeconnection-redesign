import React, { useRef } from 'react';
import { Check, X } from 'lucide-react';
import { motion, useScroll, useTransform } from 'motion/react';

export const CakeArtAbout: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const mainPhotoY = useTransform(scrollYProgress, [0, 1], [24, -24]);
  const insetPhotoY = useTransform(scrollYProgress, [0, 1], [55, -55]);
  const badgeY = useTransform(scrollYProgress, [0, 1], [30, -35]);

  return (
    <section ref={sectionRef} id="about" className="py-12 md:py-16 bg-[#FDFBF7] border-b border-[#EFEAE4] overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        
        {/* Main 2-Column Story */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center mb-12 md:mb-16">
          
          {/* Left Column: Multi-Plane Scroll Parallax Photography */}
          <div className="lg:col-span-6 relative">
            <div className="relative mx-auto max-w-md">
              
              {/* Main Image with Gentle Parallax */}
              <motion.div
                style={{ y: mainPhotoY }}
                className="relative rounded-3xl p-3 bg-white border-2 border-[#EFEAE4] shadow-xl will-change-transform"
              >
                <div className="aspect-[4/5] rounded-2xl overflow-hidden bg-stone-100">
                  <img
                    src="https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=800&q=80"
                    alt="Cake Connection Artisan Baker at Work"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                </div>
              </motion.div>

              {/* Inset Secondary Image (Faster Parallax Depth Plane) */}
              <motion.div
                style={{ y: insetPhotoY }}
                className="hidden sm:block absolute -bottom-8 -right-8 w-48 h-48 rounded-2xl p-2 bg-white border-2 border-[#EFEAE4] shadow-2xl will-change-transform"
              >
                <div className="w-full h-full rounded-xl overflow-hidden">
                  <img
                    src="https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=400&q=80"
                    alt="Piping Fresh Truffle Ganache"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                </div>
              </motion.div>

              {/* Experience Badge (Independent Floating Plane) */}
              <motion.div
                style={{ y: badgeY }}
                className="absolute top-6 -left-6 bg-[#E86C60] text-white p-4 rounded-2xl shadow-xl flex flex-col items-center justify-center text-center will-change-transform"
              >
                <span className="font-serif text-3xl font-bold">100%</span>
                <span className="text-[11px] font-semibold uppercase tracking-wider">Eggless</span>
                <span className="text-[9px] text-rose-100">Certified Facility</span>
              </motion.div>

            </div>
          </div>

          {/* Right Column: Cake Art Story & Value Pillars */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, ease: 'easeOut' }}
            className="lg:col-span-6 flex flex-col items-start"
          >
            
            <span className="font-script text-3xl text-[#E86C60] mb-2">
              Welcome to Cake Connection
            </span>

            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#2B2523] tracking-tight leading-tight mb-6">
              Where Culinary Passion Meets 100% Eggless Cake Artistry.
            </h2>

            <p className="text-[#5E524D] text-base leading-relaxed mb-6">
              Founded in Vadodara with an uncompromising vision: every family celebration deserves fresh, majestic cakes baked in a strictly pure vegetarian kitchen without sacrificing the velvet richness of European pastry traditions.
            </p>

            <p className="text-[#5E524D] text-sm leading-relaxed mb-8">
              Unlike commercial industrial bakeries that store frozen cakes for days, our ovens at our Manjalpur bakery hub fire only after your order is confirmed. Each sponge is moist, each fruit compote is hand-cooked, and our ganache is whipped from imported 54% Callebaut Belgian cocoa butter.
            </p>

            {/* 3 Pillars List */}
            <div className="space-y-4 mb-8 w-full">
              <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-white border border-[#EFEAE4] shadow-xs">
                <div className="w-8 h-8 rounded-full bg-[#EBF7EE] text-[#2E7D32] flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-4 h-4 font-bold" />
                </div>
                <div>
                  <h4 className="font-serif font-bold text-sm text-[#2B2523]">Dedicated Vegetarian Kitchen</h4>
                  <p className="text-xs text-[#5E524D]">Zero egg storage or contamination. Complete spiritual and culinary peace of mind.</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-white border border-[#EFEAE4] shadow-xs">
                <div className="w-8 h-8 rounded-full bg-[#FDF2F0] text-[#E86C60] flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-4 h-4 font-bold" />
                </div>
                <div>
                  <h4 className="font-serif font-bold text-sm text-[#2B2523]">Live Baking on Demand</h4>
                  <p className="text-xs text-[#5E524D]">Freshly baked in 45 minutes and dispatched immediately in our chilled cold vans.</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-white border border-[#EFEAE4] shadow-xs">
                <div className="w-8 h-8 rounded-full bg-[#FFF2DE] text-[#C68B59] flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-4 h-4 font-bold" />
                </div>
                <div>
                  <h4 className="font-serif font-bold text-sm text-[#2B2523]">Midnight Celebration Protocol</h4>
                  <p className="text-xs text-[#5E524D]">Doorstep handoff between 11:30 PM and 12:15 AM with sparklers and greeting card.</p>
                </div>
              </div>
            </div>

            {/* Signature of Pâtissier */}
            <div className="flex items-center gap-6 pt-4 border-t border-[#E8DCD5] w-full">
              <div>
                <span className="font-script text-3xl text-[#2B2523]">Cake Connection</span>
                <span className="text-[11px] text-[#5E524D] uppercase tracking-wider block font-medium">
                  Master Pâtissier & Founder • Vadodara
                </span>
              </div>
            </div>

          </motion.div>

        </div>

        {/* The Artisan Standard Comparison Matrix (Awwwards-Tier Upgrade) */}
        <div className="p-4 sm:p-8 md:p-10 rounded-3xl bg-white border border-[#EFEAE4] shadow-lg">
          <div className="text-center max-w-xl mx-auto mb-6 sm:mb-8">
            <span className="font-script text-2xl text-[#E86C60] block mb-1">
              The Purity Benchmark
            </span>
            <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#2B2523]">
              Cake Connection vs Commercial Bakeries
            </h3>
            <p className="text-xs text-[#5E524D] mt-1.5">
              Why Vadodara&apos;s families have trusted us for over 1,200+ milestone celebrations.
            </p>
          </div>

          <div className="text-[11px] text-[#E86C60] font-medium text-right sm:hidden mb-2">
            ← Swipe horizontally to compare →
          </div>

          <div className="overflow-x-auto -mx-2 sm:mx-0">
            <table className="w-full min-w-[540px] text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b-2 border-[#EFEAE4]">
                  <th className="py-3.5 px-4 font-serif font-bold text-[#2B2523] text-sm sm:text-base w-1/3">Artisanal Pillar</th>
                  <th className="py-3.5 px-5 font-serif font-bold text-[#9A5B2F] text-sm sm:text-base bg-gradient-to-b from-[#FFFDF9] to-[#FDF8F0] border-t-2 border-x-2 border-[#E5B97A]/40 rounded-t-xl w-1/3 shadow-xs">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#E5B97A]" />
                      <span>Cake Connection Standard</span>
                    </div>
                  </th>
                  <th className="py-3.5 px-4 font-serif font-bold text-stone-400 text-sm sm:text-base w-1/3">
                    Ordinary Commercial Bakeries
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEAE4]">
                <tr className="hover:bg-[#FDFBF7]/60 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-[#2B2523]">
                    <div className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#E86C60]" />
                      <span>Vegetarian Integrity</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-5 bg-gradient-to-b from-[#FDF8F0] to-[#FDF8F0] border-x-2 border-[#E5B97A]/40 text-emerald-900 font-semibold">
                    <div className="flex items-center gap-2.5">
                      <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 shadow-xs">
                        <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                      </div>
                      <span>100% Dedicated Eggless Facility</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-stone-500">
                    <div className="flex items-center gap-2.5">
                      <div className="w-6 h-6 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center shrink-0">
                        <X className="w-3.5 h-3.5 stroke-[2.5]" />
                      </div>
                      <span>Shared pans & egg cross-contamination</span>
                    </div>
                  </td>
                </tr>

                <tr className="hover:bg-[#FDFBF7]/60 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-[#2B2523]">
                    <div className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#E86C60]" />
                      <span>Baking Freshness</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-5 bg-gradient-to-b from-[#FDF8F0] to-[#FDF8F0] border-x-2 border-[#E5B97A]/40 text-emerald-900 font-semibold">
                    <div className="flex items-center gap-2.5">
                      <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 shadow-xs">
                        <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                      </div>
                      <span>Live baked only upon your order</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-stone-500">
                    <div className="flex items-center gap-2.5">
                      <div className="w-6 h-6 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center shrink-0">
                        <X className="w-3.5 h-3.5 stroke-[2.5]" />
                      </div>
                      <span>Pre-baked frozen sponges stored for days</span>
                    </div>
                  </td>
                </tr>

                <tr className="hover:bg-[#FDFBF7]/60 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-[#2B2523]">
                    <div className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#E86C60]" />
                      <span>Chocolate Quality</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-5 bg-gradient-to-b from-[#FDF8F0] to-[#FDF8F0] border-x-2 border-[#E5B97A]/40 text-emerald-900 font-semibold">
                    <div className="flex items-center gap-2.5">
                      <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 shadow-xs">
                        <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                      </div>
                      <span>54% Callebaut Belgian Cocoa Butter</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-stone-500">
                    <div className="flex items-center gap-2.5">
                      <div className="w-6 h-6 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center shrink-0">
                        <X className="w-3.5 h-3.5 stroke-[2.5]" />
                      </div>
                      <span>Hydrogenated compound fats & palm oil</span>
                    </div>
                  </td>
                </tr>

                <tr className="hover:bg-[#FDFBF7]/60 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-[#2B2523]">
                    <div className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#E86C60]" />
                      <span>Delivery Logistics</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-5 bg-gradient-to-b from-[#FDF8F0] to-[#FDF8F0] border-x-2 border-b-2 border-[#E5B97A]/40 rounded-b-xl text-emerald-900 font-semibold">
                    <div className="flex items-center gap-2.5">
                      <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 shadow-xs">
                        <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                      </div>
                      <span>4°C Chilled Refrigerated Cold-Vans</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-stone-500">
                    <div className="flex items-center gap-2.5">
                      <div className="w-6 h-6 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center shrink-0">
                        <X className="w-3.5 h-3.5 stroke-[2.5]" />
                      </div>
                      <span>Standard bike footboards in summer heat</span>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </section>
  );
};
