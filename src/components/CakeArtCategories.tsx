import React from 'react';

interface CakeArtCategoriesProps {
  onSelectCategory: (category: string) => void;
}

export const CakeArtCategories: React.FC<CakeArtCategoriesProps> = ({ onSelectCategory }) => {
  const categories = [
    {
      id: 'birthday',
      title: 'Birthday Cakes',
      subtitle: 'Rasmalai, Biscoff, Red Velvet',
      image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=400&q=80',
    },
    {
      id: 'wedding',
      title: 'Wedding Tiers',
      subtitle: 'Grand 2 & 3-Tier Centerpieces',
      image: 'https://images.unsplash.com/photo-1535254973040-607b474cb50d?auto=format&fit=crop&w=400&q=80',
    },
    {
      id: 'truffle',
      title: 'Belgian Truffles',
      subtitle: '54% Callebaut Cocoa Decadence',
      image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=400&q=80',
    },
    {
      id: 'cheesecake',
      title: 'Baked Cheesecakes',
      subtitle: 'New York Style Wild Blueberry',
      image: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=400&q=80',
    },
    {
      id: 'cupcakes',
      title: 'Cupcakes & Lava',
      subtitle: 'Molten Fudge & Assorted Bites',
      image: 'https://images.unsplash.com/photo-1576618148400-f54bed99fcfd?auto=format&fit=crop&w=400&q=80',
    },
  ];

  return (
    <section className="py-16 md:py-20 bg-[#FFFFFF] border-b border-[#EFEAE4]">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        
        {/* Section Title */}
        <div className="text-center max-w-xl mx-auto mb-12">
          <span className="font-script text-2xl text-[#E86C60] block mb-1">
            Delicious Flavors
          </span>
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-[#2B2523] tracking-tight">
            Explore Our Cake Art Categories
          </h2>
          <div className="w-16 h-0.5 bg-[#E86C60] mx-auto mt-3" />
        </div>

        {/* Categories Circular Showcase */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 sm:gap-8">
          {categories.map((cat) => (
            <a
              key={cat.id}
              href="#shop"
              onClick={() => onSelectCategory(cat.id)}
              className="flex flex-col items-center text-center group cursor-pointer last:col-span-2 sm:last:col-span-1"
            >
              {/* Circular Framed Photo */}
              <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full p-1.5 border-2 border-dashed border-[#E8DCD5] group-hover:border-[#E86C60] transition-colors mb-4">
                <div className="w-full h-full rounded-full overflow-hidden bg-stone-100 shadow-inner">
                  <img
                    src={cat.image}
                    alt={cat.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ease-out"
                  />
                </div>
              </div>

              <h3 className="font-serif font-bold text-base text-[#2B2523] group-hover:text-[#E86C60] transition-colors">
                {cat.title}
              </h3>
              <p className="text-xs text-[#5E524D] mt-0.5">
                {cat.subtitle}
              </p>
            </a>
          ))}
        </div>

      </div>
    </section>
  );
};
