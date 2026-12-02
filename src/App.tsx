import React, { useState, useEffect, lazy, Suspense } from 'react';
import { motion, useScroll, useSpring } from 'motion/react';
import { CakeArtHeader } from './components/CakeArtHeader';
import { CakeArtHero } from './components/CakeArtHero';
import { ScrollStoryShowcase } from './components/ScrollStoryShowcase';
import { ART_OF_CAKE_STORY, CHEESECAKE_STORY } from './data/scrollStories';
import { FlavourScrollShowcase } from './components/FlavourScrollShowcase';
import { CakeArtCategories } from './components/CakeArtCategories';
import { CakeArtAbout } from './components/CakeArtAbout';
import { CakeArtShop } from './components/CakeArtShop';
import { CAKE_PRODUCTS, FLORAL_BOUQUETS, VADODARA_ZONES } from './data/mockData';
import { CakeProduct, CartItem } from './types';
import { SectionBoundary } from './components/SectionBoundary';

// Lazy-load heavy WebGL/Canvas & below-the-fold sections so initial bundle is tiny on slow phones
const CupcakeAtelierShowcase = lazy(() =>
  import('./components/CupcakeAtelierShowcase').then((m) => ({
    default: m.CupcakeAtelierShowcase,
  }))
);
const ExplodedCakeShowcase = lazy(() =>
  import('./components/ExplodedCakeShowcase').then((m) => ({ default: m.ExplodedCakeShowcase }))
);
const BLUEBERRY_CHEESECAKE = CAKE_PRODUCTS.find((p) => p.id === 'wild-blueberry-cheesecake')!;
/** The floral "Our Bakery Creations" hero is hidden for now (component and assets kept). */
const SHOW_FLORAL_HERO = false;
const TRUFFLE_NOIR = CAKE_PRODUCTS.find((p) => p.id === 'belgian-truffle-noir')!;
const SIGNATURE_LAYER_CAKE = CAKE_PRODUCTS.find((p) => p.id === 'signature-five-layer-raspberry')!;
const StacksPancakeShowcase = lazy(() =>
  import('./components/StacksPancakeShowcase').then((m) => ({
    default: m.StacksPancakeShowcase,
  }))
);
const FloralBloomScrollShowcase = lazy(() =>
  import('./components/FloralBloomScrollShowcase').then((m) => ({
    default: m.FloralBloomScrollShowcase,
  }))
);
const FloralRibbonShowcase = lazy(() =>
  import('./components/FloralRibbonShowcase').then((m) => ({
    default: m.FloralRibbonShowcase,
  }))
);
const CakeArtPromoBanner = lazy(() =>
  import('./components/CakeArtPromoBanner').then((m) => ({ default: m.CakeArtPromoBanner }))
);
const DeliveryRadar = lazy(() =>
  import('./components/DeliveryRadar').then((m) => ({ default: m.DeliveryRadar }))
);
const CakeArtRecipes = lazy(() =>
  import('./components/CakeArtRecipes').then((m) => ({ default: m.CakeArtRecipes }))
);
const ReviewsSection = lazy(() =>
  import('./components/ReviewsSection').then((m) => ({ default: m.ReviewsSection }))
);
const CakeArtInstagram = lazy(() =>
  import('./components/CakeArtInstagram').then((m) => ({ default: m.CakeArtInstagram }))
);
const CakeArtFooter = lazy(() =>
  import('./components/CakeArtFooter').then((m) => ({ default: m.CakeArtFooter }))
);
const QuickViewModal = lazy(() =>
  import('./components/QuickViewModal').then((m) => ({ default: m.QuickViewModal }))
);
const CartDrawer = lazy(() =>
  import('./components/CartDrawer').then((m) => ({ default: m.CartDrawer }))
);

const DEFAULT_CART: CartItem[] = [
  {
    id: 'initial-truffle',
    productId: 'belgian-truffle-noir',
    name: 'Belgian Truffle Noir',
    image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80',
    weight: '1kg (Serves 8-10)',
    price: 1388,
    quantity: 1,
    message: 'Happy Anniversary Mom & Dad',
  },
];

