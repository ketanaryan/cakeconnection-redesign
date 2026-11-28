import React from 'react';
import { ShieldCheck, Heart, Sparkles, Award, Check } from 'lucide-react';

export const CakeArtAbout: React.FC = () => {
  return (
    <section id="about" className="py-20 md:py-28 bg-[#FDFBF7] border-b border-[#EFEAE4]">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* Left Column: Framed Photography & Baker Artistry */}
          <div className="lg:col-span-6 relative">
            <div className="relative mx-auto max-w-md">
              
              {/* Main Image with Elegant Border */}
              <div className="relative rounded-3xl p-3 bg-white border-2 border-[#EFEAE4] shadow-xl">
                <div className="aspect-[4/5] rounded-2xl overflow-hidden bg-stone-100">
                  <img
                    src="https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=800&q=80"
                    alt="Cake Connection Artisan Baker at Work"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              {/* Inset Secondary Image (Cake Decoration Detail) */}
              <div className="hidden sm:block absolute -bottom-8 -right-8 w-48 h-48 rounded-2xl p-2 bg-white border-2 border-[#EFEAE4] shadow-2xl">
                <div className="w-full h-full rounded-xl overflow-hidden">
                  <img
                    src="https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=400&q=80"
                    alt="Piping Fresh Truffle Ganache"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              {/* Experience Badge */}
              <div className="absolute top-6 -left-6 bg-[#E86C60] text-white p-4 rounded-2xl shadow-xl flex flex-col items-center justify-center text-center">
                <span className="font-serif text-3xl font-bold">100%</span>
                <span className="text-[11px] font-semibold uppercase tracking-wider">Eggless</span>
                <span className="text-[9px] text-rose-100">Certified Facility</span>
              </div>

            </div>
          </div>

          {/* Right Column: Cake Art Story & Value Pillars */}
          <div className="lg:col-span-6 flex flex-col items-start">
            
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
              <div className="flex items-start gap-3.5 p-3 rounded-xl bg-white border border-[#EFEAE4]">
                <div className="w-8 h-8 rounded-full bg-[#EBF7EE] text-[#2E7D32] flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-4 h-4 font-bold" />
                </div>
                <div>
                  <h4 className="font-serif font-bold text-sm text-[#2B2523]">Dedicated Vegetarian Kitchen</h4>
                  <p className="text-xs text-[#5E524D]">Zero egg storage or contamination. Complete spiritual and culinary peace of mind.</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 p-3 rounded-xl bg-white border border-[#EFEAE4]">
                <div className="w-8 h-8 rounded-full bg-[#FDF2F0] text-[#E86C60] flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-4 h-4 font-bold" />
                </div>
                <div>
                  <h4 className="font-serif font-bold text-sm text-[#2B2523]">Live Baking on Demand</h4>
                  <p className="text-xs text-[#5E524D]">Freshly baked in 45 minutes and dispatched immediately in our chilled cold vans.</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 p-3 rounded-xl bg-white border border-[#EFEAE4]">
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

          </div>

        </div>
      </div>
    </section>
  );
};
