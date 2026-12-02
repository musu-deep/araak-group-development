import React, { useState } from 'react';
import { ChevronRight, ChevronLeft, Sprout, Share2, Check } from 'lucide-react';

interface Snippet {
  id: number;
  highlight: string;
  body: string;
  accentColor: string;
  badgeBg: string;
  image: string;
}

const SNIPPETS: Snippet[] = [
  {
    id: 1,
    highlight: 'توطينُ القيم',
    body: 'هو الأساس الذي يحوّل الموارد إلى أثرٍ تنموي مستدام.',
    accentColor: '#3A6B22',
    badgeBg: 'rgba(58, 107, 34, 0.10)',
    image: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 2,
    highlight: 'القيادةُ الواعية',
    body: 'تبدأ من وضوح الرؤية وتتكامل بتمكين الإنسان وبناء المؤسسات.',
    accentColor: '#8C5E14',
    badgeBg: 'rgba(140, 94, 20, 0.10)',
    image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 3,
    highlight: 'الابتكارُ المؤسسي',
    body: 'جسرٌ يربط أصالة المبادئ بمرونة المستقبل ومتطلبات العصر.',
    accentColor: '#9C5A16',
    badgeBg: 'rgba(156, 90, 22, 0.10)',
    image: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 4,
    highlight: 'جمالُ الإنسان',
    body: 'في تناسقِ ظاهره، وصفاءِ باطنه، ونُبلِ أثره.',
    accentColor: '#3A6B22',
    badgeBg: 'rgba(58, 107, 34, 0.10)',
    image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 5,
    highlight: 'التنميةُ الحقيقية',
    body: 'تقاس بقدرة المجتمع على إنتاج المعرفة وصناعة الفرص.',
    accentColor: '#8C5E14',
    badgeBg: 'rgba(140, 94, 20, 0.10)',
    image: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 6,
    highlight: 'الأثرُ الباقي',
    body: 'يصنعه عملٌ متقن، ورسالةٌ سامية، وتعاونٌ يثمر خيراً للجميع.',
    accentColor: '#9E3B2B',
    badgeBg: 'rgba(158, 59, 43, 0.10)',
    image: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1200&q=80',
  },
];

export const DevelopmentalSnippets: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(3);
  const [copied, setCopied] = useState(false);

  const current = SNIPPETS[currentIndex];

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? SNIPPETS.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev === SNIPPETS.length - 1 ? 0 : prev + 1));
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(`"${current.highlight} ${current.body}" — مجموعة أراك للتنمية`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section id="snippets" dir="rtl" className="w-full">
      <div className="relative overflow-hidden rounded-3xl border border-[#DDD6C7] bg-[#FCFBF8] shadow-[0_14px_34px_rgba(15,23,42,0.06)]">
        {/* طبقة خلفية خفيفة جداً وهادئة في الوضع النهاري */}
        <div
          className="absolute inset-0 bg-cover bg-center opacity-[0.08] transition-all duration-700"
          style={{ backgroundImage: `url(${current.image})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-l from-[#FCFBF8]/95 via-[#F8F6F1]/90 to-[#F3F0E8]/85" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 p-6 sm:p-7 items-center">
          {/* الجانب الأيمن: القصاصة النشطة */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-5 lg:border-l lg:border-[#E5DFD2] lg:pl-6">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span
                  className="inline-flex items-center justify-center w-8 h-8 rounded-xl border border-[#D8D0C0]"
                  style={{ backgroundColor: current.badgeBg, color: current.accentColor }}
                >
                  <Sprout className="w-4 h-4" />
                </span>
                <span className="font-bold text-base sm:text-lg" style={{ color: current.accentColor }}>
                  قصاصات تنموية
                </span>
                <span className="hidden sm:inline-block h-[2px] w-14 bg-gradient-to-l from-[#C7B99E] to-transparent" />
              </div>

              <span className="px-3 py-1 rounded-full border border-[#D8CEBA] bg-white text-xs font-bold text-[#475569]">
                {current.id} / {SNIPPETS.length}
              </span>
            </div>

            <blockquote className="text-lg sm:text-2xl font-bold leading-[1.85] text-[#0F172A]">
              <span className="text-[#94A3B8] ml-1.5">”</span>
              <span style={{ color: current.accentColor }}>{current.highlight}</span>{' '}
              <span>{current.body}</span>
              <span className="text-[#94A3B8] mr-1.5">“</span>
            </blockquote>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E6E0D3]">
              <div className="flex items-center gap-2.5">
                <span className="text-xs font-bold text-[#132A2E]">مجموعة أراك للتنمية</span>
                <span className="text-slate-400">•</span>
                <span className="text-[11px] text-[#475569]">أكثر من 35 عاماً في مجال التنمية وتطوير الأعمال</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#D8D1C2] bg-white hover:bg-[#F2EFE8] text-xs font-medium text-[#1E293B] transition"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-[#3A6B22]" /> : <Share2 className="w-3.5 h-3.5" />}
                  <span>{copied ? 'تم النسخ' : 'مشاركة'}</span>
                </button>

                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="القصاصة السابقة"
                  className="p-1.5 rounded-xl border border-[#D8D1C2] bg-white hover:border-[#9A6B1F] text-[#1E293B] transition"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="القصاصة التالية"
                  className="p-1.5 rounded-xl border border-[#D8D1C2] bg-white hover:border-[#9A6B1F] text-[#1E293B] transition"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* الجانب الأيسر: قائمة القصاصات الست بتدرجات فاتحة متباينة */}
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {SNIPPETS.map((item, idx) => {
              const active = idx === currentIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  className={`text-right rounded-2xl border p-3 transition-all flex flex-col justify-between gap-1.5 ${
                    active
                      ? 'border-[#A97828] bg-white shadow-sm ring-1 ring-[#A97828]/25'
                      : 'border-[#E3DDD0] bg-white/75 hover:bg-white hover:border-[#C8BFA9]'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold" style={{ color: item.accentColor }}>
                      {item.highlight}
                    </span>
                    <span className="font-mono text-[#64748B]">0{item.id}</span>
                  </div>
                  <p className="text-[11px] text-[#475569] line-clamp-2 leading-relaxed">
                    {item.body}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
