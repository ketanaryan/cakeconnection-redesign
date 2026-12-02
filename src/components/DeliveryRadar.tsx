import React, { useState } from 'react';
import { MapPin, Clock, Moon, CheckCircle, Shield, Truck } from 'lucide-react';
import { VADODARA_ZONES } from '../data/mockData';

interface DeliveryRadarProps {
  selectedZoneName?: string;
  onSelectZoneName?: (zoneName: string) => void;
}

export const DeliveryRadar: React.FC<DeliveryRadarProps> = ({
  selectedZoneName,
  onSelectZoneName,
}) => {
  const [localZone, setLocalZone] = useState(VADODARA_ZONES[0].name);
  const [searchQuery, setSearchQuery] = useState('');

  const activeName = selectedZoneName ?? localZone;
  const selectedZone = VADODARA_ZONES.find((z) => z.name === activeName) || VADODARA_ZONES[0];

  const handleSelectZone = (name: string) => {
    setLocalZone(name);
    onSelectZoneName?.(name);
  };

  const filteredZones = VADODARA_ZONES.filter(
    (z) =>
      z.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      z.area.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <section id="delivery-radar" className="py-20 md:py-28 bg-[#FFFFFF] border-b border-[#EFEAE4]">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="font-script text-3xl text-[#E86C60] block mb-1">
            Doorstep Express
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-[#2B2523] tracking-tight">
            Vadodara Express Delivery Radar
          </h2>
          <p className="text-sm text-[#5E524D] mt-3">
            From our Manjalpur flagship ovens to Alkapuri, Gotri, and beyond. Every cake travels in temperature-regulated cold vans so your frosting arrives crisp and fresh.
          </p>
          <div className="w-16 h-0.5 bg-[#E86C60] mx-auto mt-4" />
        </div>

        {/* Radar Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Interactive Locality Selector */}
          <div className="lg:col-span-7">
            <div className="cakeart-card p-6 bg-white border border-[#EFEAE4]">
              
              <div className="mb-6">
                <div className="text-xs uppercase tracking-wider text-[#E86C60] font-bold mb-2">
                  Select Your Locality in Vadodara
                </div>
                <div className="relative">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search area (e.g. Alkapuri, Gotri, Manjalpur, Vasna, Karelibaug)..."
                    className="w-full py-3 px-4 pl-10 rounded-xl bg-stone-50 border border-stone-200 text-sm text-[#2B2523] focus:outline-none focus:border-[#E86C60] placeholder:text-stone-400"
                  />
                  <MapPin className="w-4 h-4 text-[#E86C60] absolute left-3.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              {/* Neighborhoods List */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[360px] overflow-y-auto pr-1">
                {filteredZones.map((zone) => {
                  const isSelected = selectedZone.name === zone.name;
                  return (
                    <button
                      key={zone.name}
                      onClick={() => handleSelectZone(zone.name)}
                      className={`p-3 rounded-xl border text-left flex items-center justify-between transition-all ${
                        isSelected
                          ? 'border-[#E86C60] bg-[#FDF2F0] text-[#2B2523]'
                          : 'border-stone-100 bg-[#FDFBF7] text-[#5E524D] hover:bg-stone-50'
                      }`}
                    >
                      <div>
                        <div className="font-bold text-xs text-[#2B2523] flex items-center gap-1.5">
                          <span className={`w-2 h-2 rounded-full ${isSelected ? 'bg-[#E86C60]' : 'bg-stone-300'}`} />
                          {zone.name}
                        </div>
                        <div className="text-[10px] text-stone-500 mt-0.5">{zone.area}</div>
                      </div>

                      <div className="text-right">
                        <span className="text-xs font-bold text-[#E86C60]">{zone.etaMinutes}m</span>
                        <span className="text-[9px] text-stone-400 block font-medium">Express</span>
                      </div>
                    </button>
                  );
                })}
              </div>

            </div>
          </div>

          {/* Right Column: Live Dispatch Status Card */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            
            <div className="p-6 rounded-3xl bg-gradient-to-br from-[#FDFBF7] to-[#FAF7F2] border-2 border-[#EFEAE4] shadow-lg relative overflow-hidden">
              <div className="flex items-center justify-between pb-4 border-b border-[#E8DCD5] mb-5">
                <div>
                  <span className="text-[10px] text-[#E86C60] uppercase tracking-widest font-bold block">
                    Active Delivery Zone
                  </span>
                  <h3 className="font-serif text-2xl font-bold text-[#2B2523]">
                    {selectedZone.name}
                  </h3>
                </div>

                <span className="px-3 py-1 rounded-full bg-[#EBF7EE] border border-[#C8E6C9] text-[#2E7D32] text-xs font-bold flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#2E7D32] animate-pulse" />
                  Live Dispatch Ready
                </span>
              </div>

              {/* Transit & Midnight slot stats */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="p-4 rounded-2xl bg-white border border-[#EFEAE4] shadow-sm">
                  <div className="flex items-center gap-1.5 text-stone-500 text-xs mb-1">
                    <Clock className="w-3.5 h-3.5 text-[#E86C60]" />
                    <span>Estimated Transit</span>
                  </div>
                  <div className="text-2xl font-bold font-serif text-[#E86C60]">
                    {selectedZone.etaMinutes} Mins
                  </div>
                  <div className="text-[10px] text-stone-400 mt-0.5">Fresh from bakery oven</div>
                </div>

                <div className="p-4 rounded-2xl bg-white border border-[#EFEAE4] shadow-sm">
                  <div className="flex items-center gap-1.5 text-stone-500 text-xs mb-1">
                    <Moon className="w-3.5 h-3.5 text-[#E86C60]" />
                    <span>Midnight Slot</span>
                  </div>
                  <div className="text-2xl font-bold font-serif text-[#2B2523]">
                    11:30 PM
                  </div>
                  <div className="text-[10px] text-emerald-600 font-semibold mt-0.5">Available Tonight</div>
                </div>
              </div>

              {/* Checklist */}
              <div className="flex flex-col gap-2.5 text-xs text-[#5E524D] mb-6">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-[#2E7D32] shrink-0" />
                  <span>Free complimentary celebration knife & sparkler kit</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-[#2E7D32] shrink-0" />
                  <span>Chilled refrigerated van transit (No melting or sliding)</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-[#2E7D32] shrink-0" />
                  <span>Doorstep handoff with white-glove presentation</span>
                </div>
              </div>

              {/* Order Delivery Quick Action */}
              <a
                href="#shop"
                className="w-full py-3.5 rounded-full bg-[#E86C60] hover:bg-[#D65549] text-white font-bold text-xs uppercase tracking-wider text-center block transition-all shadow-md active:scale-95"
              >
                Order For {selectedZone.name} Delivery
              </a>
            </div>

            {/* Chilled Van Banner */}
            <div className="p-4 rounded-2xl bg-white border border-[#EFEAE4] flex items-center gap-3 shadow-sm">
              <div className="w-10 h-10 rounded-full bg-[#FDF2F0] text-[#E86C60] flex items-center justify-center shrink-0">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-[#2B2523]">4°C Cold-Van Temperature Guard</h4>
                <p className="text-[11px] text-[#5E524D]">
                  Every delicate mousse, ganache, and fresh flower arrangement arrives crisp and chilled.
                </p>
              </div>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
};
