import { useMemo, useState } from 'react';
import {
  CalendarRange,
  Clock,
  Bookmark,
  ExternalLink,
  ArrowUpRight,
  RotateCcw,
  GraduationCap,
  FileCheck2,
  Flag,
  Sparkles,
} from 'lucide-react';
import type {
  AcademicJob,
  Lang,
  MobilityProgram,
  NewsEvent,
  Program,
  University,
  UserAccount,
} from '../types/schema';
import {
  ACADEMIC_YEAR_MONTHS,
  TIMELINE_TODAY,
  buildTimelineMilestones,
  formatShortTimelineDate,
  getTimelinePosition,
  milestoneTouchesMonth,
  type TimelineCategory,
  type TimelineMilestone,
} from '../data/academicCalendar';
import { I18N } from '../scripts/i18n';
import { getDaysUntil } from '../scripts/smartFilter';

interface AcademicTimelineProps {
  lang: Lang;
  universities: University[];
  programs: Program[];
  mobilityPrograms: MobilityProgram[];
  academicJobs: AcademicJob[];
  newsEvents: NewsEvent[];
  user: UserAccount;
  onOpenProgramDetails: (program: Program) => void;
}

type FilterTab = 'all' | TimelineCategory;

const CATEGORY_BAR_STYLES: Record<
  TimelineCategory,
  { bar: string; dot: string; badge: string; ring: string }
> = {
  registration: {
    bar: 'bg-sky-600 hover:bg-sky-700',
    dot: 'bg-sky-600',
    badge: 'bg-sky-50 text-sky-900 border-sky-200',
    ring: 'ring-sky-500/30',
  },
  exams: {
    bar: 'bg-indigo-700 hover:bg-indigo-800',
    dot: 'bg-indigo-700',
    badge: 'bg-indigo-50 text-indigo-900 border-indigo-200',
    ring: 'ring-indigo-500/30',
  },
  deadline: {
    bar: 'bg-amber-500 hover:bg-amber-600',
    dot: 'bg-amber-500',
    badge: 'bg-amber-50 text-amber-900 border-amber-200',
    ring: 'ring-amber-500/30',
  },
  events: {
    bar: 'bg-blue-700 hover:bg-blue-800',
    dot: 'bg-blue-700',
    badge: 'bg-blue-50 text-blue-900 border-blue-200',
    ring: 'ring-blue-500/30',
  },
};

