import React, { useRef } from 'react';
import { Check, X, Leaf, ChefHat, Moon } from 'lucide-react';
import { motion, useScroll, useTransform } from 'motion/react';

const PROMISES = [
  {
    icon: Leaf,
    title: 'Dedicated Vegetarian Kitchen',
    text: 'Zero egg storage or contamination. Complete spiritual and culinary peace of mind.',
    tone: 'bg-[#EBF7EE] text-[#2E7D32]',
  },
  {
    icon: ChefHat,
    title: 'Live Baking on Demand',
    text: 'Freshly baked in 45 minutes and dispatched immediately in our chilled cold vans.',
    tone: 'bg-[#FDF2F0] text-[#E86C60]',
  },
  {
    icon: Moon,
    title: 'Midnight Celebration Protocol',
    text: 'Doorstep handoff between 11:30 PM and 12:15 AM with sparklers and greeting card.',
    tone: 'bg-[#FFF2DE] text-[#A86B35]',
  },
];

const STATS = [
  { value: '100%', label: 'Eggless' },
  { value: '1,200+', label: 'Celebrations' },
  { value: '45 min', label: 'Fresh bake' },
  { value: '54%', label: 'Belgian cocoa' },
];

const COMPARISON = [
  { pillar: 'Vegetarian integrity', ours: '100% dedicated eggless facility', theirs: 'Shared pans & egg cross-contamination' },
  { pillar: 'Baking freshness', ours: 'Live baked only upon your order', theirs: 'Pre-baked frozen sponges stored for days' },
  { pillar: 'Chocolate quality', ours: '54% Callebaut Belgian cocoa butter', theirs: 'Hydrogenated compound fats & palm oil' },
  { pillar: 'Delivery', ours: '4°C chilled refrigerated cold vans', theirs: 'Standard bike footboards in summer heat' },
];

export const CakeArtAbout: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const mainPhotoY = useTransform(scrollYProgress, [0, 1], [20, -20]);
  const insetPhotoY = useTransform(scrollYProgress, [0, 1], [45, -45]);

  return (
    <section ref={sectionRef} id="about" className="py-16 md:py-24 bg-[#FDFBF7] border-b border-[#EFEAE4] overflow-hidden scroll-mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center mb-14 md:mb-20">
          {/* Photography: the cake, and the oven it comes from */}
          <div className="lg:col-span-6">
            <div className="relative mx-auto max-w-lg pb-14 sm:pb-20">
              <motion.div style={{ y: mainPhotoY }} className="relative rounded-[2rem] overflow-hidden shadow-xl bg-[#F6EBD7]">
                <img
                  src="/images/signature-layer-cake.webp"
                  alt="Layered chocolate and raspberry cake topped with fresh raspberries"
                  loading="lazy"
                  decoding="async"
                  className="w-full aspect-[4/5] object-cover"
                />
                <div className="absolute top-4 left-4 bg-[#E86C60] text-white px-4 py-3 rounded-2xl shadow-lg text-center">
                  <span className="block font-serif text-2xl font-bold leading-none">100%</span>
                  <span className="block text-[10px] font-semibold uppercase tracking-wider mt-1">Eggless</span>
                </div>
              </motion.div>

              <motion.figure
                style={{ y: insetPhotoY }}
                className="absolute bottom-0 right-0 sm:-right-4 w-3/5 rounded-2xl p-2 bg-white shadow-2xl"
              >
                <img
                  src="/images/studio-glowing-oven.jpg"
                  alt="A sponge rising in the bakery oven"
                  loading="lazy"
                  decoding="async"
                  className="w-full aspect-[16/10] object-cover rounded-xl"
                />
                <figcaption className="text-[11px] text-[#5E524D] text-center pt-2 pb-0.5 font-medium">
                  Ovens fire only after you order
                </figcaption>
              </motion.figure>
            </div>
          </div>

          {/* Story */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, ease: 'easeOut' }}
            className="lg:col-span-6 flex flex-col items-start"
          >
            <span className="font-script text-3xl text-[#E86C60] mb-2">Welcome to Cake Connection</span>

            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[2.75rem] font-bold text-[#2B2523] tracking-tight leading-tight mb-5">
              Where Culinary Passion Meets 100% Eggless Cake Artistry.
            </h2>

            <p className="text-[#5E524D] text-base leading-relaxed mb-7">
              Founded in Vadodara on a simple belief: every family celebration deserves a fresh, majestic cake
              from a strictly pure vegetarian kitchen, with all the velvet richness of European pastry.
            </p>

            <dl className="grid grid-cols-2 sm:grid-cols-4 w-full gap-px bg-[#EFEAE4] border border-[#EFEAE4] rounded-2xl overflow-hidden mb-7">
              {STATS.map((stat) => (
                <div key={stat.label} className="bg-white px-2 py-4 flex flex-col-reverse text-center">
                  <dt className="text-[10px] uppercase tracking-wider text-[#8A7B74] font-semibold mt-1">{stat.label}</dt>
                  <dd className="font-serif text-2xl font-bold text-[#E86C60]">{stat.value}</dd>
                </div>
              ))}
            </dl>

            <ul className="space-y-5 mb-8 w-full">
              {PROMISES.map(({ icon: Icon, title, text, tone }) => (
                <li key={title} className="flex items-start gap-4">
                  <span className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${tone}`}>
                    <Icon className="w-5 h-5" />
                  </span>
                  <div>
                    <h4 className="font-serif font-bold text-base text-[#2B2523]">{title}</h4>
                    <p className="text-sm text-[#5E524D]">{text}</p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="pt-5 border-t border-[#E8DCD5] w-full">
              <span className="font-script text-3xl text-[#2B2523]">Cake Connection</span>
              <span className="text-[11px] text-[#5E524D] uppercase tracking-wider block font-medium">
                Master Pâtissier & Founder • Vadodara
              </span>
            </div>
          </motion.div>
        </div>

        {/* Comparison */}
        <div className="max-w-5xl mx-auto">
          <div className="text-center max-w-xl mx-auto mb-8">
            <span className="font-script text-2xl text-[#E86C60] block mb-1">The Purity Benchmark</span>
            <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#2B2523]">
              Cake Connection vs Commercial Bakeries
            </h3>
            <p className="text-xs text-[#5E524D] mt-1.5">
              Why Vadodara&apos;s families have trusted us for 1,200+ milestone celebrations.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            {COMPARISON.map((row) => (
              <div
                key={row.pillar}
                className="grid grid-cols-1 md:grid-cols-[1fr_1.4fr_1.4fr] md:items-center gap-2.5 md:gap-4 p-4 rounded-2xl bg-white border border-[#EFEAE4]"
              >
                <h4 className="font-serif font-bold text-sm text-[#2B2523] capitalize">{row.pillar}</h4>
                <div className="flex items-center gap-2.5 text-sm font-semibold text-emerald-900 bg-[#F1F8F2] rounded-xl p-3">
                  <Check className="w-4 h-4 text-emerald-700 shrink-0 stroke-[3]" />
                  <span><span className="sr-only">Cake Connection: </span>{row.ours}</span>
                </div>
                <div className="flex items-center gap-2.5 text-sm text-stone-500 px-3">
                  <X className="w-4 h-4 text-rose-400 shrink-0" />
                  <span><span className="sr-only">Commercial bakeries: </span>{row.theirs}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
