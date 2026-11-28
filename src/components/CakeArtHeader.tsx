import React, { useState, useEffect } from 'react';
import { Phone, Mail, Clock, ShoppingBag, Sparkles, MapPin, Send, Menu, X, Award } from 'lucide-react';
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
      {/* 1. Cake Art Top Utility Bar */}
      <div className="bg-[#231E1C] text-[#EFEAE4] text-[11px] py-1.5 sm:py-2 px-3 sm:px-8 border-b border-[#382F2C]">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          
          {/* Mobile Single Row (Left Call, Right Express Active) */}
          <div className="flex sm:hidden items-center justify-between w-full text-[11px]">
            <a
              href="tel:+917203824012"
              className="flex items-center gap-1.5 text-white font-semibold hover:text-[#E86C60] transition-colors"
            >
              <Phone className="w-3 h-3 text-[#E86C60]" />
              <span>+91 72038 24012</span>
            </a>

            <button
              onClick={onOpenDelivery}
              className="flex items-center gap-1 text-emerald-400 font-bold hover:text-emerald-300 transition-colors"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>Vadodara 90m Express</span>
            </button>
          </div>

          {/* Tablet & Desktop Full Row */}
          <div className="hidden sm:flex items-center justify-between w-full">
            {/* Left Contact & Hours */}
            <div className="flex items-center gap-4 sm:gap-6 flex-wrap">
              <a
                href="tel:+917203824012"
                className="flex items-center gap-1.5 hover:text-[#E86C60] transition-colors font-medium"
              >
                <Phone className="w-3.5 h-3.5 text-[#E86C60]" />
                <span>+91 72038 24012</span>
              </a>
              <span className="hidden md:inline text-stone-600">✦</span>
              <a
                href="mailto:order.cakeconnection@gmail.com"
                className="hidden md:flex items-center gap-1.5 hover:text-[#E86C60] transition-colors"
              >
                <Mail className="w-3.5 h-3.5 text-[#E86C60]" />
                <span>order.cakeconnection@gmail.com</span>
              </a>
              <span className="text-stone-600">✦</span>
              <div className="flex items-center gap-1.5 text-stone-300">
                <Clock className="w-3.5 h-3.5 text-[#E86C60]" />
                <span>Daily Live Baking: 09:00 AM – 12:30 AM</span>
              </div>
            </div>

            {/* Right Live Express & WhatsApp Link */}
            <div className="flex items-center gap-3">
              <button
                onClick={onOpenDelivery}
                className="flex items-center gap-1.5 text-emerald-400 font-semibold hover:text-emerald-300 transition-colors"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>Vadodara 90m Express Active</span>
              </button>
              <span className="text-stone-600">✦</span>
              <a
                href="https://wa.me/917203824012?text=Hello%20Cake%20Connection,%20I%20would%20like%20to%20order%20a%20fresh%20cake"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 text-[#E86C60] hover:text-white font-bold transition-colors"
              >
                <Send className="w-3 h-3" />
                <span>Fast WhatsApp Order</span>
              </a>
            </div>
          </div>

        </div>
      </div>

      {/* 2. Main Sticky Navigation Bar */}
      <div
        className={`w-full transition-all duration-300 ${
          scrolled
            ? 'fixed top-0 left-0 right-0 bg-[#FFFFFF]/95 backdrop-blur-md shadow-[0_10px_30px_rgba(43,37,35,0.06)] border-b border-[#EFEAE4] py-2.5 sm:py-3 z-50'
            : 'relative bg-[#FFFFFF] py-2.5 sm:py-4 border-b border-[#EFEAE4]'
        }`}
      >
        <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8 flex items-center justify-between">
          
          {/* Logo & Brand Identity (Cake Art Crest) */}
          <a href="#" className="flex items-center gap-2 group mr-1 sm:mr-4 xl:mr-8 min-w-0">
            <div className="relative w-8 h-8 sm:w-11 sm:h-11 rounded-full bg-gradient-to-tr from-[#FDF2F0] via-white to-[#FCEBE9] border border-[#F6C5C0] flex items-center justify-center text-[#E86C60] shadow-sm group-hover:scale-105 transition-transform shrink-0">
              <span className="font-serif text-lg sm:text-2xl font-bold">C</span>
              <div className="absolute -inset-1 rounded-full border border-dashed border-[#E86C60]/30 animate-spin-slow pointer-events-none" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-serif text-base sm:text-xl lg:text-2xl font-bold tracking-tight text-[#2B2523] group-hover:text-[#E86C60] transition-colors leading-none truncate">
                Cake Connection
              </span>
              <span className="font-script text-xs sm:text-sm text-[#E86C60] tracking-wide mt-0.5 sm:mt-1 truncate hidden md:block">
                Handmade 100% Eggless Cake Art
              </span>
            </div>
          </a>

          {/* Desktop Nav Links */}
          <nav className="hidden lg:flex items-center gap-4 xl:gap-6 text-[13px] xl:text-sm font-semibold text-[#3D3532] whitespace-nowrap">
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
              <span>3D Custom Studio</span>
            </button>
            <a href="#recipes" className="hover:text-[#E86C60] transition-colors">
              Baking Journal
            </a>
            <button
              onClick={onOpenDelivery}
              className="hover:text-[#E86C60] transition-colors flex items-center gap-1"
            >
              <MapPin className="w-3.5 h-3.5 text-[#E86C60]" />
              <span>Delivery Radar</span>
            </button>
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
              className="lg:hidden p-1.5 sm:p-2 rounded-xl bg-stone-100 text-stone-700 hover:text-stone-950 transition-colors shrink-0"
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
            className="lg:hidden bg-[#FFFFFF] border-b border-[#EFEAE4] px-6 py-4 shadow-2xl text-stone-800"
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
