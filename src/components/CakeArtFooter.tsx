import React, { useState } from 'react';
import { Phone, Mail, MapPin, Clock, ShieldCheck, Send, ArrowUp, CheckCircle2, X } from 'lucide-react';

const POLICY_COPY: Record<string, { title: string; body: string }> = {
  privacy: {
    title: 'Privacy Policy',
    body: 'Cake Connection collects only your delivery address, contact number, and custom celebration message solely to bake and dispatch your order via our Vadodara delivery fleet. We never sell or share customer details.',
  },
  terms: {
    title: 'Terms & Fresh-Bake Guarantee',
    body: 'All cakes are baked 100% eggless to order at our Manjalpur atelier. Express orders dispatch within 90 minutes; midnight surprise deliveries arrive between 11:30 PM and 12:15 AM.',
  },
  fssai: {
    title: 'FSSAI & 100% Vegetarian Compliance',
    body: 'Our kitchen operates strictly as a dedicated 100% pure vegetarian facility—zero eggs, zero gelatin, and temperature-monitored Callebaut couverture storage.',
  },
};

export const CakeArtFooter: React.FC = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [activePolicy, setActivePolicy] = useState<keyof typeof POLICY_COPY | null>(null);

  return (
    <footer id="contact" className="bg-[#2B2523] text-[#EFEAE4] pt-16 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        
        {/* Newsletter Subscription Strip (Classic Cake Art Footer Banner) */}
        <div className="p-8 sm:p-10 rounded-2xl bg-[#352E2C] border border-[#443B38] mb-16 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-xl">
          <div className="max-w-md">
            <span className="font-script text-2xl text-[#E86C60] block">
              Sweet Treats in Your Inbox
            </span>
            <h3 className="font-serif text-2xl font-bold text-white">
              Subscribe & Get ₹100 Off Your First Order
            </h3>
            <p className="text-xs text-stone-300 mt-1">
              Receive secret festival menus, chef recipes, and exclusive midnight delivery slots.
            </p>
          </div>

          {subscribed ? (
            <div className="flex items-center gap-3 px-5 py-3.5 rounded-2xl bg-[#1F3323] border border-emerald-700/70 text-emerald-200 text-xs sm:text-sm font-medium max-w-md w-full">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <span>
                Welcome to Cake Connection! Mention <strong className="text-white">SWEET100</strong> on WhatsApp checkout for ₹100 off.
              </span>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!email.trim()) return;
                setSubscribed(true);
                setEmail('');
              }}
              className="flex flex-col sm:flex-row gap-2 max-w-md w-full"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address..."
                className="py-3 px-4 rounded-full bg-[#2B2523] border border-[#4E4440] text-xs text-white placeholder:text-stone-500 focus:outline-none focus:border-[#E86C60] flex-1"
              />
              <button
                type="submit"
                className="py-3 px-6 rounded-full bg-[#E86C60] hover:bg-[#D65549] text-white font-bold text-xs uppercase tracking-wider transition-all shadow-md shrink-0 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>Subscribe</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          )}
        </div>

        {/* 4 Column Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-14 border-b border-[#3D3532]">
          
          {/* Brand Manifesto (Col 1-4) */}
          <div className="lg:col-span-4 flex flex-col items-start">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-[#FDF2F0] text-[#E86C60] flex items-center justify-center font-serif text-xl font-bold shadow">
                C
              </div>
              <div>
                <span className="font-serif text-xl font-bold text-white block leading-none">
                  Cake Connection
                </span>
                <span className="font-script text-sm text-[#E86C60]">
                  Handmade Cake Art Vadodara
                </span>
              </div>
            </div>

            <p className="text-xs text-stone-300 leading-relaxed mb-5 max-w-sm">
              Vadodara&apos;s premier live confectionery atelier. Pure 100% eggless ovens, authentic Callebaut chocolate, and guaranteed express doorstep & midnight deliveries.
            </p>

            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#1F3323] text-emerald-300 border border-emerald-800 text-xs font-semibold">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>100% Vegetarian Certified Kitchen</span>
            </div>
          </div>

          {/* Outlets & Hub Locations (Col 5-7) */}
          <div className="lg:col-span-3">
            <h4 className="font-serif text-sm font-bold text-white uppercase tracking-wider mb-4 border-b border-[#3D3532] pb-2">
              Atelier Hubs
            </h4>
            <ul className="space-y-3.5 text-xs text-stone-300">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#E86C60] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white block">Flagship Hub:</strong>
                  Near Darbar Chowkdi, Manjalpur, Vadodara 390011
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#E86C60] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white block">Concierge Desk:</strong>
                  R.C. Dutt Road, Alkapuri, Vadodara 390007
                </div>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[#E86C60] shrink-0" />
                <div>
                  <span className="text-white font-medium">Daily Service:</span> 9:00 AM – 12:30 AM
                </div>
              </li>
            </ul>
          </div>

          {/* Quick Categories (Col 8-9) */}
          <div className="lg:col-span-2">
            <h4 className="font-serif text-sm font-bold text-white uppercase tracking-wider mb-4 border-b border-[#3D3532] pb-2">
              Our Cakes
            </h4>
            <ul className="space-y-2 text-xs text-stone-300">
              <li>
                <a href="#shop" className="hover:text-[#E86C60] transition-colors">
                  Birthday Specials
                </a>
              </li>
              <li>
                <a href="#shop" className="hover:text-[#E86C60] transition-colors">
                  Wedding Tiers
                </a>
              </li>
              <li>
                <a href="#shop" className="hover:text-[#E86C60] transition-colors">
                  Belgian Truffles
                </a>
              </li>
              <li>
                <a href="#shop" className="hover:text-[#E86C60] transition-colors">
                  Baked Cheesecakes
                </a>
              </li>
              <li>
                <a href="#cupcake-atelier" className="hover:text-[#E86C60] transition-colors">
                  Cupcake 3D Atelier
                </a>
              </li>
              <li>
                <a href="#pancake-stacks" className="hover:text-[#E86C60] transition-colors">
                  STACKS Pancake Bar
                </a>
              </li>
              <li>
                <a href="#recipes" className="hover:text-[#E86C60] transition-colors">
                  Baking Journal
                </a>
              </li>
            </ul>
          </div>

          {/* Direct Contact (Col 10-12) */}
          <div className="lg:col-span-3">
            <h4 className="font-serif text-sm font-bold text-white uppercase tracking-wider mb-4 border-b border-[#3D3532] pb-2">
              Direct Contact
            </h4>
            <div className="space-y-3 text-xs text-stone-300">
              <a
                href="tel:+917203824012"
                className="flex items-center gap-2 text-white hover:text-[#E86C60] transition-colors font-medium"
              >
                <Phone className="w-4 h-4 text-[#E86C60]" />
                <span>+91 72038 24012 (Direct Hotline)</span>
              </a>
              <a
                href="tel:+919033304707"
                className="flex items-center gap-2 text-stone-300 hover:text-[#E86C60] transition-colors"
              >
                <Phone className="w-4 h-4 text-stone-500" />
                <span>+91 90333 04707 (Outlet)</span>
              </a>
              <a
                href="mailto:order.cakeconnection@gmail.com"
                className="flex items-center gap-2 text-stone-300 hover:text-[#E86C60] transition-colors"
              >
                <Mail className="w-4 h-4 text-[#E86C60]" />
                <span>order.cakeconnection@gmail.com</span>
              </a>

              <div className="pt-2">
                <span className="text-[10px] text-stone-400 block mb-0.5">OFFICIAL WEBSITE</span>
                <span className="text-white font-mono text-xs">cakeconnection.in</span>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Legal & Copyright Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-[11px] text-stone-400 gap-4 text-center sm:text-left">
          <div>
            &copy; {new Date().getFullYear()} Cake Connection. All rights reserved. Handcrafted with love in Vadodara.
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 justify-center sm:justify-start">
            <button type="button" onClick={() => setActivePolicy('privacy')} className="hover:text-white transition-colors cursor-pointer">
              Privacy Policy
            </button>
            <button type="button" onClick={() => setActivePolicy('terms')} className="hover:text-white transition-colors cursor-pointer">
              Terms of Service
            </button>
            <button type="button" onClick={() => setActivePolicy('fssai')} className="hover:text-white transition-colors cursor-pointer">
              FSSAI Compliance
            </button>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="px-4 py-1.5 rounded-full bg-[#3D3532] hover:bg-[#C68B59] text-white font-bold text-[11px] flex items-center gap-1.5 transition-colors shadow-sm cursor-pointer"
            >
              <span>Back to Top</span>
              <ArrowUp className="w-3 h-3" />
            </button>
          </div>
        </div>

        {activePolicy && (
          <div
            onClick={() => setActivePolicy(null)}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl bg-[#FDFBF7] text-[#2B2523] p-6 shadow-2xl border border-[#EFEAE4]"
            >
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-serif text-xl font-bold">{POLICY_COPY[activePolicy].title}</h4>
                <button
                  type="button"
                  onClick={() => setActivePolicy(null)}
                  className="p-1.5 rounded-full hover:bg-stone-100 text-stone-500 cursor-pointer"
                  aria-label="Close policy dialog"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs sm:text-sm text-[#5E524D] leading-relaxed mb-5">
                {POLICY_COPY[activePolicy].body}
              </p>
              <button
                type="button"
                onClick={() => setActivePolicy(null)}
                className="w-full py-2.5 rounded-full bg-[#E86C60] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                Got It
              </button>
            </div>
          </div>
        )}

      </div>
    </footer>
  );
};
