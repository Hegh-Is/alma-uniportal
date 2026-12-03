import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import {
  UNIVERSITIES,
  PROGRAMS,
  MOBILITY_PROGRAMS,
  ACADEMIC_JOBS,
  NEWS_EVENTS,
  TRUST_LENS_SOURCES,
} from '../src/data/portalData.ts';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in server environment.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isTransientUpstreamError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes('503') ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('429') ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('DEADLINE_EXCEEDED') ||
    msg.includes('high demand') ||
    msg.includes('fetch failed') ||
    msg.includes('ECONNRESET')
  );
}

function extractReadableError(err: unknown, lang: 'hy' | 'en' | 'ru'): string {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('GEMINI_API_KEY is not configured')) {
    return lang === 'hy'
      ? 'Սերվերում Gemini API բանալին կարգավորված չէ։ Ստուգեք Settings > Secrets բաժինը։'
      : lang === 'ru'
        ? 'API-ключ Gemini не настроен на сервере. Проверьте Settings > Secrets.'
        : 'Gemini API key is not configured. Please check Settings > Secrets.';
  }
  if (raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED') || raw.includes('403')) {
    return lang === 'hy'
      ? 'Gemini API բանալին անվավեր է կամ թույլտվություն չունի։ Խնդրում ենք ստուգել Settings > Secrets բաժնում։'
      : lang === 'ru'
        ? 'Недействительный API-ключ Gemini. Проверьте Settings > Secrets.'
        : 'Invalid or unauthorized Gemini API key. Please check Settings > Secrets.';
  }
  if (isTransientUpstreamError(err)) {
    return lang === 'hy'
      ? 'Gemini ԱԲ սերվերը ժամանակավորապես ծանրաբեռնված է։ Խնդրում ենք փորձել կրկին մի քանի վայրկյանից։'
      : lang === 'ru'
        ? 'Сервер Gemini AI временно перегружен. Пожалуйста, повторите попытку через несколько секунд.'
        : 'Gemini AI is temporarily experiencing high demand. Please try again in a few seconds.';
  }
  return raw;
}

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`DEADLINE_EXCEEDED: ${label} timed out after ${ms}ms`)), ms);
    promise.then(
      (val) => {
        clearTimeout(timer);
        resolve(val);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

async function generateWithResilientModels(
  ai: GoogleGenAI,
  buildRequest: (model: string, lowLatencyConfig: Record<string, unknown>) => Parameters<typeof ai.models.generateContent>[0]
) {
  const candidates: Array<{ model: string; thinkingLevel: ThinkingLevel; attempts: number; timeoutMs: number }> = [
    { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW, attempts: 1, timeoutMs: 7000 },
    { model: 'gemini-3.1-flash-lite', thinkingLevel: ThinkingLevel.MINIMAL, attempts: 2, timeoutMs: 12000 },
  ];

  let lastErr: unknown;

  for (let i = 0; i < candidates.length; i++) {
    const candidate = candidates[i];
    for (let attempt = 1; attempt <= candidate.attempts; attempt++) {
      try {
        const req = buildRequest(candidate.model, {
          thinkingConfig: { thinkingLevel: candidate.thinkingLevel },
        });
        return await withTimeout(
          ai.models.generateContent(req),
          candidate.timeoutMs,
          candidate.model
        );
      } catch (err) {
        lastErr = err;
        console.warn(`[geminiService] ${candidate.model} attempt ${attempt} failed:`, err instanceof Error ? err.message : err);
        if (!isTransientUpstreamError(err)) {
          throw err;
        }
        if (attempt < candidate.attempts) {
          await sleep(450 * attempt);
        }
      }
    }
  }

  throw lastErr;
}

function buildGroundedKnowledgeContext(): string {
  const uniMap = new Map(UNIVERSITIES.map((u) => [u.id, u]));

  const programsSummary = PROGRAMS.map((p) => {
    const uni = uniMap.get(p.university_id);
    return {
      id: p.id,
      uni: `${uni?.shortCode} (${uni?.name.hy})`,
      city: uni?.cityKey,
      url: uni?.website_url,
      hy: p.title.hy,
      en: p.title.en,
      field: p.field,
      degree: p.degree,
      years: p.durationYears,
      amd: p.tuition_fee,
      scholarship: p.scholarshipAvailable,
      lang: p.language,
      exams: p.exams.map((e) => `${e.subject.hy}/${e.subject.en} (min:${e.minScore ?? 'null'})`),
      deadline: p.deadline,
    };
  });

  const mobilitySummary = MOBILITY_PROGRAMS.map((m) => ({
    id: m.id,
    hy: m.title.hy,
    en: m.title.en,
    provider: m.provider,
    country: m.host_country.hy,
    funding: m.funding_type,
    stipend: m.stipendSummary.hy,
    deadline: m.deadline,
    url: m.source_url,
  }));

  const jobsSummary = ACADEMIC_JOBS.map((j) => {
    const uni = uniMap.get(j.university_id);
    return {
      id: j.id,
      uni: uni?.shortCode,
      hy: j.position.hy,
      en: j.position.en,
      degree_req: j.degree_req,
      type: j.employment_type,
      salary: j.salaryRange?.hy ?? null,
      deadline: j.deadline,
      url: j.apply_url,
    };
  });

  const newsSummary = NEWS_EVENTS.map((n) => ({
    id: n.id,
    hy: n.title.hy,
    date: n.event_date,
    url: n.source_url,
  }));

  return JSON.stringify({
    universities: UNIVERSITIES.map((u) => ({
      id: u.id,
      code: u.shortCode,
      hy: u.name.hy,
      en: u.name.en,
      city: u.cityKey,
      type: u.type,
      isBranch: Boolean(u.isBranch),
      parentUniversityId: u.parentUniversityId ?? null,
      url: u.website_url,
    })),
    programs: programsSummary,
    mobility: mobilitySummary,
    jobs: jobsSummary,
    news: newsSummary,
    trustLensCount: Object.keys(TRUST_LENS_SOURCES).length,
  });
}

export interface ParsedSmartSearch {
  field:
    | 'all'
    | 'it'
    | 'engineering'
    | 'economics'
    | 'medicine'
    | 'law'
    | 'humanities'
    | 'sciences'
    | 'agriculture'
    | 'arts';
  degree: 'all' | 'bachelor' | 'master' | 'phd';
  city:
    | 'all'
    | 'yerevan'
    | 'gyumri'
    | 'vanadzor'
    | 'gavar'
    | 'goris'
    | 'kapan'
    | 'ijevan'
    | 'sisian'
    | 'yeghegnadzor';
  language: 'all' | 'hy' | 'en' | 'ru' | 'fr';
  maxTuition: number;
  scholarshipOnly: boolean;
  queryKeywords: string;
  explanation: string;
}

const VALID_FIELDS = new Set([
  'all',
  'it',
  'engineering',
  'economics',
  'medicine',
  'law',
  'humanities',
  'sciences',
  'agriculture',
  'arts',
]);
const VALID_DEGREES = new Set(['all', 'bachelor', 'master', 'phd']);
const VALID_CITIES = new Set([
  'all',
  'yerevan',
  'gyumri',
  'vanadzor',
  'gavar',
  'goris',
  'kapan',
  'ijevan',
  'sisian',
  'yeghegnadzor',
]);
const VALID_LANGS = new Set(['all', 'hy', 'en', 'ru', 'fr']);

const GENERIC_QUERY_STOPWORDS = new Set([
  'իտ',
  'it',
  'տտ',
  'բակալավր',
  'բակալավրիատ',
  'bachelor',
  'մագիստրատուրա',
  'մագիստրոս',
  'master',
  'ասպիրանտուրա',
  'phd',
  'երևան',
  'երևանում',
  'yerevan',
  'ереван',
  'գյումրի',
  'գյումրիում',
  'gyumri',
  'վանաձոր',
  'վանաձորում',
  'vanadzor',
  'գավառ',
  'գորիս',
  'կապան',
  'իջևան',
  'սիսիան',
  'սիսիանում',
  'sisian',
  'եղեգնաձոր',
  'եղեգնաձորում',
  'yeghegnadzor',
  'ծրագիր',
  'ծրագրեր',
  'բուհ',
  'բուհեր',
  'հայերեն',
  'անգլերեն',
  'ռուսերեն',
  'կրթաթոշակ',
  'վարձ',
  'մլն',
  'դրամ',
  'amd',
  'ագրարային',
]);

function sanitizeParsedSearch(raw: Partial<ParsedSmartSearch>): ParsedSmartSearch {
  const f = String(raw.field || 'all').toLowerCase();
  const d = String(raw.degree || 'all').toLowerCase();
  const c = String(raw.city || 'all').toLowerCase();
  const l = String(raw.language || 'all').toLowerCase();

  const field = (VALID_FIELDS.has(f) ? f : 'all') as ParsedSmartSearch['field'];
  const degree = (VALID_DEGREES.has(d) ? d : 'all') as ParsedSmartSearch['degree'];
  const city = (VALID_CITIES.has(c) ? c : 'all') as ParsedSmartSearch['city'];
  const language = (VALID_LANGS.has(l) ? l : 'all') as ParsedSmartSearch['language'];

  const rawKeywords = typeof raw.queryKeywords === 'string' ? raw.queryKeywords.trim() : '';
  const cleanedKeywords = rawKeywords
    .split(/\s+/)
    .filter((token) => token.length > 1 && !GENERIC_QUERY_STOPWORDS.has(token.toLowerCase()))
    .join(' ');

  const maxTuition =
    typeof raw.maxTuition === 'number' && Number.isFinite(raw.maxTuition) && raw.maxTuition >= 300000
      ? Math.min(Math.round(raw.maxTuition), 5000000)
      : 3500000;

  return {
    field,
    degree,
    city,
    language,
    maxTuition,
    scholarshipOnly: Boolean(raw.scholarshipOnly),
    queryKeywords: cleanedKeywords,
    explanation: typeof raw.explanation === 'string' ? raw.explanation.trim() : '',
  };
}

export async function parseSmartSearchQuery(
  query: string,
  lang: 'hy' | 'en' | 'ru'
): Promise<ParsedSmartSearch> {
  const ai = getGeminiClient();

  try {
    const response = await generateWithResilientModels(ai, (model, lowLatencyConfig) => ({
      model,
      contents: `Extract structured search filters for Armenian universities from this natural-language user query (language hint: ${lang}): "${query}"`,
      config: {
        ...lowLatencyConfig,
        systemInstruction:
          'You are a structured query parser for the Armenian Higher Education Unified Portal. ' +
          'Convert the user natural-language query (Armenian, English, or Russian) into exact filter parameters. ' +
          'Armenian university acronyms include ԵՊՀ (YSU), ՀԱՊՀ (NPUA), ՀԱԱՀ (ANAU - agriculture/agronomy), ԵՊԲՀ (YSMU), ՀՊՏՀ (ASUE), ՀԱՀ (AUA), ՌՀՀ (RAU), ԵՊԼՀ (BSU), ՃՇՀԱՀ (NUACA), ՀՊՄՀ (ASPU), ՀԳՊԱ (SAAA), ԵՊԿ (YSC), ՀԵՀ (EUA). ' +
          'Universities also include official regional branches such as ՀԱԱՀ Վանաձորի մասնաճյուղ (ANAU Vanadzor), ՀԱԱՀ Սիսիանի մասնաճյուղ (ANAU Sisian), ՀԱՊՀ Գյումրի/Վանաձոր/Կապան, ՀՊՏՀ Գյումրի/Եղեգնաձոր, ԵՊՀ Իջևան, ՀԳՊԱ/ԵՊԿ Գյումրի, ՀԵՀ մասնաճյուղեր. ' +
          'If user mentions ՀԱԱՀ or agrarian, set field="agriculture" and queryKeywords="ՀԱԱՀ" ONLY if they asked specifically for ՀԱԱՀ, or keep queryKeywords empty if general. If they mention a city like Վանաձոր, Սիսիան, Գյումրի, Եղեգնաձոր, set city accordingly. ' +
          'For maxTuition in AMD: if user says "1 մլն", "1M", "1 млн" return 1000000; if no budget is mentioned return 3500000. ' +
          'IMPORTANT: Return queryKeywords as empty string "" whenever field/degree/city/language/maxTuition already capture the intent. Never put city names, degree names, or generic words like "ԻՏ", "բակալավրիատ", "Երևան", "ծրագրեր" inside queryKeywords. Only put a specific university shortCode (like "ՀԱԱՀ", "ԵՊՀ", "AUA", "մասնաճյուղ") or narrow niche term (like "MBA", "cybersecurity"). ' +
          `Provide a concise 1-sentence explanation in ${lang === 'hy' ? 'Armenian' : lang === 'ru' ? 'Russian' : 'English'}.`,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            field: {
              type: Type.STRING,
              description: 'One of: all, it, engineering, economics, medicine, law, humanities, sciences, agriculture, arts',
            },
            degree: {
              type: Type.STRING,
              description: 'One of: all, bachelor, master, phd',
            },
            city: {
              type: Type.STRING,
              description: 'One of: all, yerevan, gyumri, vanadzor, gavar, goris, kapan, ijevan, sisian, yeghegnadzor',
            },
            language: {
              type: Type.STRING,
              description: 'One of: all, hy, en, ru, fr',
            },
            maxTuition: {
              type: Type.INTEGER,
              description: 'Maximum annual tuition in AMD (default 3500000 if unspecified)',
            },
            scholarshipOnly: {
              type: Type.BOOLEAN,
              description: 'True only if user explicitly asks for scholarship, grant, or free seats',
            },
            queryKeywords: {
              type: Type.STRING,
              description: 'Specific university code or niche topic only, otherwise empty string ""',
            },
            explanation: {
              type: Type.STRING,
              description: 'Short 1-sentence summary of extracted parameters in the requested UI language',
            },
          },
          required: [
            'field',
            'degree',
            'city',
            'language',
            'maxTuition',
            'scholarshipOnly',
            'queryKeywords',
            'explanation',
          ],
        },
      },
    }));

    const text = (response.text ?? '{}').trim();
    const parsed = JSON.parse(text) as Partial<ParsedSmartSearch>;
    return sanitizeParsedSearch(parsed);
  } catch (err) {
    throw new Error(extractReadableError(err, lang));
  }
}

