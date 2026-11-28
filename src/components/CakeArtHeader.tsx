import React, { useState, useEffect } from 'react';
import { Phone, Mail, Clock, ShoppingBag, Heart, Search, Menu, X, Sparkles, MapPin, Send } from 'lucide-react';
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
      setScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header className="w-full z-40">
      {/* 1. Cake Art Top Utility Bar */}
      <div className="bg-[#2B2523] text-[#EFEAE4] text-xs py-2 px-4 sm:px-8 border-b border-[#3D3532]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          
          {/* Left Info: Phone, Email, Hours */}
          <div className="flex items-center gap-4 sm:gap-6 flex-wrap justify-center sm:justify-start">
            <a
              href="tel:+917203824012"
              className="flex items-center gap-1.5 hover:text-[#E86C60] transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-[#E86C60]" />
              <span>+91 72038 24012</span>
            </a>
            <span className="hidden md:inline text-stone-600">|</span>
            <a
              href="mailto:order.cakeconnection@gmail.com"
              className="hidden md:flex items-center gap-1.5 hover:text-[#E86C60] transition-colors"
            >
              <Mail className="w-3.5 h-3.5 text-[#E86C60]" />
              <span>order.cakeconnection@gmail.com</span>
            </a>
            <span className="hidden md:inline text-stone-600">|</span>
            <div className="flex items-center gap-1.5 text-stone-400">
              <Clock className="w-3.5 h-3.5 text-[#E86C60]" />
              <span>Open Daily: 09:00 AM – 12:30 AM</span>
            </div>
          </div>

          {/* Right Info: Express Vadodara Badge & WhatsApp Fast Link */}
          <div className="flex items-center gap-3 text-xs">
            <button
              onClick={onOpenDelivery}
              className="flex items-center gap-1.5 text-emerald-400 font-medium hover:text-emerald-300 transition-colors"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Vadodara 90m Express Active</span>
            </button>
            <span className="text-stone-600">|</span>
            <a
              href="https://wa.me/917203824012?text=Hello%20Cake%20Connection,%20I%20would%20like%20to%20order%20a%20fresh%20cake"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 text-[#E86C60] hover:text-[#D65549] font-semibold"
            >
              <Send className="w-3 h-3" />
              <span>WhatsApp Order</span>
            </a>
          </div>

        </div>
      </div>

      {/* 2. Main Sticky Navigation Bar */}
      <div
        className={`w-full bg-[#FFFFFF] transition-all duration-300 ${
          scrolled
            ? 'fixed top-0 left-0 right-0 shadow-[0_4px_25px_rgba(43,37,35,0.08)] py-3'
            : 'relative py-4 border-b border-[#EFEAE4]'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 flex items-center justify-between">
          
          {/* Logo & Brand Identity (Cake Art Vintage Style) */}
          <a href="#" className="flex items-center gap-3 group mr-3 xl:mr-6 shrink-0">
            <div className="w-11 h-11 rounded-full bg-[#FDF2F0] border border-[#F6C5C0] flex items-center justify-center text-[#E86C60] shadow-sm group-hover:scale-105 transition-transform">
              {/* Cupcake / Cake Art Emblem */}
              <span className="font-serif text-2xl font-bold">C</span>
            </div>
            <div className="flex flex-col">
              <span className="font-serif text-lg sm:text-xl font-bold tracking-tight text-[#2B2523] group-hover:text-[#E86C60] transition-colors leading-none whitespace-nowrap">
                Cake Connection
              </span>
              <span className="font-script text-xs sm:text-sm text-[#E86C60] tracking-wide whitespace-nowrap mt-0.5">
                Handmade 100% Eggless
              </span>
            </div>
          </a>

          {/* Desktop Nav Links */}
          <nav className="hidden lg:flex items-center gap-3.5 xl:gap-5 text-[13px] xl:text-sm font-semibold text-[#3D3532] whitespace-nowrap">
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
              className="hover:text-[#E86C60] transition-colors flex items-center gap-1 font-semibold text-[#E86C60]"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#E86C60]" />
              Custom Studio
            </button>
            <a href="#recipes" className="hover:text-[#E86C60] transition-colors">
              Baking Journal
            </a>
            <button
              onClick={onOpenDelivery}
              className="hover:text-[#E86C60] transition-colors flex items-center gap-1"
            >
              <MapPin className="w-3.5 h-3.5 text-[#E86C60]" />
              Delivery Radar
            </button>
            <a href="#reviews" className="hover:text-[#E86C60] transition-colors">
              Reviews
            </a>
            <a href="#contact" className="hover:text-[#E86C60] transition-colors">
              Contact
            </a>
          </nav>

          {/* Right Action Utilities (Search, Cart Button) */}
          <div className="flex items-center gap-3">
            {/* 100% Eggless Pill */}
            <div className="hidden xl:flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EBF7EE] text-[#2E7D32] border border-[#C8E6C9] text-xs font-bold whitespace-nowrap">
              <span className="w-2 h-2 rounded-full bg-[#2E7D32]" />
              <span>100% Pure Eggless</span>
            </div>

            {/* Shopping Bag Trigger */}
            <button
              onClick={onOpenCart}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#FDF2F0] hover:bg-[#F9E2DF] text-[#E86C60] border border-[#F6C5C0] font-bold text-xs transition-all shadow-sm group"
            >
              <div className="relative">
                <ShoppingBag className="w-4 h-4 text-[#E86C60] group-hover:scale-110 transition-transform" />
                {cartCount > 0 && (
                  <span className="absolute -top-1.5 -right-2 w-4 h-4 rounded-full bg-[#E86C60] text-white text-[9px] flex items-center justify-center font-bold">
                    {cartCount}
                  </span>
                )}
              </div>
              <span className="hidden sm:inline font-mono text-sm">
                ₹{cartSubtotal}
              </span>
            </button>

            {/* Mobile Hamburger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg bg-stone-100 text-stone-700 hover:text-stone-950"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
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
            className="lg:hidden bg-[#FFFFFF] border-b border-[#EFEAE4] px-6 py-4 shadow-xl text-stone-800"
          >
            <nav className="flex flex-col gap-3 font-medium text-sm">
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
                className="py-2 text-left font-bold text-[#E86C60] flex items-center gap-1.5"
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
                className="py-2 text-left hover:text-[#E86C60]"
              >
                Vadodara Express Delivery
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
                className="mt-2 w-full py-2.5 rounded-full bg-[#E86C60] text-white font-bold text-center text-xs flex items-center justify-center gap-2"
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
