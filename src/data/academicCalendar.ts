import type {
  AcademicJob,
  Lang,
  LocalizedText,
  MobilityProgram,
  NewsEvent,
  Program,
  University,
  UserAccount,
} from '../types/schema';

export type TimelineCategory = 'registration' | 'exams' | 'deadline' | 'events';

export interface TimelineMilestone {
  id: string;
  category: TimelineCategory;
  title: LocalizedText;
  institution: LocalizedText;
  description: LocalizedText;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD (same as startDate for single-day deadlines)
  isRange: boolean;
  isSaved: boolean;
  program?: Program;
  url?: string;
}

export const TIMELINE_RANGE_START = '2026-11-01';
export const TIMELINE_RANGE_END = '2027-10-31';
const today = new Date();
export const TIMELINE_TODAY = [
  today.getFullYear(),
  String(today.getMonth() + 1).padStart(2, '0'),
  String(today.getDate()).padStart(2, '0'),
].join('-');

export interface TimelineMonthDef {
  key: string; // YYYY-MM
  year: number;
  monthIndex: number; // 0-11
  shortLabel: LocalizedText;
}

export const ACADEMIC_YEAR_MONTHS: TimelineMonthDef[] = [
  { key: '2026-11', year: 2026, monthIndex: 10, shortLabel: { hy: 'Նոյ ’26', en: 'Nov ’26', ru: 'Ноя ’26' } },
  { key: '2026-12', year: 2026, monthIndex: 11, shortLabel: { hy: 'Դեկ', en: 'Dec', ru: 'Дек' } },
  { key: '2027-01', year: 2027, monthIndex: 0, shortLabel: { hy: 'Հուն ’27', en: 'Jan ’27', ru: 'Янв ’27' } },
  { key: '2027-02', year: 2027, monthIndex: 1, shortLabel: { hy: 'Փետ', en: 'Feb', ru: 'Фев' } },
  { key: '2027-03', year: 2027, monthIndex: 2, shortLabel: { hy: 'Մար', en: 'Mar', ru: 'Мар' } },
  { key: '2027-04', year: 2027, monthIndex: 3, shortLabel: { hy: 'Ապր', en: 'Apr', ru: 'Апр' } },
  { key: '2027-05', year: 2027, monthIndex: 4, shortLabel: { hy: 'Մայ', en: 'May', ru: 'Май' } },
  { key: '2027-06', year: 2027, monthIndex: 5, shortLabel: { hy: 'Հուն', en: 'Jun', ru: 'Июн' } },
  { key: '2027-07', year: 2027, monthIndex: 6, shortLabel: { hy: 'Հուլ', en: 'Jul', ru: 'Июл' } },
  { key: '2027-08', year: 2027, monthIndex: 7, shortLabel: { hy: 'Օգո', en: 'Aug', ru: 'Авг' } },
  { key: '2027-09', year: 2027, monthIndex: 8, shortLabel: { hy: 'Սեպ', en: 'Sep', ru: 'Сен' } },
  { key: '2027-10', year: 2027, monthIndex: 9, shortLabel: { hy: 'Հոկ', en: 'Oct', ru: 'Окт' } },
];

