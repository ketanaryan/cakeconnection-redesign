import React, { useState, useEffect, useRef } from 'react';
import { X, Trash2, Plus, Minus, Send, Sparkles, ShieldCheck, MapPin, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { CartItem } from '../types';
import { VADODARA_ZONES } from '../data/mockData';
import { useDialogA11y } from '../hooks/useDialogA11y';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  selectedZoneName?: string;
  onSelectZoneName?: (zoneName: string) => void;
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onClearCart: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  selectedZoneName,
  onSelectZoneName,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  useDialogA11y(dialogRef, isOpen);
  const [localZone, setLocalZone] = useState(VADODARA_ZONES[0].name);
  const selectedZone = selectedZoneName ?? localZone;
  const setSelectedZone = (z: string) => {
    setLocalZone(z);
    onSelectZoneName?.(z);
  };
  const [deliverySlot, setDeliverySlot] = useState<'express' | 'evening' | 'midnight'>('express');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [orderConfirmed, setOrderConfirmed] = useState(false);
  const [orderRef, setOrderRef] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const deliveryFee = deliverySlot === 'midnight' ? 150 : deliverySlot === 'express' ? 100 : 50;
  const grandTotal = subtotal + (items.length > 0 ? deliveryFee : 0);

  const handleSimulateCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#E86C60', '#F6C5C0', '#D4A373', '#2E7D32'],
    });

    setOrderRef(`#CC-${Math.floor(100000 + Math.random() * 900000)}`);
    setOrderConfirmed(true);
  };

  const buildWhatsAppUrl = () => {
    let text = `🎉 *NEW CAKE CONNECTION ORDER* 🎉\n\n`;
    text += `👤 *Customer:* ${customerName || 'Celebration Customer'}\n`;
    text += `📞 *Phone:* ${customerPhone || 'Not provided'}\n`;
    text += `📍 *Delivery Locality:* ${selectedZone}, Vadodara\n`;
    text += `🏠 *Full Address:* ${deliveryAddress || 'To be shared'}\n`;
    text += `⏰ *Slot:* ${deliverySlot.toUpperCase()} DELIVERY\n\n`;
    text += `🎂 *ITEMS ORDERED:*\n`;

    items.forEach((item, index) => {
      text += `${index + 1}. *${item.name}* (${item.weight})\n`;
      text += `   Qty: ${item.quantity} × ₹${item.price} = ₹${item.quantity * item.price}\n`;
      if (item.message) {
        text += `   ✍️ Cake Message: "${item.message}"\n`;
      }
      if (item.customDetails) {
        text += `   ✨ Silhouette: ${item.customDetails.tier} | Topper: ${item.customDetails.topper}\n`;
      }
    });

    text += `\n💵 *Subtotal:* ₹${subtotal}\n`;
    text += `🚚 *Delivery Fee (${deliverySlot}):* ₹${deliveryFee}\n`;
    text += `💰 *TOTAL AMOUNT:* ₹${grandTotal}\n\n`;
    text += `Please confirm my order and send the live baking tracker / UPI payment link! 🙏`;

    return `https://wa.me/917203824012?text=${encodeURIComponent(text)}`;
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-stone-900/60 backdrop-blur-sm"
          />

          {/* Slide-over Drawer */}
          <div className="fixed inset-y-0 right-0 max-w-full flex pl-0 sm:pl-10">
            <motion.div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-label="Shopping cart"
              tabIndex={-1}
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="w-screen max-w-md bg-[#FFFFFF] border-l border-[#EFEAE4] text-[#2B2523] flex flex-col justify-between shadow-2xl relative"
            >
              {/* Header */}
              <div className="p-5 border-b border-[#EFEAE4] flex items-center justify-between bg-[#FDFBF7]">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#E86C60]" />
                  <h3 className="font-serif font-bold text-lg text-[#2B2523]">
                    Your Celebration Cart
                  </h3>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-[#FDF2F0] text-[#E86C60] font-bold">
                    {items.reduce((acc, i) => acc + i.quantity, 0)} Items
                  </span>
                </div>

                <button
                  onClick={onClose}
                  aria-label="Close Cart"
                  className="p-2 rounded-full hover:bg-stone-100 text-stone-500 hover:text-stone-900 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Order Confirmed Screen */}
              {orderConfirmed ? (
                <div className="p-8 flex flex-col items-center justify-center text-center flex-1">
                  <div className="w-16 h-16 rounded-full bg-[#EBF7EE] border border-[#C8E6C9] flex items-center justify-center text-[#2E7D32] mb-4 animate-bounce">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h4 className="text-2xl font-bold font-serif text-[#2B2523] mb-2">
                    Baking Queued Live!
                  </h4>
                  <p className="text-xs text-[#5E524D] mb-4 leading-relaxed">
                    Thank you, <span className="text-[#E86C60] font-bold">{customerName || 'Valued Guest'}</span>! Your 100% eggless celebration cake is queued for live baking at our Manjalpur bakery ovens.
                  </p>

                  <div className="p-4 rounded-2xl bg-[#FDFBF7] border border-[#EFEAE4] w-full text-left text-xs text-[#5E524D] mb-6 space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-stone-500">Order Ref:</span>
                      <span className="font-mono text-[#E86C60] font-bold">{orderRef}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-stone-500">Delivery Locality:</span>
                      <span className="text-[#2B2523] font-bold">{selectedZone}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-stone-500">Time Slot:</span>
                      <span className="text-emerald-700 font-bold">{deliverySlot.toUpperCase()}</span>
                    </div>
                    <div className="flex justify-between pt-1 border-t border-stone-200">
                      <span className="text-stone-500">Total:</span>
                      <span className="text-[#2B2523] font-bold font-serif text-sm">₹{grandTotal}</span>
                    </div>
                  </div>

                  <a
                    href={buildWhatsAppUrl()}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full py-3.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-md mb-3"
                  >
                    <Send className="w-4 h-4" />
                    <span>Send Order Details to WhatsApp</span>
                  </a>

                  <button
                    onClick={() => {
                      setOrderConfirmed(false);
                      onClearCart();
                      onClose();
                    }}
                    className="text-xs text-stone-500 hover:text-[#E86C60] underline"
                  >
                    Close & Continue Browsing
                  </button>
                </div>
              ) : (
                <>
                  {/* Cart Items List */}
                  <div className="flex-1 overflow-y-auto p-5 space-y-4">
                    {items.length === 0 ? (
                      <div className="text-center py-16 flex flex-col items-center">
                        <div className="w-16 h-16 rounded-full bg-[#FDF2F0] border border-[#F6C5C0] flex items-center justify-center text-[#E86C60] mb-4">
                          <Sparkles className="w-7 h-7 text-[#E86C60]" />
                        </div>
                        <h4 className="text-base font-bold font-serif text-[#2B2523] mb-1">Your cart is empty</h4>
                        <p className="text-xs text-[#5E524D] max-w-xs mb-6">
                          Explore our signature cakes or build your custom masterpiece in our 3D Studio.
                        </p>
                        <button
                          onClick={onClose}
                          className="px-6 py-2.5 rounded-full bg-[#E86C60] text-white font-bold text-xs uppercase tracking-wider"
                        >
                          Browse Cake Art Shop
                        </button>
                      </div>
                    ) : (
                      <>
                        {items.map((item) => (
                          <div
                            key={item.id}
                            className="p-3.5 rounded-2xl bg-[#FDFBF7] border border-[#EFEAE4] flex gap-3.5 items-start"
                          >
                            <img
                              src={item.image}
                              alt={item.name}
                              loading="lazy"
                              decoding="async"
                              width={64}
                              height={64}
                              className="w-16 h-16 rounded-xl object-cover bg-stone-100 shrink-0"
                            />

                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-1">
                                <h4 className="font-serif font-bold text-sm text-[#2B2523] truncate">
                                  {item.name}
                                </h4>
                                <button
                                  onClick={() => onRemoveItem(item.id)}
                                  className="text-stone-400 hover:text-rose-500 p-1 transition-colors"
                                  title="Remove item"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              <div className="text-[11px] text-[#E86C60] font-bold mt-0.5">
                                {item.weight}
                              </div>

                              {item.message && (
                                <div className="text-[10px] text-stone-500 italic mt-0.5 truncate">
                                  Piped: &ldquo;{item.message}&rdquo;
                                </div>
                              )}

                              <div className="flex items-center justify-between mt-2.5">
                                <div className="flex items-center gap-2 bg-white px-2 py-1 rounded-lg border border-stone-200">
                                  <button
                                    onClick={() => onUpdateQuantity(item.id, -1)}
                                    className="text-stone-500 hover:text-[#2B2523]"
                                  >
                                    <Minus className="w-3 h-3" />
                                  </button>
                                  <span className="text-xs font-bold text-[#2B2523] px-1">
                                    {item.quantity}
                                  </span>
                                  <button
                                    onClick={() => onUpdateQuantity(item.id, 1)}
                                    className="text-stone-500 hover:text-[#2B2523]"
                                  >
                                    <Plus className="w-3 h-3" />
                                  </button>
                                </div>

                                <div className="text-sm font-bold font-serif text-[#2B2523]">
                                  ₹{item.price * item.quantity}
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}

                        {/* Complimentary Celebration Add-ons Box */}
                        <div className="p-3.5 rounded-2xl bg-[#EBF7EE] border border-[#C8E6C9] text-xs text-[#2E7D32] flex items-center gap-2.5">
                          <ShieldCheck className="w-5 h-5 text-[#2E7D32] shrink-0" />
                          <div>
                            <span className="font-bold block">Free Celebration Kit Included</span>
                            <span className="text-[11px] text-stone-600">
                              Stainless cake knife, metallic sparkler candles & matchbox included free.
                            </span>
                          </div>
                        </div>

                        {/* Vadodara Delivery Neighborhood & Slot Form */}
                        <div className="pt-2 space-y-3">
                          <label className="text-[11px] uppercase tracking-wider text-[#E86C60] font-bold block">
                            Vadodara Delivery Location
                          </label>

                          <div className="relative">
                            <select
                              value={selectedZone}
                              onChange={(e) => setSelectedZone(e.target.value)}
                              className="w-full py-2.5 px-3 pl-8 rounded-xl bg-[#FDFBF7] border border-[#EFEAE4] text-xs text-[#2B2523] focus:outline-none focus:border-[#E86C60]"
                            >
                              {VADODARA_ZONES.map((zone) => (
                                <option key={zone.name} value={zone.name}>
                                  {zone.name} ({zone.etaMinutes}m ETA)
                                </option>
                              ))}
                            </select>
                            <MapPin className="w-3.5 h-3.5 text-[#E86C60] absolute left-2.5 top-1/2 -translate-y-1/2" />
                          </div>

                          {/* Delivery Slots */}
                          <div className="grid grid-cols-3 gap-2">
                            {[
                              { id: 'express', label: 'Express (90m)', fee: '₹100' },
                              { id: 'evening', label: 'Evening', fee: '₹50' },
                              { id: 'midnight', label: 'Midnight', fee: '₹150' },
                            ].map((slot) => (
                              <button
                                key={slot.id}
                                type="button"
                                onClick={() => setDeliverySlot(slot.id as 'express' | 'evening' | 'midnight')}
                                className={`p-2 rounded-xl border text-center transition-all ${
                                  deliverySlot === slot.id
                                    ? 'border-[#E86C60] bg-[#FDF2F0] text-[#E86C60] font-bold'
                                    : 'border-[#EFEAE4] bg-[#FDFBF7] text-[#5E524D] hover:bg-white'
                                }`}
                              >
                                <div className="text-[11px]">{slot.label}</div>
                                <div className="text-[9px] text-stone-400">{slot.fee}</div>
                              </button>
                            ))}
                          </div>

                          {/* Customer Details Inputs */}
                          <div className="space-y-2 pt-1">
                            <input
                              type="text"
                              value={customerName}
                              onChange={(e) => setCustomerName(e.target.value)}
                              placeholder="Your Name"
                              className="w-full py-2 px-3 rounded-xl bg-[#FDFBF7] border border-[#EFEAE4] text-xs text-[#2B2523] placeholder:text-stone-400 focus:outline-none focus:border-[#E86C60]"
                            />
                            <input
                              type="tel"
                              value={customerPhone}
                              onChange={(e) => setCustomerPhone(e.target.value)}
                              placeholder="Phone / WhatsApp Number"
                              className="w-full py-2 px-3 rounded-xl bg-[#FDFBF7] border border-[#EFEAE4] text-xs text-[#2B2523] placeholder:text-stone-400 focus:outline-none focus:border-[#E86C60]"
                            />
                            <textarea
                              rows={2}
                              value={deliveryAddress}
                              onChange={(e) => setDeliveryAddress(e.target.value)}
                              placeholder="Delivery Address / Flat / Landmark in Vadodara"
                              className="w-full py-2 px-3 rounded-xl bg-[#FDFBF7] border border-[#EFEAE4] text-xs text-[#2B2523] placeholder:text-stone-400 focus:outline-none focus:border-[#E86C60] resize-none"
                            />
                          </div>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Drawer Footer with Totals and Action Buttons */}
                  {items.length > 0 && (
                    <div className="p-5 border-t border-[#EFEAE4] bg-[#FDFBF7] space-y-3">
                      <div className="space-y-1.5 text-xs text-[#5E524D]">
                        <div className="flex justify-between">
                          <span>Subtotal</span>
                          <span className="text-[#2B2523] font-bold">₹{subtotal}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Delivery Fee ({deliverySlot})</span>
                          <span className="text-[#2B2523] font-bold">₹{deliveryFee}</span>
                        </div>
                        <div className="flex justify-between pt-2 border-t border-[#E8DCD5] text-sm font-bold text-[#2B2523]">
                          <span>Total Amount</span>
                          <span className="font-serif text-[#E86C60] text-xl">₹{grandTotal}</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <a
                          href={buildWhatsAppUrl()}
                          target="_blank"
                          rel="noreferrer"
                          className="py-3 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all shadow-sm active:scale-95 text-center"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>WhatsApp</span>
                        </a>

                        <button
                          onClick={handleSimulateCheckout}
                          className="py-3 rounded-full bg-[#E86C60] hover:bg-[#D65549] text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all shadow-md active:scale-95"
                        >
                          <span>Confirm Order</span>
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
};
