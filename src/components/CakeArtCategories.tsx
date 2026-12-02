import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';

interface CakeArtCategoriesProps {
  onSelectCategory: (category: string) => void;
}

interface CategoryItem {
  id: string;
  title: string;
  subtitle: string;
  tag: string;
  image: string;
}

const CATEGORIES: CategoryItem[] = [
  {
    id: 'birthday',
    title: 'Birthday Cakes',
    subtitle: 'Rasmalai, Biscoff, Red Velvet',
    tag: '12+ Flavours',
    image:
      'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=700&q=80',
  },
  {
    id: 'wedding',
    title: 'Wedding Tiers',
    subtitle: 'Grand 2 & 3-Tier Centerpieces',
    tag: 'Bespoke',
    image: '/images/hero-floral-3d.jpg',
  },
  {
    id: 'truffle',
    title: 'Belgian Truffles',
    subtitle: '54% Callebaut Cocoa Decadence',
    tag: 'Bestseller',
    image: '/images/hero-velvet-crumb.jpg',
  },
  {
    id: 'cheesecake',
    title: 'Baked Cheesecakes',
    subtitle: 'New York Style Wild Blueberry',
    tag: 'Chilled',
    image: '/images/hero-cheesecake-pour.jpg',
  },
  {
    id: 'cupcakes',
    title: 'Cupcakes & Lava',
    subtitle: 'Molten Fudge & Assorted Bites',
    tag: 'Express 30m',
    image:
      'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=700&q=80',
  },
  {
    id: 'stacks',
    title: 'Buttermilk Stacks',
    subtitle: 'Warm Griddle Pancakes & Syrups',
    tag: 'STACKS Bar',
    image:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261201_064950_55427a9a-006f-4ddd-a99f-02659141874a.png&w=700&q=85',
  },
  {
    id: 'flowers',
    title: 'Floral Bouquets',
    subtitle: 'Dutch Roses, Lilies & Tulips',
    tag: 'Fresh Blooms',
    image: '/images/END_FRAME_Luxury_Bouquet_8K.jpg',
  },
];

// Duplicate 3x (18 items) so circular arc wraps seamlessly across ultra-wide viewports
const RING_ITEMS = [...CATEGORIES, ...CATEGORIES, ...CATEGORIES];