export const OFFICIAL_ACADEMIC_WINDOWS: TimelineMilestone[] = [
  {
    id: 'win-winter-prep',
    category: 'registration',
    title: {
      hy: 'Միասնական քննությունների ձմեռային գրանցում (1-ին փուլ)',
      en: 'Winter Unified Exam Registration Window (Round 1)',
      ru: 'Зимняя регистрация на единые экзамены (1-й этап)',
    },
    institution: { hy: 'ԳԹԿ · ATC', en: 'ATC · dimord.am', ru: 'ЦОТ · dimord.am' },
    description: {
      hy: 'Դիմորդների նախնական հայտագրում ԳԹԿ համակարգում ձմեռային քննաշրջանի համար և առարկաների ընտրություն։',
      en: 'Early registration window at the Assessment & Testing Center (ATC) for winter unified exam sittings.',
      ru: 'Ранняя регистрация в системе ЦОТ (dimord.am) для сдачи зимней сессии единых экзаменов.',
    },
    startDate: '2026-12-01',
    endDate: '2026-12-24',
    isRange: true,
    isSaved: false,
    url: 'https://atc.am',
  },
  {
    id: 'win-winter-exams',
    category: 'exams',
    title: {
      hy: 'Միասնական քննությունների ձմեռային փուլ',
      en: 'Winter Unified Entrance Exam Session',
      ru: 'Зимняя сессия единых вступительных экзаменов',
    },
    institution: { hy: 'ԳԹԿ · Երևան և մարզեր', en: 'ATC · Yerevan & Marzes', ru: 'ЦОТ · Ереван и регионы' },
    description: {
      hy: 'Ձմեռային փուլի միասնական քննություններ Երևանում և մարզային քննական կենտրոններում (արդյունքը կարող է օգտագործվել հիմնական մրցույթում)։',
      en: 'Winter sitting of Armenian Unified Entrance Exams across Yerevan and regional testing centers.',
      ru: 'Зимний этап единых экзаменов в Ереване и областных центрах тестирования.',
    },
    startDate: '2027-01-18',
    endDate: '2027-02-05',
    isRange: true,
    isSaved: false,
    url: 'https://atc.am',
  },
  {
    id: 'win-aua-early',
    category: 'registration',
    title: {
      hy: 'ՀԱՀ և միջազգային ծրագրերի վաղ փուլի ընդունելություն',
      en: 'AUA & International Tracks Admissions Window',
      ru: 'Прием заявок в AUA и на международные программы',
    },
    institution: { hy: 'ՀԱՀ / ՀՖՀՀ', en: 'AUA / UFAR', ru: 'AUA / UFAR' },
    description: {
      hy: 'TOEFL/IELTS, SAT հավաստագրերի վերբեռնում և կարիքահենք ֆինանսական աջակցության դիմումների ընդունում։',
      en: 'Submission window for international English-taught tracks, standardized test scores, and financial aid forms.',
      ru: 'Подача документов, сертификатов TOEFL/IELTS, SAT и заявок на финансовую помощь.',
    },
    startDate: '2027-01-20',
    endDate: '2027-03-31',
    isRange: true,
    isSaved: false,
    url: 'https://admissions.aua.am',
  },
  {
    id: 'win-state-reg',
    category: 'registration',
    title: {
      hy: 'ՀՀ պետական բուհերի հիմնական ընդունելության գրանցում',
      en: 'State Universities Main Admissions Registration',
      ru: 'Основная регистрация в госвузы Армении (dimord.am)',
    },
    institution: { hy: 'ԳԹԿ · dimord.am', en: 'ATC · dimord.am', ru: 'ЦОТ · dimord.am' },
    description: {
      hy: 'Պետական բուհերի և մարզային մասնաճյուղերի բակալավրիատի հայտագրման գլխավոր պատուհանը՝ անվճար և վճարովի տեղերի մրցույթի համար։',
      en: 'Main online application window on dimord.am for state-funded and tuition bachelor tracks across Armenia.',
      ru: 'Главный период онлайн-регистрации на dimord.am для бюджетного и платного конкурса в госвузы.',
    },
    startDate: '2027-04-15',
    endDate: '2027-05-10',
    isRange: true,
    isSaved: false,
    url: 'https://dimord.am',
  },
  {
    id: 'win-unified-main',
    category: 'exams',
    title: {
      hy: 'Միասնական քննությունների հիմնական փուլ',
      en: 'Main Unified Entrance Exam Period',
      ru: 'Основной период единых вступительных экзаменов',
    },
    institution: { hy: 'ԳԹԿ · Բոլոր մարզեր', en: 'ATC · Nationwide', ru: 'ЦОТ · По всей РА' },
    description: {
      hy: 'Մաթեմատիկա, ֆիզիկա, հայոց լեզու, անգլերեն, կենսաբանություն և մյուս միասնական քննությունների հիմնական փուլը։',
      en: 'Nationwide Unified Entrance Exams for Mathematics, Physics, Biology, Armenian, Foreign Languages, and History.',
      ru: 'Единые экзамены по математике, физике, биологии, армянскому и иностранным языкам.',
    },
    startDate: '2027-06-01',
    endDate: '2027-06-20',
    isRange: true,
    isSaved: false,
    url: 'https://atc.am',
  },
  {
    id: 'win-creative-exams',
    category: 'exams',
    title: {
      hy: 'Ներբուհական ստեղծագործական և բանավոր քննություններ',
      en: 'University Creative, Portfolio & Oral Exams',
      ru: 'Внутривузовские творческие и устные экзамены',
    },
    institution: { hy: 'ՃՇՀԱՀ · ԵՊԿ · ԵԹԿՊԻ', en: 'NUACA · YSC · YSITC', ru: 'НУАСА · ЕГК · ЕГИТК' },
    description: {
      hy: 'Գծագրություն, գեղանկարչություն, կոմպոզիցիա, երաժշտական և թատերական մասնագիտական քննություններ բուհերում։',
      en: 'On-campus drawing, composition, portfolio, and audition exams for architecture, fine arts, and music tracks.',
      ru: 'Экзамены по рисунку, композиции, прослушивания для архитектуры, дизайна, музыки и кино.',
    },
    startDate: '2027-06-21',
    endDate: '2027-07-02',
    isRange: true,
    isSaved: false,
    url: 'https://nuaca.am',
  },
  {
    id: 'win-competition-results',
    category: 'registration',
    title: {
      hy: 'Մրցույթի արդյունքներ և լրացուցիչ թափուր տեղերի փուլ',
      en: 'Admission Competition Results & Clearing Round',
      ru: 'Итоги конкурса и дополнительный этап на вакантные места',
    },
    institution: { hy: 'ԳԹԿ · ԿԳՄՍՆ', en: 'ATC · MoESCS', ru: 'ЦОТ · МОНКС РА' },
    description: {
      hy: 'Հիմնական մրցույթի հրամանագրում, անցողիկ շեմերի հրապարակում և թափուր մնացած տեղերի լրացուցիչ հայտագրում։',
      en: 'Publication of official admission lists and secondary seat allocation for remaining open spots.',
      ru: 'Публикация списков зачисленных и подача заявок на оставшиеся вакантные места.',
    },
    startDate: '2027-07-10',
    endDate: '2027-07-24',
    isRange: true,
    isSaved: false,
    url: 'https://escs.am',
  },
  {
    id: 'win-fall-enrollment',
    category: 'registration',
    title: {
      hy: 'Ուսանողական պայմանագրեր և աշնանային կիսամյակի գրանցում',
      en: 'Contract Signing & Fall Semester Registration',
      ru: 'Подписание договоров и регистрация на осенний семестр',
    },
    institution: { hy: 'ՀՀ բոլոր բուհերը', en: 'All Armenian HEIs', ru: 'Все вузы Армении' },
    description: {
      hy: 'Դեկանատներում փաստաթղթերի բնօրինակների ներկայացում, ուսման վարձի առաջին վճարում և զեղչի հայտերի ընդունում։',
      en: 'Submission of original diplomas, tuition installment registration, and scholarship/waiver verification at dean offices.',
      ru: 'Подача оригиналов документов в деканаты, оформление договоров и подтверждение льгот.',
    },
    startDate: '2027-08-18',
    endDate: '2027-08-31',
    isRange: true,
    isSaved: false,
  },
  {
    id: 'win-semester-start',
    category: 'events',
    title: {
      hy: '2027–2028 ուստարվա մեկնարկ և կողմնորոշման շաբաթ',
      en: 'Academic Year Opening & Freshman Orientation Week',
      ru: 'Начало учебного года и неделя адаптации первокурсников',
    },
    institution: { hy: 'Երևան և մարզային բուհեր', en: 'Yerevan & Regional Campuses', ru: 'Ереван и регионы' },
    description: {
      hy: 'Գիտելիքի օր, ուսանողական տոմսերի տրամադրում և առաջին կուրսեցիների ծանոթացում լաբորատորիաներին։',
      en: 'First day of classes across Armenia, student ID issuance, and faculty orientation sessions.',
      ru: 'День знаний, выдача студенческих билетов и знакомство первокурсников с факультетами.',
    },
    startDate: '2027-09-01',
    endDate: '2027-09-05',
    isRange: true,
    isSaved: false,
  },
];

