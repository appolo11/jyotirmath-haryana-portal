import { useState } from 'react';
import { Maximize2, X } from 'lucide-react';
import { GURU_LIST, MEDIA } from '../data/templeData';

export function CorridorAndGuruSection() {
  const [mapZoom, setMapZoom] = useState(false);

  return (
    <section id="corridor" className="py-20 bg-[#FBF9F5]/65">
      <div className="max-w-6xl mx-auto px-5 md:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 bg-white border border-[#E5DEC9] rounded-lg p-4">
            <div className="flex items-center justify-between text-xs text-[#78350F] mb-3">
              <span className="tracking-[0.1em] uppercase font-medium">1,450 km Sacred Circuit</span>
              <button
                type="button"
                onClick={() => setMapZoom(true)}
                className="inline-flex items-center gap-1 text-[#57534E] hover:text-[#9A3412] cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                Zoom
              </button>
            </div>
            <img
              src={MEDIA.haryanaMap}
              alt="हरियाणा परिक्रमा 24 अवतार मानचित्र"
              className="w-full h-auto rounded border border-[#E5DEC9] block cursor-pointer"
              onClick={() => setMapZoom(true)}
            />
          </div>

          <div className="lg:col-span-7">
            <p className="text-xs tracking-[0.14em] uppercase text-[#78350F] font-medium mb-2">
              Haryana Parikrama Corridor
            </p>
            <h2 className="text-3xl md:text-4xl font-semibold text-[#1C1917]">
              हरियाणा के 22 जिलों एवं चंडीगढ़ को जोड़ता आध्यात्मिक परिपथ
            </h2>
            <dl className="mt-8 divide-y divide-[#E5DEC9] border-y border-[#E5DEC9]">
              <div className="py-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                <dt className="text-sm font-medium text-[#1C1917]">24 दिव्य अवतार धाम</dt>
                <dd className="sm:col-span-2 text-sm text-[#57534E]">
                  भगवान विष्णु के 24 अवतारों को समर्पित पावन तीर्थों की राज्यव्यापी श्रृंखला।
                </dd>
              </div>
              <div className="py-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                <dt className="text-sm font-medium text-[#1C1917]">1,450 कि.मी. मार्ग</dt>
                <dd className="sm:col-span-2 text-sm text-[#57534E]">
                  प्रमुख राष्ट्रीय व राज्य राजमार्गों से सुगमतापूर्वक जुड़ा परिक्रमा पथ।
                </dd>
              </div>
              <div className="py-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                <dt className="text-sm font-medium text-[#1C1917]">ज्योतिर्मठ मार्गदर्शन</dt>
                <dd className="sm:col-span-2 text-sm text-[#57534E]">
                  उत्तर आम्नाय ज्योतिर्मठ के पावन आशीर्वाद व बाबा जगदीशानन्द जी के संयोजकत्व में संचालित।
                </dd>
              </div>
              <div className="py-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                <dt className="text-sm font-medium text-[#1C1917]">धारा 80G व 12A प्रमाणित</dt>
                <dd className="sm:col-span-2 text-sm text-[#57534E]">
                  प्रत्येक सत्यापित योगदान पर तत्काल डिजिटल कर-छूट ई-रसीद एवं सुरक्षित लेजर रिकॉर्ड।
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Guru Parampara with Original Portraits */}
        <div className="mt-20 pt-14 border-t border-[#E5DEC9]">
          <p className="text-xs tracking-[0.14em] uppercase text-[#78350F] font-medium mb-2">
            Guru Parampara
          </p>
          <h3 className="text-2xl md:text-3xl font-semibold text-[#1C1917] mb-8">
            पावन संत परंपरा एवं मार्गदर्शन
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {GURU_LIST.map((g) => (
              <div key={g.name} className="bg-white border border-[#E5DEC9] rounded-lg overflow-hidden">
                <div className="aspect-[4/4] bg-[#E5DEC9] overflow-hidden">
                  <img
                    src={g.image}
                    alt={g.name}
                    loading="lazy"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div className="p-4">
                  <h4 className="text-sm font-semibold text-[#1C1917] leading-snug">{g.name}</h4>
                  <p className="text-xs text-[#9A3412] mt-1">{g.title}</p>
                  <p className="text-xs text-[#57534E] mt-1">{g.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {mapZoom && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMapZoom(false);
          }}
        >
          <div className="relative max-w-4xl w-full bg-[#1C1917] rounded-lg overflow-hidden p-2">
            <button
              type="button"
              aria-label="Close map"
              onClick={() => setMapZoom(false)}
              className="absolute top-3 right-3 z-10 p-2 rounded-md bg-white text-[#1C1917] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <img
              src={MEDIA.haryanaMap}
              alt="हरियाणा परिक्रमा 24 अवतार मानचित्र"
              className="w-full max-h-[86vh] object-contain rounded"
            />
          </div>
        </div>
      )}
    </section>
  );
}
