import React, { useEffect, useRef, useState } from 'react';
import { Sparkles, ShoppingBag, Droplets, RotateCcw, Check } from 'lucide-react';
import { CakeProduct } from '../types';
import { createCupcakeStage, CupcakeFlavor, CupcakeStage } from './cupcakeStage';

interface CupcakeAtelierShowcaseProps {
  onAddToCart: (cake: CakeProduct, weight: string, message?: string) => void;
}

type GlazeKey = 'caramel' | 'cocoa' | 'berry' | 'lilac';

interface GlazeOption extends CupcakeFlavor {
  id: GlazeKey;
  label: string;
  subtitle: string;
}

const GLAZE_OPTIONS: GlazeOption[] = [
  {
    id: 'caramel',
    label: 'Salted Caramel',
    subtitle: 'Slow-cooked amber butter caramel',
    frosting: '#F3DFC0',
    glaze: '#A85A12',
    sponge: '#B9773A',
    liner: '#C9894A',
  },
  {
    id: 'cocoa',
    label: 'Belgian 54% Cocoa',
    subtitle: 'Silken Callebaut dark ganache',
    frosting: '#9A6244',
    glaze: '#2A1006',
    sponge: '#4A2311',
    liner: '#6B3A22',
  },
  {
    id: 'berry',
    label: 'Wild Berry Ruby',
    subtitle: 'Mahabaleshwar strawberry reduction',
    frosting: '#F4B9BF',
    glaze: '#9E1431',
    sponge: '#C98A55',
    liner: '#D85A6F',
  },
  {
    id: 'lilac',
    label: 'Lilac Vanilla Taro',
    subtitle: 'Madagascar bean & whipped taro',
    frosting: '#D3C0EA',
    glaze: '#5B3590',
    sponge: '#C49A6C',
    liner: '#9B82BC',
  },
];

const BOX_SIZES = [
  { id: 'box-4', label: 'Box of 4', count: 4, price: 420 },
  { id: 'box-6', label: 'Box of 6', count: 6, price: 620 },
  { id: 'box-12', label: 'Party 12', count: 12, price: 1180 },
] as const;

const STEP_LABEL = 'flex items-center gap-2 text-sm font-bold text-[#F7ECDD] mb-3';
const STEP_NUMBER =
  'w-6 h-6 rounded-full bg-[#D9A066] text-[#1B0B04] text-xs font-bold flex items-center justify-center';
const STAGE_BUTTON =
  'px-4 py-2.5 rounded-full font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer active:scale-95';

