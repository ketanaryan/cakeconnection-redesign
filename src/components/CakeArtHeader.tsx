import React, { useState, useEffect } from 'react';
import { Phone, ShoppingBag, Menu, X, MapPin, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface CakeArtHeaderProps {
  cartCount: number;
  cartSubtotal: number;
  onOpenCart: () => void;
  onOpenDelivery: () => void;
}

const NAV_ITEMS = [
  { id: 'top', label: 'Home', href: '#' },
  { id: 'shop', label: 'Cake Art Shop', href: '#shop' },
  { id: 'pancake-stacks', label: 'Pancake Bar', href: '#pancake-stacks' },
  { id: 'cupcake-atelier', label: 'Cupcake 3D', href: '#cupcake-atelier' },
  { id: 'about', label: 'Our Story', href: '#about' },
  { id: 'reviews', label: 'Reviews', href: '#reviews' },
  { id: 'contact', label: 'Contact', href: '#contact' },
];

export const CakeArtHeader: React.FC<CakeArtHeaderProps> = ({
  cartCount,
  cartSubtotal,
  onOpenCart,
  onOpenDelivery,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [activeNav, setActiveNav] = useState('top');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);

      if (y < 280) {
        setActiveNav('top');
        return;
      }

      const sectionIds = ['contact', 'reviews', 'about', 'cupcake-atelier', 'pancake-stacks', 'shop'];
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 180) {
            setActiveNav(id);
            return;
          }
        }
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 w-full z-50 transition-all duration-300 border-b ${
        scrolled
          ? 'bg-[#FFFFFF]/92 backdrop-blur-lg shadow-[0_10px_30px_rgba(43,37,35,0.06)] border-[#EFEAE4] py-2.5'
          : 'bg-[#FDFBF7]/95 backdrop-blur-sm border-[#EFEAE4]/80 py-3 sm:py-3.5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
        {/* Logo & Brand Identity */}
        <a
          href="#"
          onClick={() => setActiveNav('top')}
          className="flex items-center gap-2.5 group shrink-0"
        >
          <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-[#FDF2F0] via-white to-[#FCEBE9] border border-[#F6C5C0] p-0.5 flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform shrink-0">
            <div className="w-full h-full rounded-full border border-[#E86C60]/25 flex items-center justify-center text-[#E86C60]">
              <span className="font-serif text-lg sm:text-xl font-bold leading-none">C</span>
            </div>
          </div>
          <div className="flex flex-col">
            <span className="font-serif text-base sm:text-[19px] font-bold tracking-tight text-[#2B2523] group-hover:text-[#E86C60] transition-colors leading-none whitespace-nowrap">
              Cake Connection
            </span>
            <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#8C7A6B] mt-1 whitespace-nowrap hidden sm:block">
              100% Eggless • Vadodara
            </span>
          </div>
        </a>

        {/* Desktop Nav Links with Scrollspy & Subtle Active Indicator */}
        <nav className="hidden md:flex items-center gap-1 lg:gap-2 text-[13px] font-semibold text-[#4A3F39] whitespace-nowrap">
          {NAV_ITEMS.map((item) => {
            const isActive = activeNav === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={() => setActiveNav(item.id)}
                className={`relative px-2.5 lg:px-3 py-1.5 rounded-full transition-colors ${
                  item.id === 'reviews' ? 'hidden xl:inline-flex' : 'inline-flex'
                } ${
                  isActive
                    ? 'text-[#E86C60] bg-[#FDF2F0]'
                    : 'hover:text-[#E86C60] hover:bg-[#FDF2F0]/50'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Right Action Utilities */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Express Delivery ETA Pill */}
          <button
            type="button"
            onClick={onOpenDelivery}
            className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F4ECE2]/80 hover:bg-[#F4ECE2] text-[#2B2523] border border-[#E7DDD0] text-[11px] font-semibold transition-colors cursor-pointer shrink-0"
            title="Check Delivery ETA in Vadodara"
          >
            <Clock className="w-3.5 h-3.5 text-[#E86C60]" />
            <span>90m Delivery</span>
          </button>

          {/* Pure Vegetarian Certified Seal */}
          <div className="hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EBF7EE] text-[#2E7D32] border border-[#C8E6C9] text-[11px] font-bold shrink-0">
            <span className="w-2 h-2 rounded-full bg-[#2E7D32]" />
            <span>100% Eggless</span>
          </div>

          {/* Shopping Cart Pill */}
          <button
            onClick={onOpenCart}
            className="flex items-center gap-2 px-3 py-2 sm:px-3.5 sm:py-2 rounded-full bg-[#FDF2F0] hover:bg-[#FCEBE9] text-[#E86C60] border border-[#F6C5C0] font-bold text-xs transition-all shadow-xs group active:scale-95 shrink-0 cursor-pointer"
            aria-label={`Shopping cart, ${cartCount} item${cartCount === 1 ? '' : 's'}, ₹${cartSubtotal}`}
          >
            <div className="relative">
              <ShoppingBag className="w-4 h-4 text-[#E86C60] group-hover:scale-110 transition-transform" />
              {cartCount > 0 && (
                <span aria-hidden="true" className="absolute -top-1.5 -right-2 w-4 h-4 rounded-full bg-[#E86C60] text-white text-[9px] flex items-center justify-center font-bold shadow">
                  {cartCount}
                </span>
              )}
            </div>
            <span className="font-mono text-xs sm:text-sm font-bold text-[#2B2523]">
              ₹{cartSubtotal}
            </span>
          </button>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-xl bg-[#F4ECE2] text-[#2B2523] hover:text-[#E86C60] transition-colors shrink-0"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden overflow-hidden bg-[#FFFFFF] border-t border-[#EFEAE4] px-6 py-4 shadow-2xl text-[#2B2523]"
          >
            <nav className="flex flex-col gap-1.5 font-semibold text-sm">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={() => {
                    setActiveNav(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`py-2.5 px-3 rounded-xl transition-colors ${
                    activeNav === item.id
                      ? 'bg-[#FDF2F0] text-[#E86C60] font-bold'
                      : 'hover:bg-[#FDFBF7] hover:text-[#E86C60]'
                  }`}
                >
                  {item.label}
                </a>
              ))}
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenDelivery();
                }}
                className="py-2.5 px-3 rounded-xl text-left hover:bg-[#FDFBF7] hover:text-[#E86C60] flex items-center gap-2"
              >
                <MapPin className="w-4 h-4 text-[#E86C60]" />
                <span>Vadodara Express Delivery Radar</span>
              </button>
              <a
                href="tel:+917203824012"
                className="mt-3 w-full py-3 rounded-full bg-[#E86C60] text-white font-bold text-center text-xs flex items-center justify-center gap-2 shadow-md"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Call Hotline: +91 72038 24012</span>
              </a>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
