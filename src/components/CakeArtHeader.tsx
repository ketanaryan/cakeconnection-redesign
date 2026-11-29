import React, { useState, useEffect } from 'react';
import { Phone, ShoppingBag, Sparkles, Menu, X, MapPin } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface CakeArtHeaderProps {
  cartCount: number;
  cartSubtotal: number;
  onOpenCart: () => void;
  onOpenStudio: () => void;
  onOpenDelivery: () => void;
}

export const CakeArtHeader: React.FC<CakeArtHeaderProps> = ({
  cartCount,
  cartSubtotal,
  onOpenCart,
  onOpenStudio,
  onOpenDelivery,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 30);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header className="w-full z-40 relative">
      {/* Clean Single-Row Luxury Navigation Bar */}
      <div
        className={`w-full transition-all duration-300 ${
          scrolled
            ? 'fixed top-0 left-0 right-0 bg-[#FFFFFF]/95 backdrop-blur-md shadow-[0_10px_30px_rgba(43,37,35,0.06)] border-b border-[#EFEAE4] py-2.5 sm:py-3 z-50'
            : 'relative bg-[#FFFFFF] py-3 sm:py-3.5 border-b border-[#EFEAE4]'
        }`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
          
          {/* Logo & Brand Identity (Cake Art Crest) */}
          <a href="#" className="flex items-center gap-2 group shrink-0">
            <div className="relative w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gradient-to-tr from-[#FDF2F0] via-white to-[#FCEBE9] border border-[#F6C5C0] flex items-center justify-center text-[#E86C60] shadow-sm group-hover:scale-105 transition-transform shrink-0">
              <span className="font-serif text-lg sm:text-xl font-bold">C</span>
              <div className="absolute -inset-1 rounded-full border border-dashed border-[#E86C60]/30 animate-spin-slow pointer-events-none" />
            </div>
            <div className="flex flex-col">
              <span className="font-serif text-base sm:text-xl font-bold tracking-tight text-[#2B2523] group-hover:text-[#E86C60] transition-colors leading-none whitespace-nowrap">
                Cake Connection
              </span>
              <span className="font-script text-xs text-[#E86C60] tracking-wide mt-0.5 whitespace-nowrap hidden xl:block">
                Handmade 100% Eggless Cake Art
              </span>
            </div>
          </a>

          {/* Desktop & Tablet Nav Links (Single Line, Clean Spacing) */}
          <nav className="hidden md:flex items-center gap-4 lg:gap-6 text-[13px] font-semibold text-[#3D3532] whitespace-nowrap">
            <a href="#" className="text-[#E86C60] hover:text-[#D65549] transition-colors">
              Home
            </a>
            <a href="#about" className="hover:text-[#E86C60] transition-colors">
              Our Story
            </a>
            <a href="#shop" className="hover:text-[#E86C60] transition-colors">
              Cake Art Shop
            </a>
            <button
              onClick={onOpenStudio}
              className="hover:text-[#D65549] transition-colors flex items-center gap-1.5 font-bold text-[#E86C60]"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#E86C60]" />
              <span>3D Studio</span>
            </button>
            <a href="#recipes" className="hidden lg:inline hover:text-[#E86C60] transition-colors">
              Journal
            </a>
            <a href="#reviews" className="hover:text-[#E86C60] transition-colors">
              Reviews
            </a>
            <a href="#contact" className="hover:text-[#E86C60] transition-colors">
              Contact
            </a>
          </nav>

          {/* Right Action Utilities (Veg Seal, Cart Trigger) */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {/* Pure Vegetarian Certified Seal */}
            <div className="hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EBF7EE] text-[#2E7D32] border border-[#C8E6C9] text-xs font-bold shadow-xs shrink-0">
              <span className="w-2.5 h-2.5 rounded-full bg-[#2E7D32]" />
              <span className="hidden 2xl:inline">100% Vegetarian Atelier</span>
              <span className="inline 2xl:hidden">100% Eggless</span>
            </div>

            {/* Shopping Cart Pill */}
            <button
              onClick={onOpenCart}
              className="flex items-center gap-1.5 p-2 sm:px-3.5 sm:py-2 rounded-full bg-[#FDF2F0] hover:bg-[#FCEBE9] text-[#E86C60] border border-[#F6C5C0] font-bold text-xs transition-all shadow-xs group active:scale-95 shrink-0"
              aria-label="Shopping Cart"
            >
              <div className="relative">
                <ShoppingBag className="w-4 h-4 text-[#E86C60] group-hover:scale-110 transition-transform" />
                {cartCount > 0 && (
                  <span className="absolute -top-1.5 -right-2 w-4 h-4 rounded-full bg-[#E86C60] text-white text-[9px] flex items-center justify-center font-bold shadow">
                    {cartCount}
                  </span>
                )}
              </div>
              <span className="font-mono text-xs sm:text-sm font-bold text-[#2B2523] hidden xs:inline">
                ₹{cartSubtotal}
              </span>
            </button>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-1.5 sm:p-2 rounded-xl bg-stone-100 text-stone-700 hover:text-stone-950 transition-colors shrink-0"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-[#FFFFFF] border-b border-[#EFEAE4] px-6 py-4 shadow-2xl text-stone-800"
          >
            <nav className="flex flex-col gap-3 font-semibold text-sm">
              <a
                href="#"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 text-[#E86C60] font-bold"
              >
                Home
              </a>
              <a
                href="#about"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 hover:text-[#E86C60]"
              >
                Our Story & Philosophy
              </a>
              <a
                href="#shop"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 hover:text-[#E86C60]"
              >
                Cake Art Shop
              </a>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenStudio();
                }}
                className="py-2 text-left font-bold text-[#E86C60] flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                3D Custom Cake Atelier
              </button>
              <a
                href="#recipes"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 hover:text-[#E86C60]"
              >
                Baking Journal & Recipes
              </a>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenDelivery();
                }}
                className="py-2 text-left hover:text-[#E86C60] flex items-center gap-2"
              >
                <MapPin className="w-4 h-4 text-[#E86C60]" />
                Vadodara Express Delivery Radar
              </button>
              <a
                href="#reviews"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 hover:text-[#E86C60]"
              >
                Customer Reviews (4.8★)
              </a>
              <a
                href="tel:+917203824012"
                className="mt-3 w-full py-3 rounded-full bg-[#E86C60] text-white font-bold text-center text-xs flex items-center justify-center gap-2 shadow-md"
              >
                <Phone className="w-3.5 h-3.5" />
                Call Hotline: +91 72038 24012
              </a>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
