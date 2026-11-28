import React from 'react';
import { PhoneCall, Mail, MapPin, Clock, ShieldCheck, Heart, Sparkles, Send } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#090706] text-stone-300 pt-20 pb-12 border-t border-white/10 relative overflow-hidden">
      {/* Background ambient wash */}
      <div className="ambient-glow -bottom-32 left-1/2 -translate-x-1/2 w-[50rem] h-[20rem] bg-amber-700/10 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Top Banner: Midnight Surprise & Concierge Consultation */}
        <div className="p-8 md:p-10 rounded-3xl bg-gradient-to-r from-stone-900 via-[#181310] to-stone-900 border border-white/10 mb-16 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-2xl">
          <div className="max-w-xl">
            <span className="text-[10px] uppercase tracking-widest text-amber-400 font-bold block mb-1">
              Bespoke Wedding & Milestone Tier Consultations
            </span>
            <h3 className="text-2xl md:text-3xl font-bold font-display text-white">
              Planning a Grand 3-Tier Celebration or Corporate Gala?
            </h3>
            <p className="text-xs md:text-sm text-stone-300 mt-2 leading-relaxed">
              Connect directly with our Master Pâtissier for private tastings, custom fondant sketches, and venue deliveries across Gujarat.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href="https://wa.me/917203824012?text=Hello%20Cake%20Connection,%20I%20would%20like%20to%20discuss%20a%20multi-tier%20bespoke%20celebration%20cake"
              target="_blank"
              rel="noreferrer"
              className="px-6 py-3.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all shadow-lg"
            >
              <Send className="w-4 h-4" />
              <span>WhatsApp Concierge</span>
            </a>

            <a
              href="tel:+917203824012"
              className="px-6 py-3.5 rounded-full bg-stone-900 border border-white/10 text-stone-200 hover:text-white hover:border-amber-500/40 text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all"
            >
              <PhoneCall className="w-4 h-4 text-amber-400" />
              <span>Call +91 72038 24012</span>
            </a>
          </div>
        </div>

        {/* 4 Column Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-16 border-b border-white/10">
          
          {/* Brand & Manifesto (Col 1-4) */}
          <div className="lg:col-span-4 flex flex-col items-start">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-amber-600 via-amber-400 to-amber-200 flex items-center justify-center text-stone-950 font-serif font-bold text-xl shadow-md">
                C
              </div>
              <span className="font-display font-bold text-xl text-white tracking-tight">
                Cake Connection
              </span>
            </div>

            <p className="text-xs text-stone-400 leading-relaxed mb-6 max-w-sm">
              Vadodara&apos;s premier live confectionery atelier. Dedicated 100% eggless ovens, imported Belgian chocolate, and guaranteed express doorstep & midnight deliveries.
            </p>

            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-950/80 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>100% Pure Vegetarian Kitchen Guarantee</span>
            </div>
          </div>

          {/* Outlets & Hub Locations (Col 5-7) */}
          <div className="lg:col-span-3">
            <h4 className="text-xs uppercase tracking-widest text-amber-400 font-bold mb-4">
              Atelier Hubs in Vadodara
            </h4>
            <ul className="space-y-4 text-xs text-stone-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-stone-200 block">Flagship Bakery & Oven Hub:</strong>
                  Near Darbar Chowkdi, Manjalpur, Vadodara, Gujarat 390011
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-stone-200 block">Alkapuri Concierge Desk:</strong>
                  R.C. Dutt Road, Alkapuri, Vadodara, Gujarat 390007
                </div>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-amber-500 shrink-0" />
                <div>
                  <span className="text-stone-200 font-medium">Daily Service:</span> 9:00 AM – 12:30 AM
                </div>
              </li>
            </ul>
          </div>

          {/* Quick Links & Categories (Col 8-9) */}
          <div className="lg:col-span-2">
            <h4 className="text-xs uppercase tracking-widest text-amber-400 font-bold mb-4">
              Celebration Vault
            </h4>
            <ul className="space-y-2 text-xs text-stone-400">
              <li>
                <a href="#signature-cakes" className="hover:text-amber-300 transition-colors">
                  Belgian Truffles
                </a>
              </li>
              <li>
                <a href="#signature-cakes" className="hover:text-amber-300 transition-colors">
                  Kashmiri Rasmalai
                </a>
              </li>
              <li>
                <a href="#custom-studio" className="hover:text-amber-300 transition-colors">
                  Custom Atelier Studio
                </a>
              </li>
              <li>
                <a href="#combos" className="hover:text-amber-300 transition-colors">
                  Flower Combos
                </a>
              </li>
              <li>
                <a href="#delivery-radar" className="hover:text-amber-300 transition-colors">
                  Vadodara Express Delivery
                </a>
              </li>
              <li>
                <a href="#reviews" className="hover:text-amber-300 transition-colors">
                  1,200+ Verified Reviews
                </a>
              </li>
            </ul>
          </div>

          {/* Contact & Hotline (Col 10-12) */}
          <div className="lg:col-span-3">
            <h4 className="text-xs uppercase tracking-widest text-amber-400 font-bold mb-4">
              Direct Contact
            </h4>
            <div className="space-y-3 text-xs text-stone-400">
              <a
                href="tel:+917203824012"
                className="flex items-center gap-2 text-white hover:text-amber-400 transition-colors"
              >
                <PhoneCall className="w-4 h-4 text-amber-500" />
                <span>+91 72038 24012 (Main Line)</span>
              </a>
              <a
                href="tel:+919033304707"
                className="flex items-center gap-2 text-stone-300 hover:text-amber-400 transition-colors"
              >
                <PhoneCall className="w-4 h-4 text-stone-500" />
                <span>+91 90333 04707 (Outlet)</span>
              </a>
              <a
                href="mailto:order.cakeconnection@gmail.com"
                className="flex items-center gap-2 text-stone-300 hover:text-amber-400 transition-colors"
              >
                <Mail className="w-4 h-4 text-amber-500" />
                <span>order.cakeconnection@gmail.com</span>
              </a>

              <div className="pt-3">
                <span className="text-[10px] text-stone-500 block mb-1">OFFICIAL WEBSITE</span>
                <span className="text-stone-300 font-mono text-xs">cakeconnection.in</span>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Legal & Copyright Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-[11px] text-stone-500 gap-4">
          <div>
            &copy; {new Date().getFullYear()} Cake Connection. All rights reserved. Handcrafted with passion in Vadodara.
          </div>

          <div className="flex items-center gap-6">
            <a href="#" className="hover:text-stone-300 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-stone-300 transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-stone-300 transition-colors">FSSAI Compliance</a>
            <a href="#" className="hover:text-stone-300 transition-colors">Refund & Cancellation</a>
          </div>
        </div>

      </div>
    </footer>
  );
};
