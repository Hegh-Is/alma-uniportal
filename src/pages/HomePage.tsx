import { useState, useEffect, useRef, type ChangeEvent } from 'react';
import {
  Search,
  Sparkles,
  SlidersHorizontal,
  RotateCcw,
  AlertCircle,
  Play,
  Film,
  MonitorPlay,
  X,
} from 'lucide-react';
import type {
  Lang,
  Program,
  University,
  SmartSearchFilters,
  UserProfilePreferences,
  TrustEntityType,
  DegreeLevel,
  InstructionLanguage,
  FieldCategory,
  CityKey,
} from '../types/schema';
import { I18N, formatAmd } from '../scripts/i18n';
import { calculateFitScore } from '../scripts/fitScore';
import { filterPrograms } from '../scripts/smartFilter';
import { extractSearchTokens } from '../scripts/searchHighlight';
import { ProgramCard } from '../components/ProgramCard';
import { AcademicImage } from '../components/AcademicImage';

interface HomePageProps {
  lang: Lang;
  universities: University[];
  programs: Program[];
  preferences: UserProfilePreferences;
  savedProgramIds: string[];
  compareIds: string[];
  onToggleSave: (id: string) => void;
  onToggleCompare: (id: string) => void;
  onOpenDetails: (program: Program) => void;
  onOpenTrustLens: (
    entityType: TrustEntityType,
    entityId: string,
    fieldName: string,
    isMissing?: boolean
  ) => void;
}

const DEFAULT_FILTERS: SmartSearchFilters = {
  query: '',
  universityId: 'all',
  city: 'all',
  degree: 'all',
  language: 'all',
  field: 'all',
  maxTuition: 3500000,
  scholarshipOnly: false,
};

const ALL_CITIES: CityKey[] = [
  'yerevan',
  'gyumri',
  'vanadzor',
  'gavar',
  'goris',
  'kapan',
  'ijevan',
  'sisian',
  'yeghegnadzor',
];
const ALL_FIELDS: FieldCategory[] = [
  'it',
  'engineering',
  'economics',
  'medicine',
  'law',
  'humanities',
  'sciences',
  'agriculture',
  'arts',
];