export function AcademicTimeline({
  lang,
  universities,
  programs,
  mobilityPrograms,
  academicJobs,
  newsEvents,
  user,
  onOpenProgramDetails,
}: AcademicTimelineProps) {
  const t = I18N[lang];
  const tl = t.dashboardPage.timeline;

  const [categoryFilter, setCategoryFilter] = useState<FilterTab>('all');
  const [selectedMonth, setSelectedMonth] = useState<string | null>(null);
  const [savedOnly, setSavedOnly] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const allMilestones = useMemo(
    () =>
      buildTimelineMilestones({
        universities,
        programs,
        mobilityPrograms,
        academicJobs,
        newsEvents,
        user,
      }),
    [universities, programs, mobilityPrograms, academicJobs, newsEvents, user]
  );

  const categoryCounts = useMemo(() => {
    const base = savedOnly ? allMilestones.filter((m) => m.isSaved) : allMilestones;
    const monthFiltered = selectedMonth
      ? base.filter((m) => milestoneTouchesMonth(m, selectedMonth))
      : base;

    return {
      all: monthFiltered.length,
      deadline: monthFiltered.filter((m) => m.category === 'deadline').length,
      exams: monthFiltered.filter((m) => m.category === 'exams').length,
      registration: monthFiltered.filter((m) => m.category === 'registration').length,
      events: monthFiltered.filter((m) => m.category === 'events').length,
    };
  }, [allMilestones, savedOnly, selectedMonth]);

  const monthCounts = useMemo(() => {
    const base = allMilestones.filter((m) => {
      if (savedOnly && !m.isSaved) return false;
      if (categoryFilter !== 'all' && m.category !== categoryFilter) return false;
      return true;
    });
    const map: Record<string, number> = {};
    for (const month of ACADEMIC_YEAR_MONTHS) {
      map[month.key] = base.filter((m) => milestoneTouchesMonth(m, month.key)).length;
    }
    return map;
  }, [allMilestones, savedOnly, categoryFilter]);

  const filteredMilestones = useMemo(() => {
    return allMilestones.filter((m) => {
      if (savedOnly && !m.isSaved) return false;
      if (categoryFilter !== 'all' && m.category !== categoryFilter) return false;
      if (selectedMonth && !milestoneTouchesMonth(m, selectedMonth)) return false;
      return true;
    });
  }, [allMilestones, savedOnly, categoryFilter, selectedMonth]);

  const activeMilestone: TimelineMilestone | null = useMemo(() => {
    if (filteredMilestones.length === 0) return null;
    if (selectedId) {
      const found = filteredMilestones.find((m) => m.id === selectedId);
      if (found) return found;
    }
    return filteredMilestones.find((m) => m.isSaved) ?? filteredMilestones[0];
  }, [filteredMilestones, selectedId]);

  const todayPos = getTimelinePosition(TIMELINE_TODAY, TIMELINE_TODAY).leftPct;

  const getCategoryLabel = (cat: TimelineCategory): string => {
    switch (cat) {
      case 'registration':
        return tl.registrationFilter;
      case 'exams':
        return tl.examsFilter;
      case 'deadline':
        return tl.deadlinesFilter;
      case 'events':
        return tl.eventsFilter;
    }
  };

  const getCategoryIcon = (cat: TimelineCategory) => {
    switch (cat) {
      case 'registration':
        return <FileCheck2 className="w-3.5 h-3.5" />;
      case 'exams':
        return <GraduationCap className="w-3.5 h-3.5" />;
      case 'deadline':
        return <Flag className="w-3.5 h-3.5" />;
      case 'events':
        return <Sparkles className="w-3.5 h-3.5" />;
    }
  };

  const activeDaysLeft = activeMilestone ? getDaysUntil(activeMilestone.startDate) : null;

  return (
    <section
      aria-label={tl.title}
      className="bg-white border border-blue-200/80 rounded-xl p-6 shadow-xs space-y-6"
    >
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-blue-100">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-blue-900 text-white flex items-center justify-center shrink-0">
              <CalendarRange className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-blue-950">{tl.title}</h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">{tl.subtitle}</p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 border border-blue-200 text-xs font-semibold text-blue-900 font-mono tabular-nums">
            {tl.yearLabel}
          </span>
          <button
            type="button"
            onClick={() => setSavedOnly((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
              savedOnly
                ? 'bg-blue-900 border-blue-900 text-white'
                : 'bg-white border-blue-200 text-slate-700 hover:border-blue-400 hover:bg-blue-50/60'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>{tl.savedOnly}</span>
          </button>
          {selectedMonth && (
            <button
              type="button"
              onClick={() => setSelectedMonth(null)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-blue-200 bg-blue-50 text-xs font-semibold text-blue-900 hover:bg-blue-100 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{tl.allMonths}</span>
            </button>
          )}
        </div>
      </div>

      {/* Category Filter Tabs + Legend */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { key: 'all', label: tl.allFilter, count: categoryCounts.all, dot: 'bg-slate-600' },
              {
                key: 'registration',
                label: tl.registrationFilter,
                count: categoryCounts.registration,
                dot: CATEGORY_BAR_STYLES.registration.dot,
              },
              {
                key: 'exams',
                label: tl.examsFilter,
                count: categoryCounts.exams,
                dot: CATEGORY_BAR_STYLES.exams.dot,
              },
              {
                key: 'deadline',
                label: tl.deadlinesFilter,
                count: categoryCounts.deadline,
                dot: CATEGORY_BAR_STYLES.deadline.dot,
              },
              {
                key: 'events',
                label: tl.eventsFilter,
                count: categoryCounts.events,
                dot: CATEGORY_BAR_STYLES.events.dot,
              },
            ] as const
          ).map((tab) => {
            const isActive = categoryFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setCategoryFilter(tab.key)}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                  isActive
                    ? 'bg-blue-950 border-blue-950 text-white'
                    : 'bg-white border-blue-200 text-slate-700 hover:border-blue-400 hover:bg-blue-50/50'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-xs ${isActive ? 'bg-white' : tab.dot}`}
                  aria-hidden="true"
                />
                <span>{tab.label}</span>
                <span
                  className={`font-mono tabular-nums text-[11px] px-1.5 py-0.5 rounded-md ${
                    isActive ? 'bg-blue-800 text-blue-100' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="text-xs font-medium text-blue-900 flex items-center gap-1.5">
          <span className="inline-block w-2.5 h-2.5 rounded-xs bg-rose-600" aria-hidden="true" />
          <span className="font-mono tabular-nums">{tl.todayMarker}</span>
        </div>
      </div>

      {/* Main Split: Gantt Timeline Axis + Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Scrollable 12-Month Timeline Track */}
        <div className="xl:col-span-8 border border-blue-200/80 rounded-xl bg-slate-50/50 overflow-hidden">
          <div className="overflow-x-auto">
            <div className="min-w-[760px]">
              {/* 12-Month Clickable Axis Header */}
              <div className="grid grid-cols-[230px_1fr] bg-blue-950 text-white border-b border-blue-900">
                <div className="px-4 py-2.5 text-xs font-semibold tracking-wide uppercase text-blue-200 flex items-center">
                  {tl.windowLabel}
                </div>
                <div className="grid grid-cols-12 divide-x divide-blue-800/70">
                  {ACADEMIC_YEAR_MONTHS.map((m) => {
                    const isSelected = selectedMonth === m.key;
                    const count = monthCounts[m.key] ?? 0;
                    return (
                      <button
                        key={m.key}
                        type="button"
                        onClick={() => setSelectedMonth(isSelected ? null : m.key)}
                        className={`px-1 py-2 text-center transition-colors focus:outline-none ${
                          isSelected
                            ? 'bg-sky-600 text-white'
                            : 'hover:bg-blue-900/90 text-blue-100'
                        }`}
                      >
                        <div className="text-[11px] font-semibold leading-tight">
                          {m.shortLabel[lang]}
                        </div>
                        <div
                          className={`text-[10px] font-mono tabular-nums mt-0.5 ${
                            isSelected ? 'text-white' : 'text-blue-300'
                          }`}
                        >
                          {count > 0 ? count : '·'}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Timeline Rows */}
              {filteredMilestones.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-600 bg-white">
                  {tl.emptyFiltered}
                </div>
              ) : (
                <div className="relative bg-white divide-y divide-slate-100 max-h-[430px] overflow-y-auto">
                  {filteredMilestones.map((m) => {
                    const pos = getTimelinePosition(m.startDate, m.endDate);
                    const style = CATEGORY_BAR_STYLES[m.category];
                    const isSelected = activeMilestone?.id === m.id;
                    const dateRangeText = m.isRange
                      ? `${formatShortTimelineDate(m.startDate, lang)} – ${formatShortTimelineDate(
                          m.endDate,
                          lang
                        )}`
                      : formatShortTimelineDate(m.startDate, lang);

                    return (
                      <div
                        key={m.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => setSelectedId(m.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedId(m.id);
                          }
                        }}
                        className={`grid grid-cols-[230px_1fr] items-center cursor-pointer transition-colors ${
                          isSelected ? 'bg-blue-50/90' : 'hover:bg-slate-50'
                        }`}
                      >
                        {/* Left Milestone Label */}
                        <div className="px-4 py-2.5 pr-3 border-r border-slate-100 min-w-0">
                          <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                            <span
                              className={`w-2 h-2 rounded-xs shrink-0 ${style.dot}`}
                              aria-hidden="true"
                            />
                            <span className="truncate">{m.institution[lang]}</span>
                            {m.isSaved && (
                              <Bookmark className="w-3 h-3 text-blue-700 fill-blue-700 shrink-0 ml-auto" />
                            )}
                          </div>
                          <div
                            className={`text-xs font-semibold truncate mt-0.5 ${
                              isSelected ? 'text-blue-950' : 'text-slate-900'
                            }`}
                            title={m.title[lang]}
                          >
                            {m.title[lang]}
                          </div>
                        </div>

                        {/* Right 12-Column Track */}
                        <div className="relative h-12 px-0 flex items-center">
                          {/* Subtle Month Grid Lines */}
                          <div
                            className="absolute inset-0 grid grid-cols-12 divide-x divide-slate-100 pointer-events-none"
                            aria-hidden="true"
                          >
                            {ACADEMIC_YEAR_MONTHS.map((col) => (
                              <div
                                key={col.key}
                                className={
                                  selectedMonth === col.key ? 'bg-sky-50/70' : undefined
                                }
                              />
                            ))}
                          </div>

                          {/* Today Vertical Line */}
                          <div
                            className="absolute top-0 bottom-0 w-px bg-rose-500/80 z-10 pointer-events-none"
                            style={{ left: `${todayPos}%` }}
                            aria-hidden="true"
                          />

                          {/* Timeline Bar / Point Marker */}
                          <div
                            className={`relative z-20 h-6 rounded-md transition-all flex items-center ${
                              style.bar
                            } ${isSelected ? `ring-2 ${style.ring} shadow-xs` : ''}`}
                            style={{
                              marginLeft: `${pos.leftPct}%`,
                              width: m.isRange ? `${Math.max(pos.widthPct, 4.5)}%` : '14px',
                            }}
                            title={`${m.title[lang]} (${dateRangeText})`}
                          >
                            {m.isRange && pos.widthPct >= 10 && (
                              <span className="px-1.5 text-[10px] font-mono tabular-nums font-semibold text-white truncate">
                                {dateRangeText}
                              </span>
                            )}
                          </div>

                          {/* Adjacent Date Label for narrow bars / single-day markers */}
                          {(!m.isRange || pos.widthPct < 10) && (
                            <span
                              className="relative z-20 ml-2 text-[10px] font-mono tabular-nums font-semibold text-slate-600 whitespace-nowrap"
                              title={dateRangeText}
                            >
                              {dateRangeText}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Selected Milestone Inspector */}
        <aside className="xl:col-span-4 bg-blue-50/50 border border-blue-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-blue-200/70">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-900">
              {tl.inspectorTitle}
            </span>
            {activeMilestone?.isSaved && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-900 text-white text-[11px] font-semibold">
                <Bookmark className="w-3 h-3 fill-white" />
                <span>{tl.savedLabel}</span>
              </span>
            )}
          </div>

          {activeMilestone ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-semibold ${
                    CATEGORY_BAR_STYLES[activeMilestone.category].badge
                  }`}
                >
                  {getCategoryIcon(activeMilestone.category)}
                  <span>{getCategoryLabel(activeMilestone.category)}</span>
                </span>

                {activeDaysLeft !== null && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-blue-200 text-xs font-mono tabular-nums font-semibold text-blue-950">
                    <Clock className="w-3.5 h-3.5 text-blue-700" />
                    {activeDaysLeft >= 0
                      ? `${activeDaysLeft} ${t.dashboardPage.daysLeft}`
                      : tl.passed}
                  </span>
                )}
              </div>

              <div>
                <div className="text-xs font-semibold text-blue-800">
                  {activeMilestone.institution[lang]}
                </div>
                <h3 className="text-base font-bold text-slate-900 mt-1 leading-snug">
                  {activeMilestone.title[lang]}
                </h3>
              </div>

              <div className="p-3 rounded-lg bg-white border border-blue-100 flex items-center justify-between text-xs">
                <span className="text-slate-500 font-medium">{tl.windowLabel}</span>
                <span className="font-mono tabular-nums font-bold text-blue-950">
                  {activeMilestone.isRange
                    ? `${activeMilestone.startDate} → ${activeMilestone.endDate}`
                    : activeMilestone.startDate}
                </span>
              </div>

              <p className="text-sm text-slate-700 leading-relaxed">
                {activeMilestone.description[lang]}
              </p>

              <div className="pt-1 flex flex-wrap gap-2">
                {activeMilestone.program && (
                  <button
                    type="button"
                    onClick={() => onOpenProgramDetails(activeMilestone.program!)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-900 hover:bg-blue-800 text-white text-xs font-semibold transition-colors"
                  >
                    <span>{tl.openProgram}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                )}

                {activeMilestone.url && (
                  <a
                    href={activeMilestone.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white border border-blue-200 hover:border-blue-400 text-blue-900 text-xs font-semibold transition-colors"
                  >
                    <span>{tl.openSource}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-600">{tl.emptyFiltered}</p>
          )}
        </aside>
      </div>
    </section>
  );
}
