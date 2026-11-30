import React, { useState, useRef } from 'react';
import { Eye, ShoppingBag, Star, Clock, Heart, Sparkles, Search, Check } from 'lucide-react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { CakeProduct } from '../types';

interface CakeArtShopProps {
  products: CakeProduct[];
  activeCategory: string;
  onSelectCategory: (category: string) => void;
  onSelectProduct: (cake: CakeProduct) => void;
  onAddToCart: (cake: CakeProduct, weight: string) => void;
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

  const rotateX = useTransform(smoothY, [-0.5, 0.5], [6, -6]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-6, 6]);
  const imgX = useTransform(smoothX, [-0.5, 0.5], [-8, 8]);
  const imgY = useTransform(smoothY, [-0.5, 0.5], [-6, 6]);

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

  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.55, delay: (index % 3) * 0.08, ease: 'easeOut' }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        rotateX,
        rotateY,
        transformStyle: 'preserve-3d',
      }}
      className="cakeart-card flex flex-col justify-between overflow-hidden group will-change-transform hover:shadow-[0_22px_45px_rgba(43,37,35,0.12)] transition-shadow duration-300"
    >
      <div>
        {/* Product Thumbnail with Living 3D Motion & Specular Sheen */}
        <div className="relative aspect-[4/3] overflow-hidden bg-stone-100">
          <motion.img
            src={cake.image}
            alt={cake.name}
            loading="lazy"
            decoding="async"
            style={{ x: imgX, y: imgY }}
            animate={
              isHovered
                ? { scale: 1.09, rotate: index % 2 === 0 ? 1 : -1 }
                : { scale: 1, rotate: 0 }
            }
            transition={{ duration: 0.32, ease: 'easeOut' }}
            className="w-full h-full object-cover will-change-transform"
          />

          {/* Interactive Specular Studio Light Following Cursor */}
          <div
            className="absolute inset-0 pointer-events-none transition-opacity duration-300"
            style={{
              opacity: isHovered ? 1 : 0,
              background: `radial-gradient(circle 190px at ${sheen.x}% ${sheen.y}%, rgba(255, 250, 240, 0.36) 0%, transparent 72%)`,
            }}
          />

          {/* Veg Symbol & Badges */}
          <div className="absolute top-3 left-3 flex items-center gap-1.5">
            <span className="w-5 h-5 rounded-md bg-white/95 border border-emerald-500/40 shadow-sm flex items-center justify-center">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
            </span>

            {cake.isBestseller && (
              <span className="px-2.5 py-0.5 rounded-full bg-[#E86C60] text-white text-[10px] font-bold shadow-sm flex items-center gap-1">
                <Sparkles className="w-2.5 h-2.5" />
                Bestseller
              </span>
            )}
          </div>

          {/* Top Right Buttons (Heart, Quick View) */}
          <div className="absolute top-3 right-3 flex items-center gap-1.5 opacity-90 group-hover:opacity-100 transition-opacity">
            <button
              onClick={() => onToggleFavorite(cake.id)}
              className="w-8 h-8 rounded-full bg-white/90 text-stone-700 hover:text-rose-500 shadow-sm flex items-center justify-center transition-colors"
              aria-label="Wishlist"
            >
              <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-rose-500 text-rose-500' : ''}`} />
            </button>
            <button
              onClick={() => onSelectProduct(cake)}
              className="w-8 h-8 rounded-full bg-white/90 text-stone-700 hover:text-[#E86C60] shadow-sm flex items-center justify-center transition-colors"
              aria-label="Quick View Details"
            >
              <Eye className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Prep Time pill */}
          <div className="absolute bottom-3 left-3 px-2 py-0.5 rounded-full bg-white/90 backdrop-blur-md text-[10px] font-semibold text-stone-800 flex items-center gap-1 shadow-sm">
            <Clock className="w-3 h-3 text-[#E86C60]" />
            <span>{cake.prepTime}</span>
          </div>

          {/* Rating pill */}
          <div className="absolute bottom-3 right-3 px-2 py-0.5 rounded-full bg-white/90 backdrop-blur-md text-[10px] font-bold text-stone-800 flex items-center gap-1 shadow-sm">
            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
            <span>{cake.rating}</span>
            <span className="text-stone-500 font-normal">({cake.reviewsCount})</span>
          </div>
        </div>

        {/* Cake Information */}
        <div className="p-5">
          <h3 className="font-serif text-lg font-bold text-[#2B2523] group-hover:text-[#E86C60] transition-colors mb-1">
            {cake.name}
          </h3>
          <p className="text-xs text-[#E86C60] font-medium line-clamp-1 mb-2">
            {cake.tagline}
          </p>
          <p className="text-xs text-[#5E524D] leading-relaxed line-clamp-2 mb-4">
            {cake.description}
          </p>

          {/* Flavor Notes Pills */}
          <div className="flex flex-wrap gap-1.5 mb-4">
            {cake.flavors.map((fl) => (
              <span
                key={fl}
                className="px-2 py-0.5 rounded-md bg-[#FDFBF7] border border-[#EFEAE4] text-[10px] text-[#5E524D] font-medium"
              >
                {fl}
              </span>
            ))}
          </div>

          {/* Weight Selection Buttons with Distinct Box Labels & Serving Hint */}
          <div>
            {(() => {
              const servingMatch = currentWeight.match(/\((.*?)\)/);
              const servingHint = servingMatch 
                ? servingMatch[1] 
                : currentWeight.includes('Assorted') 
                  ? '6 Flavours Assorted' 
                  : currentWeight.includes('Party Pack') 
                    ? '12 Party Pack' 
                    : '';

              return (
                <div className="flex items-center justify-between mb-1.5 min-h-[20px]">
                  <span className="text-[10px] uppercase tracking-wider text-stone-400 font-bold">
                    Select Portion
                  </span>
                  {servingHint && (
                    <motion.span
                      key={servingHint}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.2 }}
                      className="text-[10px] font-semibold text-[#9A5B2F] bg-[#FFF8EE] px-2 py-0.5 rounded-full border border-[#E5B97A]/40"
                    >
                      {servingHint}
                    </motion.span>
                  )}
                </div>
              );
            })()}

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
                    onClick={() => onWeightChange(cake.id, w.weight)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-all ${
                      currentWeight === w.weight
                        ? 'border-[#E86C60] bg-[#FDF2F0] text-[#E86C60] font-bold shadow-xs'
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

      {/* Card Bottom: Price & Add To Cart Button */}
      <div className="p-5 pt-3 border-t border-[#EFEAE4] flex items-center justify-between bg-[#FDFBF7]/50">
        <div>
          {cake.originalPrice && (
            <span className="text-[11px] text-stone-400 line-through mr-1.5">
              ₹{Math.round(cake.originalPrice * (cake.weights.find((w) => w.weight === currentWeight)?.priceMultiplier || 1))}
            </span>
          )}
          <motion.span 
            key={currentPrice}
            initial={{ scale: 1.1, color: '#E86C60' }}
            animate={{ scale: 1, color: '#2B2523' }}
            transition={{ duration: 0.2 }}
            className="font-serif text-xl font-bold inline-block"
          >
            ₹{currentPrice}
          </motion.span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onSelectProduct(cake)}
            className="p-2.5 rounded-full border border-[#EFEAE4] bg-white text-stone-600 hover:text-[#E86C60] hover:border-[#F6C5C0] text-xs transition-colors"
            title="View Details"
          >
            <Eye className="w-4 h-4" />
          </button>

          <button
            onClick={() => {
              onAddToCart(cake, currentWeight);
              setIsAdded(true);
              setTimeout(() => setIsAdded(false), 1600);
            }}
            className={`px-4 py-2.5 rounded-full font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 transition-all shadow-sm active:scale-95 ${
              isAdded
                ? 'bg-emerald-600 text-white'
                : 'shimmer-hover bg-[#E86C60] hover:bg-[#D65549] text-white'
            }`}
          >
            {isAdded ? (
              <>
                <Check className="w-3.5 h-3.5 stroke-[3]" />
                <span>Added ✓</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Order</span>
              </>
            )}
          </button>
        </div>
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
  const [favorites, setFavorites] = useState<Record<string, boolean>>({});
  const [searchQuery, setSearchQuery] = useState('');

  const categories = [
    { id: 'all', label: 'All Cake Art' },
    { id: 'birthday', label: 'Birthday Specials' },
    { id: 'wedding', label: 'Wedding Tiers' },
    { id: 'truffle', label: 'Belgian Truffles' },
    { id: 'cheesecake', label: 'Cheesecakes' },
    { id: 'cupcakes', label: 'Cupcakes & Bites' },
  ];

  const filteredProducts = products.filter((p) => {
    const matchesCategory = activeCategory === 'all' || p.category === activeCategory;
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
    setFavorites((prev) => ({ ...prev, [cakeId]: !prev[cakeId] }));
  };

  return (
    <section id="shop" className="py-14 md:py-20 bg-[#FFFFFF] border-b border-[#EFEAE4] scroll-mt-16 md:scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="font-script text-3xl text-[#E86C60] block mb-1">
            Our Sweet Creations
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-[#2B2523] tracking-tight">
            The Cake Art Shop
          </h2>
          <p className="text-sm text-[#5E524D] mt-3">
            Handcrafted 100% eggless cakes baked freshly in Vadodara upon order. Available in express 90-minute and midnight delivery slots.
          </p>
          <div className="w-16 h-0.5 bg-[#E86C60] mx-auto mt-4" />
        </div>

        {/* Search Desserts Bar (Velvet Crumb E-Commerce Style) */}
        <div className="max-w-md mx-auto mb-8">
          <div className="relative flex items-center">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search desserts, flavors, or occasions..."
              className="w-full py-3 pl-5 pr-12 rounded-full bg-[#FDFBF7] border border-[#E8DCD5] text-xs sm:text-sm text-[#2B2523] placeholder:text-stone-400 focus:outline-none focus:border-[#C68B59] shadow-xs"
            />
            <span className="absolute right-1.5 w-9 h-9 rounded-full bg-[#2B2523] text-white flex items-center justify-center pointer-events-none">
              <Search className="w-4 h-4" />
            </span>
          </div>
        </div>

        {/* Filter Tabs (Classic Cake Art Tab Bar) */}
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-12">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => onSelectCategory(cat.id)}
              className={`px-5 py-2.5 rounded-full text-xs font-bold tracking-wide transition-all ${
                activeCategory === cat.id
                  ? 'bg-[#E86C60] text-white shadow-[0_4px_15px_rgba(232,108,96,0.35)]'
                  : 'bg-[#FDFBF7] text-[#5E524D] hover:text-[#2B2523] hover:bg-[#F5EFEB] border border-[#EFEAE4]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Products Grid (Interactive 3D Motion Bakery Creations Grid) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8" style={{ perspective: '1200px' }}>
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

      </div>
    </section>
  );
};
