import React, { useState, useRef, useEffect } from 'react';
import { ArrowRight, MoveHorizontal } from 'lucide-react';
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform, useScroll } from 'motion/react';
import { CakeProduct } from '../types';
import { HeroSpriteCanvas } from './HeroSpriteCanvas';

interface CakeArtHeroProps {
  featuredCakes: CakeProduct[];
  onOrderCake: (cake: CakeProduct, weight: string) => void;
}

interface HeroSceneConfig {
  id: string;
  theme: 'dark' | 'cream' | 'taupe';
  image: string;
  video?: string;
  spriteSequence?: string;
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
    spriteSequence: '/sequences/cake',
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
    image: '/images/hero-cheesecake-pour.jpg',
    video: '/videos/hero-cheesecake-pour.mp4',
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
    image: '/images/hero-floral-3d.jpg',
    video: '/videos/hero-floral-3d.mp4',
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
  { top: '64%', left: '88%', size: 3.5, delay: 1.2 },
];

export const CakeArtHero: React.FC<CakeArtHeroProps> = ({
  featuredCakes,
  onOrderCake,
}) => {
  const [sceneIdx, setSceneIdx] = useState(0);
  const [spotlightPos, setSpotlightPos] = useState({ x: 65, y: 45 });
  const [isPaused, setIsPaused] = useState(false);
  const containerRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const playCountRef = useRef(0);

  // Interactive 360° drag-to-scrub refs for sprite-canvas scenes
  const scrubOffsetRef = useRef(0);
  const isScrubbingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartScrubRef = useRef(0);

  useEffect(() => {
    playCountRef.current = 0;
    scrubOffsetRef.current = 0;
    isScrubbingRef.current = false;
  }, [sceneIdx]);

  // Pause hero video when scrolled offscreen so slow phones free 100% GPU video decoding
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

  // Smooth 3-Layer Mouse 3D Parallax (Back stage, 2x Particles, Elevated Front Text)
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 75, damping: 22 });
  const smoothY = useSpring(mouseY, { stiffness: 75, damping: 22 });

  // Layer 1: Back Video / Sprite Canvas counter-translation + tilt
  const bgRotateX = useTransform(smoothY, [-0.5, 0.5], [3, -3]);
  const bgRotateY = useTransform(smoothX, [-0.5, 0.5], [-4, 4]);
  const bgTranslateX = useTransform(smoothX, [-0.5, 0.5], [20, -20]);
  const bgTranslateY = useTransform(smoothY, [-0.5, 0.5], [14, -14]);

  // Layer 2: Floating Cocoa Dust / Gold Sparkles (moves ~2.2x faster than background)
  const fgParticleX = useTransform(smoothX, [-0.5, 0.5], [-46, 46]);
  const fgParticleY = useTransform(smoothY, [-0.5, 0.5], [-34, 34]);

  // Layer 3: Elevated Front Headline + CTA (subtle forward float with translateZ(60px))
  const textX = useTransform(smoothX, [-0.5, 0.5], [-10, 10]);
  const textY = useTransform(smoothY, [-0.5, 0.5], [-7, 7]);
  const textRotateX = useTransform(smoothY, [-0.5, 0.5], [-1.5, 1.5]);
  const textRotateY = useTransform(smoothX, [-0.5, 0.5], [2, -2]);

  // Scroll-to-Card Shrink Transition (Full-bleed Hero -> Rounded-3xl Floating 3D Slab)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });
  const cardScale = useTransform(scrollYProgress, [0, 0.88], [1, 0.92]);
  const cardRadius = useTransform(scrollYProgress, [0, 0.55], [0, 32]);
  const cardRotateX = useTransform(scrollYProgress, [0, 0.88], [0, 8]);
  const cardY = useTransform(scrollYProgress, [0, 0.88], [0, 18]);

  const scrollBgY = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);
  const scrollBgScale = useTransform(scrollYProgress, [0, 1], [1.02, 1.1]);
  const scrollTextY = useTransform(scrollYProgress, [0, 1], [0, -28]);
  const scrollTextOpacity = useTransform(scrollYProgress, [0, 0.9], [1, 0.72]);

  const scene = HERO_SCENES[sceneIdx];
  const activeCake = featuredCakes[scene.cakeIndex] || featuredCakes[0];
  const isDark = scene.theme === 'dark';
  const hasSpriteScrub = Boolean(scene.spriteSequence);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!containerRef.current || window.innerWidth < 768) return;
    const rect = containerRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    mouseX.set(nx - 0.5);
    mouseY.set(ny - 0.5);
    setSpotlightPos({ x: nx * 100, y: ny * 100 });
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
    setSpotlightPos({ x: 65, y: 45 });
  };

  // Interactive Drag-to-Scrub on Sprite Canvas Hero Slide
  const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (!hasSpriteScrub) return;
    // Ignore clicks on buttons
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
      className={`relative w-full h-[560px] sm:h-[640px] lg:h-[720px] bg-[#FDFBF7] flex items-center justify-center overflow-hidden select-none ${
        hasSpriteScrub ? 'cursor-grab active:cursor-grabbing' : ''
      }`}
      style={{ perspective: '1200px' }}
    >
      {/* SCROLL-TO-CARD SHRINKING 3D HERO SLAB */}
      <motion.div
        style={{
          scale: cardScale,
          borderRadius: cardRadius,
          rotateX: cardRotateX,
          y: cardY,
          transformStyle: 'preserve-3d',
        }}
        className={`relative w-full h-full overflow-hidden flex items-center will-change-transform shadow-[0_28px_70px_rgba(43,37,35,0.22)] transition-colors duration-700 ${
          isDark ? 'bg-[#120B07]' : scene.theme === 'cream' ? 'bg-[#EFE8DD]' : 'bg-[#D8CBB8]'
        }`}
      >
        {/* LAYER 1: BACK 8K STAGE + MOUSE COUNTER-PARALLAX */}
        <motion.div
          style={{ y: scrollBgY, scale: scrollBgScale }}
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={scene.id}
              initial={{ opacity: 0, scale: 1.1 }}
              animate={{ opacity: 1, scale: 1.07 }}
              exit={{ opacity: 0, scale: 1.03 }}
              transition={{ duration: 0.75, ease: 'easeOut' }}
              style={{
                rotateX: bgRotateX,
                rotateY: bgRotateY,
                x: bgTranslateX,
                y: bgTranslateY,
                transformStyle: 'preserve-3d',
              }}
              className="absolute inset-0 w-full h-full pointer-events-none will-change-transform"
            >
              {scene.spriteSequence ? (
                <HeroSpriteCanvas
                  sequenceBasePath={scene.spriteSequence}
                  posterSrc={scene.image}
                  bgHex="#120B07"
                  isPaused={isPaused}
                  isActive={HERO_SCENES[sceneIdx].id === scene.id}
                  onCycleComplete={handleVideoEnded}
                  scrubOffsetRef={scrubOffsetRef}
                  isScrubbingRef={isScrubbingRef}
                />
              ) : scene.video ? (
                <video
                  ref={videoRef}
                  key={scene.video}
                  src={scene.video}
                  poster={scene.image}
                  autoPlay
                  muted
                  playsInline
                  preload="metadata"
                  onEnded={handleVideoEnded}
                  className="w-full h-full object-cover object-center sm:translate-x-[6%] lg:translate-x-[8%] scale-[1.08]"
                />
              ) : (
                <motion.img
                  src={scene.image}
                  alt={`${scene.titleLine1} ${scene.titleLine2}`}
                  animate={{ scale: [1, 1.035, 1] }}
                  transition={{ repeat: Infinity, duration: 14, ease: 'easeInOut' }}
                  className="w-full h-full object-cover object-center sm:object-[62%_center]"
                />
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

              {/* Subtle Specular Studio Light (Dark Theme Only) */}
              {isDark && (
                <div
                  className="hidden sm:block absolute inset-0 transition-opacity duration-300 mix-blend-soft-light"
                  style={{
                    background: `radial-gradient(circle 400px at ${spotlightPos.x}% ${spotlightPos.y}%, rgba(255, 232, 185, 0.36) 0%, transparent 72%)`,
                  }}
                />
              )}

              {/* Left-Side Readability Scrim */}
              <div
                className="hidden sm:block absolute inset-0"
                style={{
                  background: isDark
                    ? 'linear-gradient(90deg, rgba(16,10,6,0.78) 0%, rgba(16,10,6,0.32) 32%, rgba(16,10,6,0) 56%)'
                    : 'linear-gradient(90deg, rgba(242,235,224,0.52) 0%, rgba(242,235,224,0.18) 26%, rgba(242,235,224,0) 46%)',
                }}
              />

              {/* Mobile Bottom Scrim */}
              <div
                className="absolute inset-0 sm:hidden"
                style={{
                  background: isDark
                    ? 'linear-gradient(0deg, rgba(14,8,5,0.94) 0%, rgba(14,8,5,0.78) 36%, rgba(14,8,5,0.28) 58%, transparent 76%)'
                    : 'linear-gradient(0deg, rgba(242,235,224,0.68) 0%, rgba(242,235,224,0.16) 30%, transparent 50%)',
                }}
              />
            </motion.div>
          </AnimatePresence>
        </motion.div>

        {/* LAYER 2: FLOATING COCOA DUST & GOLD SPARKLES (2.2x FASTER DEPTH PARALLAX) */}
        <motion.div
          style={{ x: fgParticleX, y: fgParticleY, transform: 'translateZ(30px)' }}
          className="hidden sm:block absolute inset-0 pointer-events-none z-10 overflow-hidden will-change-transform"
        >
          {DEPTH_PARTICLES.map((dot, idx) => (
            <motion.span
              key={idx}
              animate={{ y: [-12, 12, -12], opacity: [0.25, 0.9, 0.25] }}
              transition={{ repeat: Infinity, duration: 3.8 + idx * 0.45, delay: dot.delay }}
              className="absolute rounded-full"
              style={{
                top: dot.top,
                left: dot.left,
                width: dot.size,
                height: dot.size,
                backgroundColor: isDark ? '#FFE28A' : '#FFFFFF',
                boxShadow: isDark ? '0 0 12px #FFD700' : '0 0 10px rgba(255,255,255,0.9)',
              }}
            />
          ))}
        </motion.div>

        {/* LAYER 3: ELEVATED FOREGROUND TYPOGRAPHY + CTA (translateZ(60px) DEPTH) */}
        <motion.div
          style={{
            x: textX,
            y: textY,
            rotateX: textRotateX,
            rotateY: textRotateY,
            z: 60,
            transformStyle: 'preserve-3d',
          }}
          className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-14 w-full relative z-20 flex flex-col justify-end sm:justify-center h-full pb-14 sm:pb-0 will-change-transform pointer-events-none"
        >
          <motion.div style={{ y: scrollTextY, opacity: scrollTextOpacity }}>
            <AnimatePresence mode="wait">
              <motion.div
                key={scene.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.45, ease: 'easeOut' }}
                className="max-w-md lg:max-w-lg"
              >
                <h1
                  className={`font-serif text-3xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight leading-[1.06] mb-3.5 ${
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
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2">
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

        {/* Subtle Interactive Drag-to-Scrub Cue on Sprite Canvas Slide */}
        {hasSpriteScrub && (
          <div className="hidden sm:flex items-center gap-1.5 absolute bottom-5 right-6 z-30 px-3 py-1 rounded-full bg-black/35 backdrop-blur-sm border border-white/10 text-[10px] font-medium tracking-wider uppercase text-[#EAE0D5]/75 pointer-events-none">
            <MoveHorizontal className="w-3 h-3 text-[#E5B97A]" />
            <span>Drag to sculpt</span>
          </div>
        )}
      </motion.div>
    </section>
  );
};
