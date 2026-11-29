import React, { useRef, useState, useEffect } from 'react';
import { motion, useScroll, useTransform, useMotionValueEvent, AnimatePresence } from 'motion/react';
import { ShoppingBag, ArrowRight, Eye } from 'lucide-react';
import { CakeProduct } from '../types';

interface FlavourScrollShowcaseProps {
  products: CakeProduct[];
  onAddToCart: (cake: CakeProduct, weight: string) => void;
  onSelectProduct: (cake: CakeProduct) => void;
}

export const FlavourScrollShowcase: React.FC<FlavourScrollShowcaseProps> = ({
  products,
  onAddToCart,
  onSelectProduct,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const items = products.slice(0, 6);
  const total = items.length;
  const [activeIndex, setActiveIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 640);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  // Update active flavour index as user scrolls through the pinned stage
  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const idx = Math.min(total - 1, Math.max(0, Math.round(latest * (total - 1))));
    if (idx !== activeIndex) {
      setActiveIndex(idx);
    }
  });

  const cakeRotate = useTransform(scrollYProgress, [0, 0.5, 1], [-2.5, 2.5, -2.5]);

  const activeCake = items[activeIndex] || items[0];

  const scrollToIndex = (idx: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const sectionTop = window.scrollY + rect.top;
    const scrollable = containerRef.current.offsetHeight - window.innerHeight;
    const targetY = sectionTop + (idx / (total - 1)) * scrollable;
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  };

  return (
    <section
      ref={containerRef}
      id="flavours-showcase"
      style={{ height: `${total * 72}vh` }}
      className="relative bg-[#F4ECE2] text-[#2B2523] border-b border-[#E7DDD0]"
    >
      {/* Pinned Sticky Viewport */}
      <div className="sticky top-0 h-screen w-full overflow-hidden flex flex-col justify-between py-10 sm:py-14 px-6 sm:px-12 lg:px-20">
        
        {/* Top Centered Micro-Label */}
        <div className="text-center z-20 pt-8 sm:pt-4">
          <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.35em] text-[#8C7A6B]">
            Flavours
          </span>
        </div>

        {/* Center Horizontal Gliding Cakes Track */}
        <div className="relative flex-1 flex items-center justify-center my-4">
          <div className="w-full max-w-6xl mx-auto relative h-[300px] sm:h-[380px] lg:h-[430px] flex items-center">
            
            {/* Left Editorial Title (Luxury Playfair Display with Italic Accent) */}
            <div className="hidden md:flex flex-col justify-center w-[30%] z-30 pr-6 pointer-events-none">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeCake.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.18, ease: 'easeOut' }}
                >
                  {(() => {
                    const words = activeCake.name.split(' ');
                    const lastWord = words.pop();
                    const lead = words.join(' ');
                    return (
                      <h2 className="font-serif text-4xl lg:text-[3.15rem] font-bold leading-[1.04] text-[#2B2523] tracking-tight">
                        {lead}{' '}
                        <span className="italic font-semibold text-[#9A5B2F] block mt-0.5">
                          {lastWord}
                        </span>
                      </h2>
                    );
                  })()}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Horizontal Rolling Cake Track */}
            <div className="flex-1 h-full relative overflow-hidden flex items-center pl-0 sm:pl-8">
              <motion.div
                animate={{
                  x: isMobile ? `-${activeIndex * 100}%` : `${12 - activeIndex * 46}%`,
                }}
                transition={{ type: 'spring', stiffness: 150, damping: 24 }}
                className="flex items-center w-full will-change-transform"
              >
                {items.map((cake, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <div
                      key={cake.id}
                      onClick={() => scrollToIndex(idx)}
                      className={`shrink-0 w-full sm:w-[46%] flex flex-col items-center justify-center cursor-pointer px-2 sm:px-4 relative ${
                        isActive ? 'z-20' : 'z-10'
                      }`}
                    >
                      <motion.div
                        animate={{
                          scale: isActive ? 1.06 : 0.78,
                          opacity: isActive ? 1 : 0.48,
                        }}
                        transition={{ duration: 0.45, ease: 'easeOut' }}
                        className="relative flex items-center justify-center"
                      >
                        {/* Zero-GPU-Blur Soft Floor Shadow */}
                        <div
                          className={`absolute -bottom-5 left-1/2 -translate-x-1/2 w-[84%] h-9 rounded-full pointer-events-none transition-opacity duration-500 ${
                            isActive ? 'opacity-100' : 'opacity-45'
                          }`}
                          style={{
                            background:
                              'radial-gradient(ellipse at center, rgba(61,39,25,0.28) 0%, rgba(61,39,25,0.08) 50%, transparent 75%)',
                          }}
                        />

                        {/* Direct Borderless Editorial Cake Showcase */}
                        <motion.div
                          style={{ rotate: cakeRotate }}
                          className="w-60 h-60 sm:w-72 sm:h-72 lg:w-[350px] lg:h-[330px] rounded-[28px] overflow-hidden shadow-[0_24px_48px_rgba(43,37,35,0.18)] bg-[#EAE0D5] will-change-transform"
                        >
                          <img
                            src={cake.image}
                            alt={cake.name}
                            decoding="async"
                            className="w-full h-full object-cover"
                          />
                        </motion.div>
                      </motion.div>
                    </div>
                  );
                })}
              </motion.div>
            </div>

          </div>
        </div>

        {/* Bottom Row: Index Counter (Left) + Description & Order CTA (Right) */}
        <div className="max-w-6xl mx-auto w-full flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 z-20">
          
          {/* Bottom-Left Big Counter (01 / 06) + Mobile Title */}
          <div className="flex flex-col">
            <div className="md:hidden mb-1">
              <h3 className="font-serif text-2xl font-bold text-[#2B2523]">
                {activeCake.name}
              </h3>
            </div>
            <div className="flex items-baseline gap-1 font-serif tabular-nums">
              <span className="text-4xl sm:text-5xl font-bold text-[#2B2523]">
                0{activeIndex + 1}
              </span>
              <span className="text-sm sm:text-base font-medium text-[#8C7A6B]">
                /0{total}
              </span>
            </div>
          </div>

          {/* Bottom-Right Flavour Note & CTA Pill */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeCake.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28 }}
              className="max-w-xs sm:text-right flex flex-col sm:items-end"
            >
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#2B2523] mb-1">
                {activeCake.tagline}
              </span>
              <p className="text-xs text-[#6B5B53] line-clamp-2 mb-3">
                {activeCake.description}
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onSelectProduct(activeCake)}
                  className="px-3.5 py-2 rounded-full border border-[#D4C5B6] bg-white/60 hover:bg-white text-[#2B2523] text-[11px] font-bold transition-all flex items-center gap-1"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Details</span>
                </button>
                <button
                  onClick={() => onAddToCart(activeCake, activeCake.weights[0].weight)}
                  className="px-5 py-2 rounded-full bg-[#3D2719] hover:bg-[#E86C60] text-white text-[11px] font-bold uppercase tracking-wider shadow-md transition-all flex items-center gap-1.5 active:scale-95"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Order ₹{activeCake.basePrice}</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </motion.div>
          </AnimatePresence>

        </div>

        {/* Right-Edge Vertical Dot Navigation */}
        <div className="hidden sm:flex flex-col items-center gap-2.5 absolute right-5 lg:right-8 top-1/2 -translate-y-1/2 z-30">
          {items.map((cake, idx) => (
            <button
              key={cake.id}
              onClick={() => scrollToIndex(idx)}
              aria-label={`Jump to ${cake.name}`}
              className={`rounded-full transition-all duration-300 ${
                idx === activeIndex
                  ? 'w-2.5 h-7 bg-[#3D2719]'
                  : 'w-2 h-2 bg-[#3D2719]/25 hover:bg-[#3D2719]/60'
              }`}
            />
          ))}
        </div>

      </div>
    </section>
  );
};