export function HomePage({
  lang,
  universities,
  programs,
  preferences,
  savedProgramIds,
  compareIds,
  onToggleSave,
  onToggleCompare,
  onOpenDetails,
  onOpenTrustLens,
}: HomePageProps) {
  const t = I18N[lang];
  const [filters, setFilters] = useState<SmartSearchFilters>(DEFAULT_FILTERS);
  const [sortBy, setSortBy] = useState<'fit' | 'tuition_asc' | 'tuition_desc'>('fit');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiExplanation, setAiExplanation] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [scrollY, setScrollY] = useState(0);
  const [mouseTilt, setMouseTilt] = useState({ x: 0, y: 0 });
  const [heroVideoUrl, setHeroVideoUrl] = useState<string | null>(null);
  const [useVideoAsBg, setUseVideoAsBg] = useState(false);
  const videoInputRef = useRef<HTMLInputElement | null>(null);
  const videoObjectUrlRef = useRef<string | null>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrollY(Math.min(window.scrollY, 650));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/assets/video/campus.mp4', { method: 'HEAD' })
      .then((res) => {
        const contentType = res.headers.get('content-type') || '';
        if (active && res.ok && contentType.startsWith('video/')) {
          setHeroVideoUrl('/assets/video/campus.mp4');
        }
      })
      .catch(() => {
        // No campus.mp4 dropped yet; keep campus photo stage
      });
    return () => {
      active = false;
      if (videoObjectUrlRef.current) {
        URL.revokeObjectURL(videoObjectUrlRef.current);
      }
    };
  }, []);

  const handleHeroVideoSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (videoObjectUrlRef.current) {
      URL.revokeObjectURL(videoObjectUrlRef.current);
    }
    const nextUrl = URL.createObjectURL(file);
    videoObjectUrlRef.current = nextUrl;
    setHeroVideoUrl(nextUrl);
    e.target.value = '';
  };

  const clearHeroVideo = () => {
    if (videoObjectUrlRef.current) {
      URL.revokeObjectURL(videoObjectUrlRef.current);
      videoObjectUrlRef.current = null;
    }
    setHeroVideoUrl(null);
    setUseVideoAsBg(false);
  };

  const uniMap = new Map(universities.map((u) => [u.id, u]));

  const handleSmartAiSearch = async (queryOverride?: string) => {
    const q = (queryOverride ?? filters.query).trim();
    if (!q || aiLoading) return;
    if (queryOverride !== undefined) {
      setFilters((prev) => ({ ...prev, query: queryOverride }));
    }

    setAiLoading(true);
    setAiError(null);
    setAiExplanation(null);

    try {
      const res = await fetch('/api/ai/smart-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q, lang }),
      });
      const data = (await res.json()) as {
        field?: FieldCategory | 'all';
        degree?: DegreeLevel | 'all';
        city?: CityKey | 'all';
        language?: InstructionLanguage | 'all';
        maxTuition?: number;
        scholarshipOnly?: boolean;
        queryKeywords?: string;
        explanation?: string;
        error?: string;
      };

      if (!res.ok || data.error) {
        throw new Error(data.error || `HTTP ${res.status}`);
      }

      setFilters((prev) => ({
        ...prev,
        query: data.queryKeywords ?? '',
        field: data.field ?? 'all',
        degree: data.degree ?? 'all',
        city: data.city ?? 'all',
        language: data.language ?? 'all',
        maxTuition: typeof data.maxTuition === 'number' ? data.maxTuition : 3500000,
        scholarshipOnly: Boolean(data.scholarshipOnly),
      }));
      setAiExplanation(data.explanation || null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Smart Search Error';
      setAiError(msg);
    } finally {
      setAiLoading(false);
    }
  };

  const resetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setAiExplanation(null);
    setAiError(null);
  };

  const filtered = filterPrograms(programs, universities, filters);

  const enriched = filtered
    .map((prog) => {
      const uni = uniMap.get(prog.university_id);
      const fit = calculateFitScore(prog, uni, preferences);
      return { prog, uni, fit };
    })
    .sort((a, b) => {
      if (sortBy === 'fit') return b.fit.score - a.fit.score;
      if (sortBy === 'tuition_asc') {
        return (a.prog.tuition_fee ?? 99999999) - (b.prog.tuition_fee ?? 99999999);
      }
      return (b.prog.tuition_fee ?? -1) - (a.prog.tuition_fee ?? -1);
    });

  return (
    <div>
      {/* Enlarged First-Screen Multi-Plane 3D Parallax Hero Section + Video Stage */}
      <section
        className="hero-3d-stage w-full text-white border-b border-blue-900"
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const nx = (e.clientX - rect.left) / rect.width - 0.5;
          const ny = (e.clientY - rect.top) / rect.height - 0.5;
          setMouseTilt({ x: nx * 16, y: ny * 16 });
        }}
        onMouseLeave={() => setMouseTilt({ x: 0, y: 0 })}
      >
        {/* Layer 1: Full-Bleed 3D Parallax Background Campus Image or Video */}
        <div
          className="hero-3d-bg-layer"
          style={{
            transform: `perspective(1200px) rotateX(${(-mouseTilt.y * 0.35).toFixed(2)}deg) rotateY(${(mouseTilt.x * 0.35).toFixed(2)}deg) translate3d(${(-mouseTilt.x * 1.35).toFixed(1)}px, ${(scrollY * 0.22 - mouseTilt.y * 1.15).toFixed(1)}px, -40px) scale(1.18)`,
          }}
        >
          {heroVideoUrl && useVideoAsBg ? (
            <video
              src={heroVideoUrl}
              poster="/src/assets/images/hero_campus_yerevan_1795746425259.jpg"
              autoPlay
              muted
              loop
              playsInline
              className="w-full h-full object-cover"
            />
          ) : (
            <AcademicImage
              src="/src/assets/images/hero_campus_yerevan_1795746425259.jpg"
              alt={t.hero.kicker}
              className="w-full h-full object-cover"
            />
          )}
        </div>

        {/* Layer 2: Royal Sapphire Architectural Gradient Scrim */}
        <div className="hero-3d-scrim" />

        {/* Layer 3: Mid-Depth 3D Floating Blueprint Grid */}
        <div
          className="hero-3d-grid-layer"
          style={{
            transform: `perspective(1200px) rotateX(${(-mouseTilt.y * 0.16).toFixed(2)}deg) rotateY(${(mouseTilt.x * 0.16).toFixed(2)}deg) translate3d(${(mouseTilt.x * 0.55).toFixed(1)}px, ${(scrollY * 0.1 + mouseTilt.y * 0.45).toFixed(1)}px, 10px) scale(1.06)`,
          }}
        />

        {/* Layer 4: Enlarged Foreground Content + 16:9 3D Hero Video Stage */}
        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Column: Copy + Smart AI Search */}
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs sm:text-sm font-semibold text-sky-200 tracking-wide">
                {t.hero.kicker}
              </p>
              <h1 className="mt-4 text-3xl sm:text-4xl lg:text-[46px] font-bold text-white leading-[1.13] tracking-tight drop-shadow-sm">
                {t.hero.title}
              </h1>
              <p className="mt-5 text-base sm:text-lg text-blue-100/95 leading-relaxed max-w-xl">
                {t.hero.subtitle}
              </p>

              {/* Smart Search Bar */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSmartAiSearch();
                }}
                className="mt-8 bg-white/95 backdrop-blur-md border border-blue-200/80 rounded-xl shadow-xl p-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
              >
                <div className="flex-1 flex items-center gap-3 px-3">
                  <Search className="w-5 h-5 text-blue-700 shrink-0" />
                  <input
                    type="text"
                    value={filters.query}
                    onChange={(e) => setFilters((p) => ({ ...p, query: e.target.value }))}
                    placeholder={t.hero.searchPlaceholder}
                    className="w-full py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none bg-transparent"
                  />
                </div>

                <button
                  type="submit"
                  disabled={aiLoading || !filters.query.trim()}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-blue-900 hover:bg-blue-800 disabled:bg-blue-400 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{aiLoading ? t.hero.aiParsing : t.hero.smartAiBtn}</span>
                </button>
              </form>

              {/* Example Query Buttons */}
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <span className="text-xs text-sky-200 mr-1">{t.hero.quickExamplesLabel}</span>
                {t.hero.examples.map((ex, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSmartAiSearch(ex)}
                    className="text-left px-3 py-1.5 rounded-lg bg-blue-950/65 backdrop-blur-sm border border-blue-400/35 hover:bg-blue-800/85 text-xs text-white transition-colors"
                  >
                    {ex}
                  </button>
                ))}
              </div>

              {/* Clean Typographic Anchors */}
              <div className="mt-7 pt-5 border-t border-blue-400/25 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-sky-100/90 tabular-nums">
                <span>
                  {universities.length}{' '}
                  {lang === 'hy'
                    ? 'ԲՈՒՀ և մասնաճյուղ'
                    : lang === 'ru'
                      ? 'вузов и филиалов'
                      : 'universities & branches'}
                </span>
                <span aria-hidden="true" className="text-sky-300/70">·</span>
                <span>
                  {ALL_CITIES.length}{' '}
                  {lang === 'hy' ? 'քաղաք' : lang === 'ru' ? 'городов' : 'cities'}
                </span>
                <span aria-hidden="true" className="text-sky-300/70">·</span>
                <span>
                  {programs.length}{' '}
                  {lang === 'hy' ? 'կրթական ծրագիր' : lang === 'ru' ? 'программ' : 'academic programs'}
                </span>
              </div>

              {/* AI Extraction Feedback / Error */}
              {aiExplanation && (
                <div className="mt-5 p-3.5 rounded-lg bg-white/95 text-blue-950 flex items-start justify-between gap-3">
                  <div className="text-xs leading-relaxed">
                    <span className="font-semibold">{t.hero.parsedLabel} </span>
                    <span>{aiExplanation}</span>
                  </div>
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="text-xs font-semibold text-blue-700 hover:text-blue-950 whitespace-nowrap shrink-0"
                  >
                    {t.hero.clearFilters}
                  </button>
                </div>
              )}

              {aiError && (
                <div className="mt-5 p-3.5 rounded-lg bg-red-50 border border-red-200 flex items-center gap-2 text-xs text-red-900">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{aiError}</span>
                </div>
              )}
            </div>

            {/* Right Column: Enlarged 16:9 3D Hero Video Showcase Stage */}
            <div className="lg:col-span-6">
              <input
                ref={videoInputRef}
                type="file"
                accept="video/mp4,video/webm,video/*"
                onChange={handleHeroVideoSelect}
                className="hidden"
              />

              <div
                className="hero-3d-card rounded-2xl overflow-hidden bg-blue-950/80 backdrop-blur-md"
                style={{
                  transform: `perspective(1200px) rotateX(${(mouseTilt.y * (heroVideoUrl ? 0.25 : 0.42)).toFixed(2)}deg) rotateY(${(-mouseTilt.x * (heroVideoUrl ? 0.25 : 0.42)).toFixed(2)}deg) translate3d(${(mouseTilt.x * 0.85).toFixed(1)}px, ${(-scrollY * 0.05 + mouseTilt.y * 0.75).toFixed(1)}px, 28px)`,
                }}
              >
                <div className="aspect-video min-h-[260px] sm:min-h-[320px] lg:min-h-[340px] overflow-hidden relative bg-blue-950">
                  {heroVideoUrl ? (
                    <video
                      src={heroVideoUrl}
                      poster="/src/assets/images/uni_library_study_1795746426123.jpg"
                      controls
                      autoPlay
                      muted
                      loop
                      playsInline
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <>
                      <AcademicImage
                        src="/src/assets/images/uni_library_study_1795746426123.jpg"
                        alt={t.hero.kicker}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-blue-950/90 via-blue-950/35 to-blue-950/20" />
                      <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                        <button
                          type="button"
                          onClick={() => videoInputRef.current?.click()}
                          className="inline-flex items-center gap-2.5 px-5 py-3 rounded-xl bg-white/95 hover:bg-white text-blue-950 text-sm font-semibold shadow-xl transition-transform hover:scale-[1.03] whitespace-nowrap"
                        >
                          <Play className="w-4 h-4 text-blue-700 fill-blue-700" />
                          <span>
                            {lang === 'hy'
                              ? 'Տեղադրել տեսանյութ (.mp4)'
                              : lang === 'ru'
                                ? 'Загрузить видео (.mp4)'
                                : 'Load Campus Video (.mp4)'}
                          </span>
                        </button>
                        <p className="mt-3 text-xs text-blue-100/90 max-w-xs">
                          {lang === 'hy'
                            ? 'Ընտրեք տեսանյութ համակարգչից կամ տեղադրեք public/assets/video/campus.mp4'
                            : lang === 'ru'
                              ? 'Выберите файл MP4 или поместите public/assets/video/campus.mp4'
                              : 'Choose a local MP4 or place public/assets/video/campus.mp4'}
                        </p>
                      </div>
                    </>
                  )}
                </div>

                {heroVideoUrl && (
                  <div className="px-4 sm:px-5 py-2.5 border-t border-blue-400/20 bg-blue-950/90 flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => videoInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-200 hover:text-white whitespace-nowrap"
                    >
                      <Film className="w-3.5 h-3.5" />
                      <span>
                        {lang === 'hy' ? 'Փոխել վիդեոն' : lang === 'ru' ? 'Сменить видео' : 'Change Video'}
                      </span>
                    </button>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setUseVideoAsBg((v) => !v)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                          useVideoAsBg
                            ? 'bg-sky-500/25 text-sky-200 border border-sky-400/40'
                            : 'text-blue-200 hover:text-white border border-blue-400/25'
                        }`}
                      >
                        <MonitorPlay className="w-3.5 h-3.5" />
                        <span>
                          {lang === 'hy'
                            ? 'Ֆոնային վիդեո'
                            : lang === 'ru'
                              ? 'На фоне Hero'
                              : 'Hero Background'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={clearHeroVideo}
                        aria-label="Clear video"
                        className="inline-flex items-center gap-1 text-xs text-blue-300 hover:text-white whitespace-nowrap"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}

                <div className="p-4 sm:p-5 grid grid-cols-3 gap-3 border-t border-blue-400/20 bg-blue-950/85">
                  <div>
                    <div className="text-lg font-bold font-mono tabular-nums text-white">
                      {universities.length}
                    </div>
                    <div className="text-[11px] text-blue-200">
                      {lang === 'hy' ? 'ԲՈՒՀ և մասնաճյուղ' : lang === 'ru' ? 'Вузы и филиалы' : 'Campuses'}
                    </div>
                  </div>
                  <div className="border-l border-blue-400/20 pl-3">
                    <div className="text-lg font-bold font-mono tabular-nums text-sky-300">
                      {ALL_CITIES.length}
                    </div>
                    <div className="text-[11px] text-blue-200">
                      {lang === 'hy' ? 'Քաղաք' : lang === 'ru' ? 'Городов' : 'Cities'}
                    </div>
                  </div>
                  <div className="border-l border-blue-400/20 pl-3">
                    <div className="text-lg font-bold font-mono tabular-nums text-white">
                      {programs.length}
                    </div>
                    <div className="text-[11px] text-blue-200">
                      {lang === 'hy' ? 'Ծրագիր' : lang === 'ru' ? 'Программ' : 'Programs'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Search & Filters + Programs Grid */}
      <section className="bg-blueprint-grid border-b border-blue-100 relative overflow-hidden">
        <div
          className="catalog-3d-bg-layer"
          style={{
            transform: `translate3d(0, ${(Math.max(scrollY - 180, 0) * 0.09).toFixed(1)}px, 0) scale(1.08)`,
          }}
        >
          <AcademicImage
            src="/src/assets/images/uni_mobility_global_1795746427085.jpg"
            alt=""
            className="w-full h-full object-cover"
          />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Filter Rail in crisp white + soft blue accents */}
            <aside className="lg:col-span-4 xl:col-span-3 bg-white border border-blue-200/80 rounded-xl p-5 space-y-5 shadow-xs">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-blue-100">
                <div className="flex items-center gap-2 text-sm font-semibold text-blue-950">
                  <SlidersHorizontal className="w-4 h-4 text-blue-700" />
                  <span>{t.filters.title}</span>
                </div>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-950"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t.hero.clearFilters}</span>
                </button>
              </div>

              {/* Quick Keyword Filter (synced with hero search & highlights) */}
              <div>
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-blue-600 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={filters.query}
                    onChange={(e) => setFilters((p) => ({ ...p, query: e.target.value }))}
                    placeholder={t.program.keywordFilterPlaceholder}
                    className="w-full pl-8 pr-7 py-2 rounded-lg border border-blue-200 bg-blue-50/30 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
                  />
                  {filters.query && (
                    <button
                      type="button"
                      onClick={() => setFilters((p) => ({ ...p, query: '' }))}
                      aria-label={t.hero.clearFilters}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* University */}
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">
                  {t.filters.university}
                </label>
                <select
                  value={filters.universityId}
                  onChange={(e) => setFilters((p) => ({ ...p, universityId: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-blue-200 bg-blue-50/30 text-sm text-slate-900 focus:outline-none focus:border-blue-600"
                >
                  <option value="all">{t.filters.allUniversities}</option>
                  {universities.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.shortCode} — {u.name[lang]}
                    </option>
                  ))}
                </select>
              </div>

              {/* All 7 Cities */}
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">
                  {t.filters.city}
                </label>
                <select
                  value={filters.city}
                  onChange={(e) =>
                    setFilters((p) => ({
                      ...p,
                      city: e.target.value as SmartSearchFilters['city'],
                    }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-blue-200 bg-blue-50/30 text-sm text-slate-900 focus:outline-none focus:border-blue-600"
                >
                  <option value="all">{t.filters.allCities}</option>
                  {ALL_CITIES.map((c) => (
                    <option key={c} value={c}>
                      {t.filters[c]}
                    </option>
                  ))}
                </select>
              </div>

              {/* Degree */}
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">
                  {t.filters.degree}
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      { id: 'all', label: t.filters.allDegrees },
                      { id: 'bachelor', label: t.filters.bachelor },
                      { id: 'master', label: t.filters.master },
                      { id: 'phd', label: t.filters.phd },
                    ] as const
                  ).map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setFilters((p) => ({ ...p, degree: d.id }))}
                      className={`px-2.5 py-2 rounded-lg text-xs font-medium border transition-colors truncate ${
                        filters.degree === d.id
                          ? 'bg-blue-900 border-blue-900 text-white'
                          : 'bg-white border-blue-100 text-slate-700 hover:border-blue-400 hover:bg-blue-50/60'
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Field */}
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">
                  {t.filters.field}
                </label>
                <select
                  value={filters.field}
                  onChange={(e) =>
                    setFilters((p) => ({
                      ...p,
                      field: e.target.value as SmartSearchFilters['field'],
                    }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-blue-200 bg-blue-50/30 text-sm text-slate-900 focus:outline-none focus:border-blue-600"
                >
                  <option value="all">{t.filters.allFields}</option>
                  {ALL_FIELDS.map((f) => (
                    <option key={f} value={f}>
                      {t.fields[f]}
                    </option>
                  ))}
                </select>
              </div>

              {/* Language */}
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">
                  {t.filters.language}
                </label>
                <select
                  value={filters.language}
                  onChange={(e) =>
                    setFilters((p) => ({
                      ...p,
                      language: e.target.value as SmartSearchFilters['language'],
                    }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-blue-200 bg-blue-50/30 text-sm text-slate-900 focus:outline-none focus:border-blue-600"
                >
                  <option value="all">{t.filters.allLanguages}</option>
                  <option value="hy">{t.filters.hy}</option>
                  <option value="en">{t.filters.en}</option>
                  <option value="ru">{t.filters.ru}</option>
                  <option value="fr">{t.filters.fr}</option>
                </select>
              </div>

              {/* Max Tuition Slider */}
              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-medium text-slate-600">{t.filters.maxTuition}</span>
                  <span className="font-mono tabular-nums font-semibold text-blue-900">
                    {formatAmd(filters.maxTuition, lang)}
                  </span>
                </div>
                <input
                  type="range"
                  min={400000}
                  max={3500000}
                  step={100000}
                  value={filters.maxTuition}
                  onChange={(e) =>
                    setFilters((p) => ({ ...p, maxTuition: Number(e.target.value) }))
                  }
                  className="w-full accent-blue-800"
                />
              </div>

              {/* Scholarship Toggle */}
              <label className="flex items-start gap-2.5 cursor-pointer pt-2 border-t border-blue-100">
                <input
                  type="checkbox"
                  checked={filters.scholarshipOnly}
                  onChange={(e) =>
                    setFilters((p) => ({ ...p, scholarshipOnly: e.target.checked }))
                  }
                  className="mt-0.5 rounded border-blue-300 text-blue-800 focus:ring-blue-600"
                />
                <span className="text-xs text-slate-700 leading-snug">
                  {t.filters.scholarshipOnly}
                </span>
              </label>
            </aside>

            {/* Right Results Grid */}
            <div className="lg:col-span-8 xl:col-span-9">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-5 mb-6 border-b border-blue-200/80">
                <div className="flex flex-wrap items-center gap-3 text-sm text-slate-700">
                  <div>
                    <span className="font-mono tabular-nums font-bold text-blue-950 mr-1.5">
                      {enriched.length}
                    </span>
                    <span>{t.filters.resultsCount}</span>
                  </div>

                  {extractSearchTokens(filters.query).length > 0 && (
                    <div className="text-xs text-slate-600 flex items-center gap-1.5">
                      <span aria-hidden="true">·</span>
                      <span>{t.program.activeKeywordsLabel}</span>
                      <mark className="bg-amber-200/85 text-blue-950 px-1.5 py-0.5 rounded-xs font-semibold">
                        {extractSearchTokens(filters.query).join(', ')}
                      </mark>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500">{t.filters.sortBy}</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                    className="px-3 py-1.5 rounded-lg border border-blue-200 bg-white text-xs font-medium text-slate-800 focus:outline-none focus:border-blue-600"
                  >
                    <option value="fit">{t.filters.sortFit}</option>
                    <option value="tuition_asc">{t.filters.sortTuitionAsc}</option>
                    <option value="tuition_desc">{t.filters.sortTuitionDesc}</option>
                  </select>
                </div>
              </div>

              {enriched.length === 0 ? (
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-10 text-center">
                  <p className="text-sm text-slate-700">{t.filters.noResults}</p>
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-4 px-4 py-2 rounded-lg bg-blue-900 text-white text-xs font-medium hover:bg-blue-800"
                  >
                    {t.hero.clearFilters}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {enriched.map(({ prog, uni, fit }) => (
                    <ProgramCard
                      key={prog.id}
                      program={prog}
                      university={uni}
                      lang={lang}
                      fit={fit}
                      searchQuery={filters.query}
                      activeFilters={filters}
                      isSaved={savedProgramIds.includes(prog.id)}
                      isCompared={compareIds.includes(prog.id)}
                      onToggleSave={onToggleSave}
                      onToggleCompare={onToggleCompare}
                      onOpenDetails={onOpenDetails}
                      onOpenTrustLens={onOpenTrustLens}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Academic Environment Visual Showcase Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-blue-950 text-white rounded-xl overflow-hidden grid grid-cols-1 sm:grid-cols-12 items-stretch border border-blue-900">
            <div className="sm:col-span-5 h-48 sm:h-auto">
              <AcademicImage
                src="/src/assets/images/uni_mobility_global_1795746427085.jpg"
                alt={t.programsPage.tabPrograms}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="sm:col-span-7 p-6 flex flex-col justify-center">
              <div className="text-xs font-semibold text-sky-300">
                {lang === 'hy'
                  ? 'Ապացույցի վրա հիմնված ընտրություն'
                  : lang === 'ru'
                    ? 'Выбор на основе фактов'
                    : 'Evidence-Driven Choice'}
              </div>
              <h2 className="mt-1.5 text-lg font-bold text-white">
                {lang === 'hy'
                  ? 'Մարզային և մայրաքաղաքային բուհերի միասնական բազա'
                  : lang === 'ru'
                    ? 'Единая база столичных и региональных вузов'
                    : 'Unified Yerevan & Regional University Registry'}
              </h2>
              <p className="mt-2 text-xs text-blue-200 leading-relaxed">
                {lang === 'hy'
                  ? `Երևան, Գյումրի, Վանաձոր, Գավառ, Գորիս, Կապան, Իջևան, Սիսիան և Եղեգնաձոր՝ ${universities.length} բուհ և մարզային մասնաճյուղ։`
                  : lang === 'ru'
                    ? `Ереван, Гюмри, Ванадзор, Гавар, Горис, Капан, Иджеван, Сисиан и Ехегнадзор — ${universities.length} вузов и филиалов.`
                    : `Covering ${universities.length} accredited campuses and regional branches across 9 Armenian cities.`}
              </p>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-xl overflow-hidden grid grid-cols-1 sm:grid-cols-12 items-stretch">
            <div className="sm:col-span-5 h-48 sm:h-auto">
              <AcademicImage
                src="/src/assets/images/uni_tech_lab_1795746427182.jpg"
                alt={t.communityPage.tabJobs}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="sm:col-span-7 p-6 flex flex-col justify-center">
              <div className="text-xs font-semibold text-blue-700">
                {lang === 'hy'
                  ? 'Գիտություն և ակադեմիական շարժունություն'
                  : lang === 'ru'
                    ? 'Наука и академическая мобильность'
                    : 'Research & Academic Mobility'}
              </div>
              <h2 className="mt-1.5 text-lg font-bold text-blue-950">
                {lang === 'hy'
                  ? 'Կրթաթոշակներ, փոխանակումներ և գիտական հաստիքներ'
                  : lang === 'ru'
                    ? 'Стипендии, обмены и научные вакансии'
                    : 'Scholarships, Exchanges & Faculty Careers'}
              </h2>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                {lang === 'hy'
                  ? 'Erasmus+, DAAD, IREX կրթաթոշակներ և ՀՀ բուհերի դասախոսական թափուր հաստիքներ։'
                  : lang === 'ru'
                    ? 'Гранты Erasmus+, DAAD, IREX и преподавательские вакансии в вузах Армении.'
                    : 'Erasmus+, DAAD, and IREX scholarships plus university teaching & research openings.'}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
