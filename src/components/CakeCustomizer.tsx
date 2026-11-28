import React, { useState } from 'react';
import { Sparkles, Check, ShoppingBag, Send } from 'lucide-react';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';
import { CustomCakeConfig } from '../types';

interface CakeCustomizerProps {
  onAddToCart: (customCake: CustomCakeConfig) => void;
}

export const CakeCustomizer: React.FC<CakeCustomizerProps> = ({ onAddToCart }) => {
  const [tier, setTier] = useState<'single' | 'double' | 'heart'>('single');
  const [flavor, setFlavor] = useState('Belgian Dark Cocoa');
  const [weight, setWeight] = useState('1kg (Serves 8-10)');
  const [frosting, setFrosting] = useState('Velvet Matte Ganache');
  const [topper, setTopper] = useState('Golden Acrylic "Happy Birthday"');
  const [message, setMessage] = useState('Happy Birthday Rhea');
  const [deliverySlot, setDeliverySlot] = useState<'express' | 'evening' | 'midnight'>('midnight');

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

  const handleOrder = () => {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#E86C60', '#F6C5C0', '#D4A373', '#FFFFFF'],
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
    `Hello Cake Connection! I customized a cake on your Cake Art Studio:\n\n` +
      `🎂 Silhouette: ${tier.toUpperCase()}\n` +
      `🍫 Flavor: ${flavor}\n` +
      `⚖️ Weight: ${weight}\n` +
      `✨ Frosting: ${frosting}\n` +
      `👑 Topper: ${topper}\n` +
      `✍️ Message on Cake: "${message}"\n` +
      `⏰ Delivery Slot: ${deliverySlot.toUpperCase()}\n` +
      `💰 Est. Total: ₹${totalPrice}\n\nPlease confirm availability and payment link!`
  )}`;

  return (
    <section id="custom-studio" className="py-20 md:py-28 bg-[#FAF7F2] border-b border-[#EFEAE4]">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="font-script text-3xl text-[#E86C60] block mb-1">
            Design Your Dream Cake
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-[#2B2523] tracking-tight">
            3D Cake Art Custom Studio
          </h2>
          <p className="text-sm text-[#5E524D] mt-3">
            Build your bespoke celebration centerpiece interactively. Live-baked 100% eggless with imported Belgian chocolate by our master pâtissiers.
          </p>
          <div className="w-16 h-0.5 bg-[#E86C60] mx-auto mt-4" />
        </div>

        {/* Studio Workspace Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Interactive Visual Cake Simulator */}
          <div className="lg:col-span-5 sticky top-24">
            <div className="cakeart-card p-6 bg-white flex flex-col items-center shadow-lg border border-[#EFEAE4]">
              
              {/* Simulator Header */}
              <div className="w-full flex items-center justify-between pb-3 border-b border-[#EFEAE4] mb-6">
                <div className="flex items-center gap-1.5 text-xs text-[#E86C60] font-bold uppercase tracking-wider">
                  <Sparkles className="w-4 h-4 text-[#E86C60]" />
                  Live Cake Art Canvas
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-[#EBF7EE] text-[#2E7D32] border border-[#C8E6C9] text-[10px] font-bold">
                  100% Pure Eggless
                </span>
              </div>

              {/* Cake Visual Representation */}
              <div className="relative w-full aspect-square max-w-[340px] rounded-3xl bg-gradient-to-b from-[#FDFBF7] to-[#F5EFEB] border border-[#E8DCD5] shadow-inner flex flex-col items-center justify-center p-6 overflow-hidden">
                
                <motion.div
                  key={`${tier}-${flavor}-${frosting}`}
                  initial={{ scale: 0.9, opacity: 0.8 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 20 }}
                  className="relative flex flex-col items-center justify-center"
                >
                  {/* Topper Display */}
                  <div className="mb-2 text-center">
                    <span className="inline-block px-3 py-1 rounded-full bg-[#FDF2F0] border border-[#F6C5C0] text-[#E86C60] text-xs font-bold shadow-sm">
                      {topper.includes('Anniversary') ? 'Happy Anniversary' : topper.includes('Birthday') ? 'Happy Birthday' : 'Royal Crown'}
                    </span>
                  </div>

                  {/* Top Tier (if double) */}
                  {tier === 'double' && (
                    <div className="w-28 h-12 rounded-t-2xl bg-gradient-to-b from-[#F6C5C0] via-[#E86C60] to-[#C68B59] border-2 border-white shadow-md relative flex items-center justify-center overflow-hidden mb-1">
                      <span className="text-[9px] text-white font-serif italic">Top Tier</span>
                    </div>
                  )}

                  {/* Main Tier / Heart */}
                  <div
                    className={`h-28 shadow-xl relative flex flex-col items-center justify-center transition-all duration-500 ${
                      tier === 'heart'
                        ? 'w-44 rounded-t-full bg-gradient-to-tr from-[#E86C60] via-[#D65549] to-[#C68B59] border-2 border-white'
                        : 'w-48 rounded-2xl bg-gradient-to-tr from-[#E86C60] via-[#F6C5C0] to-[#E86C60] border-2 border-white'
                    }`}
                  >
                    <div className="px-3 text-center z-10">
                      <p className="font-script text-white text-xl drop-shadow-md tracking-wide line-clamp-2">
                        &ldquo;{message || 'Your Name / Message'}&rdquo;
                      </p>
                    </div>

                    <div className="absolute bottom-1 inset-x-2 h-1.5 rounded-full bg-white/70" />
                  </div>

                  {/* Base Plate / Cake Board */}
                  <div className="w-56 h-3 rounded-full bg-gradient-to-r from-stone-200 via-white to-stone-200 shadow-md mt-1 border border-stone-300" />
                </motion.div>

                {/* Flavor & Frosting badge summary */}
                <div className="absolute bottom-3 inset-x-4 flex items-center justify-between text-[11px] text-[#5E524D] bg-white/90 px-3 py-1.5 rounded-xl border border-[#EFEAE4] shadow-sm">
                  <span className="font-bold text-[#E86C60] truncate max-w-[150px]">{flavor}</span>
                  <span className="font-medium">{weight.split(' ')[0]}</span>
                </div>
              </div>

              {/* Price and Action Bar */}
              <div className="w-full pt-4 mt-4 border-t border-[#EFEAE4] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <div className="flex items-center justify-between sm:block">
                  <span className="text-[10px] text-stone-500 uppercase tracking-wider block">Estimated Price</span>
                  <span className="text-2xl font-bold font-serif text-[#2B2523]">₹{totalPrice}</span>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 sm:flex-initial px-3.5 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow"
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

          {/* Right Column: Customization Controls */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            
            {/* Step 1: Silhouette & Tiers */}
            <div className="cakeart-card p-4 sm:p-6 bg-white">
              <label className="text-xs uppercase tracking-wider text-[#E86C60] font-bold mb-3 block">
                1. Select Silhouette & Tiers
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {[
                  { id: 'single', label: 'Single Tier Classic', desc: 'Standard Round (₹850)' },
                  { id: 'double', label: 'Double Tier Grand', desc: 'Tiered Majestic (₹1750)' },
                  { id: 'heart', label: 'Royal Heart Shape', desc: 'Sweet Heart (₹990)' },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setTier(item.id as 'single' | 'double' | 'heart')}
                    className={`p-3 rounded-xl text-left border transition-all ${
                      tier === item.id
                        ? 'border-[#E86C60] bg-[#FDF2F0] text-[#2B2523]'
                        : 'border-[#EFEAE4] bg-[#FDFBF7] text-[#5E524D] hover:bg-white'
                    }`}
                  >
                    <div className="font-bold text-xs text-[#2B2523] mb-0.5">{item.label}</div>
                    <div className="text-[10px] text-stone-500">{item.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Step 2: Sponge & Flavor Profile */}
            <div className="cakeart-card p-6 bg-white">
              <label className="text-xs uppercase tracking-wider text-[#E86C60] font-bold mb-3 block">
                2. Gourmet Flavor & Sponge
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {[
                  { name: 'Belgian Dark Cocoa', note: '54% Callebaut ganache (+₹0)' },
                  { name: 'Saffron Rasmalai Royale', note: 'Kashmiri kesar & chenna (+₹150)' },
                  { name: 'Red Velvet Cream Cheese', note: 'Tangy Philadelphia whip (+₹100)' },
                  { name: 'Lotus Biscoff Speculoos', note: 'Belgian caramel crunch (+₹120)' },
                  { name: 'Alphonso Mango Bavarian', note: 'Ratnagiri mango mousse (+₹90)' },
                ].map((item) => (
                  <button
                    key={item.name}
                    onClick={() => setFlavor(item.name)}
                    className={`p-3 rounded-xl text-left border flex items-center justify-between transition-all ${
                      flavor === item.name
                        ? 'border-[#E86C60] bg-[#FDF2F0] text-[#2B2523]'
                        : 'border-[#EFEAE4] bg-[#FDFBF7] text-[#5E524D] hover:bg-white'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-xs text-[#2B2523]">{item.name}</div>
                      <div className="text-[10px] text-stone-500">{item.note}</div>
                    </div>
                    {flavor === item.name && <Check className="w-4 h-4 text-[#E86C60] shrink-0" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Step 3: Weight */}
            <div className="cakeart-card p-6 bg-white">
              <label className="text-xs uppercase tracking-wider text-[#E86C60] font-bold mb-3 block">
                3. Celebration Weight
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  '500g (Serves 4-6)',
                  '1kg (Serves 8-10)',
                  '1.5kg (Serves 12-15)',
                  '2kg+ (Serves 18-20)',
                ].map((w) => (
                  <button
                    key={w}
                    onClick={() => setWeight(w)}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border text-center transition-all ${
                      weight === w
                        ? 'border-[#E86C60] bg-[#FDF2F0] text-[#E86C60]'
                        : 'border-[#EFEAE4] bg-[#FDFBF7] text-[#5E524D] hover:bg-white'
                    }`}
                  >
                    {w}
                  </button>
                ))}
              </div>
            </div>

            {/* Step 4: Frosting & Cake Topper & Custom Message */}
            <div className="cakeart-card p-6 bg-white">
              <label className="text-xs uppercase tracking-wider text-[#E86C60] font-bold mb-3 block">
                4. Frosting Style, Topper & Message
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                <div>
                  <span className="text-[11px] text-stone-500 font-semibold mb-1.5 block">Frosting Finish</span>
                  <select
                    value={frosting}
                    onChange={(e) => setFrosting(e.target.value)}
                    className="w-full py-2 px-3 rounded-xl bg-stone-50 border border-stone-200 text-xs text-stone-800 focus:outline-none focus:border-[#E86C60]"
                  >
                    <option>Velvet Matte Ganache</option>
                    <option>Pearlescent Mirror Glaze</option>
                    <option>Whipped Rosette Swirl</option>
                    <option>Textured Gold Leaf Splatter</option>
                  </select>
                </div>

                <div>
                  <span className="text-[11px] text-stone-500 font-semibold mb-1.5 block">Acrylic Topper</span>
                  <select
                    value={topper}
                    onChange={(e) => setTopper(e.target.value)}
                    className="w-full py-2 px-3 rounded-xl bg-stone-50 border border-stone-200 text-xs text-stone-800 focus:outline-none focus:border-[#E86C60]"
                  >
                    <option>Golden Acrylic &quot;Happy Birthday&quot;</option>
                    <option>Golden Acrylic &quot;Happy Anniversary&quot;</option>
                    <option>Custom Golden Name Plaque</option>
                    <option>Edible 24K Gold Leaf & Fresh Blooms</option>
                    <option>Classic Candle & Knife Only</option>
                  </select>
                </div>
              </div>

              <div>
                <span className="text-[11px] text-stone-500 font-semibold mb-1.5 block">
                  Piped Custom Message on Cake (Max 28 Characters)
                </span>
                <input
                  type="text"
                  maxLength={28}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="e.g. Happy 25th Birthday Rhea"
                  className="w-full py-2.5 px-4 rounded-xl bg-stone-50 border border-stone-200 text-sm text-[#2B2523] focus:outline-none focus:border-[#E86C60]"
                />
              </div>
            </div>

            {/* Step 5: Delivery Timing Slot */}
            <div className="cakeart-card p-6 bg-white">
              <label className="text-xs uppercase tracking-wider text-[#E86C60] font-bold mb-3 block">
                5. Vadodara Delivery Time Slot
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  {
                    id: 'express',
                    title: 'Express Live (90m)',
                    desc: 'Baked & dispatched (+₹100)',
                  },
                  {
                    id: 'evening',
                    title: 'Evening Slot (6-9 PM)',
                    desc: 'Party time window (Free)',
                  },
                  {
                    id: 'midnight',
                    title: 'Midnight Surprise',
                    desc: '11:30 PM - 12:15 AM (+₹150)',
                  },
                ].map((slot) => (
                  <button
                    key={slot.id}
                    onClick={() => setDeliverySlot(slot.id as 'express' | 'evening' | 'midnight')}
                    className={`p-3 rounded-xl text-left border transition-all ${
                      deliverySlot === slot.id
                        ? 'border-[#E86C60] bg-[#FDF2F0] text-[#2B2523]'
                        : 'border-[#EFEAE4] bg-[#FDFBF7] text-[#5E524D] hover:bg-white'
                    }`}
                  >
                    <div className="font-bold text-xs text-[#2B2523] mb-0.5">{slot.title}</div>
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