export interface AssistantResponse {
  answer: string;
  citedSources: Array<{ label: string; url: string }>;
}

interface CatalogMatch {
  score: number;
  title: string;
  summary: string;
  url: string;
  sourceLabel: string;
}

const LOCAL_ASSISTANT_STOPWORDS = new Set([
  'ինչ', 'ինչը', 'ինչպես', 'որտեղ', 'կա', 'կան', 'է', 'եմ', 'ես', 'ենք', 'եք',
  'համար', 'մասին', 'խնդրում', 'ասա', 'ասել', 'կարող', 'ինձ', 'ցույց', 'տուր',
  'ում', 'ից', 'ով', 'ների', 'ները', 'ի', 'ը', 'ն', 'և',
  'the', 'a', 'an', 'and', 'or', 'what', 'which', 'where', 'how', 'is', 'are',
  'in', 'at', 'for', 'about', 'please', 'show', 'tell', 'me', 'can', 'you',
  'что', 'какой', 'какая', 'какие', 'где', 'как', 'есть', 'для', 'про',
  'пожалуйста', 'расскажи', 'покажи', 'мне',
]);

const LOCAL_FIELD_ALIASES: Record<string, string> = {
  it: 'it տտ իտ տեղեկատվական տեխնոլոգիաներ ծրագրավորում informatics computer science',
  engineering: 'engineering ճարտարագիտություն ինժեներական робототехника инженерия',
  economics: 'economics տնտեսագիտություն ֆինանսներ բիզնես экономика',
  medicine: 'medicine բժշկություն բժշկական медицина',
  law: 'law իրավագիտություն իրավաբանություն право',
  humanities: 'humanities հումանիտար լեզվաբանություն պատմություն гуманитарные',
  sciences: 'sciences բնական գիտություններ ֆիզիկա մաթեմատիկա քիմիա науки',
  agriculture: 'agriculture ագրարային գյուղատնտեսություն գյուղատնտեսական сельское хозяйство',
  arts: 'arts արվեստ դիզայն ճարտարապետություն искусство',
};

