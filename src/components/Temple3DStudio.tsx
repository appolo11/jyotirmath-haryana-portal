import { useState } from 'react';
import { Film, Grid3X3, Maximize2, X } from 'lucide-react';
import { MEDIA, RENDERS, type TempleRender } from '../data/templeData';

const CAT_FILTERS = [
  { key: 'all', label: 'सभी दृश्य (12)' },
  { key: 'shikhara', label: 'मुख्य शिखर' },
  { key: 'entrance', label: 'प्रवेश व तोरण' },
  { key: 'campus', label: 'परिसर व गुरुकुल' },
  { key: 'twilight', label: 'संध्या आरती' },
] as const;

export function Temple3DStudio() {
  const [viewMode, setViewMode] = useState<'video' | 'gallery'>('video');
  const [category, setCategory] = useState<string>('all');
  const [selectedRender, setSelectedRender] = useState<TempleRender>(RENDERS[0]);
  const [zoomRender, setZoomRender] = useState<TempleRender | null>(null);
  const [videoError, setVideoError] = useState(false);
  const [videoReloadKey, setVideoReloadKey] = useState(0);

  const visibleRenders =
    category === 'all' ? RENDERS : RENDERS.filter((r) => r.cat === category);

  return (
    <section id="temple-studio" className="py-20 bg-[#F3EFE7]/72 border-y border-[#E5DEC9]">
      <div className="max-w-6xl mx-auto px-5 md:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs tracking-[0.14em] uppercase text-[#78350F] font-medium mb-2">
              3D Walkthrough & Original Renders · Lolark Associates, Kashi
            </p>
            <h2 className="text-3xl md:text-4xl font-semibold text-[#1C1917]">
              पंचदेव श्रीराम मंदिर 3D वॉकथ्रू वीडियो एवं स्थापत्य दर्शन
            </h2>
          </div>

          <div className="inline-flex p-1 bg-[#E5DEC9]/70 rounded-md self-start">
            <button
              type="button"
              onClick={() => setViewMode('video')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded whitespace-nowrap transition-colors cursor-pointer ${
                viewMode === 'video'
                  ? 'bg-white text-[#1C1917] shadow-sm'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              <Film className="w-3.5 h-3.5" />
              3D वीडियो दर्शन
            </button>
            <button
              type="button"
              onClick={() => setViewMode('gallery')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded whitespace-nowrap transition-colors cursor-pointer ${
                viewMode === 'gallery'
                  ? 'bg-white text-[#1C1917] shadow-sm'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              <Grid3X3 className="w-3.5 h-3.5" />
              12 स्थापत्य दृश्य
            </button>
          </div>
        </div>

        {viewMode === 'video' ? (
          <div className="bg-white border border-[#E5DEC9] rounded-lg overflow-hidden">
            <div className="relative aspect-video bg-black">
              <video
                key={videoReloadKey}
                poster={MEDIA.frontMain}
                controls
                playsInline
                preload="metadata"
                onError={() => setVideoError(true)}
                onLoadedMetadata={() => setVideoError(false)}
                className="w-full h-full object-contain"
              >
                <source
                  src={MEDIA.walkthroughVideoFull}
                  type="video/mp4"
                  onError={() => setVideoError(true)}
                />
                आपका ब्राउज़र 3D वॉकथ्रू वीडियो समर्थित नहीं करता।
              </video>
              {videoError && (
                <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center p-6 text-center text-white">
                  <p className="text-sm font-medium mb-3">
                    वीडियो लोड होने में समस्या आई। कृपया पुनः प्रयास करें।
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setVideoError(false);
                      setVideoReloadKey((k) => k + 1);
                    }}
                    className="px-4 py-2 text-xs font-medium rounded-md bg-white text-[#1C1917] hover:bg-[#F3EFE7] cursor-pointer"
                  >
                    पुनः लोड करें
                  </button>
                </div>
              )}
            </div>
            <div className="p-5 md:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[#E5DEC9]">
              <div>
                <h3 className="text-base font-semibold text-[#1C1917]">
                  पंचदेव श्रीराम मंदिर — संपूर्ण 3D वॉकथ्रू वीडियो (9:48)
                </h3>
                <p className="text-xs text-[#57534E] mt-1">
                  मूल प्रस्तावित नागर वास्तुशैली संकुल, तोरण द्वार, गौशाला, गुरुकुलम्, यज्ञशाला एवं पंचदेव मंदिर का ध्वनि सहित संपूर्ण 3D भ्रमण।
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewMode('gallery')}
                className="px-4 py-2 text-xs font-medium rounded-md border border-[#D6CEBE] bg-[#FBF9F5] text-[#1C1917] hover:bg-[#F3EFE7] whitespace-nowrap cursor-pointer shrink-0"
              >
                सभी 12 मूल चित्र देखें
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Featured selected render */}
            <div className="bg-white border border-[#E5DEC9] rounded-lg overflow-hidden">
              <div className="relative aspect-[16/9] bg-[#1C1917]">
                <img
                  src={selectedRender.image}
                  alt={selectedRender.title}
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  aria-label="Zoom image"
                  onClick={() => setZoomRender(selectedRender)}
                  className="absolute top-3 right-3 p-2 rounded-md bg-white/95 text-[#1C1917] hover:bg-white shadow cursor-pointer"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
              </div>
              <div className="p-5 md:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[#E5DEC9]">
                <div>
                  <p className="text-xs text-[#9A3412] font-medium">{selectedRender.tag}</p>
                  <h3 className="text-xl font-semibold text-[#1C1917] mt-0.5">
                    {selectedRender.title}
                  </h3>
                  <p className="text-xs text-[#57534E] mt-1">{selectedRender.sub}</p>
                </div>
                <div className="text-left sm:text-right shrink-0">
                  <p className="text-2xl font-mono-tabular font-semibold text-[#1C1917]">
                    {selectedRender.specNum}
                  </p>
                  <p className="text-[11px] text-[#78716C]">{selectedRender.specTxt}</p>
                </div>
              </div>
            </div>

            {/* Category filter strip */}
            <div className="flex flex-wrap gap-1.5 pb-4 border-b border-[#D6CEBE]">
              {CAT_FILTERS.map((f) => (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setCategory(f.key)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    category === f.key
                      ? 'bg-[#1C1917] text-white'
                      : 'text-[#57534E] hover:bg-white hover:text-[#1C1917]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {/* Grid of all 12 original renders */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {visibleRenders.map((r) => {
                const isActive = r.id === selectedRender.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setSelectedRender(r)}
                    className={`text-left group bg-white rounded-md overflow-hidden border transition-colors cursor-pointer ${
                      isActive ? 'border-[#9A3412] ring-1 ring-[#9A3412]' : 'border-[#E5DEC9] hover:border-[#78350F]'
                    }`}
                  >
                    <div className="aspect-[16/10] bg-[#E5DEC9] overflow-hidden">
                      <img
                        src={r.image}
                        alt={r.title}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                      />
                    </div>
                    <div className="p-3">
                      <p className="text-[11px] text-[#9A3412] font-medium">
                        {r.tag} · <span className="font-mono-tabular text-[#57534E]">{r.specNum}</span>
                      </p>
                      <p className="text-xs font-medium text-[#1C1917] mt-0.5 truncate">
                        {r.title}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {zoomRender && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setZoomRender(null);
          }}
        >
          <div className="relative max-w-5xl w-full bg-[#1C1917] rounded-lg overflow-hidden">
            <button
              type="button"
              aria-label="Close zoom"
              onClick={() => setZoomRender(null)}
              className="absolute top-3 right-3 z-10 p-2 rounded-md bg-white text-[#1C1917] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <img
              src={zoomRender.image}
              alt={zoomRender.title}
              className="w-full max-h-[82vh] object-contain"
            />
            <div className="px-5 py-3 text-white text-sm flex justify-between gap-4">
              <span>{zoomRender.title}</span>
              <span className="font-mono-tabular text-stone-300">{zoomRender.specNum}</span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
