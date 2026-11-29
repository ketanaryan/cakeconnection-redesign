import React, { useState } from 'react';
import { motion, useScroll, useSpring } from 'motion/react';
import { CakeArtHeader } from './components/CakeArtHeader';
import { CakeArtHero } from './components/CakeArtHero';
import { FlavourScrollShowcase } from './components/FlavourScrollShowcase';
import { CakeArtCategories } from './components/CakeArtCategories';
import { CakeArtAbout } from './components/CakeArtAbout';
import { CakeArtShop } from './components/CakeArtShop';
import { CakeCustomizer } from './components/CakeCustomizer';
import { CakeArtPromoBanner } from './components/CakeArtPromoBanner';
import { DeliveryRadar } from './components/DeliveryRadar';
import { CakeArtRecipes } from './components/CakeArtRecipes';
import { ReviewsSection } from './components/ReviewsSection';
import { CakeArtInstagram } from './components/CakeArtInstagram';
import { CakeArtFooter } from './components/CakeArtFooter';
import { LiveOrderToast } from './components/LiveOrderToast';
import { QuickViewModal } from './components/QuickViewModal';
import { CartDrawer } from './components/CartDrawer';
import { CAKE_PRODUCTS } from './data/mockData';
import { CakeProduct, CartItem, CustomCakeConfig } from './types';
import confetti from 'canvas-confetti';

export const App: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [cartItems, setCartItems] = useState<CartItem[]>([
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
  ]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [quickViewCake, setQuickViewCake] = useState<CakeProduct | null>(null);

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const cartSubtotal = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 25, restDelta: 0.001 });

  const triggerAddCelebration = () => {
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

  const handleAddCustomCake = (config: CustomCakeConfig) => {
    const newItem: CartItem = {
      id: `custom-${Date.now()}`,
      name: `Custom Atelier: ${config.tier.toUpperCase()} ${config.flavor}`,
      image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=600&q=80',
      weight: config.weight,
      price: config.calculatedPrice,
      quantity: 1,
      message: config.messageOnCake,
      isCustom: true,
      customDetails: config,
    };

    setCartItems((prev) => [newItem, ...prev]);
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

  const scrollToStudio = () => {
    const el = document.getElementById('custom-studio');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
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
        className="fixed top-0 left-0 right-0 h-[2.5px] bg-gradient-to-r from-[#E5B97A] via-[#E86C60] to-[#C68B59] origin-left z-[60] pointer-events-none"
      />
      {/* 1. Cake Art Header: Top Utility Bar + Sticky Main Navigation */}
      <CakeArtHeader
        cartCount={cartCount}
        cartSubtotal={cartSubtotal}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenStudio={scrollToStudio}
        onOpenDelivery={scrollToDelivery}
      />

      {/* Main Flow */}
      <main className="overflow-x-clip w-full max-w-full">
        {/* 2. Hero Section: Slider Revolution Style */}
        <CakeArtHero
          featuredCakes={CAKE_PRODUCTS}
          onOrderCake={(cake, weight) => handleAddToCart(cake, weight)}
          onOpenStudio={scrollToStudio}
        />

        {/* 2.5 Pinned Horizontal Scroll-Driven Flavour Showcase */}
        <FlavourScrollShowcase
          products={CAKE_PRODUCTS}
          onAddToCart={(cake, weight) => handleAddToCart(cake, weight)}
          onSelectProduct={(cake) => setQuickViewCake(cake)}
        />

        {/* 3. Circular Categories Showcase */}
        <CakeArtCategories
          onSelectCategory={(catId) => setActiveCategory(catId)}
        />

        {/* 4. About Our Bakery: The Secret of Cake Art */}
        <CakeArtAbout />

        {/* 5. Cake Art Shop (WooCommerce Grid) */}
        <CakeArtShop
          products={CAKE_PRODUCTS}
          activeCategory={activeCategory}
          onSelectCategory={(catId) => setActiveCategory(catId)}
          onSelectProduct={(cake) => setQuickViewCake(cake)}
          onAddToCart={(cake, weight) => handleAddToCart(cake, weight)}
        />

        {/* 6. 3D Bespoke Custom Cake Atelier */}
        <CakeCustomizer onAddToCart={handleAddCustomCake} />

        {/* 7. Parallax Midnight Surprise Promotional Banner */}
        <CakeArtPromoBanner onOpenDelivery={scrollToDelivery} />

        {/* 8. Vadodara Express Delivery Radar */}
        <DeliveryRadar />

        {/* 9. Our Baking Journal & Recipes */}
        <CakeArtRecipes />

        {/* 10. Customer Testimonials */}
        <ReviewsSection />

        {/* 11. Edge-to-Edge Instagram Feed */}
        <CakeArtInstagram />
      </main>

      {/* 12. Classic Cake Art Footer */}
      <CakeArtFooter />

      {/* Quick View Modal */}
      <QuickViewModal
        cake={quickViewCake}
        onClose={() => setQuickViewCake(null)}
        onAddToCart={handleAddToCart}
      />

      {/* Slide-over Commerce Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
      />
      {/* Live Social Proof Order Notification */}
      <LiveOrderToast />
    </div>
  );
};

export default App;
