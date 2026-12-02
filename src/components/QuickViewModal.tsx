import React, { useState, useEffect, useRef } from 'react';
import { X, Star, Clock, ShieldCheck, ShoppingBag, Sparkles, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { CakeProduct } from '../types';
import { useDialogA11y } from '../hooks/useDialogA11y';

interface QuickViewModalProps {
  cake: CakeProduct | null;
  onClose: () => void;
  onAddToCart: (cake: CakeProduct, weight: string, message?: string) => void;
}

export const QuickViewModal: React.FC<QuickViewModalProps> = ({
  cake,
  onClose,
  onAddToCart,
}) => {
  const [selectedWeight, setSelectedWeight] = useState(cake?.weights[0].weight ?? '');
  const [customMessage, setCustomMessage] = useState('');
  const [added, setAdded] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  useDialogA11y(dialogRef, !!cake);

  useEffect(() => {
    if (cake) {
      setSelectedWeight(cake.weights[0].weight);
      setCustomMessage('');
      setAdded(false);
    }
  }, [cake]);

  useEffect(() => {
    if (!cake) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [cake, onClose]);

  if (!cake) return null;

  const isFlower = cake.category === 'flowers';
  const weightObj = cake.weights.find((w) => w.weight === selectedWeight) || cake.weights[0];
  const calculatedPrice = Math.round(cake.basePrice * weightObj.priceMultiplier);

  const handleAdd = () => {
    onAddToCart(cake, selectedWeight, customMessage);
    setAdded(true);
    setTimeout(() => {
      setAdded(false);
      onClose();
    }, 600);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-stone-900/60 backdrop-blur-sm"
        />

        {/* Modal Window */}
        <motion.div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={`${cake.name} quick view`}
          tabIndex={-1}
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          className="relative w-full max-w-3xl rounded-3xl bg-[#FFFFFF] border border-[#EFEAE4] shadow-2xl overflow-hidden z-10 my-8 text-[#2B2523]"
        >
          {/* Close Button */}
          <button
            onClick={onClose}
            aria-label="Close quick view"
            className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-white/90 border border-stone-200 text-stone-600 hover:text-[#E86C60] flex items-center justify-center transition-colors shadow-sm"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="grid grid-cols-1 md:grid-cols-2">
            {/* Left Image View */}
            <div className="relative aspect-square md:aspect-auto md:h-full bg-stone-100">
              <img
                src={cake.image}
                alt={cake.name}
                className="w-full h-full object-cover"
              />

              <div className="absolute top-4 left-4 flex flex-col gap-1.5">
                <span className="px-3 py-1 rounded-full bg-white/95 text-[#2E7D32] border border-emerald-300 text-[11px] font-bold shadow-sm flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#2E7D32]" />
                  {isFlower ? 'Fresh Cut Botanicals' : '100% Pure Eggless'}
                </span>
                <span className="px-3 py-1 rounded-full bg-white/95 text-stone-800 border border-stone-200 text-[11px] font-medium shadow-sm flex items-center gap-1">
                  <Clock className="w-3 h-3 text-[#E86C60]" />
                  {cake.prepTime}
                </span>
              </div>
            </div>

            {/* Right Details */}
            <div className="p-6 md:p-8 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-1.5 text-amber-500 text-xs font-bold mb-1">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <span>{cake.rating} Rating</span>
                  <span className="text-stone-400 font-normal">({cake.reviewsCount} reviews)</span>
                </div>

                <h3 className="font-serif text-2xl font-bold text-[#2B2523] mb-1">
                  {cake.name}
                </h3>
                <p className="text-xs text-[#E86C60] font-semibold mb-3">
                  {cake.tagline}
                </p>

                <p className="text-xs text-[#5E524D] leading-relaxed mb-5">
                  {cake.description}
                </p>

                {/* Flavor Notes */}
                <div className="mb-4">
                  <div className="text-[10px] uppercase tracking-wider text-stone-400 font-bold mb-1.5">
                    {isFlower ? 'Floral Notes' : 'Flavor Profile'}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {cake.flavors.map((fl) => (
                      <span
                        key={fl}
                        className="px-2.5 py-1 rounded-lg bg-[#FDFBF7] border border-[#EFEAE4] text-[11px] text-[#5E524D] font-medium"
                      >
                        {fl}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Weight Selector */}
                <div className="mb-5">
                  <div className="text-[10px] uppercase tracking-wider text-stone-400 font-bold mb-1.5">
                    {isFlower ? 'Arrangement Size' : 'Portion Weight'}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {cake.weights.map((w) => (
                      <button
                        key={w.weight}
                        onClick={() => setSelectedWeight(w.weight)}
                        className={`p-2 rounded-xl text-xs font-medium border text-left transition-all ${
                          selectedWeight === w.weight
                            ? 'border-[#E86C60] bg-[#FDF2F0] text-[#E86C60] font-bold'
                            : 'border-[#EFEAE4] bg-[#FDFBF7] text-[#5E524D] hover:bg-white'
                        }`}
                      >
                        <div>{w.weight.split('(')[0].trim()}</div>
                        <div className="text-[10px] text-stone-400">{w.weight.split('(')[1]?.replace(')', '')}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Message On Cake Input */}
                <div className="mb-6">
                  <label className="text-[10px] uppercase tracking-wider text-stone-400 font-bold block mb-1.5">
                    {isFlower ? 'Gift Card Message (Complimentary)' : 'Piped Message On Cake (Complimentary)'}
                  </label>
                  <input
                    type="text"
                    maxLength={30}
                    value={customMessage}
                    onChange={(e) => setCustomMessage(e.target.value)}
                    placeholder="e.g. Happy Birthday Sahil"
                    className="w-full py-2 px-3.5 rounded-xl bg-[#FDFBF7] border border-[#EFEAE4] text-xs text-[#2B2523] focus:outline-none focus:border-[#E86C60] placeholder:text-stone-400"
                  />
                </div>
              </div>

              {/* Modal Footer with Price & Add to Cart */}
              <div className="pt-4 border-t border-[#EFEAE4] flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-stone-400 uppercase tracking-wider block">Price</span>
                  <span className="font-serif text-2xl font-bold text-[#2B2523]">₹{calculatedPrice}</span>
                </div>

                <button
                  onClick={handleAdd}
                  disabled={added}
                  className={`px-6 py-3 rounded-full font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all shadow-md active:scale-95 ${
                    added
                      ? 'bg-emerald-600 text-white'
                      : 'bg-[#E86C60] hover:bg-[#D65549] text-white'
                  }`}
                >
                  {added ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Added!</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4" />
                      <span>Add To Cart</span>
                    </>
                  )}
                </button>
              </div>

            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
