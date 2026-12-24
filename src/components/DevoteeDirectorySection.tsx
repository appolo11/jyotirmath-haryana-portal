import { type DevoteeEntry, type Lang } from '../data/templeData';

interface DevoteeDirectorySectionProps {
  lang: Lang;
  devotees: DevoteeEntry[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}

export function DevoteeDirectorySection({
  lang,
  devotees,
  loading,
  error,
  onRetry,
}: DevoteeDirectorySectionProps) {
  return (
    <section id="devotee-directory" className="py-20 bg-[#F3EFE7]/72 border-t border-[#E5DEC9]">
      <div className="max-w-6xl mx-auto px-5 md:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs tracking-[0.14em] uppercase text-[#78350F] font-medium mb-2">
              {lang === 'hi' ? 'भक्त मंडल एवं संरक्षक सूची' : 'Patron Roll · Bhakt Mandal'}
            </p>
            <h2 className="text-3xl md:text-4xl font-semibold text-[#1C1917]">
              {lang === 'hi' ? 'हमारे सम्माननीय सहयोगी एवं दातागण' : 'Founding Patrons & Devotee Roll'}
            </h2>
          </div>
          <p className="text-sm text-[#57534E] max-w-sm">
            {lang === 'hi'
              ? 'प्रत्येक सत्यापित सेवादान का नाम शिला-अंकन सम्मान हेतु इस अभिलेख में जोड़ा जाता है।'
              : 'Every verified seva contribution is recorded here for permanent archival recognition.'}
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-white border border-[#E5DEC9] rounded-md p-5 animate-pulse">
                <div className="h-4 bg-[#E5DEC9] rounded w-2/3 mb-2" />
                <div className="h-3 bg-[#F3EFE7] rounded w-1/2 mb-3" />
                <div className="h-3 bg-[#F3EFE7] rounded w-3/4" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="bg-white border border-[#E5DEC9] rounded-lg p-8 text-center">
            <p className="text-sm text-[#9A3412]">{error}</p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-4 px-4 py-2 text-xs font-medium rounded-md bg-[#1C1917] text-white hover:bg-[#292524] cursor-pointer"
            >
              {lang === 'hi' ? 'पुनः प्रयास करें' : 'Retry'}
            </button>
          </div>
        ) : devotees.length === 0 ? (
          <div className="bg-white border border-[#E5DEC9] rounded-lg p-8 text-center text-sm text-[#57534E]">
            {lang === 'hi' ? 'अभी कोई प्रविष्टि उपलब्ध नहीं है।' : 'No patron entries recorded yet.'}
          </div>
        ) : (
          <div className="bg-white border border-[#E5DEC9] rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E5DEC9] bg-[#FBF9F5] text-xs uppercase tracking-[0.08em] text-[#78350F]">
                    <th className="py-3.5 px-5 font-medium">#</th>
                    <th className="py-3.5 px-5 font-medium">{lang === 'hi' ? 'श्रद्धालु / दाता' : 'Patron'}</th>
                    <th className="py-3.5 px-5 font-medium">{lang === 'hi' ? 'स्थान' : 'City'}</th>
                    <th className="py-3.5 px-5 font-medium">{lang === 'hi' ? 'भूमिका' : 'Designation'}</th>
                    <th className="py-3.5 px-5 font-medium">{lang === 'hi' ? 'सेवा प्रकल्प' : 'Seva Offering'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5DEC9] text-sm">
                  {devotees.map((entry, idx) => (
                    <tr key={entry.id} className="hover:bg-[#FBF9F5] transition-colors">
                      <td className="py-3.5 px-5 font-mono-tabular text-xs text-[#78716C]">
                        {String(idx + 1).padStart(2, '0')}
                      </td>
                      <td className="py-3.5 px-5 font-medium text-[#1C1917]">{entry.name}</td>
                      <td className="py-3.5 px-5 text-[#57534E]">{entry.city}</td>
                      <td className="py-3.5 px-5 text-[#9A3412] text-xs font-medium">{entry.role}</td>
                      <td className="py-3.5 px-5 text-[#57534E]">{entry.sevaType}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
