import React, { useState, useEffect } from 'react';
import { Heart, X, ArrowRight, Sparkles } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { INSTAGRAM_PHOTOS } from '../data/mockData';

const IG_CAPTIONS: Record<string, string> = {
  'ig-1': 'Fresh berries & hand-piped French vanilla buttercream leaving our Manjalpur kitchen for Alkapuri.',
  'ig-2': '54% Callebaut dark truffle mirror glaze catching the studio lights before midnight dispatch.',
  'ig-3': 'Morning batch of assorted 100% eggless celebration cupcakes — baked live upon order.',
  'ig-4': 'Slow-baked New York cheesecake topped with warm Belgian dark chocolate ganache.',
  'ig-5': 'Signature Crimson Red Velvet with tangy Philadelphia cream cheese whip.',
  'ig-6': 'Toasted Piedmont hazelnuts & Nutella praline crunch — Vadodara’s all-time favorite.',
};

export const CakeArtInstagram: React.FC = () => {
  const [selectedPost, setSelectedPost] = useState<(typeof INSTAGRAM_PHOTOS)[number] | null>(null);

  useEffect(() => {
    if (!selectedPost) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedPost(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedPost]);

  return (
    <section className="py-16 bg-[#FFFFFF] border-b border-[#EFEAE4]">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 mb-8 text-center">
        <span className="font-script text-2xl text-[#E86C60] block mb-1">Sweet Moments</span>
        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#2B2523] flex items-center justify-center gap-2">
          <svg className="w-6 h-6 text-[#E86C60]" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
          </svg>
          <span>Follow Us @CakeConnection</span>
        </h2>
        <p className="text-xs text-[#5E524D] mt-1">
          Tag #CakeArtVadodara to be featured on our official celebration story.
        </p>
      </div>

      {/* 6-Photo Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 px-3 sm:px-6 max-w-7xl mx-auto">
        {INSTAGRAM_PHOTOS.map((photo) => (
          <button
            key={photo.id}
            type="button"
            onClick={() => setSelectedPost(photo)}
            className="relative aspect-square overflow-hidden rounded-xl group cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#E86C60]"
          >
            <img
              src={photo.image}
              alt="Cake Art Gallery Moment"
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ease-out"
            />
            <div className="absolute inset-0 bg-[#2B2523]/65 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white">
              <Heart className="w-5 h-5 fill-[#E86C60] text-[#E86C60] mb-1" />
              <span className="text-xs font-bold font-mono">{photo.likes} Likes</span>
            </div>
          </button>
        ))}
      </div>

      {/* Interactive Gallery Preview Modal */}
      <AnimatePresence>
        {selectedPost && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedPost(null)}
            className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md rounded-3xl bg-[#FDFBF7] border border-[#EFEAE4] shadow-2xl overflow-hidden text-[#2B2523]"
            >
              <div className="relative aspect-square bg-stone-200">
                <img
                  src={selectedPost.image}
                  alt="Cake Connection Creation"
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setSelectedPost(null)}
                  aria-label="Close preview"
                  className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-white/95 text-[#2B2523] hover:text-[#E86C60] flex items-center justify-center shadow-md cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-[#E86C60] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    @CakeConnection • Vadodara
                  </span>
                  <span className="text-xs font-mono font-bold text-[#2B2523] flex items-center gap-1">
                    <Heart className="w-3.5 h-3.5 fill-[#E86C60] text-[#E86C60]" />
                    {selectedPost.likes}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#5E524D] leading-relaxed mb-5">
                  {IG_CAPTIONS[selectedPost.id] || 'Handcrafted 100% eggless cake art baked fresh in Vadodara.'}
                </p>
                <a
                  href="#shop"
                  onClick={() => setSelectedPost(null)}
                  className="w-full py-3 rounded-full bg-[#E86C60] hover:bg-[#D65549] text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm"
                >
                  <span>Order Similar Creation</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
