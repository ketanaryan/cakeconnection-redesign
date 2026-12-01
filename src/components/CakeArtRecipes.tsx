import React, { useState, useEffect } from 'react';
import { Clock, User, ArrowRight, X, BookOpen } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { RECIPE_ARTICLES } from '../data/mockData';
import { RecipeArticle } from '../types';

const ARTICLE_DETAILS: Record<string, string[]> = {
  'rec-1': [
    'Achieving a feather-light, cloud-soft sponge without eggs starts with balancing acidity and fat emulsion. In our Manjalpur atelier, we whisk warm cultured buttermilk with organic apple pectin so cocoa solids bloom evenly without drying out the crumb.',
    'Resting the batter for 12 minutes before baking allows flour proteins to hydrate gently, giving our Belgian Truffle Noir its signature velvet bounce even after cold-van chilling.',
  ],
  'rec-2': [
    'Artificial saffron essence leaves a sharp, metallic aftertaste. Instead, we cold-steep Grade-A Kashmiri Mongra saffron threads in whole buffalo milk for 12 hours at 4°C before folding it into whipped cream.',
    'Hand-rolled soft chenna discs are simmered in light cardamom syrup so every slice of our Royal Rasmalai cake melts cleanly without feeling heavy.',
  ],
  'rec-3': [
    'Vadodara summers regularly cross 42°C, which can melt standard buttercream within 10 minutes on a scooter. Every Cake Connection delivery van carries dedicated eutectic chill-plates maintained between 4°C and 6°C.',
    'Once delivered, we recommend placing your cake in the refrigerator for 15 minutes before slicing for clean knife edges and maximum flavor release.',
  ],
};

export const CakeArtRecipes: React.FC = () => {
  const [activeArticle, setActiveArticle] = useState<RecipeArticle | null>(null);

  useEffect(() => {
    if (!activeArticle) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveArticle(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeArticle]);

  return (
    <section id="recipes" className="py-20 md:py-24 bg-[#FDFBF7] border-b border-[#EFEAE4]">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        {/* Section Header */}
        <div className="text-center max-w-xl mx-auto mb-14">
          <span className="font-script text-2xl text-[#E86C60] block mb-1">
            From The Master Pâtissier
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#2B2523] tracking-tight">
            Our Baking Journal & Secrets
          </h2>
          <p className="text-xs sm:text-sm text-[#5E524D] mt-2">
            Techniques, ingredients, and stories behind our 100% pure eggless confectionery.
          </p>
          <div className="w-16 h-0.5 bg-[#E86C60] mx-auto mt-3" />
        </div>

        {/* 3 Articles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {RECIPE_ARTICLES.map((art) => (
            <article
              key={art.id}
              onClick={() => setActiveArticle(art)}
              className="cakeart-card flex flex-col justify-between overflow-hidden group bg-white cursor-pointer"
            >
              <div>
                <div className="relative aspect-[16/10] overflow-hidden bg-stone-100">
                  <img
                    src={art.image}
                    alt={art.title}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                  />
                  <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#E86C60] text-white text-[10px] font-bold shadow">
                    {art.category}
                  </span>
                </div>

                <div className="p-6">
                  <div className="flex items-center gap-3 text-[11px] text-[#5E524D] mb-2.5">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#E86C60]" />
                      {art.readTime}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <User className="w-3.5 h-3.5 text-stone-400" />
                      {art.author}
                    </span>
                  </div>

                  <h3 className="font-serif text-lg font-bold text-[#2B2523] group-hover:text-[#E86C60] transition-colors leading-snug mb-3">
                    {art.title}
                  </h3>

                  <p className="text-xs text-[#5E524D] leading-relaxed line-clamp-3">
                    {art.summary}
                  </p>
                </div>
              </div>

              <div className="px-6 pb-5 pt-3 border-t border-[#EFEAE4]">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveArticle(art);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#E86C60] hover:text-[#D65549] transition-colors cursor-pointer"
                >
                  <span>Read Article</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Article Reader Modal */}
      <AnimatePresence>
        {activeArticle && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveArticle(null)}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-xl rounded-3xl bg-[#FDFBF7] border border-[#EFEAE4] shadow-2xl overflow-hidden text-[#2B2523]"
            >
              <div className="relative h-52 sm:h-60 overflow-hidden bg-stone-200">
                <img
                  src={activeArticle.image}
                  alt={activeArticle.title}
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setActiveArticle(null)}
                  aria-label="Close article"
                  className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-white/95 text-[#2B2523] hover:text-[#E86C60] flex items-center justify-center shadow-md cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
                <span className="absolute bottom-3.5 left-4 px-3 py-1 rounded-full bg-[#E86C60] text-white text-[10px] font-bold shadow">
                  {activeArticle.category}
                </span>
              </div>

              <div className="p-6 sm:p-8">
                <div className="flex flex-wrap items-center gap-3 text-xs text-[#6B5B53] mb-2">
                  <span className="inline-flex items-center gap-1">
                    <BookOpen className="w-3.5 h-3.5 text-[#E86C60]" />
                    {activeArticle.readTime}
                  </span>
                  <span>•</span>
                  <span>{activeArticle.date}</span>
                  <span>•</span>
                  <span className="font-semibold text-[#2B2523]">{activeArticle.author}</span>
                </div>

                <h3 className="font-serif text-2xl font-bold text-[#2B2523] leading-snug mb-4">
                  {activeArticle.title}
                </h3>

                <div className="space-y-3 text-sm text-[#5E524D] leading-relaxed mb-6">
                  <p>{activeArticle.summary}</p>
                  {(ARTICLE_DETAILS[activeArticle.id] || []).map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-[#EFEAE4]">
                  <a
                    href="#shop"
                    onClick={() => setActiveArticle(null)}
                    className="px-5 py-2.5 rounded-full bg-[#E86C60] hover:bg-[#D65549] text-white text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 shadow-sm"
                  >
                    <span>Explore Our Cakes</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={() => setActiveArticle(null)}
                    className="text-xs font-semibold text-[#6B5B53] hover:text-[#2B2523] cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
