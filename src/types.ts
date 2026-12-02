export interface CakeProduct {
  id: string;
  name: string;
  category: 'all' | 'birthday' | 'wedding' | 'truffle' | 'cheesecake' | 'cupcakes' | 'stacks' | 'flowers';
  tagline: string;
  description: string;
  basePrice: number; // for 500g
  originalPrice?: number;
  rating: number;
  reviewsCount: number;
  image: string;
  prepTime: string;
  isBestseller?: boolean;
  isNew?: boolean;
  flavors: string[];
  allergens: string[];
  weights: { weight: string; priceMultiplier: number }[];
}

export interface CustomCakeConfig {
  tier: 'single' | 'double' | 'heart';
  flavor: string;
  weight: string;
  frosting: string;
  topper: string;
  messageOnCake: string;
  deliverySlot: 'express' | 'evening' | 'midnight';
  eggless: boolean;
  calculatedPrice: number;
}

export interface CartItem {
  id: string;
  productId?: string;
  name: string;
  image: string;
  weight: string;
  price: number;
  quantity: number;
  message?: string;
  isCustom?: boolean;
  customDetails?: Partial<CustomCakeConfig>;
}

export interface DeliveryZone {
  name: string;
  area: string;
  etaMinutes: number;
  midnightAvailable: boolean;
  minOrder: number;
}

export interface Review {
  id: string;
  author: string;
  location: string;
  occasion: string;
  rating: number;
  date: string;
  cakeName: string;
  comment: string;
  verifiedSource: 'Google Reviews' | 'Justdial' | 'Instagram Direct';
}

export interface RecipeArticle {
  id: string;
  title: string;
  category: string;
  date: string;
  author: string;
  readTime: string;
  image: string;
  summary: string;
}
