import React from 'react';
import { Heart } from 'lucide-react';
import { INSTAGRAM_PHOTOS } from '../data/mockData';

export const CakeArtInstagram: React.FC = () => {
  return (
    <section className="py-16 bg-[#FFFFFF] border-b border-[#EFEAE4]">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 mb-8 text-center">
        <span className="font-script text-2xl text-[#E86C60] block mb-1">
          Sweet Moments
        </span>
        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#2B2523] flex items-center justify-center gap-2">
          {/* Instagram SVG Icon */}
          <svg className="w-6 h-6 text-[#E86C60]" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
          </svg>
          <span>Follow Us @CakeConnection</span>
        </h2>
        <p className="text-xs text-[#5E524D] mt-1">
          Tag #CakeArtVadodara to be featured on our official celebration story.
        </p>
      </div>

      {/* 6-Photo Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 px-2 sm:px-4">
        {INSTAGRAM_PHOTOS.map((photo) => (
          <a
            key={photo.id}
            href="https://www.instagram.com/"
            target="_blank"
            rel="noreferrer"
            className="relative aspect-square overflow-hidden rounded-xl group cursor-pointer"
          >
            <img
              src={photo.image}
              alt="Cake Art Instagram"
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ease-out"
            />
            <div className="absolute inset-0 bg-[#E86C60]/75 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white">
              <Heart className="w-6 h-6 fill-white mb-1" />
              <span className="text-xs font-bold font-mono">{photo.likes} Likes</span>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
};
