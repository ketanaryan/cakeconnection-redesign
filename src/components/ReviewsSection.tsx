import React from 'react';
import { Star, ShieldCheck, Quote } from 'lucide-react';
import { REVIEWS_DATA } from '../data/mockData';

export const ReviewsSection: React.FC = () => {
  return (
    <section id="reviews" className="py-20 md:py-28 bg-[#FFFFFF] border-b border-[#EFEAE4]">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-xl mx-auto mb-14">
          <span className="font-script text-2xl text-[#E86C60] block mb-1">
            Testimonials
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#2B2523] tracking-tight">
            Loved By Vadodara Celebrations
          </h2>
          <div className="flex items-center justify-center gap-1 text-amber-400 mt-2">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
            ))}
            <span className="text-xs font-bold text-stone-700 ml-1">4.8 / 5.0 (1,200+ Verified Reviews)</span>
          </div>
          <div className="w-16 h-0.5 bg-[#E86C60] mx-auto mt-4" />
        </div>

        {/* Reviews Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {REVIEWS_DATA.map((rev) => (
            <div key={rev.id} className="cakeart-card p-6 sm:p-8 bg-[#FDFBF7] flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-1 text-amber-400">
                    {[...Array(rev.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <span className="text-[11px] text-[#2E7D32] bg-[#EBF7EE] px-2.5 py-0.5 rounded-full border border-[#C8E6C9] font-bold flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    {rev.verifiedSource}
                  </span>
                </div>

                <p className="text-sm text-[#5E524D] leading-relaxed mb-6 italic">
                  &ldquo;{rev.comment}&rdquo;
                </p>
              </div>

              <div className="pt-4 border-t border-[#EFEAE4] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h4 className="font-serif font-bold text-sm text-[#2B2523]">{rev.author}</h4>
                  <p className="text-[11px] text-[#5E524D]">{rev.location} • <span className="text-[#E86C60] font-semibold">{rev.occasion}</span></p>
                </div>
                <div className="text-[10px] text-stone-400 text-left sm:text-right">
                  <span className="font-semibold text-[#2B2523] block">{rev.cakeName}</span>
                  <span className="text-stone-400">{rev.date}</span>
                </div>
              </div>

            </div>
          ))}
        </div>

      </div>
    </section>
  );
};
