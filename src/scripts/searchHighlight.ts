import type { Lang, Program, SmartSearchFilters, University } from '../types/schema';

export const FIELD_ALIASES: Record<string, string> = {
  it: 'it տտ իտ տեղեկատվական տեխնոլոգիաներ ծրագրավորում informatics computer science ит информатика',
  engineering: 'engineering ճարտարագիտություն ինժեներական ռոբոտատեխնիկա инженерия',
  economics: 'economics տնտեսագիտություն ֆինանսներ բիզնես մենեջմենթ экономика бизнес',
  medicine: 'medicine բժշկություն բժշկական առողջապահություն медицина',
  law: 'law իրավագիտություն իրավաբանություն право юриспруденция',
  humanities: 'humanities հումանիտար լեզվաբանություն պատմություն մանկավարժություն гуманитарные',
  sciences: 'sciences բնական գիտություններ ֆիզիկա մաթեմատիկա քիմիա науки физика математика',
  agriculture: 'agriculture ագրարային գյուղատնտեսություն պարենային հաահ anau сельское хозяйство',
  arts: 'arts արվեստ դիզայն ճարտարապետություն երաժշտություն искусство архитектура',
};

export const DEGREE_ALIASES: Record<string, string> = {
  bachelor: 'bachelor բակալավր բակալավրիատ бакалавр',
  master: 'master մագիստրոս մագիստրատուրա магистратура',
  phd: 'phd ասպիրանտուրա դոկտորանտուրա аспирантура',
};

export interface HighlightSegment {
  text: string;
  highlighted: boolean;
}

export interface MatchExcerpt {
  key: 'curriculum' | 'qualification' | 'exams' | 'altTitle' | 'field' | 'branch';
  text: string;
}

