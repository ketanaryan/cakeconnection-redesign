import React, { useState } from 'react';
import { Search, Clock, Moon, CheckCircle, Truck, IndianRupee, ArrowRight } from 'lucide-react';
import { VADODARA_ZONES } from '../data/mockData';

interface DeliveryRadarProps {
  selectedZoneName?: string;
  onSelectZoneName?: (zoneName: string) => void;
}

const HUB = 'Manjalpur';
const RINGS = [40, 50, 60, 70];

/** Distance from the hub on the radar, as a % of the dial. */
const ringRadius = (minutes: number) => 12 + (minutes - 40);

/** Rough compass bearing of each locality (degrees, 0 = east, counter-clockwise). Schematic, not to scale. */
const BEARINGS: Record<string, { angle: number; radius?: number }> = {
  Alkapuri: { angle: 150 },
  'Gotri & Sevasi': { angle: 168 },
  Karelibaug: { angle: 42 },
  'Fatehgunj & Camp': { angle: 80 },
  'Akota & Old Padra Rd': { angle: 208, radius: 20 },
  'Vasna Road & Bhayli': { angle: 220 },
  'Nizampura & Chhani': { angle: 102 },
  'Waghodia Road': { angle: 354 },
  'Subhanpura & Gorwa': { angle: 128, radius: 29 },
};

const pinPosition = (name: string, minutes: number) => {
  if (name === HUB) return { x: 50, y: 50 };
  const { angle, radius = ringRadius(minutes) } = BEARINGS[name] ?? { angle: 270 };
  const rad = (angle * Math.PI) / 180;
  return { x: 50 + Math.cos(rad) * radius, y: 50 - Math.sin(rad) * radius };
};

