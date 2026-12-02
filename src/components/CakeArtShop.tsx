import React, { useState, useRef } from 'react';
import {
  Eye,
  ShoppingBag,
  Star,
  Clock,
  Heart,
  Sparkles,
  Search,
  Check,
  Gift,
  Plus,
  X,
} from 'lucide-react';
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from 'motion/react';
import { CakeProduct } from '../types';

interface CakeArtShopProps {
  products: CakeProduct[];
  activeCategory: string;
  onSelectCategory: (category: string) => void;
  onSelectProduct: (cake: CakeProduct) => void;
  onAddToCart: (cake: CakeProduct, weight: string, message?: string) => void;
}

interface InteractiveCakeCardProps {
  cake: CakeProduct;
  index: number;
  currentWeight: string;
  currentPrice: number;
  isFav: boolean;
  onToggleFavorite: (id: string) => void;
  onSelectProduct: (cake: CakeProduct) => void;
  onWeightChange: (id: string, weight: string) => void;
  onAddToCart: (cake: CakeProduct, weight: string) => void;
}

const BOX_FLAVOUR_OPTIONS = [
  {
    id: 'box-truffle',
    label: 'Belgian Truffle',
    image:
      'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'box-rasmalai',
    label: 'Saffron Rasmalai',
    image:
      'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'box-blueberry',
    label: 'Blueberry Cheesecake',
    image:
      'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'box-biscoff',
    label: 'Lotus Biscoff',
    image:
      'https://images.unsplash.com/photo-1542826438-bd32f43d626f?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'box-red-velvet',
    label: 'Red Velvet',
    image:
      'https://images.unsplash.com/photo-1586788680434-30d324b2d46f?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'box-lava',
    label: 'Molten Choco Lava',
    image:
      'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=400&q=80',
  },
];

