import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';

interface CakeArtCategoriesProps {
  onSelectCategory: (category: string) => void;
}

export const CakeArtCategories: React.FC<CakeArtCategoriesProps> = ({ onSelectCategory }) => {
  const categories = [
    {
      id: 'birthday',
      title: 'Birthday Cakes',
      subtitle: 'Rasmalai, Biscoff, Red Velvet',
      tag: '12+ Flavours',
      image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=600&q=80',
    },
    {
      id: 'wedding',
      title: 'Wedding Tiers',
      subtitle: 'Grand 2 & 3-Tier Centerpieces',
      tag: 'Bespoke',
      image: '/images/hero-floral-3d.jpg',
    },
    {
      id: 'truffle',
      title: 'Belgian Truffles',
      subtitle: '54% Callebaut Cocoa Decadence',
      tag: 'Bestseller',
      image: '/images/hero-velvet-crumb.jpg',
    },
    {
      id: 'cheesecake',
      title: 'Baked Cheesecakes',
      subtitle: 'New York Style Wild Blueberry',
      tag: 'Chilled',
      image: '/images/hero-cheesecake-pour.jpg',
    },
    {
      id: 'cupcakes',
      title: 'Cupcakes & Lava',
      subtitle: 'Molten Fudge & Assorted Bites',
      tag: 'Express 30m',
      image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80',
    },
  ];

  return (
    <section className="py-10 md:py-14 bg-[#FDFBF7] border-b border-[#EFEAE4]">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        
        {/* Section Title */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="text-center max-w-xl mx-auto mb-8 md:mb-10"
        >
          <span className="font-script text-2xl sm:text-3xl text-[#E86C60] block mb-1">
            Curated Collections
          </span>
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-[#2B2523] tracking-tight">
            Explore Our Cake Art{' '}
            <span className="italic font-semibold text-[#9A5B2F]">Categories</span>
          </h2>
          <div className="w-16 h-0.5 bg-[#E5B97A] mx-auto mt-3.5" />
        </motion.div>

        {/* 2+3 Luxury Bento Grid Layout (2 hero cards on top, 3 balanced cards below) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 sm:gap-6">
          {categories.map((cat, idx) => {
            const isTopRow = idx < 2;
            const colSpan = isTopRow 
              ? 'lg:col-span-3 sm:col-span-1' 
              : 'lg:col-span-2 sm:col-span-1';

            return (
              <motion.a
                key={cat.id}
                href="#shop"
                onClick={(e) => {
                  e.preventDefault();
                  onSelectCategory(cat.id);
                  const el = document.getElementById('shop');
                  if (el) {
                    el.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.4, delay: idx * 0.05, ease: 'easeOut' }}
                className={`group relative rounded-2xl bg-[#FFFFFF] border border-[#EFEAE4] hover:border-[#E5B97A] p-3 sm:p-3.5 shadow-[0_8px_24px_rgba(43,37,35,0.04)] hover:shadow-[0_18px_38px_rgba(43,37,35,0.10)] hover:-translate-y-1.5 transition-all duration-300 ease-out flex flex-col cursor-pointer ${colSpan}`}
              >
                {/* Crisp Image Frame with Bento Proportions */}
                <div className={`relative ${isTopRow ? 'aspect-[16/9] sm:aspect-[16/9]' : 'aspect-[16/10] sm:aspect-[4/3]'} w-full rounded-xl overflow-hidden bg-[#F4ECE2] mb-3`}>
                  <img
                    src={cat.image}
                    alt={cat.title}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity duration-300" />
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-white/90 backdrop-blur-sm text-[10px] font-bold uppercase tracking-wider text-[#2B2523] shadow-xs">
                    {cat.tag}
                  </span>
                  <span className="absolute bottom-2.5 right-2.5 w-8 h-8 rounded-full bg-white/95 text-[#2B2523] flex items-center justify-center opacity-90 translate-y-0 group-hover:bg-[#E86C60] group-hover:text-white transition-all duration-300 shadow-sm">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </div>

                {/* Clean Typography */}
                <div className="px-1.5 pb-1 flex flex-col justify-between flex-grow">
                  <div>
                    <h3 className="font-serif font-bold text-base sm:text-lg text-[#2B2523] group-hover:text-[#E86C60] transition-colors">
                      {cat.title}
                    </h3>
                    <p className="text-xs text-[#6B5B53] mt-0.5 line-clamp-1">
                      {cat.subtitle}
                    </p>
                  </div>
                  <div className="mt-2 text-[11px] font-semibold text-[#9A5B2F] flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                    <span>Explore Collection</span>
                    <span>→</span>
                  </div>
                </div>
              </motion.a>
            );
          })}
        </div>

      </div>
    </section>
  );
};