export const App: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('cc_cart_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return DEFAULT_CART;
  });
  const [selectedZoneName, setSelectedZoneName] = useState<string>(() => {
    try {
      return localStorage.getItem('cc_zone_v1') || VADODARA_ZONES[0].name;
    } catch {
      return VADODARA_ZONES[0].name;
    }
  });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [quickViewCake, setQuickViewCake] = useState<CakeProduct | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem('cc_cart_v1', JSON.stringify(cartItems));
    } catch {}
  }, [cartItems]);

  useEffect(() => {
    try {
      localStorage.setItem('cc_zone_v1', selectedZoneName);
    } catch {}
  }, [selectedZoneName]);

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const cartSubtotal = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 25, restDelta: 0.001 });

  const triggerAddCelebration = async () => {
    const { default: confetti } = await import('canvas-confetti');
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.8 },
      colors: ['#E86C60', '#F6C5C0', '#D4A373', '#FFFFFF'],
    });
  };

  const handleAddToCart = (cake: CakeProduct, weight: string, message?: string) => {
    const weightObj = cake.weights.find((w) => w.weight === weight) || cake.weights[0];
    const price = Math.round(cake.basePrice * weightObj.priceMultiplier);
    const existingIndex = cartItems.findIndex(
      (item) => item.productId === cake.id && item.weight === weight && item.message === message
    );

    if (existingIndex > -1) {
      setCartItems((prev) =>
        prev.map((item, idx) =>
          idx === existingIndex ? { ...item, quantity: item.quantity + 1 } : item
        )
      );
    } else {
      const newItem: CartItem = {
        id: `${cake.id}-${Date.now()}`,
        productId: cake.id,
        name: cake.name,
        image: cake.image,
        weight,
        price,
        quantity: 1,
        message,
      };
      setCartItems((prev) => [newItem, ...prev]);
    }

    triggerAddCelebration();
    setIsCartOpen(true);
  };


  const handleUpdateQuantity = (id: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) => {
          if (item.id === id) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const handleRemoveItem = (id: string) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };


  const scrollToDelivery = () => {
    const el = document.getElementById('delivery-radar');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="bg-[#FDFBF7] min-h-screen text-[#2B2523] selection:bg-[#E86C60]/20 selection:text-[#E86C60]">
      {/* Top Luxury Reading/Scroll Progress Bar */}
      <motion.div
        style={{ scaleX }}
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[2.5px] bg-gradient-to-r from-[#E5B97A] via-[#E86C60] to-[#C68B59] origin-left z-[60] pointer-events-none"
      />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-full focus:bg-[#2B2523] focus:text-white focus:text-sm focus:font-semibold"
      >
        Skip to content
      </a>
      {/* 1. Cake Art Header: Top Utility Bar + Sticky Main Navigation */}
      <CakeArtHeader
        cartCount={cartCount}
        cartSubtotal={cartSubtotal}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenDelivery={scrollToDelivery}
      />

      {/* Main Flow */}
      <main id="main-content" tabIndex={-1} className="overflow-x-clip w-full max-w-full focus:outline-none">
        {/* 0. Opening scroll story: the cheesecake ganache pour */}
        <SectionBoundary name="CheesecakeStory">
          <ScrollStoryShowcase
            story={CHEESECAKE_STORY}
            eager
            topInset={64}
            pageColor="#FDFBF7"
            blendBottom={false}
            priceLabel={`From ₹${BLUEBERRY_CHEESECAKE.basePrice} · ${BLUEBERRY_CHEESECAKE.weights[0].weight}`}
            onOrder={() => handleAddToCart(BLUEBERRY_CHEESECAKE, BLUEBERRY_CHEESECAKE.weights[0].weight)}
            onCustomize={() => setQuickViewCake(BLUEBERRY_CHEESECAKE)}
          />
        </SectionBoundary>

        {/* 0.5 Second scroll story: the Art of the Cake, built tier by tier (dark studio) */}
        <SectionBoundary name="ArtOfCakeStory">
          <ScrollStoryShowcase
            story={ART_OF_CAKE_STORY}
            topInset={64}
            pageColor="#FDFBF7"
            blendTop
            topColor="#E9DECE"
            priceLabel={`From ₹${TRUFFLE_NOIR.basePrice} · ${TRUFFLE_NOIR.weights[0].weight}`}
            onOrder={() => handleAddToCart(TRUFFLE_NOIR, TRUFFLE_NOIR.weights[0].weight)}
            onCustomize={() => setQuickViewCake(TRUFFLE_NOIR)}
          />
        </SectionBoundary>

        {/* 1. Hero Section ("Our Bakery Creations" floral slide) — hidden for now, code kept.
            Flip SHOW_FLORAL_HERO to true to bring it back. */}
        {SHOW_FLORAL_HERO && (
          <CakeArtHero
            featuredCakes={CAKE_PRODUCTS}
            onOrderCake={(cake, weight) => handleAddToCart(cake, weight)}
          />
        )}

        {/* 1.5 Scroll-Scrubbed Exploded Signature Cake (layer-by-layer deconstruction) */}
        <SectionBoundary name="ExplodedCake">
          <Suspense fallback={<div className="h-svh bg-[#ECE0C9]" />}>
            <ExplodedCakeShowcase
              topInset={64}
              pageColor="#FDFBF7"
              onCustomize={() => setQuickViewCake(SIGNATURE_LAYER_CAKE)}
              onOrder={() => handleAddToCart(SIGNATURE_LAYER_CAKE, SIGNATURE_LAYER_CAKE.weights[1].weight)}
            />
          </Suspense>
        </SectionBoundary>

        {/* 2. Pinned Horizontal Scroll-Driven Flavour Showcase */}
        <FlavourScrollShowcase
          products={CAKE_PRODUCTS}
          onAddToCart={(cake, weight) => handleAddToCart(cake, weight)}
          onSelectProduct={(cake) => setQuickViewCake(cake)}
        />

        {/* 3. Circular Categories Showcase */}
        <CakeArtCategories
          onSelectCategory={(catId) => setActiveCategory(catId)}
        />

        {/* 4. Cake Art Shop (Our Sweet Creations Grid + Optional Box Builder) */}
        <CakeArtShop
          products={[...CAKE_PRODUCTS, ...FLORAL_BOUQUETS]}
          activeCategory={activeCategory}
          onSelectCategory={(catId) => setActiveCategory(catId)}
          onSelectProduct={(cake) => setQuickViewCake(cake)}
          onAddToCart={(cake, weight, msg) => handleAddToCart(cake, weight, msg)}
        />

        {/* 5. STACKS Pinned Scroll-Story Pancake Bar (Interactive Syrup Dye + 3-Layer Stack) */}
        <SectionBoundary name="Stacks">
          <Suspense fallback={<div className="h-svh bg-[#FAF2D8]" />}>
          <StacksPancakeShowcase
            stacksProducts={CAKE_PRODUCTS.filter((p) => p.category === 'stacks')}
            onAddToCart={(cake, weight, msg) => handleAddToCart(cake, weight, msg)}
          />
        </Suspense>
        </SectionBoundary>

        {/* 6. Scroll-Scrubbed 3D Floral Couture Bloom Experience (Sunlit Ivory) */}
        <SectionBoundary name="FloralBloom">
          <Suspense fallback={<div className="h-svh bg-[#EAE3D7]" />}>
          <FloralBloomScrollShowcase
            onExploreWedding={() => {
              setActiveCategory('flowers');
              const el = document.getElementById('shop');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }}
          />
        </Suspense>
        </SectionBoundary>

        {/* 6.5 3D Curved Motion Floral Bouquets Ribbon */}
        <SectionBoundary name="FloralRibbon">
          <Suspense fallback={<div className="h-[520px] bg-[#FAF5EE]" />}>
          <FloralRibbonShowcase
            bouquets={FLORAL_BOUQUETS}
            onSelectBouquet={(bouquet) => setQuickViewCake(bouquet)}
            onAddToCart={(bouquet, weight) => handleAddToCart(bouquet, weight)}
            onExploreAllBouquets={() => {
              setActiveCategory('flowers');
              const el = document.getElementById('shop');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }}
          />
        </Suspense>
        </SectionBoundary>

        {/* 6.8 Interactive Three.js 3D Cupcake Atelier & Glaze Bar (Below Florals) */}
        <SectionBoundary name="Cupcake">
          <Suspense fallback={<div className="h-[620px] bg-[#1B0B04]" />}>
          <CupcakeAtelierShowcase
            onAddToCart={(cake, weight, msg) => handleAddToCart(cake, weight, msg)}
          />
        </Suspense>
        </SectionBoundary>

        {/* 7. About Our Bakery: Welcome Story & The Purity Benchmark */}
        <CakeArtAbout />

        {/* 6–11. Below-the-Fold Sections (Code-Split for Fast Mobile Load) */}
        <Suspense fallback={<div className="h-40" />}>
          <CakeArtPromoBanner onOpenDelivery={scrollToDelivery} />
          <DeliveryRadar
            selectedZoneName={selectedZoneName}
            onSelectZoneName={setSelectedZoneName}
          />
          <CakeArtRecipes />
          <ReviewsSection />
          <CakeArtInstagram />
        </Suspense>
      </main>

      {/* 12. Classic Cake Art Footer */}
      <Suspense fallback={null}>
        <CakeArtFooter />
      </Suspense>

      {/* Modals */}
      <Suspense fallback={null}>
        <QuickViewModal
          cake={quickViewCake}
          onClose={() => setQuickViewCake(null)}
          onAddToCart={handleAddToCart}
        />
        <CartDrawer
          isOpen={isCartOpen}
          onClose={() => setIsCartOpen(false)}
          items={cartItems}
          selectedZoneName={selectedZoneName}
          onSelectZoneName={setSelectedZoneName}
          onUpdateQuantity={handleUpdateQuantity}
          onRemoveItem={handleRemoveItem}
          onClearCart={handleClearCart}
        />
      </Suspense>
    </div>
  );
};

export default App;
