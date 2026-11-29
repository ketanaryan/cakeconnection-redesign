import React from 'react';
import { Moon, Sparkles, Phone, ArrowRight } from 'lucide-react';

interface CakeArtPromoBannerProps {
  onOpenDelivery: () => void;
}

export const CakeArtPromoBanner: React.FC<CakeArtPromoBannerProps> = ({ onOpenDelivery }) => {
  return (
    <section className="relative py-24 md:py-32 bg-[#2B2523] text-white overflow-hidden">
      {/* Background Photography with Soft Dark Roast Overlay */}
      <div className="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1800&q=80"
          alt="Midnight Cake Celebration"
          className="w-full h-full object-cover opacity-25 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#2B2523] via-[#2B2523]/90 to-[#2B2523]/70" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-8 relative z-10 text-center flex flex-col items-center">
        
        <span className="font-script text-3xl md:text-4xl text-[#E5B97A] mb-2">
          Handcrafted Live in Vadodara
        </span>

        <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white max-w-3xl mb-6 uppercase">
          Your Sweetest Moment... <span className="italic text-[#E5B97A] normal-case font-serif">Starts Here</span>
        </h2>

        <p className="text-stone-300 text-sm md:text-base max-w-2xl leading-relaxed mb-8">
          Order before 10:00 PM for guaranteed Midnight Surprise delivery (11:30 PM – 12:15 AM) across Vadodara in refrigerated cold-vans with metallic sparklers and handwritten cards.
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-4">
          <a
            href="#shop"
            className="px-8 py-3.5 rounded-full bg-white/15 hover:bg-[#C68B59] text-white border border-[#E5B97A]/50 font-bold text-xs uppercase tracking-widest transition-all shadow-[0_0_25px_rgba(229,185,122,0.3)] backdrop-blur-md flex items-center gap-2"
          >
            <Moon className="w-4 h-4 text-[#E5B97A]" />
            <span>Order Your Cake</span>
          </a>

          <button
            onClick={onOpenDelivery}
            className="px-7 py-3.5 rounded-full bg-black/35 hover:bg-black/55 text-white border border-white/20 font-bold text-xs uppercase tracking-wider transition-all backdrop-blur-md"
          >
            Check Neighborhood ETA
          </button>
        </div>

      </div>
    </section>
  );
};
