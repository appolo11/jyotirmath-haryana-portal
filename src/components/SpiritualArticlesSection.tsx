import { useEffect, useState } from 'react';
import { X, ArrowUpRight, Clock } from 'lucide-react';
import { SPIRITUAL_ARTICLES, type Lang, type SpiritualArticle } from '../data/templeData';

interface SpiritualArticlesSectionProps {
  lang: Lang;
}

export function SpiritualArticlesSection({ lang }: SpiritualArticlesSectionProps) {
  const [activeArticle, setActiveArticle] = useState<SpiritualArticle | null>(null);
  const [lead, ...rest] = SPIRITUAL_ARTICLES;

  useEffect(() => {
    if (!activeArticle) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveArticle(null);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [activeArticle]);

  return (
    <section id="spiritual-blogs" className="py-20 bg-[#FBF9F5]/65 border-t border-[#E5DEC9]">
      <div className="max-w-6xl mx-auto px-5 md:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs tracking-[0.14em] uppercase text-[#78350F] font-medium mb-2">
              {lang === 'hi' ? 'विद्वत्परिषद आलेख एवं धर्म चिन्तन' : 'Editorial Monographs · Dharma Journal'}
            </p>
            <h2 className="text-3xl md:text-4xl font-semibold text-[#1C1917]">
              {lang === 'hi' ? 'आध्यात्मिक आलेख एवं सनातन दर्शन' : 'Spiritual Articles & Heritage Essays'}
            </h2>
          </div>
          <p className="text-sm text-[#57534E] max-w-sm">
            {lang === 'hi'
              ? 'नागर वास्तुशैली, वैदिक यज्ञ विज्ञान और उत्तराम्नाय ज्योतिर्मठ परंपरा पर प्रामाणिक लेख।'
              : 'Essays on Nagara architecture, Vedic agnihotra science, and the Jyotirmath tradition.'}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <article
            onClick={() => setActiveArticle(lead)}
            className="lg:col-span-7 group bg-white border border-[#E5DEC9] rounded-lg overflow-hidden cursor-pointer flex flex-col justify-between transition-colors hover:border-[#9A3412]"
          >
            <div className="aspect-[16/10] bg-[#E5DEC9] overflow-hidden">
              <img
                src={lead.image}
                alt={lead.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
              />
            </div>
            <div className="p-6 md:p-8 flex-1 flex flex-col justify-between">
              <div>
                <p className="text-xs text-[#57534E]">
                  <span className="text-[#9A3412] font-medium">{lead.category}</span>
                  <span className="mx-2 text-[#D6CEBE]">·</span>
                  <span>{lead.date}</span>
                  <span className="mx-2 text-[#D6CEBE]">·</span>
                  <span>{lead.readTime}</span>
                </p>
                <h3 className="text-2xl font-semibold text-[#1C1917] mt-3 leading-snug group-hover:text-[#9A3412] transition-colors">
                  {lead.title}
                </h3>
                <p className="text-[15px] text-[#57534E] mt-3 leading-relaxed">
                  {lead.snippet}
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-[#E5DEC9] flex items-center justify-between text-xs text-[#57534E]">
                <span>{lead.author}</span>
                <span className="inline-flex items-center gap-1 font-medium text-[#1C1917] group-hover:text-[#9A3412]">
                  {lang === 'hi' ? 'पूरा आलेख पढ़ें' : 'Read essay'}
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          </article>

          <div className="lg:col-span-5 flex flex-col divide-y divide-[#E5DEC9] border-y border-[#E5DEC9] bg-white rounded-lg border-x px-6">
            {rest.map((article) => (
              <article
                key={article.id}
                onClick={() => setActiveArticle(article)}
                className="py-5 group cursor-pointer flex gap-4 items-start"
              >
                <div className="w-24 h-20 shrink-0 rounded overflow-hidden bg-[#E5DEC9] border border-[#E5DEC9]">
                  <img
                    src={article.image}
                    alt={article.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-300"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] text-[#57534E]">
                    <span className="text-[#9A3412] font-medium">{article.category}</span>
                    <span className="mx-1.5 text-[#D6CEBE]">·</span>
                    <span>{article.readTime}</span>
                  </p>
                  <h3 className="text-base font-semibold text-[#1C1917] mt-1 leading-snug group-hover:text-[#9A3412] transition-colors">
                    {article.title}
                  </h3>
                  <p className="text-xs text-[#57534E] mt-1.5 line-clamp-2">
                    {article.snippet}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>

      {activeArticle && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveArticle(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="article-modal-title"
            className="bg-[#FBF9F5] border border-[#D6CEBE] rounded-lg max-w-2xl w-full max-h-[88vh] overflow-y-auto shadow-xl"
          >
            <div className="relative aspect-[16/9] bg-[#1C1917]">
              <img
                src={activeArticle.image}
                alt={activeArticle.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                aria-label="Close article"
                onClick={() => setActiveArticle(null)}
                className="absolute top-3 right-3 p-2 rounded-md bg-white/95 text-[#1C1917] hover:bg-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 md:p-8">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#57534E]">
                <span className="text-[#9A3412] font-medium">{activeArticle.category}</span>
                <span className="text-[#D6CEBE]">·</span>
                <span>{activeArticle.date}</span>
                <span className="text-[#D6CEBE]">·</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {activeArticle.readTime}
                </span>
              </div>
              <h3 id="article-modal-title" className="text-2xl md:text-3xl font-semibold text-[#1C1917] mt-3 leading-snug">
                {activeArticle.title}
              </h3>
              <p className="text-xs text-[#78716C] mt-2 pb-4 border-b border-[#E5DEC9]">
                {lang === 'hi' ? 'लेखक:' : 'Author:'} {activeArticle.author}
              </p>
              <div className="mt-5 space-y-4 text-[15px] text-[#1C1917] leading-relaxed">
                <p className="font-medium text-[#57534E]">{activeArticle.snippet}</p>
                {activeArticle.paragraphs.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
              <div className="mt-8 pt-4 border-t border-[#E5DEC9] flex justify-end">
                <button
                  type="button"
                  onClick={() => setActiveArticle(null)}
                  className="px-4 py-2 text-sm font-medium rounded-md border border-[#D6CEBE] bg-white text-[#1C1917] hover:bg-[#F3EFE7] cursor-pointer"
                >
                  {lang === 'hi' ? 'बंद करें' : 'Close'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
