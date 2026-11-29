import React, { useState, useRef } from 'react';
import { Sparkles, Check, ShoppingBag, Send, Flame, Award, Layers, Palette, Crown, Clock } from 'lucide-react';
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from 'motion/react';
import confetti from 'canvas-confetti';
import { CustomCakeConfig } from '../types';

interface CakeCustomizerProps {
  onAddToCart: (customCake: CustomCakeConfig) => void;
}

type ViewMode = 'oven' | '3d' | 'top';

// Color & Texture palettes for each gourmet flavor
const FLAVOR_PALETTES: Record<
  string,
  {
    name: string;
    note: string;
    bodyGradient: string;
    topColor: string;
    batterColor: string;
    dripColor: string;
    pearlColor: string;
    accentGlow: string;
    textColor: string;
    pairing: string;
  }
> = {
  'Belgian Dark Cocoa': {
    name: 'Belgian Dark Cocoa',
    note: '54% Callebaut ganache (+₹0)',
    bodyGradient: 'from-[#3D1E14] via-[#2A140D] to-[#1A0B06]',
    topColor: '#30180F',
    batterColor: '#4A281A',
    dripColor: '#1A0B06',
    pearlColor: '#D4A373',
    accentGlow: 'rgba(212, 163, 115, 0.35)',
    textColor: '#FFFFFF',
    pairing: 'Callebaut 811 Couverture paired with roasted hazelnut praline',
  },
  'Saffron Rasmalai Royale': {
    name: 'Saffron Rasmalai Royale',
    note: 'Kashmiri kesar & chenna (+₹150)',
    bodyGradient: 'from-[#FFF1C5] via-[#FCE39E] to-[#E8C468]',
    topColor: '#FFF8E1',
    batterColor: '#F6DC93',
    dripColor: '#E2B852',
    pearlColor: '#4E8A4E',
    accentGlow: 'rgba(232, 196, 104, 0.4)',
    textColor: '#5A3D0B',
    pairing: 'Pampore saffron milk sponge infused with hand-rolled cottage cheese discs',
  },
  'Red Velvet Cream Cheese': {
    name: 'Red Velvet Cream Cheese',
    note: 'Tangy Philadelphia whip (+₹100)',
    bodyGradient: 'from-[#9B1C26] via-[#7B121B] to-[#5C0A10]',
    topColor: '#FDFBF7',
    batterColor: '#911B24',
    dripColor: '#F5EBE6',
    pearlColor: '#E86C60',
    accentGlow: 'rgba(232, 108, 96, 0.35)',
    textColor: '#8A141E',
    pairing: 'Buttermilk cocoa sponge layered with whipped vanilla bean Philadelphia cream',
  },
  'Lotus Biscoff Speculoos': {
    name: 'Lotus Biscoff Speculoos',
    note: 'Belgian caramel crunch (+₹120)',
    bodyGradient: 'from-[#B26B38] via-[#945124] to-[#6E3814]',
    topColor: '#C4814E',
    batterColor: '#B87643',
    dripColor: '#7A3F17',
    pearlColor: '#EED9C4',
    accentGlow: 'rgba(196, 129, 78, 0.4)',
    textColor: '#FFFFFF',
    pairing: 'Spiced Belgian speculoos crumble folded into salted butter caramel ganache',
  },
  'Alphonso Mango Bavarian': {
    name: 'Alphonso Mango Bavarian',
    note: 'Ratnagiri king pulp (+₹90)',
    bodyGradient: 'from-[#FFAE1A] via-[#F29400] to-[#CF7300]',
    topColor: '#FFBF47',
    batterColor: '#F7A828',
    dripColor: '#D67500',
    pearlColor: '#FFFFFF',
    accentGlow: 'rgba(255, 174, 26, 0.4)',
    textColor: '#4A2B00',
    pairing: 'Sun-ripened Alphonso pulp Bavarian mousse with tender chiffon sponge',
  },
};