export interface ProgramMatchSummary {
  tokens: string[];
  excerpts: MatchExcerpt[];
  matchedCriteria: string[];
  flags: {
    university: boolean;
    city: boolean;
    degree: boolean;
    language: boolean;
    tuition: boolean;
    scholarship: boolean;
  };
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function extractSearchTokens(query: string): string[] {
  const cleaned = query.trim();
  if (!cleaned) return [];

  const seen = new Set<string>();
  const tokens: string[] = [];

  for (const raw of cleaned.split(/\s+/)) {
    const token = raw.replace(/^["'«»().,;:!?]+|["'«»().,;:!?]+$/g, '');
    if (token.length < 2) continue;
    const lower = token.toLowerCase();
    if (!seen.has(lower)) {
      seen.add(lower);
      tokens.push(token);
    }
  }

  return tokens.sort((a, b) => b.length - a.length);
}

export function splitHighlightSegments(text: string, tokens: string[]): HighlightSegment[] {
  if (!text) return [];
  if (tokens.length === 0) return [{ text, highlighted: false }];

  const pattern = tokens.map(escapeRegExp).join('|');
  if (!pattern) return [{ text, highlighted: false }];

  const regex = new RegExp(pattern, 'gi');
  const segments: HighlightSegment[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match[0].length === 0) break;
    if (match.index > lastIndex) {
      segments.push({ text: text.slice(lastIndex, match.index), highlighted: false });
    }
    segments.push({ text: match[0], highlighted: true });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    segments.push({ text: text.slice(lastIndex), highlighted: false });
  }

  return segments.length > 0 ? segments : [{ text, highlighted: false }];
}

function textMatchesAnyToken(text: string | undefined, tokens: string[]): boolean {
  if (!text || tokens.length === 0) return false;
  const lower = text.toLowerCase();
  return tokens.some((tok) => lower.includes(tok.toLowerCase()));
}

export function extractMatchedSnippet(
  text: string,
  tokens: string[],
  maxLength = 110
): string | null {
  if (!text || tokens.length === 0) return null;
  const lower = text.toLowerCase();

  let firstIdx = -1;
  let firstLen = 0;
  for (const tok of tokens) {
    const idx = lower.indexOf(tok.toLowerCase());
    if (idx !== -1 && (firstIdx === -1 || idx < firstIdx)) {
      firstIdx = idx;
      firstLen = tok.length;
    }
  }

  if (firstIdx === -1) return null;
  if (text.length <= maxLength) return text;

  const halfPad = Math.max(24, Math.floor((maxLength - firstLen) / 2));
  let start = Math.max(0, firstIdx - halfPad);
  let end = Math.min(text.length, start + maxLength);

  if (end === text.length) {
    start = Math.max(0, end - maxLength);
  }

  if (start > 0) {
    const spaceAfter = text.indexOf(' ', start);
    if (spaceAfter !== -1 && spaceAfter < firstIdx - 4) {
      start = spaceAfter + 1;
    }
  }

  if (end < text.length) {
    const spaceBefore = text.lastIndexOf(' ', end);
    if (spaceBefore > firstIdx + firstLen) {
      end = spaceBefore;
    }
  }

  const prefix = start > 0 ? '…' : '';
  const suffix = end < text.length ? '…' : '';
  return `${prefix}${text.slice(start, end).trim()}${suffix}`;
}

export function getProgramMatchSummary(params: {
  program: Program;
  university: University | undefined;
  filters?: SmartSearchFilters;
  searchQuery?: string;
  lang: Lang;
  fieldLabel: string;
  degreeLabel: string;
  languageLabel: string;
  branchLabel: string;
  budgetFormatter: (amount: number) => string;
  scholarshipLabel: string;
}): ProgramMatchSummary {
  const {
    program,
    university,
    filters,
    searchQuery,
    lang,
    fieldLabel,
    degreeLabel,
    languageLabel,
    branchLabel,
    budgetFormatter,
    scholarshipLabel,
  } = params;

  const effectiveQuery = searchQuery ?? filters?.query ?? '';
  const tokens = extractSearchTokens(effectiveQuery);
  const excerpts: MatchExcerpt[] = [];
  const matchedCriteria: string[] = [];

  if (tokens.length > 0) {
    const visibleText = [
      program.title[lang],
      university?.shortCode ?? '',
      university?.name[lang] ?? '',
      university?.city[lang] ?? '',
      degreeLabel,
      languageLabel,
    ].join(' ');

    const curriculumSnippet = extractMatchedSnippet(program.curriculumSummary[lang], tokens);
    if (curriculumSnippet) {
      excerpts.push({ key: 'curriculum', text: curriculumSnippet });
    }

    const examMatchedSubjects = program.exams
      .map((ex) => ex.subject[lang])
      .filter((subj) => textMatchesAnyToken(subj, tokens));
    if (examMatchedSubjects.length > 0) {
      excerpts.push({ key: 'exams', text: examMatchedSubjects.join(', ') });
    }

    if (
      textMatchesAnyToken(program.qualification[lang], tokens) &&
      !textMatchesAnyToken(program.title[lang], tokens)
    ) {
      excerpts.push({ key: 'qualification', text: program.qualification[lang] });
    }

    // Cross-language title / university match (e.g. searching English keyword while UI is Armenian)
    const unmatchedByVisible = tokens.filter((tok) => !textMatchesAnyToken(visibleText, [tok]));
    if (unmatchedByVisible.length > 0) {
      const altTitles = (['hy', 'en', 'ru'] as Lang[])
        .filter((l) => l !== lang)
        .map((l) => program.title[l])
        .filter((title) => textMatchesAnyToken(title, unmatchedByVisible));

      if (altTitles.length > 0) {
        excerpts.push({ key: 'altTitle', text: altTitles[0] });
      }

      const fieldAlias = FIELD_ALIASES[program.field] ?? program.field;
      if (textMatchesAnyToken(fieldAlias, unmatchedByVisible)) {
        excerpts.push({ key: 'field', text: fieldLabel });
      }

      if (
        university?.isBranch &&
        textMatchesAnyToken('branch մասնաճյուղ մասնաճյուղեր филиал', unmatchedByVisible)
      ) {
        excerpts.push({ key: 'branch', text: branchLabel });
      }
    }
  }

  const flags = {
    university: Boolean(filters && filters.universityId !== 'all' && program.university_id === filters.universityId),
    city: Boolean(filters && filters.city !== 'all' && university?.cityKey === filters.city),
    degree: Boolean(filters && filters.degree !== 'all' && program.degree === filters.degree),
    language: Boolean(filters && filters.language !== 'all' && program.language === filters.language),
    tuition: Boolean(
      filters &&
        filters.maxTuition < 3500000 &&
        program.tuition_fee !== null &&
        program.tuition_fee <= filters.maxTuition
    ),
    scholarship: Boolean(filters && filters.scholarshipOnly && program.scholarshipAvailable),
  };

  if (filters) {
    if (filters.field !== 'all' && program.field === filters.field) {
      matchedCriteria.push(fieldLabel);
    }
    if (flags.city && university) {
      matchedCriteria.push(university.city[lang]);
    }
    if (flags.degree) {
      matchedCriteria.push(degreeLabel);
    }
    if (flags.language) {
      matchedCriteria.push(languageLabel);
    }
    if (flags.tuition) {
      matchedCriteria.push(`≤ ${budgetFormatter(filters.maxTuition)}`);
    }
    if (flags.scholarship) {
      matchedCriteria.push(scholarshipLabel);
    }
  }

  return {
    tokens,
    excerpts,
    matchedCriteria,
    flags,
  };
}