function getSearchTokens(text: string): string[] {
  const tokens = text
    .normalize('NFKC')
    .toLowerCase()
    .match(/[\p{L}\p{N}]+/gu) ?? [];

  return [...new Set(tokens.flatMap((token) => {
    const stem = token.replace(/(?:ներում|ներով|ներից|երից|երը|ում|ից|ով|ներ|ի|ը|ն)$/u, '');
    return [token, ...(stem.length >= 2 && stem !== token ? [stem] : [])];
  }).filter((token) => token.length >= 2 && !LOCAL_ASSISTANT_STOPWORDS.has(token)))];
}

function addCatalogMatch(
  results: CatalogMatch[],
  tokens: string[],
  searchableText: string,
  match: Omit<CatalogMatch, 'score'>
): void {
  const searchable = searchableText.normalize('NFKC').toLowerCase();
  const score = tokens.filter((token) => searchable.includes(token)).length;
  if (score > 0) results.push({ ...match, score });
}

function answerFromLocalCatalog(
  question: string,
  lang: 'hy' | 'en' | 'ru',
  history: Array<{ role: 'user' | 'assistant'; text: string }>
): AssistantResponse {
  const previousQuestion = [...history].reverse().find((message) => message.role === 'user')?.text ?? '';
  const searchText = `${previousQuestion} ${question}`;
  const tokens = getSearchTokens(searchText);
  const results: CatalogMatch[] = [];
  const uniMap = new Map(UNIVERSITIES.map((university) => [university.id, university]));
  const scholarshipRequested = /կրթաթոշ|թոշակ|scholarship|grant|stipend|стипенд|грант/iu.test(searchText);
  const mobilityRequested = /erasmus|շարժուն|փոխանակման|mobility|exchange|мобильност|обмен/iu.test(searchText);
  const jobsRequested = /աշխատանք|թափուր|հաստիք|vacan|job|career|работ|ваканс/iu.test(searchText);
  const eventsRequested = /միջոցառում|նորությ|հաքաթոն|օլիմպիադ|event|news|hackathon|olympiad|новост|мероприят/iu.test(searchText);

  if (!mobilityRequested && !jobsRequested && !eventsRequested) {
    for (const program of PROGRAMS) {
      if (scholarshipRequested && !program.scholarshipAvailable) continue;
      const university = uniMap.get(program.university_id);
      if (!university) continue;
      const scholarshipTerms = program.scholarshipAvailable
        ? 'scholarship grant կրթաթոշակ թոշակ դրամաշնորհ стипендия грант'
        : '';
      const searchableText = [
        ...Object.values(program.title),
        ...Object.values(program.qualification),
        ...Object.values(program.curriculumSummary),
        ...program.exams.flatMap((exam) => Object.values(exam.subject)),
        ...Object.values(university.name),
        ...Object.values(university.city),
        university.shortCode,
        university.cityKey,
        LOCAL_FIELD_ALIASES[program.field] ?? program.field,
        program.degree === 'bachelor'
          ? 'bachelor բակալավր բակալավրիատ бакалавр'
          : program.degree === 'master'
            ? 'master մագիստրոս մագիստրատուրա магистратура'
            : 'phd ասպիրանտուրա դոկտորանտура аспирантура',
        program.language === 'hy'
          ? 'hy հայերեն армянский armenian'
          : program.language === 'en'
            ? 'en անգլերեն английский english'
            : program.language === 'ru'
              ? 'ru ռուսերեն русский russian'
              : 'fr ֆրանսերեն французский french',
        'tuition fee վարձ ուսման վճար tuition deadline վերջնաժամկետ дедлайн срок подачи',
        scholarshipTerms,
      ].join(' ');
      const tuition = program.tuition_fee === null
        ? (lang === 'hy' ? 'վարձը հրապարակված չէ' : lang === 'ru' ? 'стоимость не опубликована' : 'tuition not published')
        : (lang === 'hy'
          ? `տարեկան ${new Intl.NumberFormat('en-US').format(program.tuition_fee)} դրամ`
          : lang === 'ru'
            ? `${new Intl.NumberFormat('en-US').format(program.tuition_fee)} AMD в год`
            : `AMD ${new Intl.NumberFormat('en-US').format(program.tuition_fee)} per year`);
      const deadline = program.deadline
        ? (lang === 'hy' ? `վերջնաժամկետ՝ ${program.deadline}` : lang === 'ru' ? `срок: ${program.deadline}` : `deadline: ${program.deadline}`)
        : (lang === 'hy' ? 'վերջնաժամկետը հրապարակված չէ' : lang === 'ru' ? 'срок не опубликован' : 'deadline not published');
      const scholarship = program.scholarshipAvailable
        ? (lang === 'hy' ? 'կրթաթոշակի հնարավորություն կա' : lang === 'ru' ? 'доступна стипендия' : 'scholarship available')
        : (lang === 'hy' ? 'կրթաթոշակի հնարավորություն նշված չէ' : lang === 'ru' ? 'стипендия не указана' : 'no scholarship listed');

      addCatalogMatch(results, tokens, searchableText, {
        title: `${program.title[lang]} — ${university.shortCode}`,
        summary: `${university.name[lang]}, ${university.city[lang]}; ${tuition}; ${scholarship}; ${deadline}.`,
        url: university.website_url,
        sourceLabel: `${university.shortCode} — ${university.name[lang]}`,
      });
    }

    for (const university of UNIVERSITIES) {
      addCatalogMatch(
        results,
        tokens,
        [
          ...Object.values(university.name),
          ...Object.values(university.city),
          university.shortCode,
          university.cityKey,
          university.isBranch ? 'branch մասնաճյուղ филиал' : '',
        ].join(' '),
        {
          title: `${university.shortCode} — ${university.name[lang]}`,
          summary: lang === 'hy'
            ? `${university.city[lang]}${university.isBranch ? ' · մասնաճյուղ' : ''}.`
            : lang === 'ru'
              ? `${university.city[lang]}${university.isBranch ? ' · филиал' : ''}.`
              : `${university.city[lang]}${university.isBranch ? ' · branch' : ''}.`,
          url: university.website_url,
          sourceLabel: `${university.shortCode} — ${university.name[lang]}`,
        }
      );
    }
  }

  if (mobilityRequested) {
    for (const program of MOBILITY_PROGRAMS) {
      addCatalogMatch(results, tokens, [
        ...Object.values(program.title),
        program.provider,
        ...Object.values(program.host_country),
        ...Object.values(program.partner_unis),
        ...Object.values(program.eligibility),
        ...Object.values(program.stipendSummary),
        program.funding_type,
        'mobility exchange շարժունություն փոխանակում мобильность обмен',
      ].join(' '), {
        title: program.title[lang],
        summary: `${program.provider} · ${program.host_country[lang]} · ${program.stipendSummary[lang]} · ${lang === 'hy' ? 'վերջնաժամկետ' : lang === 'ru' ? 'срок' : 'deadline'}: ${program.deadline}.`,
        url: program.source_url,
        sourceLabel: program.provider,
      });
    }
  }

  if (jobsRequested) {
    for (const job of ACADEMIC_JOBS) {
      const university = uniMap.get(job.university_id);
      if (!university) continue;
      addCatalogMatch(results, tokens, [
        ...Object.values(job.position),
        ...Object.values(job.department),
        ...Object.values(university.name),
        university.shortCode,
        ...job.requirements.flatMap((requirement) => Object.values(requirement)),
        'job vacancy work աշխատանք թափուր հաստիք работа вакансия',
      ].join(' '), {
        title: `${job.position[lang]} — ${university.shortCode}`,
        summary: `${university.name[lang]} · ${job.department[lang]} · ${lang === 'hy' ? 'վերջնաժամկետ' : lang === 'ru' ? 'срок' : 'deadline'}: ${job.deadline}.`,
        url: job.apply_url,
        sourceLabel: `${university.shortCode} — ${university.name[lang]}`,
      });
    }
  }

  if (eventsRequested) {
    for (const event of NEWS_EVENTS) {
      const university = uniMap.get(event.university_id);
      if (!university) continue;
      addCatalogMatch(results, tokens, [
        ...Object.values(event.title),
        ...Object.values(event.summary),
        ...Object.values(event.content),
        ...Object.values(event.location),
        event.category,
        ...Object.values(university.name),
        university.shortCode,
        'event news միջոցառում նորություն хакатон мероприятие',
      ].join(' '), {
        title: event.title[lang],
        summary: `${university.shortCode} · ${event.location[lang]} · ${event.event_date} · ${event.summary[lang]}`,
        url: event.source_url,
        sourceLabel: `${university.shortCode} — ${university.name[lang]}`,
      });
    }
  }

  const greeting = /^(?:բարև|բարի\s+լույս|բարի\s+օր|բարի\s+երեկո|hello|hi|hey|здравствуй|привет)(?:[\s!?.,]|$)/iu.test(question.trim());
  const prefix = lang === 'hy'
    ? 'Տեղային օգնական՝ պատասխանը կազմված է պորտալի տվյալներից։'
    : lang === 'ru'
      ? 'Локальный помощник: ответ составлен по данным портала.'
      : 'Local assistant: this answer uses the portal catalog.';

  if (greeting || tokens.length === 0) {
    return {
      answer: `${prefix} ${lang === 'hy'
        ? 'Կարող եմ օգնել գտնել բուհեր, կրթական ծրագրեր, ուսման վարձեր, կրթաթոշակներ, շարժունության ծրագրեր և վերջնաժամկետներ։ Գրեք բուհի անունը, մասնագիտությունը կամ քաղաքը։'
        : lang === 'ru'
          ? 'Я могу найти вузы, образовательные программы, стоимость обучения, стипендии, программы мобильности и сроки. Укажите вуз, специальность или город.'
          : 'I can look up universities, degree programs, tuition, scholarships, mobility programs, and deadlines. Ask about a university, field, or city.'}`,
      citedSources: [],
    };
  }

  const topResults = results
    .sort((a, b) => b.score - a.score || a.title.localeCompare(b.title))
    .slice(0, 5);
  if (topResults.length === 0) {
    return {
      answer: `${prefix} ${lang === 'hy'
        ? 'Համապատասխան տվյալ չգտա։ Փորձեք նշել բուհը, մասնագիտությունը կամ քաղաքը։ Չհրապարակված տվյալները չեմ ենթադրում։'
        : lang === 'ru'
          ? 'Подходящих данных не найдено. Уточните вуз, специальность или город. Неопубликованные данные я не предполагаю.'
          : 'I could not find a matching catalog entry. Try specifying a university, field, or city. I do not guess unpublished information.'}`,
      citedSources: [],
    };
  }

  const list = topResults
    .map((match, index) => `${index + 1}. ${match.title}: ${match.summary}`)
    .join('\n');
  const citations = [...new Map(topResults.map((match) => [
    match.url,
    { label: match.sourceLabel, url: match.url },
  ])).values()].slice(0, 3);

  return {
    answer: `${prefix}\n${list}`,
    citedSources: citations,
  };
}