export const CakeCustomizer: React.FC<CakeCustomizerProps> = ({ onAddToCart }) => {
  const [tier, setTier] = useState<'single' | 'double' | 'heart'>('single');
  const [flavor, setFlavor] = useState('Belgian Dark Cocoa');
  const [weight, setWeight] = useState('1kg (Serves 8-10)');
  const [frosting, setFrosting] = useState('Velvet Matte Ganache');
  const [topper, setTopper] = useState('Golden Acrylic "Happy Birthday"');
  const [message, setMessage] = useState('Happy Birthday Rhea');
  const [deliverySlot, setDeliverySlot] = useState<'express' | 'evening' | 'midnight'>('midnight');
  const [viewMode, setViewMode] = useState<ViewMode>('3d');
  const [candleLit, setCandleLit] = useState(true);
  const stageRef = useRef<HTMLDivElement>(null);

  // Interactive 3D Tilt for Photorealistic Cake Stage
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 120, damping: 20 });
  const smoothY = useSpring(mouseY, { stiffness: 120, damping: 20 });
  const stageRotateX = useTransform(smoothY, [-0.5, 0.5], [7, -7]);
  const stageRotateY = useTransform(smoothX, [-0.5, 0.5], [-9, 9]);

  const handleStageMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleStageLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  // Real Photorealistic Studio Photography Mapping
  const getRealCakeImage = () => {
    if (tier === 'double') return '/images/hero-floral-3d.jpg';
    switch (flavor) {
      case 'Belgian Dark Cocoa':
        return '/images/hero-velvet-crumb.jpg';
      case 'Lotus Biscoff Speculoos':
        return '/images/hero-cheesecake-pour.jpg';
      case 'Saffron Rasmalai Royale':
        return 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=1000&q=85';
      case 'Red Velvet Cream Cheese':
        return 'https://images.unsplash.com/photo-1586788680434-30d324b2d46f?auto=format&fit=crop&w=1000&q=85';
      case 'Alphonso Mango Bavarian':
        return 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=1000&q=85';
      default:
        return '/images/hero-velvet-crumb.jpg';
    }
  };

  const basePrices: Record<string, number> = {
    single: 850,
    double: 1750,
    heart: 990,
  };

  const flavorAddons: Record<string, number> = {
    'Belgian Dark Cocoa': 0,
    'Saffron Rasmalai Royale': 150,
    'Red Velvet Cream Cheese': 100,
    'Lotus Biscoff Speculoos': 120,
    'Alphonso Mango Bavarian': 90,
  };

  const topperPrices: Record<string, number> = {
    'Golden Acrylic "Happy Birthday"': 120,
    'Golden Acrylic "Happy Anniversary"': 120,
    'Custom Golden Name Plaque': 180,
    'Edible 24K Gold Leaf & Fresh Blooms': 250,
    'Classic Candle & Knife Only': 0,
  };

  const weightMultipliers: Record<string, number> = {
    '500g (Serves 4-6)': 1.0,
    '1kg (Serves 8-10)': 1.5,
    '1.5kg (Serves 12-15)': 2.0,
    '2kg+ (Serves 18-20)': 2.6,
  };

  const deliveryAddon = deliverySlot === 'midnight' ? 150 : deliverySlot === 'express' ? 100 : 0;
  const weightMultiplier = weightMultipliers[weight] || 1.5;
  const totalPrice = Math.round(
    (basePrices[tier] || 850) * weightMultiplier +
      (flavorAddons[flavor] || 0) +
      (topperPrices[topper] || 0) +
      deliveryAddon
  );

  const currentFlavorData = FLAVOR_PALETTES[flavor] || FLAVOR_PALETTES['Belgian Dark Cocoa'];

  const handleOrder = () => {
    confetti({
      particleCount: 90,
      spread: 75,
      origin: { y: 0.6 },
      colors: ['#E86C60', '#F6C5C0', '#D4A373', '#FFD700', '#FFFFFF'],
    });

    onAddToCart({
      tier,
      flavor,
      weight,
      frosting,
      topper,
      messageOnCake: message,
      deliverySlot,
      eggless: true,
      calculatedPrice: totalPrice,
    });
  };

  const whatsappUrl = `https://wa.me/917203824012?text=${encodeURIComponent(
    `🎂 *CAKE CONNECTION ATELIER ORDER*\n\n` +
      `✨ *Bespoke Architecture:* ${tier === 'double' ? 'Grand 2-Tier Regal' : tier === 'heart' ? 'Royal Heart Shape' : 'Single Tier Classic'}\n` +
      `🍫 *Gourmet Flavor:* ${flavor}\n` +
      `⚖️ *Weight / Portions:* ${weight}\n` +
      `🎨 *Frosting Style:* ${frosting}\n` +
      `👑 *Topper / Garnish:* ${topper}\n` +
      `✍️ *Hand-Piped Message:* "${message || 'None'}"\n` +
      `⏰ *Vadodara Delivery Slot:* ${deliverySlot.toUpperCase()}\n` +
      `💰 *Estimated Total:* ₹${totalPrice}\n\n` +
      `Please confirm my live baking reservation and send UPI payment link!`
  )}`;

  const scrollToStep = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <section id="custom-studio" className="py-20 md:py-28 bg-gradient-to-b from-[#160F0B] via-[#1E140E] to-[#130C09] text-[#FDFBF7] border-b border-[#3A2B22] relative overflow-hidden">
      {/* Subtle Ambient Oven Heat Glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(circle at 30% 40%, rgba(212, 163, 115, 0.12) 0%, transparent 65%)',
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="font-script text-3xl text-[#E5B97A] block mb-1">
            Interactive Live Oven Studio
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-white tracking-tight uppercase">
            Design Your Cake
          </h2>
          <p className="text-sm text-[#D8CEC6] mt-3">
            Bake & sculpt your 100% eggless centerpiece inside our virtual glowing atelier oven. Switch between live oven baking, finished 3D frosting, and top glaze calligraphy.
          </p>
          <div className="w-16 h-0.5 bg-[#C68B59] mx-auto mt-4" />
        </div>

        {/* Studio Workspace Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          
          {/* Left Column: Interactive Live Oven & 3D Cake Canvas */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <div className="rounded-3xl p-4 sm:p-6 bg-[#221711]/90 backdrop-blur-xl flex flex-col items-center shadow-[0_25px_60px_rgba(0,0,0,0.6)] border border-[#E5B97A]/20">
              
              {/* Canvas Header & Mode Switcher */}
              <div className="w-full flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10 mb-4">
                <div className="flex items-center gap-1.5 text-xs text-[#E5B97A] font-bold uppercase tracking-wider">
                  <Flame className="w-4 h-4 text-[#E86C60] animate-pulse" />
                  <span>{viewMode === 'oven' ? 'Live Oven 180°C' : viewMode === '3d' ? '3D Frosted' : 'Top Glaze'}</span>
                </div>

                <div className="flex items-center gap-1 bg-black/40 p-1 rounded-xl border border-white/10">
                  <button
                    onClick={() => setViewMode('oven')}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all ${
                      viewMode === 'oven'
                        ? 'bg-[#C68B59] text-white shadow-xs'
                        : 'text-stone-400 hover:text-white'
                    }`}
                  >
                    Live Oven
                  </button>
                  <button
                    onClick={() => setViewMode('3d')}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all ${
                      viewMode === '3d'
                        ? 'bg-[#C68B59] text-white shadow-xs'
                        : 'text-stone-400 hover:text-white'
                    }`}
                  >
                    3D Icing
                  </button>
                  <button
                    onClick={() => setViewMode('top')}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all ${
                      viewMode === 'top'
                        ? 'bg-[#C68B59] text-white shadow-xs'
                        : 'text-stone-400 hover:text-white'
                    }`}
                  >
                    Top Glaze
                  </button>
                  {viewMode === '3d' && (
                    <button
                      onClick={() => setCandleLit(!candleLit)}
                      className={`px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-all ${
                        candleLit
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-400/40'
                          : 'text-stone-400 hover:text-white'
                      }`}
                      title="Toggle Celebration Candle"
                    >
                      <Flame className={`w-3 h-3 ${candleLit ? 'text-amber-400 fill-amber-400' : ''}`} />
                    </button>
                  )}
                </div>
              </div>

              {/* Studio Display Stage (100% Real Photorealistic 3D Tilt Stage) */}
              <div
                ref={stageRef}
                onMouseMove={handleStageMove}
                onMouseLeave={handleStageLeave}
                style={{ perspective: '1000px' }}
                className="relative w-full aspect-square max-w-[380px] rounded-3xl bg-[#120B07] border border-[#C68B59]/25 shadow-inner flex flex-col items-center justify-center p-4 overflow-hidden"
              >
                
                {/* Left Floating Icon Rail (Inspired by Reel 1) */}
                <div className="hidden sm:flex flex-col gap-2 absolute left-3 top-1/2 -translate-y-1/2 z-30 bg-black/50 backdrop-blur-md p-1.5 rounded-2xl border border-white/10">
                  <button onClick={() => scrollToStep('step-tier')} className="p-2 rounded-xl text-stone-300 hover:text-[#E5B97A] hover:bg-white/10 transition-colors" title="Architecture">
                    <Layers className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => scrollToStep('step-flavor')} className="p-2 rounded-xl text-stone-300 hover:text-[#E5B97A] hover:bg-white/10 transition-colors" title="Flavor">
                    <Palette className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => scrollToStep('step-frosting')} className="p-2 rounded-xl text-stone-300 hover:text-[#E5B97A] hover:bg-white/10 transition-colors" title="Frosting & Topper">
                    <Crown className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => scrollToStep('step-delivery')} className="p-2 rounded-xl text-stone-300 hover:text-[#E5B97A] hover:bg-white/10 transition-colors" title="Delivery Slot">
                    <Clock className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Ambient Backdrop Lighting */}
                {viewMode === 'oven' ? (
                  <div className="absolute inset-0">
                    <img
                      src="/images/studio-glowing-oven.jpg"
                      alt="Live Glowing Atelier Oven"
                      className="w-full h-full object-cover"
                    />
                    <motion.div
                      animate={{ opacity: [0.2, 0.45, 0.2] }}
                      transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        background:
                          'radial-gradient(circle at 75% 25%, rgba(255, 195, 110, 0.35) 0%, transparent 60%)',
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25 pointer-events-none" />
                  </div>
                ) : (
                  <div
                    className="absolute inset-0 pointer-events-none transition-all duration-700"
                    style={{
                      background: `radial-gradient(circle at 50% 45%, ${currentFlavorData.accentGlow} 0%, transparent 72%)`,
                    }}
                  />
                )}

                {/* 24K Gold Leaf Flakes Particle Layer */}
                {(frosting.includes('Gold Leaf') || viewMode === 'oven') && (
                  <div className="absolute inset-0 pointer-events-none z-20 overflow-hidden">
                    {[...Array(10)].map((_, i) => (
                      <motion.span
                        key={i}
                        animate={{ y: [-4, 4, -4], opacity: [0.4, 0.9, 0.4] }}
                        transition={{ repeat: Infinity, duration: 2.5 + (i % 3), delay: i * 0.2 }}
                        className="absolute w-1.5 h-1.5 rounded-full bg-[#FFD700] shadow-[0_0_8px_#FFD700]"
                        style={{
                          top: `${16 + (i * 8) % 68}%`,
                          left: `${20 + (i * 13) % 65}%`,
                        }}
                      />
                    ))}
                  </div>
                )}

                {/* MAIN VISUALIZATION */}
                {viewMode === 'oven' ? (
                  <div className="relative z-10 flex flex-col items-center justify-end w-full h-56 pointer-events-none">
                    <div className="px-3.5 py-1.5 rounded-full bg-black/65 backdrop-blur-md border border-amber-400/40 text-amber-200 text-[10px] font-mono flex items-center gap-2 shadow-lg">
                      <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                      <span>
                        180°C Convection • Baking {tier.toUpperCase()} {flavor.split(' ')[0]}
                      </span>
                    </div>
                  </div>
                ) : (
                  <motion.div
                    style={{
                      rotateX: stageRotateX,
                      rotateY: stageRotateY,
                      transformStyle: 'preserve-3d',
                    }}
                    className="relative z-10 w-full h-full flex flex-col items-center justify-center"
                  >
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={`${flavor}-${tier}-${viewMode}`}
                        initial={{ opacity: 0, scale: 1.06 }}
                        animate={{ opacity: 1, scale: viewMode === 'top' ? 1.18 : 1.03 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        transition={{ duration: 0.45, ease: 'easeOut' }}
                        className="absolute inset-0 rounded-2xl overflow-hidden"
                      >
                        <img
                          src={getRealCakeImage()}
                          alt={`${flavor} ${tier} cake`}
                          className={`w-full h-full object-cover transition-all duration-500 ${
                            frosting.includes('Mirror') ? 'contrast-110 saturate-110' : ''
                          }`}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/30" />
                      </motion.div>
                    </AnimatePresence>

                    {/* Live Topper & Flickering Candle Overlay on Real Cake */}
                    <div className="relative z-20 flex flex-col items-center -mt-10 pointer-events-none">
                      {candleLit && (
                        <div className="flex flex-col items-center mb-1">
                          <motion.div
                            animate={{ scaleY: [1, 1.25, 0.95, 1], scaleX: [1, 0.9, 1.1, 1] }}
                            transition={{ repeat: Infinity, duration: 0.85, ease: 'easeInOut' }}
                            className="w-2.5 h-4 rounded-full bg-gradient-to-t from-amber-500 via-yellow-300 to-white shadow-[0_0_16px_#F59E0B]"
                          />
                          <div className="w-1 h-4 bg-gradient-to-b from-[#E86C60] to-[#C68B59] rounded-xs" />
                        </div>
                      )}

                      {topper !== 'Classic Candle & Knife Only' && (
                        <div className="px-3 py-1 rounded-full bg-gradient-to-r from-[#FFE599] via-[#FFD700] to-[#E5B53B] text-[#4E3608] border border-white/60 text-[10px] font-bold shadow-xl flex items-center gap-1">
                          <Sparkles className="w-3 h-3 text-[#996300]" />
                          <span className="font-serif italic">
                            {topper.includes('Anniversary')
                              ? 'Happy Anniversary'
                              : topper.includes('Birthday')
                              ? 'Happy Birthday'
                              : topper.includes('Name Plaque')
                              ? message || 'Bespoke Name'
                              : 'Royal 24K Crown'}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Hand-Piped Message Ribbon Preview */}
                    <div className="relative z-20 mt-auto mb-12 px-4 py-1.5 rounded-full bg-black/55 backdrop-blur-md border border-[#E5B97A]/40 shadow-xl">
                      <p className="font-script text-lg sm:text-xl text-[#FFE8B5] tracking-wide drop-shadow">
                        &ldquo;{message || 'Happy Birthday'}&rdquo;
                      </p>
                    </div>
                  </motion.div>
                )}

                {/* Floating Real-time Specs Bar */}
                <div className="absolute bottom-3 inset-x-3 sm:inset-x-4 flex items-center justify-between text-[11px] text-white bg-black/75 backdrop-blur-md px-3.5 py-2 rounded-2xl border border-white/15 shadow-lg z-20">
                  <div className="flex items-center gap-2 truncate">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                    <span className="font-bold text-[#E5B97A] truncate max-w-[130px] sm:max-w-[170px]">
                      {flavor}
                    </span>
                  </div>
                  <div className="text-stone-300 font-mono text-[10px] shrink-0 font-bold">
                    {weight.split(' ')[0]} • {tier.toUpperCase()}
                  </div>
                </div>

              </div>

              {/* Chef Sommelier Pairing Note */}
              <div className="w-full mt-4 p-3 rounded-2xl bg-black/30 border border-white/10 text-xs text-[#D8CEC6] flex items-start gap-2.5">
                <Award className="w-4 h-4 text-[#E5B97A] shrink-0 mt-0.5" />
                <div className="leading-relaxed">
                  <strong className="text-white block text-[11px] uppercase tracking-wider font-serif">
                    Pâtissier Atelier Notes
                  </strong>
                  <span>{currentFlavorData.pairing}. Freshly baked upon order confirmation.</span>
                </div>
              </div>

              {/* Price Calculation and Action Bar */}
              <div className="w-full pt-4 mt-4 border-t border-white/10 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <div className="flex items-center justify-between sm:block">
                  <span className="text-[10px] text-stone-400 uppercase tracking-wider block">
                    Calculated Atelier Price
                  </span>
                  <span className="text-2xl font-bold font-serif text-white">
                    ₹{totalPrice}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 sm:flex-initial px-4 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md active:scale-95"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>

                  <button
                    onClick={handleOrder}
                    className="flex-1 sm:flex-initial px-5 py-2.5 rounded-full bg-gradient-to-r from-[#C68B59] to-[#E86C60] hover:opacity-95 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md active:scale-95"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>Add to Cart</span>
                  </button>
                </div>
              </div>

            </div>
          </div>

          {/* Right Column: Interactive Glassmorphic Formulation Controls */}
          <div className="lg:col-span-7 flex flex-col gap-5">
            
            {/* Step 1: Silhouette Architecture */}
            <div id="step-tier" className="rounded-3xl p-5 sm:p-6 bg-[#221711]/85 backdrop-blur-md border border-white/10 shadow-lg">
              <div className="flex items-center justify-between mb-3">
                <label className="text-xs uppercase tracking-wider text-[#E5B97A] font-bold block">
                  1. Architectural Silhouette
                </label>
                <span className="text-[11px] text-emerald-400 font-mono">100% Pure Eggless</span>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  {
                    id: 'single',
                    label: 'Single Tier Classic',
                    spec: '8-inch Standard Round',
                    price: '₹850 Base',
                  },
                  {
                    id: 'double',
                    label: 'Grand 2-Tier Regal',
                    spec: '10" Base + 6" Crown Tier',
                    price: '₹1,750 Base',
                  },
                  {
                    id: 'heart',
                    label: 'Royal Heart Silhouette',
                    spec: 'Carved Romance Heart',
                    price: '₹990 Base',
                  },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setTier(item.id as 'single' | 'double' | 'heart')}
                    className={`p-3.5 rounded-2xl text-left border transition-all ${
                      tier === item.id
                        ? 'border-[#E5B97A] bg-[#C68B59]/20 text-white shadow-sm'
                        : 'border-white/10 bg-black/25 text-stone-300 hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-serif font-bold text-xs text-white">{item.label}</span>
                      {tier === item.id && <Check className="w-3.5 h-3.5 text-[#E5B97A]" />}
                    </div>
                    <div className="text-[10px] text-stone-400 mb-1">{item.spec}</div>
                    <div className="text-[11px] font-bold text-[#E5B97A] font-mono">{item.price}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Step 2: Gourmet Flavor & Sponge Formulation */}
            <div id="step-flavor" className="rounded-3xl p-5 sm:p-6 bg-[#221711]/85 backdrop-blur-md border border-white/10 shadow-lg">
              <label className="text-xs uppercase tracking-wider text-[#E5B97A] font-bold mb-3 block">
                2. Gourmet Flavor Sponge & Core
              </label>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {Object.values(FLAVOR_PALETTES).map((item) => (
                  <button
                    key={item.name}
                    onClick={() => setFlavor(item.name)}
                    className={`p-3 rounded-2xl text-left border flex items-center justify-between transition-all ${
                      flavor === item.name
                        ? 'border-[#E5B97A] bg-[#C68B59]/20 text-white shadow-sm'
                        : 'border-white/10 bg-black/25 text-stone-300 hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className="w-4 h-4 rounded-full border border-white/30 shrink-0"
                        style={{ backgroundColor: item.topColor }}
                      />
                      <div>
                        <div className="font-bold text-xs text-white">{item.name}</div>
                        <div className="text-[10px] text-stone-400">{item.note}</div>
                      </div>
                    </div>
                    {flavor === item.name && <Check className="w-3.5 h-3.5 text-[#E5B97A] shrink-0" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Step 3: Portion Weight & Guest Capacity */}
            <div className="rounded-3xl p-5 sm:p-6 bg-[#221711]/85 backdrop-blur-md border border-white/10 shadow-lg">
              <label className="text-xs uppercase tracking-wider text-[#E5B97A] font-bold mb-3 block">
                3. Celebration Weight & Guest Portions
              </label>
              
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  { w: '500g (Serves 4-6)' },
                  { w: '1kg (Serves 8-10)' },
                  { w: '1.5kg (Serves 12-15)' },
                  { w: '2kg+ (Serves 18-20)' },
                ].map((item) => (
                  <button
                    key={item.w}
                    onClick={() => setWeight(item.w)}
                    className={`p-2.5 rounded-2xl text-xs font-bold border text-center transition-all ${
                      weight === item.w
                        ? 'border-[#E5B97A] bg-[#C68B59]/20 text-[#E5B97A] shadow-sm'
                        : 'border-white/10 bg-black/25 text-stone-300 hover:bg-white/5'
                    }`}
                  >
                    <div className="text-xs text-white">{item.w.split(' ')[0]}</div>
                    <div className="text-[10px] text-stone-400 font-normal">
                      {item.w.split('(')[1]?.replace(')', '')}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Step 4: Frosting Artistry, Toppers & Garnishes */}
            <div id="step-frosting" className="rounded-3xl p-5 sm:p-6 bg-[#221711]/85 backdrop-blur-md border border-white/10 shadow-lg">
              <label className="text-xs uppercase tracking-wider text-[#E5B97A] font-bold mb-3 block">
                4. Frosting Texture & Centerpiece Topper
              </label>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                <div>
                  <span className="text-[11px] text-stone-300 font-semibold mb-1.5 block">
                    Frosting Texture Finish
                  </span>
                  <select
                    value={frosting}
                    onChange={(e) => setFrosting(e.target.value)}
                    className="w-full py-2.5 px-3.5 rounded-xl bg-black/40 border border-white/15 text-xs text-white focus:outline-none focus:border-[#E5B97A]"
                  >
                    <option className="bg-[#221711] text-white">Velvet Matte Ganache</option>
                    <option className="bg-[#221711] text-white">Pearlescent Mirror Glaze</option>
                    <option className="bg-[#221711] text-white">Whipped Rosette Swirl</option>
                    <option className="bg-[#221711] text-white">Textured Gold Leaf Splatter</option>
                  </select>
                </div>

                <div>
                  <span className="text-[11px] text-stone-300 font-semibold mb-1.5 block">
                    Atelier Topper & Crown
                  </span>
                  <select
                    value={topper}
                    onChange={(e) => setTopper(e.target.value)}
                    className="w-full py-2.5 px-3.5 rounded-xl bg-black/40 border border-white/15 text-xs text-white focus:outline-none focus:border-[#E5B97A]"
                  >
                    <option className="bg-[#221711] text-white">Golden Acrylic &quot;Happy Birthday&quot;</option>
                    <option className="bg-[#221711] text-white">Golden Acrylic &quot;Happy Anniversary&quot;</option>
                    <option className="bg-[#221711] text-white">Custom Golden Name Plaque</option>
                    <option className="bg-[#221711] text-white">Edible 24K Gold Leaf &amp; Fresh Blooms</option>
                    <option className="bg-[#221711] text-white">Classic Candle &amp; Knife Only</option>
                  </select>
                </div>
              </div>

              {/* Hand-Piped Custom Message Input */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] text-stone-300 font-semibold">
                    Hand-Piped Calligraphy Message (Real-time Live Preview)
                  </span>
                  <span className="text-[10px] text-stone-400 font-mono">
                    {message.length} / 26 chars
                  </span>
                </div>
                <input
                  type="text"
                  maxLength={26}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="e.g. Happy Birthday Rhea"
                  className="w-full py-2.5 px-4 rounded-xl bg-black/40 border border-white/15 text-sm text-white font-medium focus:outline-none focus:border-[#E5B97A] placeholder:text-stone-500"
                />
              </div>
            </div>

            {/* Step 5: Vadodara Delivery Protocol Slot */}
            <div id="step-delivery" className="rounded-3xl p-5 sm:p-6 bg-[#221711]/85 backdrop-blur-md border border-white/10 shadow-lg">
              <label className="text-xs uppercase tracking-wider text-[#E5B97A] font-bold mb-3 block">
                5. Vadodara Delivery Protocol & Window
              </label>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  {
                    id: 'express',
                    title: 'Express 90-Min',
                    desc: 'Live baked & rushed in cold-van (+₹100)',
                  },
                  {
                    id: 'evening',
                    title: 'Evening (6-9 PM)',
                    desc: 'Peak celebration party window (Free)',
                  },
                  {
                    id: 'midnight',
                    title: 'Midnight Surprise',
                    desc: '11:30 PM - 12:15 AM door handoff (+₹150)',
                  },
                ].map((slot) => (
                  <button
                    key={slot.id}
                    onClick={() => setDeliverySlot(slot.id as 'express' | 'evening' | 'midnight')}
                    className={`p-3 rounded-2xl text-left border transition-all ${
                      deliverySlot === slot.id
                        ? 'border-[#E5B97A] bg-[#C68B59]/20 text-white shadow-sm'
                        : 'border-white/10 bg-black/25 text-stone-300 hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-xs text-white">{slot.title}</span>
                      {deliverySlot === slot.id && <Check className="w-3.5 h-3.5 text-[#E5B97A]" />}
                    </div>
                    <div className="text-[10px] text-stone-400">{slot.desc}</div>
                  </button>
                ))}
              </div>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
};
