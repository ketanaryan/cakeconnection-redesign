import React, { useState, useRef, useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform, useScroll } from 'motion/react';
import { CakeProduct } from '../types';
import { HeroSpriteCanvas, HeroSequenceConfig, prefetchHeroSequence } from './HeroSpriteCanvas';

interface CakeArtHeroProps {
  featuredCakes: CakeProduct[];
  onOrderCake: (cake: CakeProduct, weight: string) => void;
}

interface HeroSceneConfig {
  id: string;
  theme: 'dark' | 'cream' | 'taupe';
  image: string;
  video?: string;
  /** Video-derived image sequence (see scripts/build-hero-sequences.py). Takes priority over `video`. */
  sequence?: HeroSequenceConfig;
  bgHex: string;
  eyebrow: string;
  titleLine1: string;
  titleLine2: string;
  subtitle: string;
  ctaLabel: string;
  cakeIndex: number;
}

const HERO_SCENES: HeroSceneConfig[] = [
  {
    id: 'art-of-the-cake',
    theme: 'dark',
    image: '/images/cake-layers-poster.jpg',
    bgHex: '#120B07',
    sequence: {
      path: '/sequences/cake',
      sheetCount: 12,
      frameWidth: 960,
      frameHeight: 540,
      playMs: 12500,
      easing: 'cinematic',
      focusX: 0.55,
    },
    eyebrow: '',
    titleLine1: 'THE ART OF',
    titleLine2: 'THE CAKE',
    subtitle:
      'Three tiers of fresh Belgian cocoa sponge & Madagascar vanilla cream under warm 54% Callebaut dark ganache.',
    ctaLabel: 'Order Now',
    cakeIndex: 0,
  },
  {
    id: 'perfect-cheesecake',
    theme: 'cream',
    // Poster = first frame of the sequence so the hand-off to the canvas is seamless.
    image: '/sequences/hero-cheesecake/poster.webp',
    video: '/videos/hero-cheesecake-pour.mp4',
    bgHex: '#EFE8DD',
    sequence: {
      path: '/sequences/hero-cheesecake',
      sheetCount: 12,
      frameCount: 108,
      frameWidth: 1280,
      frameHeight: 720,
      playMs: 10500,
      easing: 'smooth',
      focusX: 0.68,
    },
    eyebrow: 'Cacao & Cream • 100% Eggless',
    titleLine1: 'THE ART OF PERFECT',
    titleLine2: 'CHEESECAKE',
    subtitle:
      'Rich, creamy & bursting with wild blueberries under warm pouring Belgian dark chocolate ganache.',
    ctaLabel: 'Order Now',
    cakeIndex: 2,
  },
  {
    id: 'cacao-floral',
    theme: 'taupe',
    image: '/sequences/hero-floral/poster.webp',
    video: '/videos/hero-floral-3d.mp4',
    bgHex: '#D8CBB8',
    sequence: {
      path: '/sequences/hero-floral',
      sheetCount: 11,
      frameCount: 94,
      frameWidth: 1280,
      frameHeight: 720,
      playMs: 10000,
      easing: 'smooth',
    },
    eyebrow: '3D Couture Tiers • Vadodara Atelier',
    titleLine1: 'OUR BAKERY',
    titleLine2: 'CREATIONS',
    subtitle:
      'Grand 3-tier floral celebration cake surrounded by French macarons, croissants & pure dairy cream.',
    ctaLabel: 'Design Your Cake',
    cakeIndex: 1,
  },
];

const DEPTH_PARTICLES = [
  { top: '20%', left: '54%', size: 4, delay: 0 },
  { top: '34%', left: '84%', size: 5, delay: 0.6 },
  { top: '70%', left: '48%', size: 3, delay: 1.1 },
  { top: '58%', left: '78%', size: 4, delay: 0.3 },
  { top: '16%', left: '72%', size: 3, delay: 0.9 },
  { top: '44%', left: '63%', size: 5, delay: 0.4 },
  { top: '78%', left: '67%', size: 3, delay: 1.4 },
  { top: '28%', left: '44%', size: 2.5, delay: 0.8 },
];

