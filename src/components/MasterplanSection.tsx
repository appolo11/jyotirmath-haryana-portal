import { useState } from 'react';
import { Maximize2, X } from 'lucide-react';
import { MEDIA, ZONES, type MasterplanZone } from '../data/templeData';

interface MasterplanSectionProps {
  onSponsorZone: (zone: MasterplanZone) => void;
}

export function MasterplanSection({ onSponsorZone }: MasterplanSectionProps) {
  const [activeZoneId, setActiveZoneId] = useState<string>(ZONES[0].id);
  const [blueprintZoom, setBlueprintZoom] = useState(false);
  const activeZone = ZONES.find((z) => z.id === activeZoneId) ?? ZONES[0];

  return (
    <section id="masterplan" className="py-20 bg-[#FBF9F5]/65">
      <div className="max-w-6xl mx-auto px-5 md:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs tracking-[0.14em] uppercase text-[#78350F] font-medium mb-2">
              Phase 1 · Sarsana, Hisar · 51 Acres · Lolark Associates Blueprint
            </p>
            <h2 className="text-3xl md:text-4xl font-semibold text-[#1C1917]">
              हिसार परिसर मास्टर प्लान (10 मुख्य क्षेत्र)
            </h2>
            <p className="text-[15px] text-[#57534E] mt-3 max-w-prose">
              मूल आर्किटेक्चरल मास्टर प्लान पर किसी भी क्षेत्र बिंदु (1–10) पर क्लिक करें और उसका वास्तविक प्रकल्प दृश्य व विवरण देखें।
            </p>
          </div>
          <button
            type="button"
            onClick={() => setBlueprintZoom(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md border border-[#D6CEBE] bg-white text-[#1C1917] hover:bg-[#F3EFE7] cursor-pointer self-start shrink-0"
          >
            <Maximize2 className="w-3.5 h-3.5 text-[#9A3412]" />
            मास्टर प्लान बड़ा देखें
          </button>
        </div>

        {/* 10 Zone buttons */}
        <div className="flex flex-wrap gap-1.5 mb-8 border-b border-[#E5DEC9] pb-4">
          {ZONES.map((z) => (
            <button
              key={z.id}
              type="button"
              onClick={() => setActiveZoneId(z.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors cursor-pointer ${
                z.id === activeZoneId
                  ? 'bg-[#1C1917] text-white'
                  : 'bg-transparent text-[#57534E] hover:bg-[#F3EFE7] hover:text-[#1C1917]'
              }`}
            >
              {z.num}. {z.title}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Original Blueprint Image with Clickable Coordinate Pins */}
          <div className="lg:col-span-7 bg-white border border-[#E5DEC9] rounded-lg p-4 md:p-5">
            <div className="flex justify-between items-center text-xs text-[#57534E] mb-3">
              <span>Original Architectural Site Plan</span>
              <span className="font-mono-tabular">51 Acres · Click Pins 1–10</span>
            </div>
            <div className="relative w-full overflow-hidden rounded border border-[#E5DEC9] bg-[#F6F3EC]">
              <img
                src={MEDIA.masterPlanBlueprint}
                alt="हिसार मास्टर प्लान लोलार्क एसोसिएट्स"
                className="w-full h-auto block"
              />
              {ZONES.map((z) => {
                const isActive = z.id === activeZoneId;
                return (
                  <button
                    key={z.id}
                    type="button"
                    aria-label={`${z.num}. ${z.title}`}
                    onClick={() => setActiveZoneId(z.id)}
                    style={{ left: `${z.coordX}%`, top: `${z.coordY}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 w-7 h-7 md:w-8 md:h-8 rounded-full text-xs font-mono-tabular font-bold border-2 shadow-md transition-transform cursor-pointer flex items-center justify-center ${
                      isActive
                        ? 'bg-[#9A3412] text-white border-white scale-115 z-10'
                        : 'bg-white/95 text-[#9A3412] border-[#9A3412] hover:scale-110'
                    }`}
                  >
                    {z.num}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Zone Original Render Photo & Details */}
          <div className="lg:col-span-5 bg-white border border-[#E5DEC9] rounded-lg overflow-hidden">
            <div className="aspect-[16/10] bg-[#E5DEC9]">
              <img
                src={activeZone.image}
                alt={activeZone.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6">
              <div className="flex items-center justify-between gap-2 text-xs text-[#57534E] pb-3 border-b border-[#E5DEC9]">
                <span className="truncate">
                  Zone {String(activeZone.num).padStart(2, '0')} · {activeZone.titleEn}
                </span>
                <span className="font-mono-tabular font-medium text-[#1C1917] shrink-0">
                  {activeZone.area}
                </span>
              </div>
              <h3 className="text-xl font-semibold text-[#1C1917] mt-4">
                {activeZone.title}
              </h3>
              <p className="text-sm text-[#57534E] mt-2 leading-relaxed">{activeZone.desc}</p>
              <button
                type="button"
                onClick={() => onSponsorZone(activeZone)}
                className="mt-6 w-full py-2.5 px-4 rounded-md bg-[#9A3412] text-white text-sm font-medium hover:bg-[#7C2D12] transition-colors cursor-pointer"
              >
                इस सुविधा का प्रायोजन करें
              </button>
            </div>
          </div>
        </div>
      </div>

      {blueprintZoom && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setBlueprintZoom(false);
          }}
        >
          <div className="relative max-w-6xl w-full bg-[#1C1917] rounded-lg overflow-hidden p-2">
            <button
              type="button"
              aria-label="Close blueprint"
              onClick={() => setBlueprintZoom(false)}
              className="absolute top-3 right-3 z-10 p-2 rounded-md bg-white text-[#1C1917] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <img
              src={MEDIA.masterPlanBlueprint}
              alt="संपूर्ण हिसार मास्टर साइट प्लान"
              className="w-full max-h-[86vh] object-contain rounded"
            />
          </div>
        </div>
      )}
    </section>
  );
}
