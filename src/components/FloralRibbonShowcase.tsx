import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, ShoppingBag } from 'lucide-react';
import { CakeProduct } from '../types';

interface FloralRibbonShowcaseProps {
  bouquets: CakeProduct[];
  onSelectBouquet: (bouquet: CakeProduct) => void;
  onAddToCart: (bouquet: CakeProduct, weight: string) => void;
  onExploreAllBouquets: () => void;
}

/**
 * 3D Concave Panoramic Flowing Bouquet Ribbon.
 * Cards glide continuously along a cylindrical concave arc (smaller & recessed in center,
 * taller & angled inward toward edges) with 60fps direct-DOM transform updates and 0% idle CPU offscreen.
 */
export const FloralRibbonShowcase: React.FC<FloralRibbonShowcaseProps> = ({
  bouquets,
  onSelectBouquet,
  onAddToCart,
  onExploreAllBouquets,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const offsetRef = useRef(0);
  const isHoveredRef = useRef(false);
  const isDraggingRef = useRef(false);
  const dragMovedRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartOffsetRef = useRef(0);
  const visibleRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const lastTsRef = useRef<number | null>(null);

  const [hoveredId, setHoveredId] = useState<string | null>(null);

  // Repeat bouquets 3x (21 cards) so the wrap-around ribbon always fills ultra-wide screens seamlessly
  const ribbonItems = [...bouquets, ...bouquets, ...bouquets];
  const totalCount = ribbonItems.length;

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const layoutCards = () => {
      const stage = stageRef.current;
      if (!stage) return;

      const vw = stage.clientWidth || window.innerWidth;
      const isMobile = vw < 640;
      const spacing = isMobile ? 96 : 118;
      const trackLen = totalCount * spacing;
      const halfSpan = Math.max(vw * 0.54, 340);

      for (let i = 0; i < totalCount; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;

        // Wrap position cleanly into [-trackLen/2, +trackLen/2]
        let raw = ((i * spacing + offsetRef.current) % trackLen + trackLen) % trackLen;
        if (raw > trackLen / 2) raw -= trackLen;

        const u = raw / halfSpan;
        const absU = Math.abs(u);

        if (absU > 1.38) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          continue;
        }

        // Concave cylinder perspective projection (matches panoramic arc)
        const screenX = u * halfSpan * (0.76 + 0.24 * Math.min(1.25, absU));
        const scale = 0.48 + 0.72 * Math.pow(Math.min(1.18, absU), 1.55);
        const rotY = -Math.max(-46, Math.min(46, u * 44));
        const zDepth = Math.round(absU * 140);
        const edgeFade = absU > 1.18 ? Math.max(0, 1 - (absU - 1.18) / 0.2) : 1;

        el.style.opacity = String(edgeFade);
        el.style.pointerEvents = edgeFade > 0.25 ? 'auto' : 'none';
        el.style.zIndex = String(10 + Math.round(absU * 35));
        el.style.transform = `translate3d(${screenX.toFixed(1)}px, 0px, ${zDepth}px) perspective(950px) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      }
    };

    layoutCards();

    const tick = (ts: number) => {
      if (!visibleRef.current) {
        rafRef.current = null;
        lastTsRef.current = null;
        return;
      }

      if (lastTsRef.current === null) lastTsRef.current = ts;
      const dt = Math.min(50, ts - lastTsRef.current);
      lastTsRef.current = ts;

      if (!isDraggingRef.current) {
        // Gentle slow glide normally, near-pause on hover so user can click easily
        const speed = isHoveredRef.current ? 0.012 : 0.052;
        offsetRef.current -= dt * speed;
      }

      layoutCards();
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
    window.addEventListener('resize', layoutCards, { passive: true });

    return () => {
      obs.disconnect();
      window.removeEventListener('resize', layoutCards);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [totalCount]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = true;
    dragMovedRef.current = false;
    dragStartXRef.current = e.clientX;
    dragStartOffsetRef.current = offsetRef.current;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - dragStartXRef.current;
    if (Math.abs(dx) > 6) dragMovedRef.current = true;
    offsetRef.current = dragStartOffsetRef.current + dx * 0.9;
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
  };

  return (
    <section
      ref={sectionRef}
      id="floral-boutique"
      className="relative py-16 sm:py-22 bg-[#FAF5EE] text-[#2B2523] border-b border-[#EAE0D3] overflow-hidden select-none"
    >
      {/* Delicate Radial Dot-Matrix Backdrop matching Reference Spatial Depth */}
      <div
        className="absolute inset-0 pointer-events-none opacity-65"
        style={{
          backgroundImage: 'radial-gradient(#D2C2AE 1.15px, transparent 1.15px)',
          backgroundSize: '22px 22px',
          maskImage: 'radial-gradient(ellipse 68% 68% at 50% 54%, #000 35%, transparent 90%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 68% 68% at 50% 54%, #000 35%, transparent 90%)',
        }}
      />

      {/* Top Editorial Headline */}
      <div className="relative z-20 max-w-3xl mx-auto px-5 text-center mb-4 sm:mb-6">
        <h2 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight text-[#2B2523] leading-[1.1]">
          Fresh floral artistry,
          <span className="block italic font-semibold text-[#9A5B2F] mt-0.5">
            hand-tied in 90 minutes.
          </span>
        </h2>
      </div>

      {/* 3D Curved Panoramic Flowing Ribbon Stage */}
      <div
        ref={stageRef}
        onMouseEnter={() => {
          isHoveredRef.current = true;
        }}
        onMouseLeave={() => {
          isHoveredRef.current = false;
          setHoveredId(null);
          isDraggingRef.current = false;
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="relative w-full h-[250px] sm:h-[310px] lg:h-[340px] flex items-center justify-center overflow-hidden cursor-grab active:cursor-grabbing z-10"
        style={{ transformStyle: 'preserve-3d' }}
      >
        {ribbonItems.map((bouquet, idx) => {
          const uniqueKey = `${bouquet.id}-${idx}`;
          const isCardHovered = hoveredId === uniqueKey;
          return (
            <div
              key={uniqueKey}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              onMouseEnter={() => setHoveredId(uniqueKey)}
              onMouseLeave={() => setHoveredId(null)}
              onClick={() => {
                if (!dragMovedRef.current) {
                  onSelectBouquet(bouquet);
                }
              }}
              className="absolute top-1/2 left-1/2 -ml-[78px] -mt-[108px] sm:-ml-[92px] sm:-mt-[126px] w-[156px] h-[216px] sm:w-[184px] sm:h-[252px] rounded-2xl overflow-hidden bg-[#EAE0D5] shadow-[0_18px_40px_rgba(43,37,35,0.16)] border border-white/60 will-change-transform cursor-pointer group"
            >
              <img
                src={bouquet.image}
                alt={bouquet.name}
                loading="eager"
                decoding="async"
                draggable={false}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 pointer-events-none"
              />

              {/* Subtle bottom gradient for crisp bouquet title & price */}
              <div
                className={`absolute inset-x-0 bottom-0 p-2.5 sm:p-3 bg-gradient-to-t from-[#1E1714]/92 via-[#1E1714]/55 to-transparent transition-opacity duration-300 ${
                  isCardHovered ? 'opacity-100' : 'opacity-85 sm:opacity-75'
                }`}
              >
                <div className="text-[10px] sm:text-[11px] font-serif font-bold text-[#FDFBF7] leading-tight line-clamp-1">
                  {bouquet.name}
                </div>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-[10px] sm:text-[11px] font-bold text-[#E5B97A]">
                    ₹{bouquet.basePrice}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onAddToCart(bouquet, bouquet.weights[0].weight);
                    }}
                    className="px-2 py-0.5 rounded-full bg-[#E86C60] hover:bg-[#D65549] text-white text-[9px] font-bold uppercase tracking-wider flex items-center gap-1 shadow cursor-pointer"
                  >
                    <ShoppingBag className="w-2.5 h-2.5" />
                    <span>Add</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {/* Soft Left/Right Edge Blend Masks */}
        <div
          className="hidden sm:block absolute inset-y-0 left-0 w-24 pointer-events-none z-50"
          style={{
            background: 'linear-gradient(90deg, #FAF5EE 0%, rgba(250,245,238,0) 100%)',
          }}
        />
        <div
          className="hidden sm:block absolute inset-y-0 right-0 w-24 pointer-events-none z-50"
          style={{
            background: 'linear-gradient(270deg, #FAF5EE 0%, rgba(250,245,238,0) 100%)',
          }}
        />
      </div>

      {/* Bottom Caption & CTA (Exact Reference Balance) */}
      <div className="relative z-20 max-w-md mx-auto px-5 text-center mt-5 sm:mt-6">
        <p className="text-xs sm:text-sm text-[#5E524D] leading-relaxed mb-5">
          Hand-tied Dutch roses, English lilies, orchids &amp; pastel tulips kept chilled in mist—tap
          any bouquet to pair with your cake or send solo across Vadodara.
        </p>

        <button
          type="button"
          onClick={onExploreAllBouquets}
          className="shimmer-hover px-7 py-3.5 rounded-full bg-[#2B2523] hover:bg-[#E86C60] text-white font-bold text-xs uppercase tracking-wider shadow-lg active:scale-95 transition-all inline-flex items-center gap-2 cursor-pointer"
        >
          <span>Shop Floral Bouquets</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </section>
  );
};