export const CakeArtHero: React.FC<CakeArtHeroProps> = ({
  featuredCakes,
  onOrderCake,
}) => {
  const [sceneIdx, setSceneIdx] = useState(0);
  const [videoReady, setVideoReady] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const containerRef = useRef<HTMLElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const playCountRef = useRef(0);

  // Interactive drag-to-scrub refs
  const scrubOffsetRef = useRef(0);
  const isScrubbingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartScrubRef = useRef(0);

  useEffect(() => {
    playCountRef.current = 0;
    scrubOffsetRef.current = 0;
    isScrubbingRef.current = false;
    setVideoReady(false);
  }, [sceneIdx]);

  // Pause hero video when scrolled offscreen so slow devices free GPU decoder
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        const vid = videoRef.current;
        if (!vid) return;
        if (entry.isIntersecting) {
          vid.play().catch(() => {});
        } else {
          vid.pause();
        }
      },
      { threshold: 0.05 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [sceneIdx]);

  const handleVideoEnded = () => {
    if (isPaused) {
      if (videoRef.current) {
        videoRef.current.currentTime = 0;
        videoRef.current.play().catch(() => {});
      }
      return;
    }

    if (sceneIdx === 1) {
      playCountRef.current += 1;
      if (playCountRef.current < 2) {
        if (videoRef.current) {
          videoRef.current.currentTime = 0;
          videoRef.current.play().catch(() => {});
        }
        return;
      }
    }

    playCountRef.current = 0;
    setSceneIdx((prev) => (prev + 1) % HERO_SCENES.length);
  };

  // Image-sequence slides advance once per play-through (hover keeps them looping).
  const advanceScene = React.useCallback(() => {
    playCountRef.current = 0;
    setSceneIdx((prev) => (prev + 1) % HERO_SCENES.length);
  }, []);

  // Warm the next slide's frames in the background so it starts instantly.
  useEffect(() => {
    const next = HERO_SCENES[(sceneIdx + 1) % HERO_SCENES.length];
    if (!next.sequence) return;
    const t = window.setTimeout(() => {
      const poster = new Image();
      poster.src = next.image;
      prefetchHeroSequence(next.sequence!);
    }, 2500);
    return () => clearTimeout(t);
  }, [sceneIdx]);

  // Smooth 3-Layer Mouse Depth Parallax (ZERO React state updates on mousemove)
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 75, damping: 24 });
  const smoothY = useSpring(mouseY, { stiffness: 75, damping: 24 });

  // Layer 1: Back stage counter-translation (pure 2D GPU translate keeps <video> compositing 100% solid)
  const bgTranslateX = useTransform(smoothX, [-0.5, 0.5], [16, -16]);
  const bgTranslateY = useTransform(smoothY, [-0.5, 0.5], [10, -10]);

  // Layer 2: Floating Cocoa Dust / Gold Sparkles (moves ~2.5x faster)
  const fgParticleX = useTransform(smoothX, [-0.5, 0.5], [-40, 40]);
  const fgParticleY = useTransform(smoothY, [-0.5, 0.5], [-28, 28]);

  // Layer 3: Foreground Typography (gentle counter-float opposite background)
  const textX = useTransform(smoothX, [-0.5, 0.5], [-9, 9]);
  const textY = useTransform(smoothY, [-0.5, 0.5], [-6, 6]);

  // Scroll-to-Card Shrink Transition (pure scale + radius without preserve-3d video blanking)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });
  const cardScale = useTransform(scrollYProgress, [0, 0.85], [1, 0.93]);
  const cardRadius = useTransform(scrollYProgress, [0, 0.55], [0, 28]);
  const cardY = useTransform(scrollYProgress, [0, 0.85], [0, 14]);
  const scrollTextY = useTransform(scrollYProgress, [0, 1], [0, -24]);

  const scene = HERO_SCENES[sceneIdx];
  const activeCake = featuredCakes[scene.cakeIndex] || featuredCakes[0];
  const isDark = scene.theme === 'dark';
  const hasSpriteScrub = Boolean(scene.sequence);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!containerRef.current || window.innerWidth < 768) return;
    const rect = containerRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    mouseX.set(nx - 0.5);
    mouseY.set(ny - 0.5);
    // Direct DOM spotlight update (0 React re-renders!)
    if (spotlightRef.current) {
      spotlightRef.current.style.background = `radial-gradient(circle 380px at ${(nx * 100).toFixed(1)}% ${(ny * 100).toFixed(1)}%, rgba(255, 232, 185, 0.32) 0%, transparent 72%)`;
    }
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (!hasSpriteScrub) return;
    if ((e.target as HTMLElement).closest('button')) return;
    isScrubbingRef.current = true;
    dragStartXRef.current = e.clientX;
    dragStartScrubRef.current = scrubOffsetRef.current;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!isScrubbingRef.current || !hasSpriteScrub) return;
    const dx = e.clientX - dragStartXRef.current;
    const span = Math.max(containerRef.current?.clientWidth || 800, 420);
    scrubOffsetRef.current = dragStartScrubRef.current + (dx / span) * 1.35;
  };

  const handlePointerUp = () => {
    isScrubbingRef.current = false;
  };

  return (
    <section
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => {
        handleMouseLeave();
        setIsPaused(false);
        isScrubbingRef.current = false;
      }}
      onMouseEnter={() => setIsPaused(true)}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={`relative w-full h-[calc(100svh-76px)] min-h-[540px] max-h-[680px] bg-[#FDFBF7] flex items-center justify-center overflow-hidden select-none ${
        hasSpriteScrub ? 'cursor-grab active:cursor-grabbing touch-pan-y' : ''
      }`}
    >
      {/* SCROLL-TO-CARD SHRINKING FLOATING FRAME */}
      <motion.div
        style={{
          scale: cardScale,
          borderRadius: cardRadius,
          y: cardY,
        }}
        className={`relative w-full h-full overflow-hidden flex items-center will-change-transform shadow-[0_24px_60px_rgba(43,37,35,0.18)] transition-colors duration-500 ${
          isDark ? 'bg-[#120B07]' : scene.theme === 'cream' ? 'bg-[#EFE8DD]' : 'bg-[#D8CBB8]'
        }`}
      >
        {/* LAYER 1: BACK STAGE (INSTANT POSTER + VIDEO/SPRITE) */}
        <motion.div
          style={{ x: bgTranslateX, y: bgTranslateY, scale: 1.06 }}
          className="absolute inset-0 w-full h-full pointer-events-none will-change-transform"
        >
          <AnimatePresence mode="sync">
            <motion.div
              key={scene.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
              className="absolute inset-0 w-full h-full pointer-events-none"
            >
              {scene.sequence ? (
                <HeroSpriteCanvas
                  sequence={scene.sequence}
                  posterSrc={scene.image}
                  posterAlt={`${scene.titleLine1} ${scene.titleLine2}`}
                  bgHex={scene.bgHex}
                  isPaused={isPaused}
                  isActive={HERO_SCENES[sceneIdx].id === scene.id}
                  onCycleComplete={advanceScene}
                  scrubOffsetRef={scrubOffsetRef}
                  isScrubbingRef={isScrubbingRef}
                  mediaClassName="sm:translate-x-[6%] lg:translate-x-[8%] scale-[1.06]"
                />
              ) : (
                <>
                  {/* Instant High-Res Backdrop Photo (Prevents Blank Slide Flash) */}
                  <img
                    src={scene.image}
                    alt={`${scene.titleLine1} ${scene.titleLine2}`}
                    loading="eager"
                    decoding="sync"
                    className="w-full h-full object-cover object-center sm:translate-x-[6%] lg:translate-x-[8%] scale-[1.06]"
                  />
                  {scene.video && (
                    <video
                      ref={videoRef}
                      key={scene.video}
                      src={scene.video}
                      autoPlay
                      muted
                      playsInline
                      preload="auto"
                      onCanPlay={() => setVideoReady(true)}
                      onEnded={handleVideoEnded}
                      className={`absolute inset-0 w-full h-full object-cover object-center sm:translate-x-[6%] lg:translate-x-[8%] scale-[1.06] transition-opacity duration-500 ${
                        videoReady ? 'opacity-100' : 'opacity-0'
                      }`}
                    />
                  )}
                </>
              )}

              {/* Subtle Corner Vignette */}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background: isDark
                    ? 'radial-gradient(circle at 96% 94%, rgba(18,11,7,0.96) 0%, rgba(18,11,7,0.6) 8%, transparent 18%)'
                    : scene.theme === 'cream'
                    ? 'radial-gradient(circle at 96% 94%, rgba(235,223,205,0.96) 0%, rgba(235,223,205,0.65) 8%, transparent 18%)'
                    : 'radial-gradient(circle at 96% 94%, rgba(216,203,184,0.96) 0%, rgba(216,203,184,0.65) 8%, transparent 18%)',
                }}
              />

              {/* Direct-DOM Specular Studio Light (Dark Theme Only) */}
              {isDark && (
                <div
                  ref={spotlightRef}
                  className="hidden sm:block absolute inset-0 mix-blend-soft-light pointer-events-none"
                  style={{
                    background:
                      'radial-gradient(circle 380px at 65% 45%, rgba(255, 232, 185, 0.32) 0%, transparent 72%)',
                  }}
                />
              )}

              {/* Left-Side Readability Scrim */}
              <div
                className="hidden sm:block absolute inset-0 pointer-events-none"
                style={{
                  background: isDark
                    ? 'linear-gradient(90deg, rgba(16,10,6,0.78) 0%, rgba(16,10,6,0.32) 32%, rgba(16,10,6,0) 56%)'
                    : 'linear-gradient(90deg, rgba(242,235,224,0.58) 0%, rgba(242,235,224,0.2) 28%, rgba(242,235,224,0) 48%)',
                }}
              />

              {/* Mobile Bottom Scrim */}
              <div
                className="absolute inset-0 sm:hidden pointer-events-none"
                style={{
                  background: isDark
                    ? 'linear-gradient(0deg, rgba(14,8,5,0.94) 0%, rgba(14,8,5,0.78) 36%, rgba(14,8,5,0.28) 58%, transparent 76%)'
                    : 'linear-gradient(0deg, rgba(242,235,224,0.72) 0%, rgba(242,235,224,0.18) 30%, transparent 50%)',
                }}
              />
            </motion.div>
          </AnimatePresence>
        </motion.div>

        {/* LAYER 2: FLOATING COCOA DUST & GOLD SPARKLES (2.5x FASTER DEPTH PARALLAX) */}
        <motion.div
          style={{ x: fgParticleX, y: fgParticleY }}
          className="hidden sm:block absolute inset-0 pointer-events-none z-10 overflow-hidden will-change-transform"
        >
          {DEPTH_PARTICLES.map((dot, idx) => (
            <motion.span
              key={idx}
              animate={{ y: [-10, 10, -10], opacity: [0.3, 0.85, 0.3] }}
              transition={{ repeat: Infinity, duration: 4 + idx * 0.45, delay: dot.delay }}
              className="absolute rounded-full"
              style={{
                top: dot.top,
                left: dot.left,
                width: dot.size,
                height: dot.size,
                backgroundColor: isDark ? '#FFE28A' : '#FFFFFF',
                boxShadow: isDark ? '0 0 10px #FFD700' : '0 0 10px rgba(255,255,255,0.9)',
              }}
            />
          ))}
        </motion.div>

        {/* LAYER 3: FOREGROUND TYPOGRAPHY + CTA */}
        <motion.div
          style={{ x: textX, y: textY }}
          className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-14 w-full relative z-20 flex flex-col justify-end sm:justify-center h-full pb-14 sm:pb-0 will-change-transform pointer-events-none"
        >
          <motion.div style={{ y: scrollTextY }}>
            <AnimatePresence mode="wait">
              <motion.div
                key={scene.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
                className="max-w-md lg:max-w-lg"
              >
                <h1
                  className={`font-serif text-3xl sm:text-5xl lg:text-[3.4rem] font-bold tracking-tight leading-[1.06] mb-3.5 ${
                    isDark
                      ? 'text-[#FDFBF7] drop-shadow-[0_4px_18px_rgba(0,0,0,0.85)]'
                      : 'text-[#2B2523]'
                  }`}
                >
                  {scene.titleLine1}
                  <span
                    className={`block ${
                      isDark ? 'text-[#E5B97A] italic' : 'text-[#2B2523]'
                    }`}
                  >
                    {scene.titleLine2}
                  </span>
                </h1>

                <p
                  className={`text-xs sm:text-sm lg:text-base leading-relaxed mb-6 max-w-sm ${
                    isDark
                      ? 'text-[#F5EFE9] drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]'
                      : 'text-[#3D332E]'
                  }`}
                >
                  {scene.subtitle}
                </p>

                <div className="flex flex-wrap items-center gap-3 pointer-events-auto">
                  <button
                    onClick={() => onOrderCake(activeCake, activeCake.weights[0].weight)}
                    className={`shimmer-hover px-7 py-3.5 rounded-full font-bold text-xs uppercase tracking-wider shadow-xl active:scale-95 transition-all flex items-center gap-2 cursor-pointer ${
                      isDark
                        ? 'bg-[#C68B59] hover:bg-[#D69B69] text-white'
                        : 'bg-[#2B2523] hover:bg-[#3F3633] text-white'
                    }`}
                  >
                    <span>Order Now</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </motion.div>

        {/* Bottom Pagination Dots */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2">
          {HERO_SCENES.map((s, idx) => (
            <button
              key={s.id}
              onClick={() => {
                playCountRef.current = 0;
                setSceneIdx(idx);
              }}
              aria-label={`View ${s.titleLine1}`}
              className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                sceneIdx === idx
                  ? isDark
                    ? 'w-8 bg-[#E5B97A]'
                    : 'w-8 bg-[#2B2523]'
                  : isDark
                  ? 'w-2 bg-white/35 hover:bg-white/70'
                  : 'w-2 bg-black/25 hover:bg-black/50'
              }`}
            />
          ))}
        </div>
      </motion.div>
    </section>
  );
};
