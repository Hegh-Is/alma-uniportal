/* ==========================================================================
   ՀՀ ԲՈՒՀ Պորտալ — Զտում, Որոնում և Fit Score հաշվարկ (filters.js)
   Առանձին JS մոդուլ՝ կապված բոլոր HTML էջերի և app.js-ի հետ
   ========================================================================== */

window.UniPortalFilters = (function () {
  var FIELD_ALIASES = {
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

  var DEGREE_ALIASES = {
    bachelor: 'bachelor բակալավր բակալավրիատ бакалавр',
    master: 'master մագիստրոս մագիստրատուրա магистратура',
    phd: 'phd ասպիրանտուրա դոկտորանտուրա аспирантура',
  };

  function extractTokens(query) {
    if (!query || typeof query !== 'string') return [];
    var parts = query
      .trim()
      .split(/\s+/)
      .map(function (tok) {
        return tok.replace(/^[«»"'.,:;!?()[\]{}]+|[«»"'.,:;!?()[\]{}]+$/g, '');
      })
      .filter(function (tok) { return tok.length >= 2; });

    var seen = {};
    var unique = [];
    for (var i = 0; i < parts.length; i++) {
      var low = parts[i].toLowerCase();
      if (!seen[low]) {
        seen[low] = true;
        unique.push(parts[i]);
      }
    }
    unique.sort(function (a, b) { return b.length - a.length; });
    return unique;
  }

  function extractSnippet(text, tokens, maxLen) {
    if (!text || !tokens.length) return null;
    var limit = maxLen || 110;
    var lower = text.toLowerCase();
    var matchIdx = -1;
    for (var i = 0; i < tokens.length; i++) {
      var idx = lower.indexOf(tokens[i].toLowerCase());
      if (idx !== -1 && (matchIdx === -1 || idx < matchIdx)) {
        matchIdx = idx;
      }
    }
    if (matchIdx === -1) return null;
    if (text.length <= limit) return text;

    var start = Math.max(0, matchIdx - 28);
    if (start > 0) {
      var spaceAfter = text.indexOf(' ', start);
      if (spaceAfter !== -1 && spaceAfter < matchIdx) start = spaceAfter + 1;
    }
    var end = Math.min(text.length, start + limit);
    if (end < text.length) {
      var spaceBefore = text.lastIndexOf(' ', end);
      if (spaceBefore > matchIdx) end = spaceBefore;
    }
    var slice = text.slice(start, end).trim();
    return (start > 0 ? '…' : '') + slice + (end < text.length ? '…' : '');
  }

  function hasAnyToken(text, tokens) {
    if (!text || !tokens.length) return false;
    var low = text.toLowerCase();
    return tokens.some(function (tok) { return low.indexOf(tok.toLowerCase()) !== -1; });
  }

  function getMatchDetails(program, university, criteria, lang, dict) {
    var tokens = extractTokens((criteria && criteria.searchQuery) || '');
    var criteriaLabels = [];
    var excerpts = [];
    var flags = {
      university: false,
      city: false,
      degree: false,
      language: false,
      field: false,
      tuition: false,
      scholarship: false,
    };

    if (criteria) {
      if (criteria.universityId && criteria.universityId !== 'all' && university && program.university_id === criteria.universityId) {
        flags.university = true;
        criteriaLabels.push(university.shortCode);
      }
      if (criteria.city && criteria.city !== 'all' && university && university.cityKey === criteria.city) {
        flags.city = true;
        criteriaLabels.push((university.city && university.city[lang]) || criteria.city);
      }
      if (criteria.field && criteria.field !== 'all' && program.field === criteria.field) {
        flags.field = true;
        criteriaLabels.push((dict.fields && dict.fields[program.field]) || program.field);
      }
      if (criteria.degree && criteria.degree !== 'all' && program.degree === criteria.degree) {
        flags.degree = true;
        criteriaLabels.push((dict.filters && dict.filters[program.degree]) || program.degree);
      }
      if (criteria.language && criteria.language !== 'all' && program.language === criteria.language) {
        flags.language = true;
        criteriaLabels.push((dict.languages && dict.languages[program.language]) || program.language);
      }
      if (criteria.maxTuition && criteria.maxTuition < 5000000 && program.tuition_fee !== null && program.tuition_fee <= criteria.maxTuition) {
        flags.tuition = true;
        criteriaLabels.push('≤ ' + Number(criteria.maxTuition).toLocaleString('en-US') + ' AMD');
      }
      if (criteria.scholarshipOnly && program.scholarshipAvailable) {
        flags.scholarship = true;
        criteriaLabels.push(lang === 'hy' ? 'Կրթաթոշակ' : lang === 'ru' ? 'Грант' : 'Scholarship');
      }
    }

    if (tokens.length > 0) {
      var curr = program.curriculumSummary && program.curriculumSummary[lang];
      var currSnap = extractSnippet(curr, tokens, 110);
      if (currSnap) {
        excerpts.push({ label: dict.program.matchCurriculum, text: currSnap });
      } else {
        var qual = program.qualification && program.qualification[lang];
        var qualSnap = extractSnippet(qual, tokens, 90);
        if (qualSnap) {
          excerpts.push({ label: dict.program.matchQualification, text: qualSnap });
        }
      }

      var examText = (program.exams || [])
        .map(function (ex) { return (ex.subject && ex.subject[lang]) || ''; })
        .filter(Boolean)
        .join(', ');
      if (hasAnyToken(examText, tokens)) {
        excerpts.push({ label: dict.program.matchExams, text: examText });
      }

      if (excerpts.length < 2) {
        var langs = ['hy', 'en', 'ru'];
        for (var li = 0; li < langs.length; li++) {
          var l = langs[li];
          if (l !== lang && program.title && hasAnyToken(program.title[l], tokens)) {
            excerpts.push({ label: dict.program.matchAltTitle, text: program.title[l] });
            break;
          }
        }
      }

      if (excerpts.length === 0 && hasAnyToken(FIELD_ALIASES[program.field] || '', tokens)) {
        excerpts.push({ label: dict.program.matchField, text: (dict.fields && dict.fields[program.field]) || program.field });
      }

      if (excerpts.length < 2 && university && university.isBranch && hasAnyToken('branch մասնաճյուղ մասնաճյուղեր филиал', tokens)) {
        excerpts.push({
          label: dict.program.matchBranch,
          text: university.shortCode + ' · ' + ((university.city && university.city[lang]) || ''),
        });
      }
    }

    return {
      tokens: tokens,
      criteriaLabels: criteriaLabels,
      excerpts: excerpts.slice(0, 2),
      flags: flags,
    };
  }

  function calculateFitScore(program, university, prefs) {
    var score = 50;

    if (program.field === prefs.preferredField) {
      score += 20;
    }

    if (program.degree === prefs.preferredDegree) {
      score += 10;
    }

    if (program.language === prefs.preferredLanguage) {
      score += 10;
    }

    if (university && university.cityKey === prefs.preferredCity) {
      score += 8;
    }

    if (program.tuition_fee === null || program.tuition_fee === undefined) {
      score += 2;
    } else if (program.tuition_fee <= prefs.maxBudgetAmd) {
      score += 12;
    } else {
      var ratio = (program.tuition_fee - prefs.maxBudgetAmd) / Math.max(prefs.maxBudgetAmd, 1);
      score -= Math.min(25, Math.round(ratio * 22));
    }

    if (program.scholarshipAvailable) {
      score += 5;
    }

    return Math.max(25, Math.min(99, score));
  }

  function filterAndSortPrograms(programs, universities, criteria, prefs, lang) {
    var uniMap = new Map(universities.map(function (u) { return [u.id, u]; }));
    var tokens = extractTokens((criteria && criteria.searchQuery) || '');

    var filtered = programs.filter(function (p) {
      var uni = uniMap.get(p.university_id);

      if (criteria.universityId && criteria.universityId !== 'all' && p.university_id !== criteria.universityId) {
        return false;
      }
      if (criteria.city && criteria.city !== 'all' && (!uni || uni.cityKey !== criteria.city)) {
        return false;
      }
      if (criteria.degree && criteria.degree !== 'all' && p.degree !== criteria.degree) {
        return false;
      }
      if (criteria.language && criteria.language !== 'all' && p.language !== criteria.language) {
        return false;
      }
      if (criteria.field && criteria.field !== 'all' && p.field !== criteria.field) {
        return false;
      }
      if (criteria.scholarshipOnly && !p.scholarshipAvailable) {
        return false;
      }
      if (criteria.maxTuition && p.tuition_fee !== null && p.tuition_fee > criteria.maxTuition) {
        return false;
      }

      if (tokens.length > 0) {
        var examNames = (p.exams || []).map(function (ex) {
          return [ex.subject.hy || '', ex.subject.en || '', ex.subject.ru || ''].join(' ');
        }).join(' ');
        var haystack = [
          p.title[lang] || '',
          p.title.hy || '',
          p.title.en || '',
          p.title.ru || '',
          p.curriculumSummary ? (p.curriculumSummary.hy || '') : '',
          p.curriculumSummary ? (p.curriculumSummary.en || '') : '',
          p.curriculumSummary ? (p.curriculumSummary.ru || '') : '',
          p.qualification ? (p.qualification.hy || '') : '',
          p.qualification ? (p.qualification.en || '') : '',
          p.qualification ? (p.qualification.ru || '') : '',
          examNames,
          FIELD_ALIASES[p.field] || p.field || '',
          DEGREE_ALIASES[p.degree] || p.degree || '',
          uni ? (uni.name[lang] || '') : '',
          uni ? (uni.name.hy || '') : '',
          uni ? (uni.name.en || '') : '',
          uni ? (uni.name.ru || '') : '',
          uni ? (uni.shortCode || '') : '',
          uni ? (uni.city[lang] || '') : '',
          uni ? (uni.city.hy || '') : '',
          uni ? (uni.city.en || '') : '',
          uni ? (uni.city.ru || '') : '',
          uni && uni.isBranch ? 'branch մասնաճյուղ մասնաճյուղեր филиал' : '',
        ]
          .join(' ')
          .toLowerCase();

        var matches = tokens.every(function (tok) {
          return haystack.indexOf(tok.toLowerCase()) !== -1;
        });
        if (!matches) return false;
      }

      return true;
    });

    var enriched = filtered.map(function (p) {
      var uni = uniMap.get(p.university_id);
      return {
        program: p,
        university: uni,
        fitScore: calculateFitScore(p, uni, prefs),
      };
    });

    enriched.sort(function (a, b) {
      if (criteria.sortBy === 'tuition_asc') {
        var va = a.program.tuition_fee === null ? 99999999 : a.program.tuition_fee;
        var vb = b.program.tuition_fee === null ? 99999999 : b.program.tuition_fee;
        return va - vb;
      }
      if (criteria.sortBy === 'tuition_desc') {
        var vad = a.program.tuition_fee === null ? -1 : a.program.tuition_fee;
        var vbd = b.program.tuition_fee === null ? -1 : b.program.tuition_fee;
        return vbd - vad;
      }
      return b.fitScore - a.fitScore;
    });

    return enriched;
  }

  return {
    extractTokens: extractTokens,
    getMatchDetails: getMatchDetails,
    calculateFitScore: calculateFitScore,
    filterAndSortPrograms: filterAndSortPrograms,
  };
})();