export const DeliveryRadar: React.FC<DeliveryRadarProps> = ({
  selectedZoneName,
  onSelectZoneName,
}) => {
  const [localZone, setLocalZone] = useState(VADODARA_ZONES[0].name);
  const [searchQuery, setSearchQuery] = useState('');

  const activeName = selectedZoneName ?? localZone;
  const selectedZone = VADODARA_ZONES.find((z) => z.name === activeName) || VADODARA_ZONES[0];
  const selectedPin = pinPosition(selectedZone.name, selectedZone.etaMinutes);
  const isHub = selectedZone.name === HUB;
  const routePath = `M 50 50 Q ${(50 + selectedPin.x) / 2 + (selectedPin.y - 50) * 0.22} ${
    (50 + selectedPin.y) / 2 - (selectedPin.x - 50) * 0.22
  } ${selectedPin.x} ${selectedPin.y}`;

  const handleSelectZone = (name: string) => {
    setLocalZone(name);
    onSelectZoneName?.(name);
  };

  const query = searchQuery.trim().toLowerCase();
  const filteredZones = VADODARA_ZONES.filter(
    (z) => z.name.toLowerCase().includes(query) || z.area.toLowerCase().includes(query),
  );

  return (
    <section id="delivery-radar" className="py-16 md:py-24 bg-white border-b border-[#EFEAE4] scroll-mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10 md:mb-12">
          <span className="font-script text-3xl text-[#E86C60] block mb-1">Doorstep Express</span>
          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-[#2B2523] tracking-tight">
            How Fast Can We Reach You?
          </h2>
          <p className="text-sm text-[#5E524D] mt-3">
            Tap your area to see the delivery time from our Manjalpur ovens. Every cake travels in a
            temperature-regulated cold van, so the frosting arrives crisp and fresh.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Radar map */}
          <div className="lg:col-span-7 rounded-3xl bg-[#FDF8F3] border border-[#EFEAE4] p-3 sm:p-6 flex flex-col items-center justify-center">
            <div className="relative w-full max-w-[560px] aspect-square">
              <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full" aria-hidden="true">
                {RINGS.map((minutes) => (
                  <g key={minutes}>
                    <circle
                      cx="50"
                      cy="50"
                      r={ringRadius(minutes)}
                      fill="#E86C60"
                      fillOpacity="0.025"
                      stroke="#E86C60"
                      strokeOpacity="0.22"
                      strokeWidth="0.25"
                      strokeDasharray="1 0.8"
                    />
                    <text x="50" y={50 + ringRadius(minutes) - 1} textAnchor="middle" fontSize="2.3" fill="#A8968C">
                      {minutes} min
                    </text>
                  </g>
                ))}
                {!isHub && (
                  <g key={selectedZone.name}>
                    <path d={routePath} fill="none" stroke="#E86C60" strokeWidth="0.55" strokeDasharray="1.6 1" />
                    <circle r="1.3" fill="#2B2523" className="motion-reduce:hidden">
                      <animateMotion dur="2.4s" repeatCount="indefinite" path={routePath} />
                    </circle>
                  </g>
                )}
              </svg>

              {VADODARA_ZONES.map((zone) => {
                const { x, y } = pinPosition(zone.name, zone.etaMinutes);
                const selected = zone.name === selectedZone.name;
                const hub = zone.name === HUB;
                return (
                  <button
                    key={zone.name}
                    type="button"
                    onClick={() => handleSelectZone(zone.name)}
                    aria-label={`${zone.name}, ${zone.etaMinutes} minutes`}
                    aria-pressed={selected}
                    style={{ left: `${x}%`, top: `${y}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer group ${
                      selected ? 'z-20' : 'z-10'
                    }`}
                  >
                    <span
                      className={`rounded-full border-2 border-white shadow-md transition-all ${
                        hub ? 'w-5 h-5 bg-[#2B2523]' : 'w-3.5 h-3.5 bg-[#E86C60]/60 group-hover:bg-[#E86C60]'
                      } ${selected ? '!bg-[#E86C60] ring-4 ring-[#E86C60]/25 scale-125' : ''}`}
                    />
                    <span
                      className={`absolute top-full mt-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] sm:text-[11px] font-bold shadow-sm ${
                        selected
                          ? 'bg-[#E86C60] text-white'
                          : hub
                            ? 'bg-[#2B2523] text-white'
                            : 'hidden sm:block bg-white text-[#5E524D] border border-[#EFEAE4]'
                      }`}
                    >
                      {hub ? 'Our Bakery' : zone.name.split(' & ')[0]}
                    </span>
                  </button>
                );
              })}
            </div>
            <span className="text-[10px] text-stone-400 mt-2">Schematic view, not to scale</span>
          </div>

          {/* Selected area */}
          <div className="lg:col-span-5 flex flex-col rounded-3xl bg-[#2B2523] text-white p-6 sm:p-8 shadow-xl">
            <div aria-live="polite">
              <span className="text-[11px] text-[#F6C5C0] uppercase tracking-widest font-bold">Delivering to</span>
              <h3 className="font-serif text-3xl font-bold !text-white mt-1">{selectedZone.name}</h3>
              <p className="text-xs text-stone-400">{selectedZone.area}</p>

              <div className="flex items-end gap-2 mt-6">
                <span className="font-serif text-7xl font-bold text-[#F08A7F] leading-none">
                  {selectedZone.etaMinutes}
                </span>
                <span className="text-sm text-stone-300 pb-2">minutes estimated</span>
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-3 mt-6">
              <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
                <dt className="flex items-center gap-1.5 text-xs text-stone-400">
                  <IndianRupee className="w-3.5 h-3.5" /> Minimum order
                </dt>
                <dd className="font-serif text-2xl font-bold mt-1">₹{selectedZone.minOrder}</dd>
              </div>
              <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
                <dt className="flex items-center gap-1.5 text-xs text-stone-400">
                  <Moon className="w-3.5 h-3.5" /> Midnight slot
                </dt>
                <dd className="font-serif text-2xl font-bold mt-1">
                  {selectedZone.midnightAvailable ? '11:30 PM' : 'Closed'}
                </dd>
              </div>
            </dl>

            <ul className="flex flex-col gap-2.5 text-xs text-stone-300 mt-6 mb-8">
              {[
                { icon: Truck, text: '4°C refrigerated van, no melting or sliding' },
                { icon: Clock, text: 'Baked fresh after your order is confirmed' },
                { icon: CheckCircle, text: 'Free celebration knife & sparkler kit' },
              ].map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4 text-[#F08A7F] shrink-0" />
                  <span>{text}</span>
                </li>
              ))}
            </ul>

            <a
              href="#shop"
              className="mt-auto w-full py-4 rounded-full bg-[#E86C60] hover:bg-[#D65549] text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-md active:scale-95"
            >
              Order for {selectedZone.name.split(' & ')[0]} <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Area search & quick picker */}
        <div className="mt-6">
          <div className="relative max-w-md mx-auto mb-4">
            <input
              type="search"
              aria-label="Search your area in Vadodara"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search your area, e.g. Gotri"
              className="w-full py-3 pr-4 pl-11 rounded-full bg-[#FDFBF7] border border-stone-200 text-sm text-[#2B2523] focus:outline-none focus:border-[#E86C60] placeholder:text-stone-400"
            />
            <Search className="w-4 h-4 text-[#E86C60] absolute left-4 top-1/2 -translate-y-1/2" />
          </div>

          <div className="flex flex-wrap justify-center gap-2">
            {filteredZones.map((zone) => {
              const selected = zone.name === selectedZone.name;
              return (
                <button
                  key={zone.name}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => handleSelectZone(zone.name)}
                  className={`px-4 py-2 rounded-full border text-xs font-semibold transition-all cursor-pointer ${
                    selected
                      ? 'bg-[#E86C60] border-[#E86C60] text-white'
                      : 'bg-white border-[#EFEAE4] text-[#5E524D] hover:border-[#E86C60]'
                  }`}
                >
                  {zone.name} <span className="opacity-70">· {zone.etaMinutes}m</span>
                </button>
              );
            })}
            {filteredZones.length === 0 && (
              <p className="text-xs text-[#5E524D]">
                We couldn&apos;t find that area in our list. Try a nearby locality.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
