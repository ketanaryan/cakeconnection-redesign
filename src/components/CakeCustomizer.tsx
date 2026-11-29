import React, { useState, useRef } from 'react';
import { Check, ShoppingBag, Send, Flame } from 'lucide-react';
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from 'motion/react';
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
    note: '54% Callebaut ganache (+â‚¹0)',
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
    note: 'Kashmiri kesar & chenna (+â‚¹150)',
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
    note: 'Tangy Philadelphia whip (+â‚¹100)',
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
    note: 'Belgian caramel crunch (+â‚¹120)',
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
    note: 'Ratnagiri king pulp (+â‚¹90)',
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

  const handleOrder = async () => {
    const { default: confetti } = await import('canvas-confetti');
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
    `ðŸŽ‚ *CAKE CONNECTION ATELIER ORDER*\n\n` +
      `âœ¨ *Bespoke Architecture:* ${tier === 'double' ? 'Grand 2-Tier Regal' : tier === 'heart' ? 'Royal Heart Shape' : 'Single Tier Classic'}\n` +
      `ðŸ« *Gourmet Flavor:* ${flavor}\n` +
      `âš–ï¸ *Weight / Portions:* ${weight}\n` +
      `ðŸŽ¨ *Frosting Style:* ${frosting}\n` +
      `ðŸ‘‘ *Topper / Garnish:* ${topper}\n` +
      `âœï¸ *Hand-Piped Message:* "${message || 'None'}"\n` +
      `â° *Vadodara Delivery Slot:* ${deliverySlot.toUpperCase()}\n` +
      `ðŸ’° *Estimated Total:* â‚¹${totalPrice}\n\n` +
      `Please confirm my live baking reservation and send UPI payment link!`
  )}`;

  const scrollToStep = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <section
      id="custom-studio"
      ref={stageRef}
      onMouseMove={handleStageMove}
      onMouseLeave={handleStageLeave}
      className="relative min-h-[700px] lg:min-h-[760px] bg-[#120B07] text-[#FDFBF7] border-b border-[#2E211A] overflow-hidden flex items-center"
    >
      {/* FULL-BLEED IMMERSIVE OVEN / 3D CAKE BACKGROUND STAGE */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        {viewMode === 'oven' ? (
          <video
            src="/videos/studio-oven-live.mp4"
            poster="/images/studio-glowing-oven.jpg"
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            className="w-full h-full object-cover object-center lg:-translate-x-[12%] scale-105"
          />
        ) : (
          <motion.div
            style={{ rotateX: stageRotateX, rotateY: stageRotateY, transformStyle: 'preserve-3d' }}
            className="w-full h-full"
          >
            <AnimatePresence mode="wait">
              <motion.img
                key={`${flavor}-${tier}-${viewMode}`}
                src={getRealCakeImage()}
                alt={`${flavor} ${tier} cake`}
                initial={{ opacity: 0, scale: 1.06 }}
                animate={{ opacity: 1, scale: viewMode === 'top' ? 1.16 : 1.04 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45, ease: 'easeOut' }}
                className={`w-full h-full object-cover object-center lg:-translate-x-[12%] ${
                  frosting.includes('Mirror') ? 'contrast-110 saturate-110' : ''
                }`}
              />
            </AnimatePresence>
          </motion.div>
        )}

        {/* Editorial Depth Scrim */}
        <div
          className="hidden lg:block absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(14,9,6,0.35) 0%, rgba(14,9,6,0.18) 38%, rgba(14,9,6,0.72) 66%, rgba(14,9,6,0.92) 100%)',
          }}
        />
        <div
          className="lg:hidden absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(14,9,6,0.55) 0%, rgba(14,9,6,0.25) 36%, rgba(14,9,6,0.88) 72%, rgba(14,9,6,0.96) 100%)',
          }}
        />
      </div>

      {/* FOREGROUND STUDIO WORKSPACE */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-14 lg:py-16 w-full relative z-10 flex flex-col justify-between gap-8">
        
        {/* Top Bar: Minimal Editorial Title + Mode Switcher */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#E5B97A] flex items-center gap-2 mb-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
              {viewMode === 'oven'
                ? '180°C Live Convection Oven'
                : viewMode === '3d'
                ? '3D Frosted Showcase'
                : 'Top Glaze & Calligraphy'}
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white uppercase">
              Design Your <span className="italic font-semibold text-[#E5B97A] normal-case">Cake</span>
            </h2>
          </div>

          <div className="inline-flex items-center gap-1 bg-black/55 backdrop-blur-xl p-1 rounded-full border border-white/15 self-start sm:self-auto">
            {[
              { id: 'oven', label: 'Live Oven' },
              { id: '3d', label: '3D Icing' },
              { id: 'top', label: 'Top Glaze' },
            ].map((m) => (
              <button
                key={m.id}
                onClick={() => setViewMode(m.id as ViewMode)}
                className={`px-3.5 py-1.5 rounded-full text-[11px] font-bold transition-all ${
                  viewMode === m.id
                    ? 'bg-[#C68B59] text-white shadow-sm'
                    : 'text-stone-300 hover:text-white'
                }`}
              >
                {m.label}
              </button>
            ))}
            {viewMode !== 'oven' && (
              <button
                onClick={() => setCandleLit(!candleLit)}
                className={`p-1.5 rounded-full transition-all ${
                  candleLit ? 'text-amber-300 bg-amber-500/20' : 'text-stone-400 hover:text-white'
                }`}
                title="Toggle Candle"
              >
                <Flame className={`w-3.5 h-3.5 ${candleLit ? 'fill-amber-400' : ''}`} />
              </button>
            )}
          </div>
        </div>

        {/* Main Row: Left Live Preview Badge + Right Single Glassmorphic Atelier Panel */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-end justify-between gap-8">
          
          {/* Left Floating Live Status & Piped Calligraphy Preview */}
          <div className="flex-1 flex flex-col justify-end min-h-[180px] lg:min-h-[380px] pointer-events-none">
            {viewMode !== 'oven' && message.trim() && (
              <div className="mb-4 inline-flex flex-col items-start">
                {candleLit && (
                  <span className="text-[10px] uppercase tracking-widest text-amber-300/90 mb-1 flex items-center gap-1.5">
                    <Flame className="w-3 h-3 fill-amber-400 text-amber-400" />
                    Lit Celebration Candle
                  </span>
                )}
                <span className="font-script text-3xl sm:text-4xl text-[#FDFBF7] drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]">
                  “{message}”
                </span>
              </div>
            )}

            <div className="inline-flex items-center gap-2.5 self-start px-4 py-2 rounded-full bg-black/55 backdrop-blur-md border border-white/15 text-xs text-stone-200">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="font-semibold text-[#E5B97A]">{flavor}</span>
              <span className="text-white/30">•</span>
              <span className="text-stone-300">{weight.split(' ')[0]}</span>
              <span className="text-white/30">•</span>
              <span className="uppercase text-[10px] tracking-wider text-stone-300">{tier}</span>
            </div>
          </div>

          {/* Right Single Translucent Glassmorphic Panel (Zero Nested Boxes) */}
          <div className="w-full lg:w-[440px] shrink-0 rounded-3xl bg-[#140D09]/82 backdrop-blur-2xl border border-white/12 p-5 sm:p-6 shadow-[0_30px_70px_rgba(0,0,0,0.65)] space-y-4">
            
            {/* 1. Silhouette */}
            <div>
              <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-[#E5B97A] font-bold mb-2">
                <span>Architecture</span>
                <span className="text-emerald-400">100% Eggless</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'single', label: 'Single', price: '₹850' },
                  { id: 'double', label: '2-Tier', price: '₹1,750' },
                  { id: 'heart', label: 'Heart', price: '₹990' },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setTier(item.id as 'single' | 'double' | 'heart')}
                    className={`py-2 px-2.5 rounded-xl text-center border transition-all ${
                      tier === item.id
                        ? 'border-[#E5B97A] bg-[#C68B59]/25 text-white'
                        : 'border-white/10 bg-white/[0.03] text-stone-300 hover:bg-white/10'
                    }`}
                  >
                    <div className="font-serif font-bold text-xs">{item.label}</div>
                    <div className="text-[10px] text-[#E5B97A] font-mono">{item.price}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Flavor Swatches */}
            <div className="pt-3 border-t border-white/10">
              <span className="text-[10px] uppercase tracking-[0.18em] text-[#E5B97A] font-bold block mb-2">
                Sponge &amp; Core
              </span>
              <div className="flex flex-wrap gap-1.5">
                {Object.values(FLAVOR_PALETTES).map((item) => (
                  <button
                    key={item.name}
                    onClick={() => setFlavor(item.name)}
                    className={`px-2.5 py-1.5 rounded-full text-[11px] font-medium border flex items-center gap-1.5 transition-all ${
                      flavor === item.name
                        ? 'border-[#E5B97A] bg-[#C68B59]/25 text-white'
                        : 'border-white/10 bg-white/[0.03] text-stone-300 hover:bg-white/10'
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-white/40 shrink-0"
                      style={{ backgroundColor: item.topColor }}
                    />
                    <span>{item.name.split(' ').slice(0, 2).join(' ')}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Weight */}
            <div className="pt-3 border-t border-white/10">
              <span className="text-[10px] uppercase tracking-[0.18em] text-[#E5B97A] font-bold block mb-2">
                Portion Weight
              </span>
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  '500g (Serves 4-6)',
                  '1kg (Serves 8-10)',
                  '1.5kg (Serves 12-15)',
                  '2kg+ (Serves 18-20)',
                ].map((w) => (
                  <button
                    key={w}
                    onClick={() => setWeight(w)}
                    className={`py-1.5 rounded-xl text-[11px] font-bold border transition-all ${
                      weight === w
                        ? 'border-[#E5B97A] bg-[#C68B59]/25 text-[#E5B97A]'
                        : 'border-white/10 bg-white/[0.03] text-stone-300 hover:bg-white/10'
                    }`}
                  >
                    {w.split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>

            {/* 4. Frosting, Topper & Message */}
            <div className="pt-3 border-t border-white/10 space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={frosting}
                  onChange={(e) => setFrosting(e.target.value)}
                  className="w-full py-2 px-3 rounded-xl bg-black/45 border border-white/12 text-[11px] text-white focus:outline-none focus:border-[#E5B97A]"
                >
                  <option className="bg-[#18100C] text-white">Velvet Matte Ganache</option>
                  <option className="bg-[#18100C] text-white">Pearlescent Mirror Glaze</option>
                  <option className="bg-[#18100C] text-white">Whipped Rosette Swirl</option>
                  <option className="bg-[#18100C] text-white">Textured Gold Leaf Splatter</option>
                </select>
                <select
                  value={topper}
                  onChange={(e) => setTopper(e.target.value)}
                  className="w-full py-2 px-3 rounded-xl bg-black/45 border border-white/12 text-[11px] text-white focus:outline-none focus:border-[#E5B97A]"
                >
                  <option className="bg-[#18100C] text-white">Golden Acrylic &quot;Happy Birthday&quot;</option>
                  <option className="bg-[#18100C] text-white">Golden Acrylic &quot;Happy Anniversary&quot;</option>
                  <option className="bg-[#18100C] text-white">Custom Golden Name Plaque</option>
                  <option className="bg-[#18100C] text-white">Edible 24K Gold Leaf &amp; Fresh Blooms</option>
                  <option className="bg-[#18100C] text-white">Classic Candle &amp; Knife Only</option>
                </select>
              </div>

              <input
                type="text"
                maxLength={26}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Hand-piped message on cake..."
                className="w-full py-2 px-3.5 rounded-xl bg-black/45 border border-white/12 text-xs text-white focus:outline-none focus:border-[#E5B97A] placeholder:text-stone-500"
              />
            </div>

            {/* 5. Delivery Slot */}
            <div className="pt-3 border-t border-white/10">
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: 'express', title: '90-Min', sub: '+₹100' },
                  { id: 'evening', title: 'Evening', sub: 'Free' },
                  { id: 'midnight', title: 'Midnight', sub: '+₹150' },
                ].map((slot) => (
                  <button
                    key={slot.id}
                    onClick={() => setDeliverySlot(slot.id as 'express' | 'evening' | 'midnight')}
                    className={`py-1.5 px-2 rounded-xl border text-center transition-all flex items-center justify-center gap-1 ${
                      deliverySlot === slot.id
                        ? 'border-[#E5B97A] bg-[#C68B59]/25 text-white'
                        : 'border-white/10 bg-white/[0.03] text-stone-300 hover:bg-white/10'
                    }`}
                  >
                    {deliverySlot === slot.id && <Check className="w-3 h-3 text-[#E5B97A]" />}
                    <span className="text-[11px] font-semibold">{slot.title}</span>
                    <span className="text-[10px] text-[#E5B97A]">{slot.sub}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* 6. Price & Actions */}
            <div className="pt-4 border-t border-white/12 flex items-center justify-between gap-3">
              <div>
                <span className="text-[10px] uppercase tracking-wider text-stone-400 block">
                  Atelier Total
                </span>
                <span className="font-serif text-2xl font-bold text-white">
                  ₹{totalPrice}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3.5 py-2.5 rounded-full bg-emerald-600/90 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 transition-all active:scale-95"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </a>
                <button
                  onClick={handleOrder}
                  className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[#C68B59] to-[#E86C60] hover:opacity-95 text-white font-bold text-xs flex items-center gap-1.5 shadow-lg transition-all active:scale-95"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Bake &amp; Order</span>
                </button>
              </div>
            </div>

          </div>
        </div>
      </div>
    </section>
  );
};