export async function askGroundedAssistant(
  question: string,
  lang: 'hy' | 'en' | 'ru',
  history: Array<{ role: 'user' | 'assistant'; text: string }>
): Promise<AssistantResponse> {
  if (!process.env.GEMINI_API_KEY?.trim()) {
    return answerFromLocalCatalog(question, lang, history);
  }

  const ai = getGeminiClient();
  const contextJson = buildGroundedKnowledgeContext();

  const langDirective =
    lang === 'hy'
      ? 'Respond strictly in natural, clear Armenian (Հայերեն).'
      : lang === 'ru'
        ? 'Respond strictly in natural, clear Russian (Русский).'
        : 'Respond strictly in natural, clear English.';

  const conversationSnippet = history
    .filter((m) => m.text && m.text.trim().length > 0)
    .slice(-6)
    .map((m) => `${m.role === 'user' ? 'User' : 'Advisor'}: ${m.text}`)
    .join('\n');

  try {
    const response = await generateWithResilientModels(ai, (model, lowLatencyConfig) => ({
      model,
      contents: `${conversationSnippet ? `Previous conversation:\n${conversationSnippet}\n\n` : ''}Current User Question: ${question}`,
      config: {
        ...lowLatencyConfig,
        systemInstruction:
          'You are the Trust-First RAG AI Advisor for the Armenian Higher Education Unified Portal (ՀՀ ԲՈՒՀ Պորտալ). ' +
          `${langDirective} ` +
          'CRITICAL TRUST LENS RULES:\n' +
          '1. Answer ONLY using facts present in the Verified Knowledge Base JSON below.\n' +
          '2. NEVER invent, guess, or estimate tuition fees, passing scores, or deadlines. If a field in the JSON is null, explicitly state that the university has not published this data ("Այս տեղեկատվությունը բուհը չի հրապարակել" / "Not published by the university" / "Вуз не опубликовал данную информацию").\n' +
          '3. Keep answers structured, concise, and helpful (3-6 sentences or clean short lines, without markdown asterisks or heading hashes).\n' +
          '4. Include relevant official URLs from the knowledge base in citedSources (at least 1 relevant official URL when applicable).\n\n' +
          `VERIFIED KNOWLEDGE BASE:\n${contextJson}`,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            answer: {
              type: Type.STRING,
              description: 'Helpful grounded answer in the requested language without hallucinating unpublished numbers.',
            },
            citedSources: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  label: { type: Type.STRING },
                  url: { type: Type.STRING },
                },
                required: ['label', 'url'],
              },
              description: 'Official university or mobility URLs supporting the answer',
            },
          },
          required: ['answer', 'citedSources'],
        },
      },
    }));

    const text = (response.text ?? '{}').trim();
    const parsed = JSON.parse(text) as AssistantResponse;
    return {
      answer: (parsed.answer || '').replace(/\*\*/g, '').trim(),
      citedSources: Array.isArray(parsed.citedSources)
        ? parsed.citedSources.filter((s) => s && typeof s.url === 'string' && s.url.startsWith('http'))
        : [],
    };
  } catch (err) {
    throw new Error(extractReadableError(err, lang));
  }
}