const InteractiveCakeCard: React.FC<InteractiveCakeCardProps> = ({
  cake,
  index,
  currentWeight,
  currentPrice,
  isFav,
  onToggleFavorite,
  onSelectProduct,
  onWeightChange,
  onAddToCart,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [sheen, setSheen] = useState({ x: 50, y: 50 });
  const [isAdded, setIsAdded] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 160, damping: 20 });
  const smoothY = useSpring(mouseY, { stiffness: 160, damping: 20 });

  const rotateX = useTransform(smoothY, [-0.5, 0.5], [4, -4]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-4, 4]);
  const imgX = useTransform(smoothX, [-0.5, 0.5], [-6, 6]);
  const imgY = useTransform(smoothY, [-0.5, 0.5], [-5, 5]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current || window.innerWidth < 768) return;
    const rect = cardRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    mouseX.set(nx - 0.5);
    mouseY.set(ny - 0.5);
    setSheen({ x: nx * 100, y: ny * 100 });
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    mouseX.set(0);
    mouseY.set(0);
  };

  const servingMatch = currentWeight.match(/\((.*?)\)/);
  const servingHint = servingMatch ? servingMatch[1] : '';

  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.45, delay: (index % 3) * 0.06, ease: 'easeOut' }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        rotateX,
        rotateY,
        transformStyle: 'preserve-3d',
      }}
      className="cakeart-card flex flex-col justify-between overflow-hidden group will-change-transform hover:shadow-[0_20px_40px_rgba(43,37,35,0.10)] transition-shadow duration-300"
    >
      <div>
        {/* Clean Product Thumbnail */}
        <div
          onClick={() => onSelectProduct(cake)}
          className="relative aspect-[4/3] overflow-hidden bg-[#F4ECE2] cursor-pointer"
        >
          <motion.img
            src={cake.image}
            alt={cake.name}
            loading="lazy"
            decoding="async"
            style={{ x: imgX, y: imgY }}
            animate={isHovered ? { scale: 1.07 } : { scale: 1 }}
            transition={{ duration: 0.32, ease: 'easeOut' }}
            className="w-full h-full object-cover will-change-transform"
          />

          {/* Subtle Studio Light Sheen */}
          <div
            className="absolute inset-0 pointer-events-none transition-opacity duration-300"
            style={{
              opacity: isHovered ? 1 : 0,
              background: `radial-gradient(circle 190px at ${sheen.x}% ${sheen.y}%, rgba(255, 250, 240, 0.32) 0%, transparent 72%)`,
            }}
          />

          {/* Minimal Top-Left: Eggless Indicator (cakes only) + Single Status Pill */}
          <div className="absolute top-3 left-3 flex items-center gap-1.5">
            {cake.category !== 'flowers' && (
              <span
                className="w-5 h-5 rounded-md bg-white/95 border border-emerald-500/40 shadow-xs flex items-center justify-center"
                title="100% Eggless"
              >
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
              </span>
            )}

            {cake.isBestseller ? (
              <span className="px-2.5 py-0.5 rounded-full bg-[#E86C60] text-white text-[10px] font-bold shadow-xs flex items-center gap-1">
                <Sparkles className="w-2.5 h-2.5" />
                Bestseller
              </span>
            ) : cake.isNew ? (
              <span className="px-2.5 py-0.5 rounded-full bg-[#2B2523] text-white text-[10px] font-bold shadow-xs">
                New
              </span>
            ) : null}
          </div>

          {/* Top-Right: Wishlist + Single Quick View */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute top-3 right-3 flex items-center gap-1.5"
          >
            <button
              type="button"
              onClick={() => onToggleFavorite(cake.id)}
              className="w-8 h-8 rounded-full bg-white/90 text-stone-700 hover:text-rose-500 shadow-xs flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Wishlist"
            >
              <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-rose-500 text-rose-500' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => onSelectProduct(cake)}
              className="w-8 h-8 rounded-full bg-white/90 text-stone-700 hover:text-[#E86C60] shadow-xs flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Quick View Details"
            >
              <Eye className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Bottom-Left Prep Time */}
          <div className="absolute bottom-3 left-3 px-2.5 py-0.5 rounded-full bg-white/92 backdrop-blur-md text-[10px] font-semibold text-[#2B2523] flex items-center gap-1 shadow-xs">
            <Clock className="w-3 h-3 text-[#E86C60]" />
            <span>{cake.prepTime}</span>
          </div>
        </div>

        {/* Clean Editorial Body */}
        <div className="p-5 pb-4">
          <div className="flex items-start justify-between gap-2 mb-1">
            <h3
              onClick={() => onSelectProduct(cake)}
              className="font-serif text-lg font-bold text-[#2B2523] group-hover:text-[#E86C60] transition-colors leading-snug cursor-pointer"
            >
              {cake.name}
            </h3>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#2B2523] shrink-0 pt-0.5">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              {cake.rating}
            </span>
          </div>

          <p className="text-xs text-[#9A5B2F] font-medium line-clamp-1 mb-2">{cake.tagline}</p>

          <p className="text-xs text-[#5E524D] leading-relaxed line-clamp-2 mb-4">
            {cake.description}
          </p>

          {/* Clean Weight Selector */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] uppercase tracking-wider text-stone-400 font-bold">
                Portion
              </span>
              {servingHint && (
                <span className="text-[10px] font-semibold text-[#9A5B2F]">{servingHint}</span>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {cake.weights.map((w) => {
                let pillLabel = w.weight.split(' ')[0];
                if (w.weight.startsWith('Box of')) {
                  const match = w.weight.match(/Box of \d+/);
                  pillLabel = match ? match[0] : w.weight.split('(')[0].trim();
                }

                return (
                  <button
                    key={w.weight}
                    type="button"
                    onClick={() => onWeightChange(cake.id, w.weight)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                      currentWeight === w.weight
                        ? 'border-[#E86C60] bg-[#FDF2F0] text-[#E86C60] font-bold'
                        : 'border-[#EFEAE4] bg-[#FDFBF7] text-[#5E524D] hover:bg-white hover:border-[#E8DCD5]'
                    }`}
                  >
                    {pillLabel}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Card Footer: Price + Single Primary Action */}
      <div className="px-5 py-3.5 border-t border-[#EFEAE4] flex items-center justify-between bg-[#FDFBF7]/60">
        <div>
          {cake.originalPrice && (
            <span className="text-[11px] text-stone-400 line-through mr-1.5">
              ₹
              {Math.round(
                cake.originalPrice *
                  (cake.weights.find((w) => w.weight === currentWeight)?.priceMultiplier || 1)
              )}
            </span>
          )}
          <motion.span
            key={currentPrice}
            initial={{ scale: 1.08, color: '#E86C60' }}
            animate={{ scale: 1, color: '#2B2523' }}
            transition={{ duration: 0.2 }}
            className="font-serif text-xl font-bold inline-block"
          >
            ₹{currentPrice}
          </motion.span>
        </div>

        <button
          type="button"
          onClick={() => {
            onAddToCart(cake, currentWeight);
            setIsAdded(true);
            setTimeout(() => setIsAdded(false), 1600);
          }}
          className={`px-5 py-2.5 rounded-full font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 transition-all shadow-sm active:scale-95 cursor-pointer ${
            isAdded
              ? 'bg-emerald-600 text-white'
              : 'shimmer-hover bg-[#E86C60] hover:bg-[#D65549] text-white'
          }`}
        >
          {isAdded ? (
            <>
              <Check className="w-3.5 h-3.5 stroke-[3]" />
              <span>Added</span>
            </>
          ) : (
            <>
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Order</span>
            </>
          )}
        </button>
      </div>
    </motion.div>
  );
};

export const CakeArtShop: React.FC<CakeArtShopProps> = ({
  products,
  activeCategory,
  onSelectCategory,
  onSelectProduct,
  onAddToCart,
}) => {
  const [selectedWeights, setSelectedWeights] = useState<Record<string, string>>({});
  const [favorites, setFavorites] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem('cc_favs_v1');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [searchQuery, setSearchQuery] = useState('');

  // Optional Gift / Tasting Box Builder state
  const [showBoxBuilder, setShowBoxBuilder] = useState(false);
  const [boxSize, setBoxSize] = useState<4 | 6>(4);
  const [boxSlots, setBoxSlots] = useState<typeof BOX_FLAVOUR_OPTIONS>([]);
  const [boxNote, setBoxNote] = useState('');

  const categories = [
    { id: 'all', label: 'All Desserts' },
    { id: 'birthday', label: 'Birthday' },
    { id: 'wedding', label: 'Wedding Tiers' },
    { id: 'truffle', label: 'Belgian Truffles' },
    { id: 'cheesecake', label: 'Cheesecakes' },
    { id: 'cupcakes', label: 'Cupcakes & Bites' },
    { id: 'stacks', label: 'Buttermilk Stacks' },
    { id: 'flowers', label: 'Floral Bouquets' },
  ];

  const filteredProducts = products.filter((p) => {
    const matchesCategory =
      activeCategory === 'all' ? p.category !== 'flowers' : p.category === activeCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.tagline.toLowerCase().includes(q) ||
      p.flavors.some((fl) => fl.toLowerCase().includes(q));
    return matchesCategory && matchesSearch;
  });

  const getWeightForProduct = (cake: CakeProduct) => {
    return selectedWeights[cake.id] || cake.weights[0].weight;
  };

  const getPriceForProduct = (cake: CakeProduct) => {
    const w = getWeightForProduct(cake);
    const weightObj = cake.weights.find((item) => item.weight === w) || cake.weights[0];
    return Math.round(cake.basePrice * weightObj.priceMultiplier);
  };

  const handleWeightChange = (cakeId: string, weightStr: string) => {
    setSelectedWeights((prev) => ({ ...prev, [cakeId]: weightStr }));
  };

  const toggleFavorite = (cakeId: string) => {
    setFavorites((prev) => {
      const next = { ...prev, [cakeId]: !prev[cakeId] };
      try {
        localStorage.setItem('cc_favs_v1', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const boxPrice = boxSize === 4 ? 640 : 920;

  const handleAddFlavourToBox = (opt: (typeof BOX_FLAVOUR_OPTIONS)[number]) => {
    if (boxSlots.length >= boxSize) return;
    setBoxSlots((prev) => [...prev, opt]);
  };

  const handleRemoveSlot = (slotIdx: number) => {
    setBoxSlots((prev) => prev.filter((_, i) => i !== slotIdx));
  };

  const handleBoxSizeChange = (size: 4 | 6) => {
    setBoxSize(size);
    if (boxSlots.length > size) {
      setBoxSlots((prev) => prev.slice(0, size));
    }
  };

  const handleOrderCustomBox = () => {
    if (boxSlots.length !== boxSize) return;
    const summary = boxSlots.map((s) => s.label).join(', ');
    const boxWeightLabel = `Box of ${boxSize} (${summary})`;
    const customBoxProduct: CakeProduct = {
      id: `tasting-box-${boxSize}`,
      name: `Custom Tasting Box (${boxSize} Pieces)`,
      category: 'cupcakes',
      tagline: summary,
      description: `Hand-picked assortment of ${boxSize} 100% eggless gourmet pastry slices.`,
      basePrice: boxPrice,
      rating: 4.95,
      reviewsCount: 84,
      image: boxSlots[0].image,
      prepTime: 'Assembled in 30m',
      flavors: boxSlots.map((s) => s.label),
      allergens: ['Dairy', 'Gluten', '100% Eggless'],
      weights: [{ weight: boxWeightLabel, priceMultiplier: 1 }],
    };
    onAddToCart(customBoxProduct, boxWeightLabel, boxNote.trim() || undefined);
    setBoxSlots([]);
    setBoxNote('');
    setShowBoxBuilder(false);
  };

  return (
    <section
      id="shop"
      className="py-14 md:py-20 bg-[#FFFFFF] border-b border-[#EFEAE4] scroll-mt-16 md:scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="font-script text-3xl text-[#E86C60] block mb-1">
            Our Sweet Creations
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-[#2B2523] tracking-tight">
            The Cake Art Shop
          </h2>
          <p className="text-sm text-[#5E524D] mt-3">
            Handcrafted 100% eggless cakes baked freshly in Vadodara upon order. Available in
            express 90-minute and midnight delivery slots.
          </p>
          <div className="w-16 h-0.5 bg-[#E86C60] mx-auto mt-4" />
        </div>

        {/* Search Bar + Optional Box Builder Toggle */}
        <div className="max-w-2xl mx-auto mb-7 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex items-center flex-1">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search desserts, flavors, or occasions..."
              className="w-full py-3 pl-5 pr-12 rounded-full bg-[#FDFBF7] border border-[#E8DCD5] text-xs sm:text-sm text-[#2B2523] placeholder:text-stone-400 focus:outline-none focus:border-[#E86C60] shadow-xs"
            />
            <span className="absolute right-1.5 w-9 h-9 rounded-full bg-[#2B2523] text-white flex items-center justify-center pointer-events-none">
              <Search className="w-4 h-4" />
            </span>
          </div>

          <button
            type="button"
            onClick={() => setShowBoxBuilder((prev) => !prev)}
            className={`px-5 py-3 rounded-full text-xs font-bold tracking-wide transition-all flex items-center justify-center gap-2 shrink-0 cursor-pointer border ${
              showBoxBuilder
                ? 'bg-[#2B2523] text-white border-[#2B2523] shadow-md'
                : 'bg-[#FDF2F0] text-[#E86C60] border-[#F6C5C0] hover:bg-[#FCEBE9]'
            }`}
          >
            <Gift className="w-4 h-4" />
            <span>{showBoxBuilder ? 'Close Box Builder' : 'Build a Tasting Box'}</span>
          </button>
        </div>

        {/* Optional Custom Tasting Box Builder Panel */}
        <AnimatePresence>
          {showBoxBuilder && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden mb-10"
            >
              <div className="rounded-3xl bg-[#FDFBF7] border border-[#E8DCD5] p-5 sm:p-7 shadow-sm">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  {/* Left: Your Box Slots */}
                  <div className="lg:col-span-5 rounded-2xl bg-[#2B2523] text-[#FDFBF7] p-5 shadow-lg">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <span className="text-[10px] uppercase tracking-[0.2em] text-[#E5B97A] font-bold block">
                          Optional Assortment
                        </span>
                        <h3 className="font-serif text-xl font-bold">Your Tasting Box</h3>
                      </div>

                      <div className="flex items-center gap-1.5 bg-[#3A312E] p-1 rounded-full">
                        {([4, 6] as const).map((size) => (
                          <button
                            key={size}
                            type="button"
                            onClick={() => handleBoxSizeChange(size)}
                            className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                              boxSize === size
                                ? 'bg-[#E86C60] text-white'
                                : 'text-stone-300 hover:text-white'
                            }`}
                          >
                            {size} Pcs
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Visual Slots Grid */}
                    <div
                      className={`grid ${
                        boxSize === 4 ? 'grid-cols-2' : 'grid-cols-3'
                      } gap-2.5 mb-4`}
                    >
                      {Array.from({ length: boxSize }).map((_, idx) => {
                        const filled = boxSlots[idx];
                        return (
                          <div
                            key={idx}
                            className={`relative aspect-square rounded-xl border flex flex-col items-center justify-center overflow-hidden ${
                              filled
                                ? 'border-[#E5B97A]/60 bg-[#3A312E]'
                                : 'border-dashed border-white/20 bg-white/5'
                            }`}
                          >
                            {filled ? (
                              <>
                                <img
                                  src={filled.image}
                                  alt={filled.label}
                                  className="w-full h-full object-cover"
                                />
                                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-1.5 text-[10px] font-semibold text-white truncate">
                                  {filled.label}
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveSlot(idx)}
                                  className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-black/70 hover:bg-[#E86C60] text-white flex items-center justify-center cursor-pointer"
                                  aria-label={`Remove ${filled.label}`}
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </>
                            ) : (
                              <span className="text-[10px] text-stone-400 font-medium">
                                Slot {idx + 1}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    <input
                      type="text"
                      value={boxNote}
                      onChange={(e) => setBoxNote(e.target.value)}
                      placeholder="Optional gift ribbon note..."
                      className="w-full px-3.5 py-2 rounded-xl bg-[#3A312E] border border-white/10 text-xs text-white placeholder:text-stone-400 focus:outline-none focus:border-[#E5B97A] mb-4"
                    />

                    <div className="flex items-center justify-between pt-3 border-t border-white/10">
                      <div>
                        <span className="text-[10px] text-stone-400 block">
                          {boxSlots.length} / {boxSize} selected
                        </span>
                        <span className="font-serif text-xl font-bold text-white">₹{boxPrice}</span>
                      </div>
                      <button
                        type="button"
                        disabled={boxSlots.length !== boxSize}
                        onClick={handleOrderCustomBox}
                        className={`px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 ${
                          boxSlots.length === boxSize
                            ? 'bg-[#E86C60] hover:bg-[#D65549] text-white shadow-md cursor-pointer active:scale-95'
                            : 'bg-white/10 text-stone-400 cursor-not-allowed'
                        }`}
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>Add Box</span>
                      </button>
                    </div>
                  </div>

                  {/* Right: Pick Flavours for Your Box */}
                  <div className="lg:col-span-7">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-serif text-lg font-bold text-[#2B2523]">
                        Pick {boxSize} Gourmet Slices
                      </h4>
                      {boxSlots.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setBoxSlots([])}
                          className="text-xs font-semibold text-[#E86C60] hover:underline cursor-pointer"
                        >
                          Clear all
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {BOX_FLAVOUR_OPTIONS.map((opt) => {
                        const count = boxSlots.filter((s) => s.id === opt.id).length;
                        const isFull = boxSlots.length >= boxSize;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            disabled={isFull}
                            onClick={() => handleAddFlavourToBox(opt)}
                            className={`group text-left rounded-2xl p-2.5 border bg-white transition-all flex flex-col justify-between ${
                              isFull
                                ? 'opacity-60 border-[#EFEAE4] cursor-not-allowed'
                                : 'border-[#EFEAE4] hover:border-[#E86C60] hover:shadow-md cursor-pointer active:scale-[0.98]'
                            }`}
                          >
                            <div className="relative aspect-[4/3] w-full rounded-xl overflow-hidden bg-[#F4ECE2] mb-2">
                              <img
                                src={opt.image}
                                alt={opt.label}
                                loading="lazy"
                                decoding="async"
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              />
                              {count > 0 && (
                                <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-[#E86C60] text-white text-[10px] font-bold shadow">
                                  ×{count}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center justify-between gap-1 px-1">
                              <span className="text-xs font-bold text-[#2B2523] line-clamp-1">
                                {opt.label}
                              </span>
                              <span className="w-6 h-6 rounded-full bg-[#FDF2F0] text-[#E86C60] flex items-center justify-center shrink-0">
                                <Plus className="w-3.5 h-3.5" />
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Filter Tabs */}
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-10">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.id)}
              className={`px-5 py-2.5 rounded-full text-xs font-bold tracking-wide transition-all cursor-pointer ${
                activeCategory === cat.id
                  ? 'bg-[#E86C60] text-white shadow-[0_4px_15px_rgba(232,108,96,0.35)]'
                  : 'bg-[#FDFBF7] text-[#5E524D] hover:text-[#2B2523] hover:bg-[#F5EFEB] border border-[#EFEAE4]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Clean Products Grid */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-12 bg-[#FDFBF7] rounded-3xl border border-[#EFEAE4]">
            <p className="font-serif text-lg text-[#2B2523] mb-2">No cakes matched &ldquo;{searchQuery}&rdquo;</p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                onSelectCategory('all');
              }}
              className="px-5 py-2 rounded-full bg-[#E86C60] text-white text-xs font-bold cursor-pointer"
            >
              Show All Cakes
            </button>
          </div>
        ) : (
          <div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7"
            style={{ perspective: '1200px' }}
          >
            {filteredProducts.map((cake, index) => (
              <InteractiveCakeCard
                key={cake.id}
                cake={cake}
                index={index}
                currentWeight={getWeightForProduct(cake)}
                currentPrice={getPriceForProduct(cake)}
                isFav={Boolean(favorites[cake.id])}
                onToggleFavorite={toggleFavorite}
                onSelectProduct={onSelectProduct}
                onWeightChange={handleWeightChange}
                onAddToCart={onAddToCart}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