export const CakeArtCategories: React.FC<CakeArtCategoriesProps> = ({ onSelectCategory }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  const scrollTargetRef = useRef(0);
  const scrollCurrentRef = useRef(0);
  const isDraggingRef = useRef(false);
  const dragMovedRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartTargetRef = useRef(0);
  const hoveredRef = useRef(false);
  const visibleRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const lastTsRef = useRef<number | null>(null);

  const [activeIdx, setActiveIdx] = useState(0);
  const activeIdxRef = useRef(0);

  const getStepPx = () => (window.innerWidth < 640 ? 225 : 310);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const layoutArc = () => {
      const stage = stageRef.current;
      if (!stage) return;
      const vw = stage.clientWidth || window.innerWidth;
      const step = getStepPx();
      const total = RING_ITEMS.length;
      const trackLen = total * step;
      const radius = Math.max(vw * 0.92, 680);

      let closestIdx = 0;
      let closestDist = Infinity;

      for (let i = 0; i < total; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;

        let x = ((i * step - scrollCurrentRef.current) % trackLen + trackLen) % trackLen;
        if (x > trackLen / 2) x -= trackLen;

        const absX = Math.abs(x);
        if (absX < closestDist) {
          closestDist = absX;
          closestIdx = i % CATEGORIES.length;
        }

        const maxVisible = vw * 0.65 + step;
        if (absX > maxVisible) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          continue;
        }

        // Circular arc curve (matches React Bits Circular Gallery bend + outward radial tilt)
        const clampedX = Math.min(absX, radius * 0.92);
        const arcDrop = radius - Math.sqrt(Math.max(0, radius * radius - clampedX * clampedX));
        const y = arcDrop * 0.82;
        const rotDeg = (x / radius) * 18.5;
        const scale = Math.max(0.84, 1.03 - (absX / Math.max(vw, 800)) * 0.22);
        const fade = absX > vw * 0.52 ? Math.max(0.15, 1 - (absX - vw * 0.52) / (vw * 0.25)) : 1;

        el.style.opacity = String(fade);
        el.style.pointerEvents = fade > 0.2 ? 'auto' : 'none';
        el.style.zIndex = String(Math.round(50 - (absX / step) * 5));
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${rotDeg.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      }

      if (closestIdx !== activeIdxRef.current) {
        activeIdxRef.current = closestIdx;
        setActiveIdx(closestIdx);
      }
    };

    layoutArc();

    const tick = (ts: number) => {
      if (!visibleRef.current) {
        rafRef.current = null;
        lastTsRef.current = null;
        return;
      }

      if (lastTsRef.current === null) lastTsRef.current = ts;
      const dt = Math.min(50, ts - lastTsRef.current);
      lastTsRef.current = ts;

      // Subtle continuous drift when not dragging/hovering, with buttery lerp easing
      if (!isDraggingRef.current && !hoveredRef.current) {
        scrollTargetRef.current += dt * 0.032;
      }

      const diff = scrollTargetRef.current - scrollCurrentRef.current;
      scrollCurrentRef.current += diff * (isDraggingRef.current ? 0.35 : 0.09);

      layoutArc();
      rafRef.current = requestAnimationFrame(tick);
    };

    const obs = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.isIntersecting;
        if (entry.isIntersecting && rafRef.current === null) {
          lastTsRef.current = null;
          rafRef.current = requestAnimationFrame(tick);
        }
      },
      { threshold: 0.05 }
    );

    obs.observe(section);
    window.addEventListener('resize', layoutArc, { passive: true });
    return () => {
      obs.disconnect();
      window.removeEventListener('resize', layoutArc);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const nudgeArc = (dir: -1 | 1) => {
    scrollTargetRef.current += dir * getStepPx();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = true;
    dragMovedRef.current = false;
    dragStartXRef.current = e.clientX;
    dragStartTargetRef.current = scrollTargetRef.current;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - dragStartXRef.current;
    if (Math.abs(dx) > 6) dragMovedRef.current = true;
    scrollTargetRef.current = dragStartTargetRef.current - dx * 1.1;
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
  };

  const handleSelectAndScroll = (catId: string) => {
    onSelectCategory(catId);
    const el = document.getElementById('shop');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const activeCategory = CATEGORIES[activeIdx] || CATEGORIES[0];

  return (
    <section
      ref={sectionRef}
      className="py-12 md:py-16 bg-[#FDFBF7] border-b border-[#EFEAE4] overflow-hidden select-none"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        {/* Section Title */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="text-center max-w-xl mx-auto mb-6 md:mb-8"
        >
          <span className="font-script text-2xl sm:text-3xl text-[#E86C60] block mb-1">
            Curated Collections
          </span>
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-[#2B2523] tracking-tight">
            Explore Our Cake Art{' '}
            <span className="italic font-semibold text-[#9A5B2F]">Categories</span>
          </h2>
          <div className="w-16 h-0.5 bg-[#E5B97A] mx-auto mt-3.5" />
        </motion.div>
      </div>

      {/* Interactive Circular Gallery Arc */}
      <div
        ref={stageRef}
        onMouseEnter={() => {
          hoveredRef.current = true;
        }}
        onMouseLeave={() => {
          hoveredRef.current = false;
          isDraggingRef.current = false;
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="relative w-full h-[395px] sm:h-[470px] flex items-start justify-center pt-5 sm:pt-8 cursor-grab active:cursor-grabbing overflow-hidden"
      >
        {RING_ITEMS.map((cat, idx) => {
          const isCenter = idx % CATEGORIES.length === activeIdx;
          return (
            <div
              key={`${cat.id}-${idx}`}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              onClick={() => {
                if (!dragMovedRef.current) {
                  handleSelectAndScroll(cat.id);
                }
              }}
              className="absolute top-6 sm:top-8 left-1/2 -ml-[102px] sm:-ml-[135px] w-[204px] sm:w-[270px] flex flex-col items-center will-change-transform cursor-pointer group"
            >
              {/* Curved Portrait Card Frame */}
              <div
                className={`relative w-full aspect-[4/4.6] rounded-2xl overflow-hidden bg-[#F4ECE2] border transition-shadow duration-300 ${
                  isCenter
                    ? 'border-[#E5B97A] shadow-[0_24px_48px_rgba(43,37,35,0.16)]'
                    : 'border-[#EFEAE4] shadow-[0_14px_30px_rgba(43,37,35,0.10)]'
                }`}
              >
                <img
                  src={cat.image}
                  alt={cat.title}
                  loading="eager"
                  decoding="async"
                  draggable={false}
                  className="w-full h-full object-cover group-hover:scale-106 transition-transform duration-500 ease-out pointer-events-none"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent opacity-55 group-hover:opacity-75 transition-opacity" />

                <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-white/92 backdrop-blur-xs text-[10px] font-bold uppercase tracking-wider text-[#2B2523] shadow-xs">
                  {cat.tag}
                </span>

                <span className="absolute bottom-3 right-3 w-8 h-8 rounded-full bg-white/95 text-[#2B2523] group-hover:bg-[#E86C60] group-hover:text-white flex items-center justify-center shadow-sm transition-colors">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </div>

              {/* React Bits Style Label Beneath Card */}
              <div className="mt-3 text-center px-2">
                <h3 className="font-serif text-lg sm:text-xl font-bold text-[#2B2523] group-hover:text-[#E86C60] transition-colors leading-tight">
                  {cat.title}
                </h3>
                <p className="text-[11px] text-[#6B5B53] mt-0.5 line-clamp-1">{cat.subtitle}</p>
              </div>
            </div>
          );
        })}

        {/* Soft Edge Fades */}
        <div
          className="hidden sm:block absolute inset-y-0 left-0 w-24 pointer-events-none z-50"
          style={{ background: 'linear-gradient(90deg, #FDFBF7 0%, rgba(253,251,247,0) 100%)' }}
        />
        <div
          className="hidden sm:block absolute inset-y-0 right-0 w-24 pointer-events-none z-50"
          style={{ background: 'linear-gradient(270deg, #FDFBF7 0%, rgba(253,251,247,0) 100%)' }}
        />

        {/* Subtle Left / Right Arc Nudge Controls */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            nudgeArc(-1);
          }}
          aria-label="Previous category"
          className="absolute left-3 sm:left-8 top-[42%] -translate-y-1/2 z-50 w-10 h-10 rounded-full bg-white/90 hover:bg-[#E86C60] text-[#2B2523] hover:text-white border border-[#EFEAE4] shadow-md flex items-center justify-center transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            nudgeArc(1);
          }}
          aria-label="Next category"
          className="absolute right-3 sm:right-8 top-[42%] -translate-y-1/2 z-50 w-10 h-10 rounded-full bg-white/90 hover:bg-[#E86C60] text-[#2B2523] hover:text-white border border-[#EFEAE4] shadow-md flex items-center justify-center transition-colors cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Bottom Interactive Indicator & Quick Jump CTA */}
      <div className="max-w-xl mx-auto px-4 mt-1 flex flex-col items-center gap-3">
        <div className="flex items-center gap-1.5">
          {CATEGORIES.map((c, idx) => (
            <button
              key={c.id}
              type="button"
              onClick={() => handleSelectAndScroll(c.id)}
              aria-label={`Select ${c.title}`}
              className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                idx === activeIdx
                  ? 'w-7 bg-[#E86C60]'
                  : 'w-1.5 bg-[#E8DCD5] hover:bg-[#9A5B2F]'
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => handleSelectAndScroll(activeCategory.id)}
          className="text-xs font-bold text-[#9A5B2F] hover:text-[#E86C60] transition-colors inline-flex items-center gap-1 cursor-pointer"
        >
          <span>Drag or tap to explore {activeCategory.title} →</span>
        </button>
      </div>
    </section>
  );
};
