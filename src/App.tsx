import { DevelopmentalSnippets } from './components/DevelopmentalSnippets';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AccessGateModal, VisitorAccessData } from './components/AccessGateModal';
import { FloatingNavbar } from './components/FloatingNavbar';
import { SmartRoutingSection } from './components/SmartRoutingSection';
import { HeroEntityShowcase } from './components/HeroEntityShowcase';
import {
  ARAAK_COMPANIES,
  ARAAK_NEWS_HIGHLIGHTS,
  ARAAK_IDENTITY,
  DEVELOPMENTAL_AXES,
  INITIATIVES_AND_PUBLICATIONS,
  SCENE_META,
  SceneId,
  StrategicAxis,
} from './data/araakPortalData';

const STORAGE_KEY = 'araak_portal_visitor_access_v2';

export function App() {
  const [sceneIndex, setSceneIndex] = useState(0);
  const [selectedTarget, setSelectedTarget] = useState(
    'أكاديمية أراك الإلكترونية (قسم القبول والتسجيل بالأكاديمية)'
  );
  const [featuredCompanyId, setFeaturedCompanyId] = useState(ARAAK_COMPANIES[0].id);
  const [marqueePaused, setMarqueePaused] = useState(false);

  const [visitorData, setVisitorData] = useState<VisitorAccessData | null>(null);
  const [unlockedAxisIds, setUnlockedAxisIds] = useState<string[]>([]);
  const [pendingGateAxis, setPendingGateAxis] = useState<StrategicAxis | null>(null);
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);

  const lockRef = useRef(false);
  const touchStartYRef = useRef<number | null>(null);
  const sceneScrollRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { visitor?: VisitorAccessData; unlocked?: string[] };
        if (parsed.visitor?.name && parsed.visitor?.email) setVisitorData(parsed.visitor);
        if (Array.isArray(parsed.unlocked)) setUnlockedAxisIds(parsed.unlocked);
      }
    } catch {
      // تجاهل
    }
  }, []);

  const persistAccess = (visitor: VisitorAccessData, unlocked: string[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ visitor, unlocked }));
    } catch {
      // تجاهل
    }
  };

  const goToSceneIndex = useCallback((nextIndex: number, target?: string) => {
    const bounded = Math.max(0, Math.min(SCENE_META.length - 1, nextIndex));
    if (target) setSelectedTarget(target);
    setSceneIndex(bounded);
    const el = sceneScrollRefs.current[bounded];
    if (el) el.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const goToSceneId = useCallback(
    (id: SceneId, target?: string) => {
      const idx = SCENE_META.findIndex((s) => s.id === id);
      if (idx !== -1) goToSceneIndex(idx, target);
    },
    [goToSceneIndex]
  );

  const triggerStep = useCallback(
    (delta: -1 | 1) => {
      if (lockRef.current || pendingGateAxis) return;
      const next = sceneIndex + delta;
      if (next < 0 || next >= SCENE_META.length) return;
      lockRef.current = true;
      goToSceneIndex(next);
      setTimeout(() => {
        lockRef.current = false;
      }, 780);
    },
    [sceneIndex, goToSceneIndex, pendingGateAxis]
  );

  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      if (pendingGateAxis) return;
      const activeContainer = sceneScrollRefs.current[sceneIndex];
      if (activeContainer) {
        const { scrollTop, scrollHeight, clientHeight } = activeContainer;
        const canScrollDown = scrollTop + clientHeight < scrollHeight - 6;
        const canScrollUp = scrollTop > 6;
        if (e.deltaY > 25 && canScrollDown) return;
        if (e.deltaY < -25 && canScrollUp) return;
      }
      if (Math.abs(e.deltaY) < 28) return;
      triggerStep(e.deltaY > 0 ? 1 : -1);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (pendingGateAxis) return;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName)) return;
      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault();
        triggerStep(1);
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        triggerStep(-1);
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: true });
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [sceneIndex, triggerStep, pendingGateAxis]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartYRef.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartYRef.current === null || pendingGateAxis) return;
    const diff = touchStartYRef.current - e.changedTouches[0].clientY;
    touchStartYRef.current = null;
    if (Math.abs(diff) < 55) return;

    const activeContainer = sceneScrollRefs.current[sceneIndex];
    if (activeContainer) {
      const { scrollTop, scrollHeight, clientHeight } = activeContainer;
      if (diff > 0 && scrollTop + clientHeight < scrollHeight - 6) return;
      if (diff < 0 && scrollTop > 6) return;
    }
    triggerStep(diff > 0 ? 1 : -1);
  };

  const requestAxisAccess = (axis: StrategicAxis, afterUnlock?: () => void) => {
    if (!axis.requiresGate || unlockedAxisIds.includes(axis.id)) {
      afterUnlock?.();
      return;
    }
    setPendingGateAxis(axis);
    setPendingAction(() => afterUnlock || null);
  };

  const handleUnlockGate = (data: VisitorAccessData) => {
    setVisitorData(data);
    const nextUnlocked = pendingGateAxis
      ? unlockedAxisIds.includes(pendingGateAxis.id)
        ? unlockedAxisIds
        : [...unlockedAxisIds, pendingGateAxis.id]
      : unlockedAxisIds;
    setUnlockedAxisIds(nextUnlocked);
    persistAccess(data, nextUnlocked);
    const cb = pendingAction;
    setPendingGateAxis(null);
    setPendingAction(null);
    cb?.();
  };

  const featuredCompany =
    ARAAK_COMPANIES.find((c) => c.id === featuredCompanyId) || ARAAK_COMPANIES[0];

    const renderAxisGrid = (axes: StrategicAxis[]) => (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
      {axes.map((axis) => {
        const isUnlocked = !axis.requiresGate || unlockedAxisIds.includes(axis.id);
        return (
          <div
            key={axis.id}
            className="rounded-3xl border border-[#DDD6C7] bg-white/90 backdrop-blur-xl overflow-hidden shadow-[0_10px_28px_rgba(15,23,42,0.05)]"
          >
            <div className="p-5 sm:p-6 space-y-4">
              {/* ترويسة أفقية مدمجة: الصورة المصغرة يميناً والعنوان والوصف وزر التواصل يساراً */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center border-b border-[#EAE5DA] pb-4">
                <div className="sm:col-span-5 relative h-32 w-full overflow-hidden rounded-2xl border border-[#E4DEC9]">
                  <img
                    src={axis.imageUrl}
                    alt={axis.imageAlt}
                    className="h-full w-full object-cover object-center transition duration-700 hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/75 via-transparent to-transparent" />
                  <span className="absolute bottom-2 right-2 rounded-lg border border-[#E5D7B8] bg-white/95 px-2.5 py-0.5 text-[11px] font-bold text-[#8C5E14]">
                    محور {axis.code}
                  </span>
                </div>

                <div className="sm:col-span-7 flex flex-col justify-between space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-xl font-bold text-[#0F172A] leading-snug">{axis.title}</h3>
                    <button
                      type="button"
                      onClick={() =>
                        requestAxisAccess(axis, () =>
                          goToSceneId('routing', `${axis.title} (${axis.routingLabel})`)
                        )
                      }
                      className="rounded-xl border border-[#C9AD74] bg-[#FAF6EE] px-3 py-1.5 text-xs font-bold text-[#8C5E14] hover:bg-[#9A6B1F] hover:text-white transition shrink-0"
                    >
                      تواصل مباشر
                    </button>
                  </div>
                  <p className="text-xs text-[#475569] leading-relaxed">{axis.summary}</p>
                </div>
              </div>

              {/* الفروع موزعة أفقياً: بطاقتان متجاورتان والثالثة تمتد بكامل العرض أفقياً، وتعود رباعية (2×2) عند إضافة رابع */}
              {isUnlocked ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-stretch">
                  {axis.branches.map((branch, idx) => {
                    const isLastOdd =
                      axis.branches.length % 2 === 1 && idx === axis.branches.length - 1;
                    return (
                      <div
                        key={branch.id}
                        className={`rounded-2xl border border-[#E4DEC9] bg-[#06161A]/85 p-4 flex flex-col justify-between space-y-2.5 ${
                          isLastOdd ? 'sm:col-span-2' : ''
                        }`}
                      >
                        <div className="text-xs sm:text-sm font-bold text-[#8C5E14] border-b border-[#E4DEC9] pb-2">
                          {branch.title}
                        </div>
                        <ul
                          className={`flex-1 ${
                            isLastOdd
                              ? 'grid grid-cols-1 sm:grid-cols-2 gap-2.5'
                              : 'space-y-2'
                          }`}
                        >
                          {branch.items.map((item) => (
                            <li
                              key={item.title}
                              className="rounded-xl border border-[#E6E0D3] bg-white p-2.5 flex flex-col justify-between shadow-2xs"
                            >
                              <div className="flex items-center justify-between gap-1.5">
                                <span className="text-xs font-bold text-[#0F172A]">{item.title}</span>
                                <button
                                  type="button"
                                  onClick={() => goToSceneId('routing', item.targetRouting)}
                                  className="text-[11px] font-semibold text-[#9A6B1F] hover:underline shrink-0"
                                >
                                  تحويل
                                </button>
                              </div>
                              <p className="text-[11px] text-[#475569] mt-1 leading-relaxed">
                                {item.description}
                              </p>
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-[#C7AD77] bg-[#FAF7F0] p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <div className="text-xs sm:text-sm font-bold text-[#8C5E14]">
                      افتح المسارات التفصيلية لـ ({axis.title})
                    </div>
                    <p className="text-[11px] text-[#475569]">
                      سجّل الاسم والبريد الإلكتروني لمرة واحدة لاستعراض التفاصيل الكاملة ومسارات التواصل المباشر.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => requestAxisAccess(axis)}
                    className="rounded-xl bg-[#9A6B1F] px-4 py-2 text-xs font-bold text-white hover:bg-[#825816] shrink-0"
                  >
                    دخول بالاسم والإيميل
                  </button>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <div
      dir="rtl"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative h-screen w-screen overflow-hidden bg-[#F6F4EE] text-[#0F172A] select-none" style={{ fontFamily: `"Cairo", "Noto Sans Arabic", "IBM Plex Arabic", sans-serif` }}
    >
      <style>{`
        @keyframes araakLtrMarquee {
          0% { transform: translateX(-50%); }
          100% { transform: translateX(0%); }
        }
        .araak-ltr-marquee {
          display: flex;
          width: max-content;
          animation: araakLtrMarquee 34s linear infinite;
        }
        .araak-ltr-marquee.paused,
        .araak-ltr-marquee:hover {
          animation-play-state: paused;
        }
      `}</style>

      <FloatingNavbar
        activeScene={SCENE_META[sceneIndex].id}
        isElevated={sceneIndex > 0}
        onSelectScene={goToSceneId}
        onQuickRouting={() => goToSceneId('routing', 'التواصل المباشر — مجموعة أراك للتنمية')}
      />

      <aside
        aria-label="التنقل بين المشاهد"
        className="fixed left-5 top-1/2 -translate-y-1/2 z-40 hidden xl:flex flex-col items-center gap-3 rounded-2xl border border-[#DDD6C7] bg-white/85 shadow-sm backdrop-blur-xl py-4 px-2.5"
      >
        {SCENE_META.map((scene, idx) => {
          const active = idx === sceneIndex;
          return (
            <button
              key={scene.id}
              type="button"
              onClick={() => goToSceneIndex(idx)}
              title={scene.shortTitle}
              className="group relative flex items-center justify-center p-1"
            >
              <span
                className={`block rounded-full transition-all duration-300 ${
                  active ? 'h-8 w-2 bg-[#C99E4C]' : 'h-2.5 w-2.5 bg-[#CBD5E1] group-hover:bg-[#9A6B1F]/70'
                }`}
              />
            </button>
          );
        })}
      </aside>

      <div
        className="h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{ transform: `translateY(-${sceneIndex * 100}vh)` }}
      >
        {/* المشهد 1: الهوية السيادية */}
        <section className="relative h-screen w-screen overflow-hidden flex items-center">
          <img
            src={SCENE_META[0].bgImage}
            alt={ARAAK_IDENTITY.groupName}
            className="absolute inset-0 h-full w-full object-cover object-center scale-105 opacity-20"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(246,244,238,0.88) 0%, rgba(244,241,234,0.92) 55%, rgba(239,236,227,0.98) 100%)',
            }}
          />

          <div
            ref={(el) => (sceneScrollRefs.current[0] = el)}
            className="relative z-10 h-full w-full overflow-y-auto flex items-center"
          >
            <div className="mx-auto w-full max-w-7xl px-6 py-24 my-auto">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                <div className="lg:col-span-8 space-y-6">
                  <div className="inline-flex items-center gap-3 rounded-full border border-[#D7C7A5] bg-white/90 px-4 py-1.5 text-xs sm:text-sm font-semibold text-[#8C5E14] shadow-xs backdrop-blur-md">
                    <span>أكثر من 35 عام في مجال التنمية وتطوير الأعمال</span>
                  </div>

                  <div className="space-y-4 sm:space-y-5">
                    <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold leading-[1.35] text-[#0F172A]">
                      مجموعة اراك للتنمية
                    </h1>
                    <div className="text-xl sm:text-2xl md:text-3xl font-semibold text-[#9A6B1F] tracking-wide pt-1">
                      مستقبل التنمية
                    </div>
                  </div>

                  <p className="max-w-3xl text-base sm:text-xl leading-relaxed text-[#334155]">
                    {ARAAK_IDENTITY.aboutSummary}
                  </p>

                  <div className="flex flex-wrap items-center gap-3.5 pt-2">
                    <button
                      type="button"
                      onClick={() => goToSceneId('developmental')}
                      className="rounded-xl bg-[#9A6B1F] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#825816] shadow-xs"
                    >
                      المسار التنموي والاستشارات
                    </button>
                    <button
                      type="button"
                      onClick={() => goToSceneId('investment')}
                      className="rounded-xl border border-[#CFC7B6] bg-white/90 px-6 py-3.5 text-sm font-bold text-[#0F172A] backdrop-blur-md transition hover:border-[#9A6B1F] hover:bg-white"
                    >
                      المسار الاستثماري وشركات المجموعة
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-4 rounded-3xl border border-[#DDD6C7] bg-white/90 p-6 backdrop-blur-xl space-y-5 shadow-[0_12px_30px_rgba(15,23,42,0.06)]">
                  <div className="border-b border-[#EAE5DA] pb-4">
                    <div className="text-xs font-semibold text-[#9A6B1F]">{ARAAK_IDENTITY.reachLabel}</div>
                    <div className="mt-1 text-4xl font-bold text-[#0F172A]">{ARAAK_IDENTITY.reachMetric}</div>
                  </div>

                  <div>
                    <div className="text-xs font-medium text-[#475569] mb-2">القيم المؤسسية الحاكمة</div>
                    <div className="flex flex-wrap gap-2">
                      {ARAAK_IDENTITY.values.map((val) => (
                        <span
                          key={val}
                          className="rounded-xl border border-[#DFCFAF] bg-[#FAF6EE] px-3.5 py-1.5 text-xs font-bold text-[#8C5E14]"
                        >
                          {val}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-1 flex items-center justify-between text-xs text-[#475569]">
                    <span>10 شركات متخصصة + 4 محاور تنموية</span>
                    <button
                      type="button"
                      onClick={() => triggerStep(1)}
                      className="text-[#9A6B1F] font-bold hover:underline"
                    >
                      اسحب للأسفل ↓
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* المشهد 2: المسار التنموي والتدريب والاستشارات */}
        <section className="relative h-screen w-screen overflow-hidden">
          <img
            src={SCENE_META[1].bgImage}
            alt={SCENE_META[1].shortTitle}
            className="absolute inset-0 h-full w-full object-cover opacity-10"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#F7F5EF]/92 via-[#F5F2EA]/95 to-[#EFECE3]/98" />

          <div
            ref={(el) => (sceneScrollRefs.current[1] = el)}
            className="relative z-10 h-full w-full overflow-y-auto"
          >
            <div className="mx-auto max-w-7xl px-6 pt-28 pb-24 space-y-8">
              <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#EAE5DA] pb-4">
                <div>
                  <span className="text-xs font-bold text-[#9A6B1F]">{SCENE_META[1].eyebrow}</span>
                  <h2 className="text-3xl md:text-4xl font-bold text-[#0F172A] mt-1">
                    التنمية والتدريب والاستشارات والاعتمادات
                  </h2>
                </div>
                {visitorData && (
                  <span className="rounded-xl border border-[#DFCFAF] bg-white px-4 py-2 text-xs font-semibold text-[#8C5E14] shadow-2xs">
                    مرحباً {visitorData.name} — التفاصيل مفتوحة
                  </span>
                )}
              </div>

              {renderAxisGrid(DEVELOPMENTAL_AXES)}
            </div>
          </div>
        </section>

        {/* المشهد 3: المسار الاستثماري وشركات المجموعة الـ 10 + شريط متحرك LTR */}
        <section className="relative h-screen w-screen overflow-hidden">
          <img
            src={featuredCompany.imageUrl}
            alt={featuredCompany.name}
            className="absolute inset-0 h-full w-full object-cover opacity-10 transition-all duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#F7F5EF]/92 via-[#F5F2EA]/95 to-[#EFECE3]/98" />

          <div
            ref={(el) => (sceneScrollRefs.current[2] = el)}
            className="relative z-10 h-full w-full overflow-y-auto"
          >
            <div className="mx-auto max-w-7xl px-6 pt-28 pb-24 space-y-7">
              <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#EAE5DA] pb-4">
                <div>
                  <span className="text-xs font-bold text-[#9A6B1F]">{SCENE_META[2].eyebrow}</span>
                  <h2 className="text-3xl md:text-4xl font-bold text-[#0F172A] mt-1">
                    منظومة شركات مجموعة أراك
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setMarqueePaused((p) => !p)}
                  className="rounded-xl border border-[#D8D0C0] bg-white px-3.5 py-2 text-xs font-medium text-[#1E293B] hover:border-[#9A6B1F]"
                >
                  {marqueePaused ? 'تشغيل الشريط المتحرك' : 'إيقاف الشريط مؤقتاً'}
                </button>
              </div>

              <div
                dir="ltr"
                className="w-full overflow-hidden rounded-2xl border border-[#DDD4C0] bg-white/85 backdrop-blur-xl py-2.5"
              >
                <div className={`araak-ltr-marquee gap-3.5 px-2 ${marqueePaused ? 'paused' : ''}`}>
                  {[...ARAAK_COMPANIES, ...ARAAK_COMPANIES].map((comp, idx) => (
                    <button
                      key={`${comp.id}-bar-${idx}`}
                      type="button"
                      onClick={() => setFeaturedCompanyId(comp.id)}
                      className={`flex items-center gap-2.5 rounded-xl border px-4 py-2 text-xs whitespace-nowrap transition ${
                        featuredCompany.id === comp.id
                          ? 'border-[#C99E4C] bg-[#C99E4C]/20 text-white'
                          : 'border-[#E4DEC9] bg-[#06161A]/80 text-slate-200 hover:border-[#C99E4C]/50'
                      }`}
                    >
                      <span className="font-mono font-semibold text-[#9A6B1F]">{comp.code}</span>
                      <span className="font-bold text-[#8C5E14]">{comp.name}</span>
                      <span className="text-[#64748B]">•</span>
                      <span>{comp.headline}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* حاوية مستقلة لاستعراض كيانات المجموعة */}
              <div className="rounded-3xl border border-[#DDD6C7] bg-white/90 backdrop-blur-xl p-5 shadow-[0_10px_26px_rgba(15,23,42,0.05)]">
                <HeroEntityShowcase
                  onNavigateScene={(scene) => goToSceneId(scene)}
                  onDirectContact={(targetName) => goToSceneId('routing', targetName)}
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                <div className="lg:col-span-5 rounded-3xl border border-[#DDD6C7] bg-white/95 backdrop-blur-xl overflow-hidden flex flex-col justify-between shadow-[0_12px_30px_rgba(15,23,42,0.06)]">
                  <div>
                    <div className="relative h-52 w-full overflow-hidden">
                      <img
                        src={featuredCompany.imageUrl}
                        alt={featuredCompany.name}
                        className="h-full w-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent" />
                      <span className="absolute top-4 right-4 rounded-full border border-white/20 bg-[#06161A]/80 px-3.5 py-1 text-xs font-bold text-[#8C5E14] backdrop-blur-md">
                        {featuredCompany.sector}
                      </span>
                    </div>
                    <div className="p-6 space-y-2.5">
                      <div className="text-xs font-mono font-semibold text-[#9A6B1F]">كيان رقم {featuredCompany.code}</div>
                      <h3 className="text-2xl font-bold text-[#0F172A]">{featuredCompany.name}</h3>
                      <div className="text-sm font-bold text-[#8C5E14]">{featuredCompany.headline}</div>
                      <p className="text-xs sm:text-sm text-[#334155] leading-relaxed pt-1">
                        {featuredCompany.scope}
                      </p>
                    </div>
                  </div>
                  <div className="p-6 pt-0">
                    <button
                      type="button"
                      onClick={() => goToSceneId('routing', featuredCompany.routingKey)}
                      className="w-full rounded-xl bg-[#9A6B1F] py-3 text-xs sm:text-sm font-bold text-white hover:bg-[#825816] transition"
                    >
                      تواصل مباشر مع {featuredCompany.name}
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-2 gap-3.5">
                  {ARAAK_COMPANIES.map((comp) => {
                    const selected = comp.id === featuredCompany.id;
                    return (
                      <div
                        key={comp.id}
                        onMouseEnter={() => setFeaturedCompanyId(comp.id)}
                        onClick={() => setFeaturedCompanyId(comp.id)}
                        className={`cursor-pointer rounded-2xl border p-4 backdrop-blur-xl transition-all flex flex-col justify-between gap-2 ${
                          selected
                            ? 'border-[#C99E4C] bg-[#C99E4C]/15 shadow-lg'
                            : 'border-[#E4DEC9] bg-[#091B22]/65 hover:border-white/30'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="text-[#C99E4C] font-mono">{comp.code}</span>
                            <span className="text-[#64748B]">{comp.sector}</span>
                          </div>
                          <h4 className="text-base font-bold text-[#0F172A] mt-1">{comp.name}</h4>
                          <p className="text-[11px] text-[#475569] mt-0.5 line-clamp-2">{comp.headline}</p>
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-[#E4DEC9] text-[11px]">
                          <span className="text-[#8C5E14]">معاينة التفاصيل</span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              goToSceneId('routing', comp.routingKey);
                            }}
                            className="underline font-medium text-[#334155] hover:text-[#9A6B1F]"
                          >
                            تحويل
                          </button>
                        </div>
</div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* المشهد 4: المشاريع والمبادرات والإصدارات التنموية */}
        <section className="relative h-screen w-screen overflow-hidden">
          <img
            src={SCENE_META[3].bgImage}
            alt={SCENE_META[3].shortTitle}
            className="absolute inset-0 h-full w-full object-cover opacity-10"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#F7F5EF]/92 via-[#F5F2EA]/95 to-[#EFECE3]/98" />

          <div
            ref={(el) => (sceneScrollRefs.current[3] = el)}
            className="relative z-10 h-full w-full overflow-y-auto"
          >
            <div className="mx-auto max-w-7xl px-6 pt-28 pb-24 space-y-8">
              <div className="border-b border-[#EAE5DA] pb-4">
                <span className="text-xs font-bold text-[#9A6B1F]">{SCENE_META[3].eyebrow}</span>
                <h2 className="text-3xl md:text-4xl font-bold text-[#0F172A] mt-1">
                  المشاريع والمبادرات والإصدارات التنموية
                </h2>
              </div>

              {renderAxisGrid(INITIATIVES_AND_PUBLICATIONS)}

              <div className="rounded-3xl border border-[#DDD6C7] bg-white/90 backdrop-blur-xl p-6 space-y-4 shadow-[0_10px_28px_rgba(15,23,42,0.05)]">
                <div className="flex items-center justify-between border-b border-[#E4DEC9] pb-3">
                  <h3 className="text-lg font-extrabold text-[#0F172A]">أبرز الأخبار والشراكات التنموية</h3>
                  <span className="text-xs font-semibold text-[#C99E4C]">araak.org</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {ARAAK_NEWS_HIGHLIGHTS.map((news) => (
                    <div
                      key={news.id}
                      className="rounded-2xl border border-[#E4DEC9] bg-[#06161A]/85 p-4 space-y-1.5"
                    >
                      <div className="text-[11px] font-bold text-[#9A6B1F]">{news.tag}</div>
                      <div className="text-sm font-bold text-[#0F172A] leading-snug">{news.title}</div>
                      <p className="text-xs text-[#475569] leading-relaxed">{news.summary}</p>
                    </div>
                  ))}
                </div>
              </div>

              <DevelopmentalSnippets />
            </div>
          </div>
        </section>

        {/* المشهد 5: بوابة التحويل للجهات المختصة */}
        <section className="relative h-screen w-screen overflow-hidden">
          <img
            src={SCENE_META[4].bgImage}
            alt={SCENE_META[4].shortTitle}
            className="absolute inset-0 h-full w-full object-cover opacity-10"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#F7F5EF]/92 via-[#F5F2EA]/95 to-[#EFECE3]/98" />

          <div
            ref={(el) => (sceneScrollRefs.current[4] = el)}
            className="relative z-10 h-full w-full overflow-y-auto"
          >
            <SmartRoutingSection
              selectedTarget={selectedTarget}
              onChangeTarget={setSelectedTarget}
              visitorData={visitorData}
            />
          </div>
        </section>
      </div>

      <AccessGateModal
        isOpen={Boolean(pendingGateAxis)}
        axisTitle={pendingGateAxis?.title || ''}
        initialData={visitorData}
        onClose={() => {
          setPendingGateAxis(null);
          setPendingAction(null);
        }}
        onUnlock={handleUnlockGate}
      />
</div>
  );
}

export default App;















