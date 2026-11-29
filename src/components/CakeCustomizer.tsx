import React, { useState } from 'react';
import { Sparkles, Check, ShoppingBag, Send, Flame, Eye, Award, Layers, Palette, Crown, Clock } from 'lucide-react';
import { motion } from 'motion/react';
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
  const [viewMode, setViewMode] = useState<ViewMode>('oven');
  const [candleLit, setCandleLit] = useState(true);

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

              {/* Studio Display Stage */}
              <div className="relative w-full aspect-square max-w-[380px] rounded-3xl bg-[#120B07] border border-[#C68B59]/25 shadow-inner flex flex-col items-center justify-center p-4 overflow-hidden">
                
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
                  <>
                    {/* Glowing Warm Amber Oven Bulb in Top-Right */}
                    <div
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        background:
                          'radial-gradient(circle at 82% 18%, rgba(255, 195, 110, 0.55) 0%, rgba(212, 130, 50, 0.22) 35%, rgba(15, 9, 6, 0.95) 80%)',
                      }}
                    />
                    {/* Oven Convection Fan Silhouette at Back Wall */}
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-25 -translate-y-6">
                      <div className="w-36 h-36 rounded-full border-4 border-stone-500 flex items-center justify-center">
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ repeat: Infinity, duration: 8, ease: 'linear' }}
                          className="w-24 h-24 rounded-full border-2 border-dashed border-stone-400 flex items-center justify-center"
                        >
                          <div className="w-8 h-8 rounded-full bg-stone-500" />
                        </motion.div>
                      </div>
                    </div>
                  </>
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
                <motion.div
                  key={`${tier}-${flavor}-${frosting}-${viewMode}`}
                  initial={{ scale: 0.94, opacity: 0.85 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 220, damping: 22 }}
                  className="relative z-10 w-full flex flex-col items-center justify-center"
                >
                  {viewMode === 'oven' ? (
                    /* MODE 1: LIVE GLOWING OVEN BAKING VIEW (Inspired by Reel 1 Scene 4) */
                    <div className="relative flex flex-col items-center justify-center w-full mt-4">
                      
                      {/* Baking Pan / Rising Batter Sponge */}
                      <div className="relative flex flex-col items-center z-20">
                        {tier === 'double' && (
                          <div className="flex flex-col items-center -mb-2 z-20">
                            <div
                              className="w-28 h-6 rounded-full border border-amber-200/50 shadow-inner flex items-center justify-center"
                              style={{ backgroundColor: currentFlavorData.batterColor }}
                            >
                              <div className="w-16 h-2 rounded-full bg-white/15 blur-[1px]" />
                            </div>
                            <div className="w-28 h-9 -mt-3 rounded-b-xl bg-gradient-to-r from-[#3D434A] via-[#6B7280] to-[#2B3036] border-x border-b border-stone-500/50 shadow-lg" />
                          </div>
                        )}

                        {/* Main Springform Baking Pan */}
                        <div className="flex flex-col items-center relative">
                          {/* Rising Batter Dome */}
                          <div
                            className={`${
                              tier === 'heart' ? 'w-44 rounded-t-full' : 'w-48 rounded-full'
                            } h-12 border-2 border-amber-200/40 shadow-inner relative flex items-center justify-center overflow-hidden`}
                            style={{ backgroundColor: currentFlavorData.batterColor }}
                          >
                            <div className="absolute top-1.5 inset-x-8 h-3 rounded-full bg-white/20 blur-[1px]" />
                            <span className="font-script text-sm text-amber-100/90 drop-shadow">
                              Rising Fresh...
                            </span>
                          </div>
                          {/* Brushed Dark Steel Springform Pan Wall */}
                          <div
                            className={`${
                              tier === 'heart' ? 'w-44 rounded-b-3xl' : 'w-48 rounded-b-2xl'
                            } h-14 -mt-6 bg-gradient-to-r from-[#2D3136] via-[#5B626B] to-[#1E2124] border-x border-b border-white/20 shadow-2xl relative flex items-center justify-center`}
                          >
                            <span className="text-[9px] uppercase tracking-widest text-stone-300/70 font-mono mt-2">
                              100% Eggless Batter
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Chrome Metallic Oven Wire Rack */}
                      <div className="w-64 relative -mt-1 flex flex-col items-center z-10">
                        <div className="w-full h-1.5 rounded-full bg-gradient-to-r from-stone-500 via-stone-200 to-stone-500 shadow-md" />
                        <div className="w-full flex justify-between px-4 -mt-0.5">
                          {[...Array(7)].map((_, idx) => (
                            <div key={idx} className="w-1 h-4 bg-gradient-to-b from-stone-300 to-stone-600 transform skew-x-12 opacity-80" />
                          ))}
                        </div>
                        <div className="w-72 h-1 rounded-full bg-gradient-to-r from-stone-600 via-stone-300 to-stone-600 opacity-75" />
                      </div>

                      {/* Subtle Oven Status Pill */}
                      <div className="mt-3 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-200 text-[10px] font-mono flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
                        <span>180°C Convection • Ready for {frosting.split(' ')[0]}</span>
                      </div>
                    </div>
                  ) : viewMode === '3d' ? (
                    /* MODE 2: FINISHED 3D ISOMETRIC FROSTED CAKE */
                    <div className="relative flex flex-col items-center justify-center">
                      
                      {/* 1. Cake Topper / Candle Assembly */}
                      <div className="relative z-30 -mb-2 flex flex-col items-center">
                        {candleLit && (
                          <div className="flex flex-col items-center mb-1">
                            <motion.div
                              animate={{ scaleY: [1, 1.25, 0.95, 1], scaleX: [1, 0.9, 1.1, 1] }}
                              transition={{ repeat: Infinity, duration: 0.9, ease: 'easeInOut' }}
                              className="w-3 h-5 rounded-full bg-gradient-to-t from-amber-500 via-yellow-400 to-white shadow-[0_0_14px_#F59E0B]"
                            />
                            <div className="w-1.5 h-6 bg-gradient-to-b from-[#E86C60] to-[#C68B59] rounded-sm shadow-xs" />
                          </div>
                        )}

                        {topper !== 'Classic Candle & Knife Only' && (
                          <div className="px-3.5 py-1 rounded-full bg-gradient-to-r from-[#FFE599] via-[#FFD700] to-[#E5B53B] text-[#543D0A] border border-[#F0C950] text-[11px] font-bold shadow-md flex items-center gap-1.5">
                            <Sparkles className="w-3 h-3 text-[#B37400]" />
                            <span className="font-serif italic font-bold">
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

                      {/* 2. Top Tier (When Double Tier is Selected) */}
                      {tier === 'double' && (
                        <div className="relative z-20 flex flex-col items-center -mb-4">
                          <div
                            className="w-32 h-10 rounded-full border border-white/60 shadow-xs relative flex items-center justify-center overflow-hidden"
                            style={{ backgroundColor: currentFlavorData.topColor }}
                          >
                            <div className="absolute top-1 inset-x-3 h-3 rounded-full bg-white/30 blur-[1px]" />
                            <span
                              className="font-script text-xs font-bold truncate max-w-[100px] drop-shadow-xs"
                              style={{ color: currentFlavorData.textColor }}
                            >
                              CC Atelier
                            </span>
                          </div>

                          <div
                            className={`w-32 h-14 -mt-5 rounded-b-2xl shadow-lg relative overflow-hidden bg-gradient-to-r ${currentFlavorData.bodyGradient}`}
                          >
                            <div className="absolute inset-y-0 left-4 w-6 bg-gradient-to-r from-transparent via-white/20 to-transparent blur-[2px]" />
                            <div
                              className="absolute top-0 inset-x-0 h-4"
                              style={{
                                background: `radial-gradient(circle at 12px 3px, ${currentFlavorData.dripColor} 8px, transparent 9px)`,
                                backgroundSize: '24px 16px',
                              }}
                            />
                            <div
                              className="absolute bottom-0 inset-x-0 h-2"
                              style={{
                                background: `radial-gradient(circle, ${currentFlavorData.pearlColor} 2px, transparent 3px)`,
                                backgroundSize: '7px 7px',
                              }}
                            />
                          </div>
                        </div>
                      )}

                      {/* 3. Base / Main Tier Architecture */}
                      <div className="relative z-10 flex flex-col items-center">
                        <div
                          className={`${
                            tier === 'heart'
                              ? 'w-48 h-14 rounded-t-full'
                              : 'w-52 h-14 rounded-full'
                          } border border-white/70 shadow-xs relative flex items-center justify-center overflow-hidden transition-all duration-300`}
                          style={{ backgroundColor: currentFlavorData.topColor }}
                        >
                          <div className="absolute top-1.5 inset-x-6 h-4 rounded-full bg-white/35 blur-[1px]" />
                          <div className="relative z-10 px-4 text-center">
                            <p
                              className="font-script text-lg sm:text-xl font-bold tracking-wide drop-shadow-sm line-clamp-1"
                              style={{ color: currentFlavorData.textColor }}
                            >
                              &ldquo;{message || 'Happy Birthday'}&rdquo;
                            </p>
                          </div>
                        </div>

                        <div
                          className={`${
                            tier === 'heart'
                              ? 'w-48 h-20 -mt-7 rounded-b-3xl'
                              : 'w-52 h-20 -mt-7 rounded-b-2xl'
                          } shadow-2xl relative overflow-hidden bg-gradient-to-r ${currentFlavorData.bodyGradient} border-x border-b border-black/15 transition-all duration-300`}
                        >
                          <div className="absolute inset-y-0 left-6 w-9 bg-gradient-to-r from-transparent via-white/20 to-transparent blur-[2px]" />
                          <div className="absolute inset-y-0 right-4 w-12 bg-black/25" />

                          <div
                            className="absolute top-0 inset-x-0 h-6 opacity-90"
                            style={{
                              background: `radial-gradient(circle at 16px 4px, ${currentFlavorData.dripColor} 11px, transparent 12px)`,
                              backgroundSize: '32px 20px',
                            }}
                          />

                          <div
                            className="absolute bottom-0 inset-x-0 h-3"
                            style={{
                              background: `radial-gradient(circle, ${currentFlavorData.pearlColor} 3px, transparent 4px)`,
                              backgroundSize: '10px 10px',
                            }}
                          />
                        </div>

                        {/* 4. Luxury Marble & Brass Turntable Stand */}
                        <div className="relative -mt-1 flex flex-col items-center">
                          <div className="w-60 h-3.5 rounded-full bg-gradient-to-r from-[#E0D8D0] via-[#FFFFFF] to-[#D5C9BE] shadow-md border border-[#C6BBAF]" />
                          <div className="w-24 h-4 rounded-b-xl bg-gradient-to-b from-[#B8A495] to-[#8C7A6D] shadow-lg -mt-1" />
                          <div className="w-36 h-2 rounded-full bg-gradient-to-r from-stone-400 via-stone-200 to-stone-400 shadow-md" />
                          <div className="w-56 h-3 rounded-full bg-black/35 blur-md -mt-1" />
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* MODE 3: TOP-DOWN GLAZE DISC VIEW */
                    <div className="relative flex flex-col items-center justify-center p-4">
                      <div
                        className="w-56 h-56 rounded-full border-4 border-white/80 shadow-2xl relative flex flex-col items-center justify-center p-6 overflow-hidden"
                        style={{ backgroundColor: currentFlavorData.topColor }}
                      >
                        <div className="absolute inset-2 rounded-full border border-dashed border-white/40" />
                        <div className="absolute inset-8 rounded-full border border-dotted border-white/30" />

                        <div className="text-center z-10 px-4">
                          <span className="text-[10px] uppercase font-mono tracking-widest text-[#E86C60] font-bold block mb-1">
                            Piped Calligraphy
                          </span>
                          <p
                            className="font-script text-2xl font-bold leading-tight"
                            style={{ color: currentFlavorData.textColor }}
                          >
                            &ldquo;{message || 'Happy Birthday'}&rdquo;
                          </p>
                          <span className="text-[10px] text-stone-500 font-medium block mt-2">
                            {flavor} • {weight.split(' ')[0]}
                          </span>
                        </div>

                        <div
                          className="absolute inset-2 rounded-full border-[6px] border-dotted pointer-events-none opacity-90"
                          style={{ borderColor: currentFlavorData.pearlColor }}
                        />
                      </div>

                      <div className="text-[11px] text-stone-300 font-medium mt-3 flex items-center gap-1">
                        <Eye className="w-3.5 h-3.5 text-[#E5B97A]" />
                        <span>Bird&apos;s Eye Piped Ganache View</span>
                      </div>
                    </div>
                  )}
                </motion.div>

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
