import React, { useState } from 'react';
import { ChevronRight, ChevronLeft, Sprout, Share2, Check } from 'lucide-react';

interface Snippet {
  id: number;
  highlight: string;
  body: string;
  accentColor: string;
  image: string;
}

const SNIPPETS: Snippet[] = [
  {
    id: 1,
    highlight: 'توطينُ القيم',
    body: 'هو الأساس الذي يحوّل الموارد إلى أثرٍ تنموي مستدام.',
    accentColor: '#9ED15B',
    image: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 2,
    highlight: 'القيادةُ الواعية',
    body: 'تبدأ من وضوح الرؤية وتتكامل بتمكين الإنسان وبناء المؤسسات.',
    accentColor: '#C99E4C',
    image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 3,
    highlight: 'الابتكارُ المؤسسي',
    body: 'جسرٌ يربط أصالة المبادئ بمرونة المستقبل ومتطلبات العصر.',
    accentColor: '#E59D3B',
    image: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 4,
    highlight: 'جمالُ الإنسان',
    body: 'في تناسقِ ظاهره، وصفاءِ باطنه، ونُبلِ أثره.',
    accentColor: '#9ED15B',
    image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 5,
    highlight: 'التنميةُ الحقيقية',
    body: 'تقاس بقدرة المجتمع على إنتاج المعرفة وصناعة الفرص.',
    accentColor: '#C99E4C',
    image: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 6,
    highlight: 'الأثرُ الباقي',
    body: 'يصنعه عملٌ متقن، ورسالةٌ سامية، وتعاونٌ يثمر خيراً للجميع.',
    accentColor: '#D9534F',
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
    <section id="snippets" dir="rtl" className="py-16 px-4 sm:px-8 max-w-6xl mx-auto">
      <div className="relative overflow-hidden rounded-3xl border border-amber-500/20 bg-[#0B1210] shadow-2xl min-h-[460px] flex flex-col justify-between">
        <div
          className="absolute inset-0 bg-cover bg-center transition-all duration-700 scale-105"
          style={{ backgroundImage: `url(${current.image})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-l from-[#090E0C] via-[#090E0C]/90 to-[#090E0C]/35" />

        <div className="absolute bottom-24 right-10 w-36 h-36 rounded-full border border-[#9ED15B]/20 flex items-center justify-center pointer-events-none">
          <div className="w-24 h-24 rounded-full border border-[#C99E4C]/25 flex items-center justify-center bg-[#9ED15B]/5">
            <Sprout className="w-10 h-10 text-[#9ED15B]/60" />
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between px-8 pt-8">
          <div className="flex items-center gap-4">
            <span className="text-[#9ED15B] font-semibold tracking-wide text-lg">
              قصاصات تنموية
            </span>
            <div className="hidden sm:flex items-center gap-1.5">
              <span className="h-[2px] w-20 bg-gradient-to-l from-[#9ED15B] to-transparent" />
              <span className="h-[2px] w-6 bg-[#9ED15B]" />
              <span className="h-[2px] w-4 bg-[#E59D3B]" />
              <span className="h-[2px] w-3 bg-[#D9534F]" />
            </div>
          </div>

          <div className="px-4 py-1.5 rounded-full border border-[#C99E4C]/40 bg-black/50 backdrop-blur-md text-sm font-bold text-[#E6D5A7] tracking-wider">
            {current.id} / {SNIPPETS.length}
          </div>
        </div>

        <div className="relative z-10 px-8 sm:px-14 my-10 max-w-3xl">
          <blockquote className="text-xl sm:text-3xl md:text-[34px] font-bold leading-[1.85] sm:leading-[1.95] text-white tracking-normal">
            <span className="text-white/40 ml-2">”</span>
            <span style={{ color: current.accentColor }}>{current.highlight}</span>{' '}
            <span>{current.body}</span>
            <span className="text-white/40 mr-2">“</span>
          </blockquote>
          <div
            className="h-1 w-20 mt-7 rounded-full transition-colors duration-500"
            style={{ backgroundColor: current.accentColor }}
          />
        </div>

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 px-8 py-5 bg-black/60 backdrop-blur-md border-t border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#D9534F] via-[#E59D3B] to-[#9ED15B] p-[2px]">
              <div className="w-full h-full rounded-full bg-[#090E0C] flex items-center justify-center text-xs font-bold text-[#9ED15B]">
                أراك
              </div>
            </div>
            <div>
              <div className="text-sm font-bold text-[#9ED15B]">مجموعة أراك للتنمية</div>
              <div className="text-[11px] text-gray-300">نحو توطين القيم لتمكين التنمية</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/20 text-xs text-white transition"
              title="نسخ القصاصة"
            >
              {copied ? <Check className="w-4 h-4 text-[#9ED15B]" /> : <Share2 className="w-4 h-4" />}
              <span>{copied ? 'تم النسخ' : 'مشاركة'}</span>
            </button>

            <button
              onClick={handlePrev}
              aria-label="القصاصة السابقة"
              className="p-2 rounded-full border border-white/15 bg-black/40 hover:border-[#9ED15B] text-white transition"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            <button
              onClick={handleNext}
              aria-label="القصاصة التالية"
              className="p-2 rounded-full border border-white/15 bg-black/40 hover:border-[#9ED15B] text-white transition"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