export function buildTimelineMilestones(params: {
  universities: University[];
  programs: Program[];
  mobilityPrograms: MobilityProgram[];
  academicJobs: AcademicJob[];
  newsEvents: NewsEvent[];
  user: UserAccount;
}): TimelineMilestone[] {
  const { universities, programs, mobilityPrograms, academicJobs, newsEvents, user } = params;
  const uniMap = new Map(universities.map((u) => [u.id, u]));

  const items: TimelineMilestone[] = [...OFFICIAL_ACADEMIC_WINDOWS];

  // Saved programs always appear; plus a couple of representative key deadlines if not saved
  const keyProgramIds = new Set([
    ...user.savedProgramIds,
    'aua-cs-bsc',
    'ysu-cs-bsc',
    'rau-se-bsc',
    'ysu-data-msc',
  ]);

  for (const prog of programs) {
    if (!prog.deadline || !keyProgramIds.has(prog.id)) continue;
    const uni = uniMap.get(prog.university_id);
    const isSaved = user.savedProgramIds.includes(prog.id);
    items.push({
      id: `dl-prog-${prog.id}`,
      category: 'deadline',
      title: prog.title,
      institution: {
        hy: `${uni?.shortCode ?? ''} · ${uni?.city.hy ?? ''}`,
        en: `${uni?.shortCode ?? ''} · ${uni?.city.en ?? ''}`,
        ru: `${uni?.shortCode ?? ''} · ${uni?.city.ru ?? ''}`,
      },
      description: prog.curriculumSummary,
      startDate: prog.deadline,
      endDate: prog.deadline,
      isRange: false,
      isSaved,
      program: prog,
      url: uni?.website_url,
    });
  }

  // Mobility scholarship deadlines
  for (const mob of mobilityPrograms) {
    const isSaved = user.savedMobilityIds.includes(mob.id);
    items.push({
      id: `dl-mob-${mob.id}`,
      category: 'deadline',
      title: mob.title,
      institution: {
        hy: `${mob.provider} · ${mob.host_country.hy}`,
        en: `${mob.provider} · ${mob.host_country.en}`,
        ru: `${mob.provider} · ${mob.host_country.ru}`,
      },
      description: mob.stipendSummary,
      startDate: mob.deadline,
      endDate: mob.deadline,
      isRange: false,
      isSaved,
      url: mob.source_url,
    });
  }

  // Saved academic jobs
  for (const job of academicJobs) {
    if (!user.savedJobIds.includes(job.id)) continue;
    const uni = uniMap.get(job.university_id);
    items.push({
      id: `dl-job-${job.id}`,
      category: 'deadline',
      title: job.position,
      institution: {
        hy: `${uni?.shortCode ?? ''} · ${job.department.hy}`,
        en: `${uni?.shortCode ?? ''} · ${job.department.en}`,
        ru: `${uni?.shortCode ?? ''} · ${job.department.ru}`,
      },
      description: job.requirements[0] ?? job.department,
      startDate: job.deadline,
      endDate: job.deadline,
      isRange: false,
      isSaved: true,
      url: job.apply_url,
    });
  }

  // Campus events, Open Days & Olympiads
  for (const ev of newsEvents) {
    const uni = uniMap.get(ev.university_id);
    items.push({
      id: `ev-${ev.id}`,
      category: 'events',
      title: ev.title,
      institution: {
        hy: `${uni?.shortCode ?? ''} · ${ev.location.hy}`,
        en: `${uni?.shortCode ?? ''} · ${ev.location.en}`,
        ru: `${uni?.shortCode ?? ''} · ${ev.location.ru}`,
      },
      description: ev.summary,
      startDate: ev.event_date,
      endDate: ev.event_date,
      isRange: false,
      isSaved: false,
      url: ev.source_url,
    });
  }

  return items.sort((a, b) => {
    const cmp = a.startDate.localeCompare(b.startDate);
    if (cmp !== 0) return cmp;
    if (a.isSaved !== b.isSaved) return a.isSaved ? -1 : 1;
    return a.endDate.localeCompare(b.endDate);
  });
}

