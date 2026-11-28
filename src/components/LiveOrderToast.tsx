import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, Sparkles, X } from 'lucide-react';

const RECENT_ORDERS = [
  { customer: 'Rhea Patel', locality: 'Alkapuri', cake: 'Belgian Truffle Noir (1kg)', time: '2m ago' },
  { customer: 'Dr. Harshil Shah', locality: 'Gotri Road', cake: 'Royal Rasmalai Royale (1.5kg)', time: '5m ago' },
  { customer: 'Sneha & Amit', locality: 'Manjalpur', cake: 'Grand Floral Double Tier', time: '9m ago' },
  { customer: 'Kavita Dave', locality: 'Fatehgunj', cake: 'Wild Blueberry Cheesecake', time: '14m ago' },
  { customer: 'Rohan Sharma', locality: 'Vasna Road', cake: 'Midnight Surprise Hamper', time: '18m ago' },
];

export const LiveOrderToast: React.FC = () => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (dismissed) return;

    // Show first toast after 4s
    const initialTimer = setTimeout(() => {
      setVisible(true);
    }, 4000);

    // Rotate every 10s
    const interval = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setCurrentIdx((prev) => (prev + 1) % RECENT_ORDERS.length);
        setVisible(true);
      }, 800);
    }, 11000);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, [dismissed]);

  if (dismissed) return null;
  const order = RECENT_ORDERS[currentIdx];

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          transition={{ type: 'spring', damping: 20, stiffness: 200 }}
          className="fixed bottom-5 left-4 right-4 sm:right-auto sm:left-6 z-40 sm:max-w-sm bg-white/95 backdrop-blur-md border border-[#EFEAE4] rounded-2xl p-3.5 shadow-[0_12px_30px_rgba(43,37,35,0.12)] flex items-center gap-3 text-xs text-[#2B2523]"
        >
          <div className="w-9 h-9 rounded-full bg-[#EBF7EE] text-[#2E7D32] flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>

          <div className="flex-1 min-w-0 pr-1">
            <div className="flex items-center justify-between gap-1">
              <span className="font-bold text-[#2B2523] truncate">
                {order.customer} in {order.locality}
              </span>
              <span className="text-[10px] text-stone-400 font-mono shrink-0">
                {order.time}
              </span>
            </div>
            <p className="text-[11px] text-[#E86C60] font-medium truncate mt-0.5">
              Ordered {order.cake}
            </p>
          </div>

          <button
            onClick={() => setDismissed(true)}
            className="text-stone-400 hover:text-stone-700 p-1 rounded-full transition-colors"
            title="Dismiss notification"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