export const CupcakeAtelierShowcase: React.FC<CupcakeAtelierShowcaseProps> = ({
  onAddToCart,
}) => {
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<CupcakeStage | null>(null);

  const [selectedGlaze, setSelectedGlaze] = useState<GlazeKey>('caramel');
  const [selectedBox, setSelectedBox] = useState<(typeof BOX_SIZES)[number]>(BOX_SIZES[1]);
  const [boxNote, setBoxNote] = useState('');
  const [toppingCount, setToppingCount] = useState(0);
  const [stageFailed, setStageFailed] = useState(false);

  const activeGlaze = GLAZE_OPTIONS.find((g) => g.id === selectedGlaze) || GLAZE_OPTIONS[0];

  useEffect(() => {
    if (!canvasHostRef.current) return;
    try {
      stageRef.current = createCupcakeStage(canvasHostRef.current, GLAZE_OPTIONS[0], setToppingCount);
    } catch {
      // No WebGL: the ordering form still works without the preview.
      setStageFailed(true);
    }
    return () => {
      stageRef.current?.dispose();
      stageRef.current = null;
    };
  }, []);

  useEffect(() => {
    stageRef.current?.setFlavor(activeGlaze);
  }, [activeGlaze]);

  const chooseFlavor = (id: GlazeKey) => {
    if (id === selectedGlaze) return;
    setSelectedGlaze(id);
    stageRef.current?.pour();
  };

  const handleOrderBox = () => {
    const unitProduct: CakeProduct = {
      id: `cupcake-atelier-${selectedGlaze}-${selectedBox.id}`,
      name: `Frost & Pour Cupcake Box (${activeGlaze.label})`,
      category: 'cupcakes',
      tagline: `Hand-piped buttercream with ${activeGlaze.label} core & luxury bakery toppings`,
      description: `100% eggless artisan Belgian sponge cupcakes topped with swirled cream frosting, ${activeGlaze.label.toLowerCase()} pour core, truffles, and meringue jewels.`,
      basePrice: selectedBox.price,
      originalPrice: Math.round(selectedBox.price * 1.18),
      rating: 4.96,
      reviewsCount: 164,
      image: 'https://images.unsplash.com/photo-1576618148400-f54bed99fcfd?auto=format&fit=crop&w=900&q=80',
      prepTime: 'Piped Fresh (35m)',
      flavors: [activeGlaze.label, 'Belgian Truffles', 'Madagascar Buttercream'],
      allergens: ['Dairy', 'Gluten', '100% Eggless'],
      weights: [{ weight: `${selectedBox.label} · ${activeGlaze.label}`, priceMultiplier: 1 }],
    };
    onAddToCart(unitProduct, `${selectedBox.label} · ${activeGlaze.label}`, boxNote.trim() || undefined);
    setBoxNote('');
  };

  return (
    <section
      id="cupcake-atelier"
      className="relative bg-[#1B0B04] text-[#F2E6D5] py-16 md:py-24 overflow-hidden border-y border-[#3B1E10] scroll-mt-16"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8 relative z-10">
        <div className="text-center max-w-2xl mx-auto mb-10 md:mb-12">
          <span className="font-script text-3xl text-[#D9A066] block mb-1">The Cupcake Bar</span>
          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-[#F7ECDD] tracking-tight">
            Build Your Cupcake Box
          </h2>
          <p className="text-sm text-[#D7C6B6] leading-relaxed mt-3">
            Pick a flavour and watch it come together, choose how many you need, and add it to your cart.
            Every cupcake is 100% eggless and hand-piped to order.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Live preview */}
          <div className="lg:col-span-7 flex flex-col rounded-3xl border border-[#D9A066]/25 bg-[radial-gradient(circle_at_50%_42%,#5A3420_0%,#2A140A_45%,#150803_100%)] shadow-[0_30px_80px_rgba(0,0,0,0.5)] overflow-hidden">
            <div className="flex items-center justify-between gap-3 px-5 pt-5">
              <span className="px-3 py-1.5 rounded-full bg-black/30 border border-[#D9A066]/30 text-xs font-semibold text-[#F7ECDD]">
                Your cupcake · {activeGlaze.label}
              </span>
              <span className="text-[11px] text-[#D7C6B6]" aria-live="polite">
                {toppingCount > 0 ? `${toppingCount} toppings added` : 'Preview'}
              </span>
            </div>

            <div className="relative flex-1 min-h-[360px] sm:min-h-[460px]">
              <div
                ref={canvasHostRef}
                role="img"
                aria-label={`3D preview of a ${activeGlaze.label} cupcake`}
                className="absolute inset-0 cursor-grab active:cursor-grabbing"
              />
              {stageFailed && (
                <p className="absolute inset-0 flex items-center justify-center px-8 text-center text-sm text-[#D7C6B6]">
                  3D preview is not available on this device. You can still order your box.
                </p>
              )}
            </div>

            {!stageFailed && (
              <div className="px-5 pb-5 flex flex-col items-center gap-3">
                <span className="text-[11px] text-[#B9A493]">Drag to spin · Tap to pour again</span>
                <div className="flex flex-wrap justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => stageRef.current?.pour()}
                    className={`${STAGE_BUTTON} bg-[#D9A066] hover:bg-[#E5B079] text-[#1B0B04]`}
                  >
                    <Droplets className="w-3.5 h-3.5" />
                    <span>Pour Glaze</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => stageRef.current?.addToppings()}
                    className={`${STAGE_BUTTON} bg-white/10 hover:bg-white/15 border border-[#D9A066]/35 text-[#F7ECDD]`}
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#D9A066]" />
                    <span>Add Sprinkles</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => stageRef.current?.reset()}
                    className={`${STAGE_BUTTON} text-[#D9A066] hover:bg-white/5`}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Order builder */}
          <div className="lg:col-span-5 flex flex-col gap-6 rounded-3xl bg-[#231006] border border-[#D9A066]/20 p-5 sm:p-7">
            <fieldset>
              <legend className={STEP_LABEL}>
                <span className={STEP_NUMBER}>1</span> Pick your flavour
              </legend>
              <div className="flex flex-col gap-2">
                {GLAZE_OPTIONS.map((opt) => {
                  const active = selectedGlaze === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => chooseFlavor(opt.id)}
                      className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
                        active
                          ? 'bg-[#3A1D0E] border-[#D9A066]'
                          : 'bg-[#1B0B04] border-[#D9A066]/15 hover:border-[#D9A066]/50'
                      }`}
                    >
                      <span
                        className="w-8 h-8 rounded-full shrink-0 border-2 border-white/25"
                        style={{ background: `linear-gradient(135deg, ${opt.frosting} 50%, ${opt.glaze} 50%)` }}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-bold text-[#F7ECDD]">{opt.label}</span>
                        <span className="block text-xs text-[#B9A493]">{opt.subtitle}</span>
                      </span>
                      {active && <Check className="w-4 h-4 text-[#D9A066] shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <fieldset>
              <legend className={STEP_LABEL}>
                <span className={STEP_NUMBER}>2</span> Choose box size
              </legend>
              <div className="grid grid-cols-3 gap-2">
                {BOX_SIZES.map((sz) => {
                  const active = selectedBox.id === sz.id;
                  return (
                    <button
                      key={sz.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedBox(sz)}
                      className={`py-3 px-2 rounded-2xl border text-center transition-all cursor-pointer ${
                        active
                          ? 'bg-[#D9A066] text-[#1B0B04] border-[#D9A066]'
                          : 'bg-[#1B0B04] text-[#F7ECDD] border-[#D9A066]/15 hover:border-[#D9A066]/50'
                      }`}
                    >
                      <span className="block text-xs font-bold">{sz.label}</span>
                      <span className="block font-serif text-lg font-bold">₹{sz.price}</span>
                      <span className="block text-[10px] opacity-75">₹{Math.round(sz.price / sz.count)} each</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div>
              <label htmlFor="cupcake-note" className={STEP_LABEL}>
                <span className={STEP_NUMBER}>3</span> Add a message
                <span className="text-xs font-normal text-[#B9A493]">(optional)</span>
              </label>
              <input
                id="cupcake-note"
                type="text"
                maxLength={60}
                value={boxNote}
                onChange={(e) => setBoxNote(e.target.value)}
                placeholder="e.g. Happy Birthday Ananya!"
                className="w-full px-4 py-3 rounded-xl bg-[#1B0B04] border border-[#D9A066]/25 text-sm text-[#F7ECDD] placeholder:text-[#8E7766] focus:outline-none focus:border-[#D9A066]"
              />
            </div>

            <button
              type="button"
              onClick={handleOrderBox}
              className="mt-auto w-full py-4 px-6 rounded-full bg-[#D9A066] hover:bg-[#E7B179] text-[#1B0B04] font-bold text-xs uppercase tracking-widest transition-all shadow-xl flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>
                Add {selectedBox.label} to Cart · ₹{selectedBox.price}
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