export function getTimelinePosition(startDate: string, endDate: string): {
  leftPct: number;
  widthPct: number;
} {
  const minMs = new Date(TIMELINE_RANGE_START).getTime();
  const maxMs = new Date(TIMELINE_RANGE_END).getTime();
  const span = Math.max(maxMs - minMs, 1);

  const sMs = Math.max(minMs, Math.min(maxMs, new Date(startDate).getTime()));
  const eMs = Math.max(sMs, Math.min(maxMs, new Date(endDate).getTime()));

  const leftPct = ((sMs - minMs) / span) * 100;
  const rawWidthPct = ((eMs - sMs) / span) * 100;
  const widthPct = Math.max(rawWidthPct, 2.2);

  return {
    leftPct: Math.min(leftPct, 100 - widthPct),
    widthPct,
  };
}

export function milestoneTouchesMonth(m: TimelineMilestone, monthKey: string): boolean {
  const mStart = `${monthKey}-01`;
  const [y, mo] = monthKey.split('-').map(Number);
  const lastDay = new Date(y, mo, 0).getDate();
  const mEnd = `${monthKey}-${String(lastDay).padStart(2, '0')}`;
  return m.startDate <= mEnd && m.endDate >= mStart;
}

export function formatShortTimelineDate(iso: string, lang: Lang): string {
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  const [, mm, dd] = parts;
  const idx = Number(mm) - 1;
  const names: Record<Lang, string[]> = {
    hy: ['Հնվ', 'Փտվ', 'Մրտ', 'Ապր', 'Մյս', 'Հնս', 'Հլս', 'Օգս', 'Սպտ', 'Հկտ', 'Նյմ', 'Դկտ'],
    en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    ru: ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'],
  };
  return `${Number(dd)} ${names[lang][idx] ?? mm}`;
}
