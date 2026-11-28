import React from 'react';
import { Clock, User, ArrowRight } from 'lucide-react';
import { RECIPE_ARTICLES } from '../data/mockData';

export const CakeArtRecipes: React.FC = () => {
  return (
    <section id="recipes" className="py-20 md:py-28 bg-[#FDFBF7] border-b border-[#EFEAE4]">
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
              className="cakeart-card flex flex-col justify-between overflow-hidden group bg-white"
            >
              <div>
                {/* Article Image */}
                <div className="relative aspect-[16/10] overflow-hidden bg-stone-100">
                  <img
                    src={art.image}
                    alt={art.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                  />
                  <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#E86C60] text-white text-[10px] font-bold shadow">
                    {art.category}
                  </span>
                </div>

                {/* Article Meta & Content */}
                <div className="p-6">
                  <div className="flex items-center gap-4 text-[11px] text-[#5E524D] mb-2.5">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#E86C60]" />
                      {art.date}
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

              {/* Bottom Read More Link */}
              <div className="p-6 pt-3 border-t border-[#EFEAE4]">
                <a
                  href="#about"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#E86C60] hover:text-[#D65549] transition-colors"
                >
                  <span>Read Article</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </article>
          ))}
        </div>

      </div>
    </section>
  );
};
