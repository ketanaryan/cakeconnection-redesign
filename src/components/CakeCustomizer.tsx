import React, { useState } from 'react';
import { Sparkles, Check, ShoppingBag, Send, Flame, Eye, Award } from 'lucide-react';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';
import { CustomCakeConfig } from '../types';

interface CakeCustomizerProps {
  onAddToCart: (customCake: CustomCakeConfig) => void;
}

type ViewAngle = 'isometric' | 'top' | 'front';

// Color & Texture palettes for each gourmet flavor
const FLAVOR_PALETTES: Record<
  string,
  {
    name: string;
    note: string;
    bodyGradient: string;
    topColor: string;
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
    dripColor: '#1A0B06',
    pearlColor: '#D4A373',
    accentGlow: 'rgba(61, 30, 20, 0.4)',
    textColor: '#FFFFFF',
    pairing: 'Callebaut 811 Couverture paired with roasted hazelnut praline',
  },
  'Saffron Rasmalai Royale': {
    name: 'Saffron Rasmalai Royale',
    note: 'Kashmiri kesar & chenna (+₹150)',
    bodyGradient: 'from-[#FFF1C5] via-[#FCE39E] to-[#E8C468]',
    topColor: '#FFF8E1',
    dripColor: '#E2B852',
    pearlColor: '#4E8A4E', // pistachio pearl
    accentGlow: 'rgba(232, 196, 104, 0.45)',
    textColor: '#5A3D0B',
    pairing: 'Pampore saffron milk sponge infused with hand-rolled cottage cheese discs',
  },
  'Red Velvet Cream Cheese': {
    name: 'Red Velvet Cream Cheese',
    note: 'Tangy Philadelphia whip (+₹100)',
    bodyGradient: 'from-[#9B1C26] via-[#7B121B] to-[#5C0A10]',
    topColor: '#FDFBF7',
    dripColor: '#F5EBE6',
    pearlColor: '#E86C60',
    accentGlow: 'rgba(155, 28, 38, 0.35)',
    textColor: '#8A141E',
    pairing: 'Buttermilk cocoa sponge layered with whipped vanilla bean Philadelphia cream',
  },
  'Lotus Biscoff Speculoos': {
    name: 'Lotus Biscoff Speculoos',
    note: 'Belgian caramel crunch (+₹120)',
    bodyGradient: 'from-[#B26B38] via-[#945124] to-[#6E3814]',
    topColor: '#C4814E',
    dripColor: '#7A3F17',
    pearlColor: '#EED9C4',
    accentGlow: 'rgba(178, 107, 56, 0.4)',
    textColor: '#FFFFFF',
    pairing: 'Spiced Belgian speculoos crumble folded into salted butter caramel ganache',
  },
  'Alphonso Mango Bavarian': {
    name: 'Alphonso Mango Bavarian',
    note: 'Ratnagiri king pulp (+₹90)',
    bodyGradient: 'from-[#FFAE1A] via-[#F29400] to-[#CF7300]',
    topColor: '#FFBF47',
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
  const [viewAngle, setViewAngle] = useState<ViewAngle>('isometric');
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

  return (
    <section id="custom-studio" className="py-20 md:py-28 bg-[#FAF7F2] border-b border-[#EFEAE4]">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="font-script text-3xl text-[#E86C60] block mb-1">
            Bespoke Atelier
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-[#2B2523] tracking-tight">
            3D Cake Art Custom Studio
          </h2>
          <p className="text-sm text-[#5E524D] mt-3">
            Sculpt your milestone celebration cake in real-time. 100% pure eggless, baked live in our Vadodara ovens with Callebaut Belgian couverture.
          </p>
          <div className="w-16 h-0.5 bg-[#E86C60] mx-auto mt-4" />
        </div>

        {/* Studio Workspace Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Interactive 3D Cake Canvas */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <div className="cakeart-card p-5 sm:p-6 bg-white flex flex-col items-center shadow-xl border border-[#EFEAE4]">
              
              {/* Canvas Header & View Angle Switcher */}
              <div className="w-full flex items-center justify-between pb-3 border-b border-[#EFEAE4] mb-4">
                <div className="flex items-center gap-1.5 text-xs text-[#E86C60] font-bold uppercase tracking-wider">
                  <Sparkles className="w-4 h-4 text-[#E86C60]" />
                  <span>3D Artisan Canvas</span>
                </div>

                <div className="flex items-center gap-1 bg-[#FDFBF7] p-1 rounded-xl border border-[#EFEAE4]">
                  <button
                    onClick={() => setViewAngle('isometric')}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all ${
                      viewAngle === 'isometric'
                        ? 'bg-[#E86C60] text-white shadow-xs'
                        : 'text-stone-500 hover:text-stone-900'
                    }`}
                    title="Isometric 3D Perspective"
                  >
                    3D View
                  </button>
                  <button
                    onClick={() => setViewAngle('top')}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all ${
                      viewAngle === 'top'
                        ? 'bg-[#E86C60] text-white shadow-xs'
                        : 'text-stone-500 hover:text-stone-900'
                    }`}
                    title="Top-Down Glaze View"
                  >
                    Top Glaze
                  </button>
                  <button
                    onClick={() => setCandleLit(!candleLit)}
                    className={`px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-all ${
                      candleLit
                        ? 'bg-amber-100 text-amber-800 border border-amber-300'
                        : 'text-stone-400 hover:text-stone-700'
                    }`}
                    title="Toggle Celebration Candle"
                  >
                    <Flame className={`w-3 h-3 ${candleLit ? 'text-amber-500 fill-amber-500' : ''}`} />
                    <span>Candle</span>
                  </button>
                </div>
              </div>

              {/* 3D Cake Studio Display Pod */}
              <div className="relative w-full aspect-square max-w-[360px] rounded-3xl bg-radial from-[#FFFFFF] via-[#FDFBF7] to-[#F3EDE6] border border-[#E8DCD5] shadow-inner flex flex-col items-center justify-center p-4 overflow-hidden">
                
                {/* Radial Atmospheric Lighting */}
                <div
                  className="absolute inset-0 pointer-events-none transition-all duration-700"
                  style={{
                    background: `radial-gradient(circle at 50% 45%, ${currentFlavorData.accentGlow} 0%, transparent 70%)`,
                  }}
                />

                {/* 24K Gold Leaf Flakes Particle Layer */}
                {frosting.includes('Gold Leaf') && (
                  <div className="absolute inset-0 pointer-events-none z-20 overflow-hidden">
                    {[...Array(12)].map((_, i) => (
                      <span
                        key={i}
                        className="absolute w-2 h-2 rounded-full bg-[#FFD700] opacity-80 animate-pulse shadow-[0_0_8px_#FFD700]"
                        style={{
                          top: `${15 + (i * 7) % 70}%`,
                          left: `${20 + (i * 13) % 65}%`,
                          transform: `rotate(${i * 30}deg) scale(${0.6 + (i % 3) * 0.3})`,
                        }}
                      />
                    ))}
                  </div>
                )}

                {/* Main 3D Isometric Cake Rendering via Perspective SVG */}
                <motion.div
                  key={`${tier}-${flavor}-${frosting}-${viewAngle}`}
                  initial={{ scale: 0.94, opacity: 0.85, rotateX: 5 }}
                  animate={{ scale: 1, opacity: 1, rotateX: 0 }}
                  transition={{ type: 'spring', stiffness: 220, damping: 22 }}
                  className="relative z-10 w-full flex flex-col items-center justify-center"
                >
                  {/* VIEW 1: ISOMETRIC 3D / FRONT PERSPECTIVE */}
                  {viewAngle !== 'top' ? (
                    <div className="relative flex flex-col items-center justify-center">
                      
                      {/* 1. Cake Topper / Candle Assembly */}
                      <div className="relative z-30 -mb-2 flex flex-col items-center">
                        {candleLit && (
                          <div className="flex flex-col items-center mb-1">
                            {/* Animated Flame */}
                            <motion.div
                              animate={{ scaleY: [1, 1.25, 0.95, 1], scaleX: [1, 0.9, 1.1, 1] }}
                              transition={{ repeat: Infinity, duration: 0.9, ease: 'easeInOut' }}
                              className="w-3 h-5 rounded-full bg-gradient-to-t from-amber-500 via-yellow-400 to-white shadow-[0_0_12px_#F59E0B]"
                            />
                            {/* Candle Stem */}
                            <div className="w-1.5 h-6 bg-gradient-to-b from-[#E86C60] to-[#C68B59] rounded-sm shadow-xs" />
                          </div>
                        )}

                        {/* Metallic Acrylic Topper */}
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
                          {/* Top Disc of Top Tier */}
                          <div
                            className="w-32 h-10 rounded-full border border-white/60 shadow-xs relative flex items-center justify-center overflow-hidden"
                            style={{ backgroundColor: currentFlavorData.topColor }}
                          >
                            {/* Mirror Glaze Sheen */}
                            <div className="absolute top-1 inset-x-3 h-3 rounded-full bg-white/30 blur-[1px]" />
                            <span
                              className="font-script text-xs font-bold truncate max-w-[100px] drop-shadow-xs"
                              style={{ color: currentFlavorData.textColor }}
                            >
                              CC Atelier
                            </span>
                          </div>

                          {/* Cylinder Body of Top Tier */}
                          <div
                            className={`w-32 h-14 -mt-5 rounded-b-2xl shadow-lg relative overflow-hidden bg-gradient-to-r ${currentFlavorData.bodyGradient}`}
                          >
                            {/* Curved Lighting Specular Highlight */}
                            <div className="absolute inset-y-0 left-4 w-6 bg-gradient-to-r from-transparent via-white/20 to-transparent blur-[2px]" />
                            
                            {/* Ganache Drip Overlay */}
                            <div
                              className="absolute top-0 inset-x-0 h-4"
                              style={{
                                background: `radial-gradient(circle at 12px 3px, ${currentFlavorData.dripColor} 8px, transparent 9px)`,
                                backgroundSize: '24px 16px',
                              }}
                            />

                            {/* Base Trim Pearls */}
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
                        
                        {/* Top Disc of Main Tier */}
                        <div
                          className={`${
                            tier === 'heart'
                              ? 'w-48 h-14 rounded-t-full'
                              : 'w-52 h-14 rounded-full'
                          } border border-white/70 shadow-xs relative flex items-center justify-center overflow-hidden transition-all duration-300`}
                          style={{ backgroundColor: currentFlavorData.topColor }}
                        >
                          {/* Glaze Reflection */}
                          <div className="absolute top-1.5 inset-x-6 h-4 rounded-full bg-white/35 blur-[1px]" />

                          {/* Piped Message on Top Surface */}
                          <div className="relative z-10 px-4 text-center">
                            <p
                              className="font-script text-lg sm:text-xl font-bold tracking-wide drop-shadow-sm line-clamp-1"
                              style={{ color: currentFlavorData.textColor }}
                            >
                              &ldquo;{message || 'Happy Birthday'}&rdquo;
                            </p>
                          </div>
                        </div>

                        {/* Cylinder Body of Main Tier */}
                        <div
                          className={`${
                            tier === 'heart'
                              ? 'w-48 h-20 -mt-7 rounded-b-3xl'
                              : 'w-52 h-20 -mt-7 rounded-b-2xl'
                          } shadow-2xl relative overflow-hidden bg-gradient-to-r ${currentFlavorData.bodyGradient} border-x border-b border-black/15 transition-all duration-300`}
                        >
                          {/* Specular Curved Reflection */}
                          <div className="absolute inset-y-0 left-6 w-9 bg-gradient-to-r from-transparent via-white/20 to-transparent blur-[2px]" />
                          <div className="absolute inset-y-0 right-4 w-12 bg-black/25" />

                          {/* Ganache Drips Along Rim */}
                          <div
                            className="absolute top-0 inset-x-0 h-6 opacity-90"
                            style={{
                              background: `radial-gradient(circle at 16px 4px, ${currentFlavorData.dripColor} 11px, transparent 12px)`,
                              backgroundSize: '32px 20px',
                            }}
                          />

                          {/* Rosette or Pearl Trim at Base */}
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
                          {/* Cake Board Rim */}
                          <div className="w-60 h-3.5 rounded-full bg-gradient-to-r from-[#E0D8D0] via-[#FFFFFF] to-[#D5C9BE] shadow-md border border-[#C6BBAF]" />
                          {/* Pedestal Base */}
                          <div className="w-24 h-4 rounded-b-xl bg-gradient-to-b from-[#B8A495] to-[#8C7A6D] shadow-lg -mt-1" />
                          <div className="w-36 h-2 rounded-full bg-gradient-to-r from-stone-400 via-stone-200 to-stone-400 shadow-md" />
                          {/* Soft Cast Contact Shadow */}
                          <div className="w-56 h-3 rounded-full bg-black/20 blur-md -mt-1" />
                        </div>

                      </div>

                    </div>
                  ) : (
                    /* VIEW 2: TOP-DOWN GLAZE DISC VIEW */
                    <div className="relative flex flex-col items-center justify-center p-4">
                      <div
                        className="w-56 h-56 rounded-full border-4 border-white/80 shadow-2xl relative flex flex-col items-center justify-center p-6 overflow-hidden"
                        style={{ backgroundColor: currentFlavorData.topColor }}
                      >
                        {/* Swirl Pattern on Top */}
                        <div className="absolute inset-2 rounded-full border border-dashed border-white/40" />
                        <div className="absolute inset-8 rounded-full border border-dotted border-white/30" />

                        {/* Piped Message Centerpiece */}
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

                        {/* Pearl Piping Outer Ring */}
                        <div
                          className="absolute inset-2 rounded-full border-[6px] border-dotted pointer-events-none opacity-90"
                          style={{ borderColor: currentFlavorData.pearlColor }}
                        />
                      </div>

                      <div className="text-[11px] text-stone-500 font-medium mt-3 flex items-center gap-1">
                        <Eye className="w-3.5 h-3.5 text-[#E86C60]" />
                        <span>Bird&apos;s Eye Piped Ganache View</span>
                      </div>
                    </div>
                  )}
                </motion.div>

                {/* Floating Real-time Specs Bar */}
                <div className="absolute bottom-3 inset-x-3 sm:inset-x-4 flex items-center justify-between text-[11px] text-[#2B2523] bg-white/95 backdrop-blur-md px-3.5 py-2 rounded-2xl border border-[#EFEAE4] shadow-md z-20">
                  <div className="flex items-center gap-2 truncate">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                    <span className="font-bold text-[#E86C60] truncate max-w-[130px] sm:max-w-[170px]">
                      {flavor}
                    </span>
                  </div>
                  <div className="text-stone-500 font-mono text-[10px] shrink-0 font-bold">
                    {weight.split(' ')[0]} • {tier.toUpperCase()}
                  </div>
                </div>

              </div>

              {/* Chef Sommelier Pairing Note */}
              <div className="w-full mt-4 p-3 rounded-2xl bg-[#FDFBF7] border border-[#EFEAE4] text-xs text-[#5E524D] flex items-start gap-2.5">
                <Award className="w-4 h-4 text-[#E86C60] shrink-0 mt-0.5" />
                <div className="leading-relaxed">
                  <strong className="text-[#2B2523] block text-[11px] uppercase tracking-wider font-serif">
                    Pâtissier Atelier Notes
                  </strong>
                  <span>{currentFlavorData.pairing}. Freshly baked upon order confirmation.</span>
                </div>
              </div>

              {/* Price Calculation and Action Bar */}
              <div className="w-full pt-4 mt-4 border-t border-[#EFEAE4] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <div className="flex items-center justify-between sm:block">
                  <span className="text-[10px] text-stone-400 uppercase tracking-wider block">
                    Calculated Atelier Price
                  </span>
                  <span className="text-2xl font-bold font-serif text-[#2B2523]">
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
                    className="flex-1 sm:flex-initial px-5 py-2.5 rounded-full bg-[#E86C60] hover:bg-[#D65549] text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md active:scale-95"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>Add to Cart</span>
                  </button>
                </div>
              </div>

            </div>
          </div>

          {/* Right Column: Interactive Studio Formulation Controls */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            
            {/* Step 1: Silhouette Architecture */}
            <div className="cakeart-card p-5 sm:p-6 bg-white border border-[#EFEAE4]">
              <div className="flex items-center justify-between mb-3">
                <label className="text-xs uppercase tracking-wider text-[#E86C60] font-bold block">
                  1. Architectural Silhouette
                </label>
                <span className="text-[11px] text-stone-400 font-mono">100% Dedicated Eggless</span>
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
                        ? 'border-[#E86C60] bg-[#FDF2F0] text-[#2B2523] shadow-xs'
                        : 'border-[#EFEAE4] bg-[#FDFBF7] text-[#5E524D] hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-serif font-bold text-xs text-[#2B2523]">{item.label}</span>
                      {tier === item.id && <Check className="w-3.5 h-3.5 text-[#E86C60]" />}
                    </div>
                    <div className="text-[10px] text-stone-500 mb-1">{item.spec}</div>
                    <div className="text-[11px] font-bold text-[#E86C60] font-mono">{item.price}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Step 2: Gourmet Flavor & Sponge Formulation */}
            <div className="cakeart-card p-5 sm:p-6 bg-white border border-[#EFEAE4]">
              <label className="text-xs uppercase tracking-wider text-[#E86C60] font-bold mb-3 block">
                2. Gourmet Flavor Sponge & Core
              </label>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {Object.values(FLAVOR_PALETTES).map((item) => (
                  <button
                    key={item.name}
                    onClick={() => setFlavor(item.name)}
                    className={`p-3 rounded-2xl text-left border flex items-center justify-between transition-all ${
                      flavor === item.name
                        ? 'border-[#E86C60] bg-[#FDF2F0] text-[#2B2523] shadow-xs'
                        : 'border-[#EFEAE4] bg-[#FDFBF7] text-[#5E524D] hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className="w-4 h-4 rounded-full border border-black/10 shrink-0"
                        style={{ backgroundColor: item.topColor }}
                      />
                      <div>
                        <div className="font-bold text-xs text-[#2B2523]">{item.name}</div>
                        <div className="text-[10px] text-stone-500">{item.note}</div>
                      </div>
                    </div>
                    {flavor === item.name && <Check className="w-3.5 h-3.5 text-[#E86C60] shrink-0" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Step 3: Portion Weight & Guest Capacity */}
            <div className="cakeart-card p-5 sm:p-6 bg-white border border-[#EFEAE4]">
              <label className="text-xs uppercase tracking-wider text-[#E86C60] font-bold mb-3 block">
                3. Celebration Weight & Guest Portions
              </label>
              
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  { w: '500g (Serves 4-6)', mult: '1.0×' },
                  { w: '1kg (Serves 8-10)', mult: '1.5×' },
                  { w: '1.5kg (Serves 12-15)', mult: '2.0×' },
                  { w: '2kg+ (Serves 18-20)', mult: '2.6×' },
                ].map((item) => (
                  <button
                    key={item.w}
                    onClick={() => setWeight(item.w)}
                    className={`p-2.5 rounded-2xl text-xs font-bold border text-center transition-all ${
                      weight === item.w
                        ? 'border-[#E86C60] bg-[#FDF2F0] text-[#E86C60] shadow-xs'
                        : 'border-[#EFEAE4] bg-[#FDFBF7] text-[#5E524D] hover:bg-white'
                    }`}
                  >
                    <div className="text-xs text-[#2B2523]">{item.w.split(' ')[0]}</div>
                    <div className="text-[10px] text-stone-400 font-normal">
                      {item.w.split('(')[1]?.replace(')', '')}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Step 4: Frosting Artistry, Toppers & Garnishes */}
            <div className="cakeart-card p-5 sm:p-6 bg-white border border-[#EFEAE4]">
              <label className="text-xs uppercase tracking-wider text-[#E86C60] font-bold mb-3 block">
                4. Frosting Texture & Centerpiece Topper
              </label>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                <div>
                  <span className="text-[11px] text-stone-500 font-semibold mb-1.5 block">
                    Frosting Texture Finish
                  </span>
                  <select
                    value={frosting}
                    onChange={(e) => setFrosting(e.target.value)}
                    className="w-full py-2.5 px-3.5 rounded-xl bg-stone-50 border border-stone-200 text-xs text-stone-800 focus:outline-none focus:border-[#E86C60]"
                  >
                    <option>Velvet Matte Ganache</option>
                    <option>Pearlescent Mirror Glaze</option>
                    <option>Whipped Rosette Swirl</option>
                    <option>Textured Gold Leaf Splatter</option>
                  </select>
                </div>

                <div>
                  <span className="text-[11px] text-stone-500 font-semibold mb-1.5 block">
                    Atelier Topper & Crown
                  </span>
                  <select
                    value={topper}
                    onChange={(e) => setTopper(e.target.value)}
                    className="w-full py-2.5 px-3.5 rounded-xl bg-stone-50 border border-stone-200 text-xs text-stone-800 focus:outline-none focus:border-[#E86C60]"
                  >
                    <option>Golden Acrylic &quot;Happy Birthday&quot;</option>
                    <option>Golden Acrylic &quot;Happy Anniversary&quot;</option>
                    <option>Custom Golden Name Plaque</option>
                    <option>Edible 24K Gold Leaf & Fresh Blooms</option>
                    <option>Classic Candle & Knife Only</option>
                  </select>
                </div>
              </div>

              {/* Hand-Piped Custom Message Input */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] text-stone-500 font-semibold">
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
                  className="w-full py-2.5 px-4 rounded-xl bg-stone-50 border border-stone-200 text-sm text-[#2B2523] font-medium focus:outline-none focus:border-[#E86C60]"
                />
              </div>
            </div>

            {/* Step 5: Vadodara Delivery Protocol Slot */}
            <div className="cakeart-card p-5 sm:p-6 bg-white border border-[#EFEAE4]">
              <label className="text-xs uppercase tracking-wider text-[#E86C60] font-bold mb-3 block">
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
                        ? 'border-[#E86C60] bg-[#FDF2F0] text-[#2B2523] shadow-xs'
                        : 'border-[#EFEAE4] bg-[#FDFBF7] text-[#5E524D] hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-xs text-[#2B2523]">{slot.title}</span>
                      {deliverySlot === slot.id && <Check className="w-3.5 h-3.5 text-[#E86C60]" />}
                    </div>
                    <div className="text-[10px] text-stone-500">{slot.desc}</div>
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
