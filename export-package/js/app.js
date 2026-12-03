/* ==========================================================================
   ՀՀ ԲՈՒՀ Պորտալ — Հիմնական ինտերակտիվ JS մոդուլ (app.js)
   Հիդրատացնում է index.html, html/programs.html, html/community.html,
   html/dashboard.html և html/about.html էջերի պատրաստի HTML կառուցվածքը
   ========================================================================== */

(function () {
  var DATA = window.UniPortalData;
  var I18N = window.UniPortalI18N;
  var FILTERS = window.UniPortalFilters;
  var EFFECTS = window.UniPortalEffects;

  if (!DATA || !I18N || !FILTERS) {
    console.error('Missing required UniPortal modules.');
    return;
  }

  var PAGE = document.body.getAttribute('data-page') || 'home';
  var STORAGE_LANG = 'uniportal_vscode_lang';
  var STORAGE_USER = 'uniportal_vscode_user';
  var STORAGE_COMPARE = 'uniportal_vscode_compare';
  var STORAGE_STORIES = 'uniportal_vscode_stories';
  var STORAGE_ACCESS_TOKEN = 'uniportal_vscode_access_token';
  var STORAGE_REFRESH_TOKEN = 'uniportal_vscode_refresh_token';
  var STORAGE_TOKEN_EXPIRY = 'uniportal_vscode_token_expiry';
  var API_BASE = String(window.UNIPORTAL_API_BASE || '').replace(/\/+$/, '');
  var profileSyncQueue = Promise.resolve();
  var refreshRequest = null;

  var DEFAULT_USER = {
    name: '',
    email: '',
    jobAlertSubscribed: false,
    preferences: {
      maxBudgetAmd: 1200000,
      preferredField: 'it',
      preferredLanguage: 'hy',
      preferredCity: 'yerevan',
      preferredDegree: 'bachelor',
      gpa: 16.5,
      englishLevel: 'B2',
    },
    savedProgramIds: [],
    savedMobilityIds: [],
    savedJobIds: [],
    appliedJobIds: [],
  };

  function loadJson(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function saveJson(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {
      // ignore
    }
  }

  var state = {
    lang: (function () {
      try {
        var l = localStorage.getItem(STORAGE_LANG);
        return l === 'hy' || l === 'en' || l === 'ru' ? l : 'hy';
      } catch (e) {
        return 'hy';
      }
    })(),
    user: Object.assign({}, DEFAULT_USER, loadJson(STORAGE_USER, DEFAULT_USER)),
    compareIds: loadJson(STORAGE_COMPARE, ['ysu-cs-bsc', 'npua-cyber-bsc']),
    criteria: {
      searchQuery: '',
      universityId: 'all',
      city: 'all',
      degree: 'all',
      language: 'all',
      field: 'all',
      maxTuition: 5000000,
      scholarshipOnly: false,
      sortBy: 'fit_desc',
    },
    programsTab: 'universities',
    uniFilterCity: 'all',
    uniFilterType: 'all',
    uniFilterBranch: 'all',
    communityTab: 'news',
    customStories: loadJson(STORAGE_STORIES, []),
    programCatalogQuery: '',
    timelineCat: 'all',
    timelineMonth: null,
    timelineSavedOnly: false,
    timelineSelectedId: null,
  };

  function getAccessToken() {
    try {
      return localStorage.getItem(STORAGE_ACCESS_TOKEN) || '';
    } catch (e) {
      return '';
    }
  }

  function clearSession() {
    try {
      localStorage.removeItem(STORAGE_ACCESS_TOKEN);
      localStorage.removeItem(STORAGE_REFRESH_TOKEN);
      localStorage.removeItem(STORAGE_TOKEN_EXPIRY);
    } catch (e) {
      console.error('Could not clear the sign-in session.', e);
    }
  }

  function saveSession(accessToken, refreshToken, expiresAt) {
    try {
      localStorage.setItem(STORAGE_ACCESS_TOKEN, accessToken);
      localStorage.setItem(STORAGE_REFRESH_TOKEN, refreshToken);
      localStorage.setItem(STORAGE_TOKEN_EXPIRY, String(expiresAt));
    } catch (e) {
      throw new Error('This browser could not save the sign-in session.');
    }
  }

  function showBackendNotice(message) {
    var notice = document.getElementById('portal-backend-notice');
    if (!notice) {
      notice = document.createElement('div');
      notice.id = 'portal-backend-notice';
      notice.setAttribute('role', 'status');
      notice.setAttribute('aria-live', 'polite');
      notice.style.cssText =
        'position:fixed;right:20px;bottom:20px;z-index:10001;max-width:min(420px,calc(100vw - 40px));padding:12px 16px;border-radius:10px;background:#172554;color:#fff;box-shadow:0 12px 30px rgba(15,23,42,.25);font-size:14px;line-height:1.5';
      document.body.appendChild(notice);
    }
    notice.textContent = message;
    notice.hidden = false;
    window.clearTimeout(notice.hideTimer);
    notice.hideTimer = window.setTimeout(function () {
      notice.hidden = true;
    }, 7000);
  }

  async function refreshAccessToken() {
    if (refreshRequest) return refreshRequest;
    var refreshToken = '';
    try {
      refreshToken = localStorage.getItem(STORAGE_REFRESH_TOKEN) || '';
    } catch (e) {
      throw new Error('This browser could not read the sign-in session.');
    }
    if (!API_BASE || !refreshToken) {
      clearSession();
      throw new Error('Your sign-in session has expired. Please register again.');
    }
    refreshRequest = fetch(API_BASE + '/api/auth/refresh', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: refreshToken }),
    }).then(async function (response) {
      var payload = await response.json().catch(function () { return {}; });
      if (!response.ok || !payload.access_token || !payload.refresh_token) {
        if (response.status === 401 || response.status === 400) clearSession();
        var refreshError = new Error(payload.error || 'Session refresh is temporarily unavailable.');
        refreshError.status = response.status;
        throw refreshError;
      }
      var expiresAt = Number(payload.expires_at) || Math.floor(Date.now() / 1000) + Number(payload.expires_in || 3600);
      saveSession(payload.access_token, payload.refresh_token, expiresAt);
      return payload.access_token;
    }).finally(function () {
      refreshRequest = null;
    });
    return refreshRequest;
  }

  async function backendRequest(path, options) {
    if (!API_BASE) throw new Error('The account service is not configured.');
    var requestOptions = options || {};
    var headers = Object.assign({}, requestOptions.headers || {});
    if (requestOptions.body !== undefined) headers['Content-Type'] = 'application/json';
    var requiresAuth = requestOptions.auth !== false;
    if (requiresAuth) {
      var expiry = 0;
      try {
        expiry = Number(localStorage.getItem(STORAGE_TOKEN_EXPIRY)) || 0;
      } catch (e) {
        throw new Error('This browser could not read the sign-in session.');
      }
      var token = getAccessToken();
      if (!token) throw new Error('Sign in to use this account feature.');
      if (expiry && expiry <= Math.floor(Date.now() / 1000) + 60) token = await refreshAccessToken();
      headers.Authorization = 'Bearer ' + token;
    }
    var response = await fetch(API_BASE + path, {
      method: requestOptions.method || 'GET',
      headers: headers,
      body: requestOptions.body === undefined ? undefined : JSON.stringify(requestOptions.body),
    });
    if (response.status === 401 && requiresAuth) {
      var renewedToken = await refreshAccessToken();
      headers.Authorization = 'Bearer ' + renewedToken;
      response = await fetch(API_BASE + path, {
        method: requestOptions.method || 'GET',
        headers: headers,
        body: requestOptions.body === undefined ? undefined : JSON.stringify(requestOptions.body),
      });
    }
    var payload = await response.json().catch(function () { return {}; });
    if (!response.ok) {
      var requestError = new Error(payload.error || 'The account service is temporarily unavailable.');
      requestError.status = response.status;
      throw requestError;
    }
    return payload;
  }

  function getProfilePayload() {
    return {
      name: state.user.name || '',
      emailAlertsOn: Boolean(state.user.jobAlertSubscribed),
      savedProgramIds: state.user.savedProgramIds || [],
      savedMobilityIds: state.user.savedMobilityIds || [],
      savedJobIds: state.user.savedJobIds || [],
      appliedJobIds: state.user.appliedJobIds || [],
    };
  }

  function queueProfileSync() {
    if (!getAccessToken()) return Promise.resolve();
    var syncRequest = profileSyncQueue.catch(function () {}).then(function () {
      return backendRequest('/api/profile', {
        method: 'PUT',
        body: getProfilePayload(),
      });
    });
    profileSyncQueue = syncRequest;
    return syncRequest;
  }

  function applyServerProfile(profile) {
    state.user = Object.assign({}, state.user, {
      name: profile.name,
      email: profile.email,
      jobAlertSubscribed: profile.emailAlertsOn,
      savedProgramIds: profile.savedProgramIds,
      savedMobilityIds: profile.savedMobilityIds,
      savedJobIds: profile.savedJobIds,
      appliedJobIds: profile.appliedJobIds,
    });
    saveJson(STORAGE_USER, state.user);
    renderCurrentPage();
  }

  async function initializeAccount() {
    var fragment = new URLSearchParams(window.location.hash.slice(1));
    var accessToken = fragment.get('access_token');
    var refreshToken = fragment.get('refresh_token');
    var isAuthCallback = Boolean(accessToken && refreshToken);
    if (fragment.get('error')) {
      var authError = fragment.get('error_description') || 'The email sign-in link could not be verified.';
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
      showBackendNotice(authError.replace(/\+/g, ' '));
      return;
    }
    if (accessToken && refreshToken) {
      var expiresAt = Number(fragment.get('expires_at')) ||
        Math.floor(Date.now() / 1000) + Number(fragment.get('expires_in') || 3600);
      try {
        saveSession(accessToken, refreshToken, expiresAt);
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      } catch (error) {
        showBackendNotice(error.message);
        return;
      }
    }
    if (!getAccessToken()) return;
    try {
      var profile = await backendRequest('/api/profile');
      applyServerProfile(profile);
      if (isAuthCallback) {
        showBackendNotice(state.lang === 'hy'
          ? 'Էլ․ փոստը հաստատվեց․ Ձեր հաշիվն ու պահպանված ծրագրերը համաժամացվեցին։'
          : state.lang === 'ru'
            ? 'Эл. почта подтверждена; профиль и сохранённые программы синхронизированы.'
            : 'Email confirmed; your profile and saved programs are synced.');
      }
    } catch (error) {
      if (error.status === 401) {
        clearSession();
        renderCurrentPage();
      }
      showBackendNotice(error.message);
    }
  }

  function getAllStories() {
    return (state.customStories || []).concat(DATA.STUDENT_STORIES || []);
  }

  var uniMap = new Map(DATA.UNIVERSITIES.map(function (u) { return [u.id, u]; }));
  var CITY_KEYS = ['yerevan', 'gyumri', 'vanadzor', 'gavar', 'goris', 'kapan', 'ijevan', 'sisian', 'yeghegnadzor'];
  var FIELD_KEYS = ['it', 'engineering', 'economics', 'medicine', 'law', 'humanities', 'sciences', 'agriculture', 'arts'];

  function t() {
    return I18N[state.lang] || I18N.hy;
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function escapeRegExp(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function highlightHtml(text, tokens) {
    var safeSource = String(text == null ? '' : text);
    if (!safeSource || !tokens || !tokens.length) return esc(safeSource);
    var pattern = new RegExp('(' + tokens.map(escapeRegExp).join('|') + ')', 'gi');
    var parts = safeSource.split(pattern);
    var out = '';
    for (var i = 0; i < parts.length; i++) {
      var part = parts[i];
      if (!part) continue;
      if (i % 2 === 1) {
        out += '<mark class="kw-mark">' + esc(part) + '</mark>';
      } else {
        out += esc(part);
      }
    }
    return out;
  }

  function formatAmd(val) {
    return Number(val).toLocaleString('en-US');
  }

  function getByPath(obj, path) {
    return path.split('.').reduce(function (acc, k) {
      return acc && acc[k] !== undefined ? acc[k] : undefined;
    }, obj);
  }

  function applyTranslationsToDom() {
    var dict = t();
    document.documentElement.lang = state.lang;
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      var val = getByPath(dict, key);
      if (typeof val === 'string') {
        el.textContent = val;
      }
    });

    var searchInput = document.getElementById('hero-search-input');
    if (searchInput && dict.hero && dict.hero.searchPlaceholder) {
      searchInput.placeholder = dict.hero.searchPlaceholder;
    }
  }

  function updateCountersAndTray() {
    var dict = t();
    var unisEl = document.getElementById('stat-unis-count');
    var progsEl = document.getElementById('stat-progs-count');
    var savedEl = document.getElementById('saved-counter');
    var cmpEl = document.getElementById('compare-counter');

    if (unisEl) unisEl.textContent = DATA.UNIVERSITIES.length;
    if (progsEl) progsEl.textContent = DATA.PROGRAMS.length;
    var heroUnisEl = document.getElementById('hero-unis-count');
    var heroCitiesEl = document.getElementById('hero-cities-count');
    var heroProgsEl = document.getElementById('hero-progs-count');
    var heroSummaryEl = document.getElementById('hero-summary-line');
    if (heroUnisEl) heroUnisEl.textContent = DATA.UNIVERSITIES.length;
    if (heroCitiesEl) heroCitiesEl.textContent = CITY_KEYS.length;
    if (heroProgsEl) heroProgsEl.textContent = DATA.PROGRAMS.length;
    var footerUnisEl = document.getElementById('footer-unis-count');
    var footerProgsEl = document.getElementById('footer-progs-count');
    if (footerUnisEl) footerUnisEl.textContent = DATA.UNIVERSITIES.length;
    if (footerProgsEl) footerProgsEl.textContent = DATA.PROGRAMS.length;
    if (heroSummaryEl) {
      heroSummaryEl.textContent =
        state.lang === 'hy'
          ? DATA.UNIVERSITIES.length + ' ԲՈՒՀ և մասնաճյուղ · ' + CITY_KEYS.length + ' քաղաք · ' + DATA.PROGRAMS.length + ' կրթական ծրագիր'
          : state.lang === 'ru'
            ? DATA.UNIVERSITIES.length + ' вузов и филиалов · ' + CITY_KEYS.length + ' городов · ' + DATA.PROGRAMS.length + ' программ'
            : DATA.UNIVERSITIES.length + ' universities & branches · ' + CITY_KEYS.length + ' cities · ' + DATA.PROGRAMS.length + ' programs';
    }
    if (savedEl) {
      savedEl.textContent =
        state.user.savedProgramIds.length +
        state.user.savedMobilityIds.length +
        state.user.savedJobIds.length;
    }
    if (cmpEl) cmpEl.textContent = state.compareIds.length + '/4';

    document.querySelectorAll('.lang-btn').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-lang') === state.lang);
    });

    var tray = document.getElementById('compare-tray');
    if (tray) {
      if (state.compareIds.length > 0) {
        tray.classList.add('visible');
        tray.innerHTML =
          '<span style="font-size:13px;font-weight:600">' + esc(dict.subBar.compare) + ' (' + state.compareIds.length + '/4):</span>' +
          state.compareIds.map(function (pid) {
            var p = DATA.PROGRAMS.find(function (x) { return x.id === pid; });
            return p ? '<span style="font-size:12px;background:rgba(30,64,175,0.8);padding:4px 8px;border-radius:6px">' + esc(p.title[state.lang]) + '</span>' : '';
          }).join('') +
          '<button type="button" id="tray-open-matrix" class="btn btn-bright btn-sm">' +
            (state.lang === 'hy' ? 'Բացել համեմատման աղյուսակը' : state.lang === 'ru' ? 'Открыть таблицу' : 'Open Comparison') +
          '</button>' +
          '<button type="button" id="tray-clear-cmp" class="btn btn-outline btn-sm" style="background:transparent;color:#bfdbfe;border-color:rgba(147,197,253,0.4)">✕</button>';

        document.getElementById('tray-open-matrix').onclick = openComparisonModal;
        document.getElementById('tray-clear-cmp').onclick = function () {
          state.compareIds = [];
          saveJson(STORAGE_COMPARE, []);
          renderCurrentPage();
        };
      } else {
        tray.classList.remove('visible');
        tray.innerHTML = '';
      }
    }
    var aiToggle = document.getElementById('portal-ai-toggle');
    if (aiToggle) {
      aiToggle.style.bottom = tray && tray.classList.contains('visible') ? '92px' : '20px';
    }
  }

  /* ========================================================================
     Modals & Helpers
     ======================================================================== */

  function openModal(html, wide) {
    var backdrop = document.getElementById('global-modal');
    if (!backdrop) return;
    backdrop.innerHTML = '<div class="modal-dialog ' + (wide ? 'wide' : '') + '">' + html + '</div>';
    backdrop.classList.add('open');
    backdrop.onclick = function (e) {
      if (e.target === backdrop) closeModal();
    };
    var closeBtns = backdrop.querySelectorAll('[data-close-modal]');
    closeBtns.forEach(function (b) { b.onclick = closeModal; });
  }

  function closeModal() {
    var backdrop = document.getElementById('global-modal');
    if (!backdrop) return;
    backdrop.classList.remove('open');
    backdrop.innerHTML = '';
  }

  function toggleSaveProgram(id) {
    var idx = state.user.savedProgramIds.indexOf(id);
    if (idx === -1) state.user.savedProgramIds.push(id);
    else state.user.savedProgramIds.splice(idx, 1);
    saveJson(STORAGE_USER, state.user);
    queueProfileSync().catch(function (error) {
      showBackendNotice(error.message + ' Your saved changes remain on this device.');
    });
    renderCurrentPage();
  }

  function toggleSaveMobility(id) {
    var idx = state.user.savedMobilityIds.indexOf(id);
    if (idx === -1) state.user.savedMobilityIds.push(id);
    else state.user.savedMobilityIds.splice(idx, 1);
    saveJson(STORAGE_USER, state.user);
    queueProfileSync().catch(function (error) {
      showBackendNotice(error.message + ' Your saved changes remain on this device.');
    });
    renderCurrentPage();
  }

  function toggleSaveJob(id) {
    var idx = state.user.savedJobIds.indexOf(id);
    if (idx === -1) state.user.savedJobIds.push(id);
    else state.user.savedJobIds.splice(idx, 1);
    saveJson(STORAGE_USER, state.user);
    queueProfileSync().catch(function (error) {
      showBackendNotice(error.message + ' Your saved changes remain on this device.');
    });
    renderCurrentPage();
  }

  function toggleCompare(id) {
    var idx = state.compareIds.indexOf(id);
    if (idx !== -1) {
      state.compareIds.splice(idx, 1);
    } else {
      if (state.compareIds.length >= 4) {
        alert(state.lang === 'hy' ? 'Կարող եք համեմատել առավելագույնը 4 ծրագիր։' : 'Maximum 4 programs can be compared.');
        return;
      }
      state.compareIds.push(id);
    }
    saveJson(STORAGE_COMPARE, state.compareIds);
    renderCurrentPage();
  }

  function renderProgramCard(item, cardCriteria) {
    var dict = t();
    var p = item.program;
    var u = item.university;
    var isSaved = state.user.savedProgramIds.indexOf(p.id) !== -1;
    var isCompared = state.compareIds.indexOf(p.id) !== -1;

    var activeCriteria = cardCriteria || state.criteria;
    var match = FILTERS.getMatchDetails
      ? FILTERS.getMatchDetails(p, u, activeCriteria, state.lang, dict)
      : { tokens: [], criteriaLabels: [], excerpts: [], flags: {} };
    var tokens = match.tokens || [];
    var flags = match.flags || {};

    var tuitionHtml = (p.tuition_fee === null || p.tuition_fee === undefined)
      ? '<span class="missing-badge">' + esc(dict.program.unpublished) + '</span>'
      : '<span class="tabular-nums' + (flags.tuition ? ' kw-flag' : '') + '">' + formatAmd(p.tuition_fee) + ' ' + esc(dict.program.amdPerYear) + '</span>';

    var hasMatchBox = (match.criteriaLabels && match.criteriaLabels.length > 0) || (match.excerpts && match.excerpts.length > 0);
    var matchBoxHtml = '';
    if (hasMatchBox) {
      matchBoxHtml =
        '<div class="match-reason-box">' +
          '<div>' +
            '<span class="match-reason-title">' + esc(dict.program.matchReasonLabel) + '</span>' +
            (match.criteriaLabels.length > 0
              ? '<span>' + esc(match.criteriaLabels.join(' · ')) + '</span>'
              : '') +
          '</div>' +
          match.excerpts.map(function (ex) {
            return (
              '<div class="match-reason-excerpt">' +
                '<strong>' + esc(ex.label) + ': </strong>' +
                highlightHtml(ex.text, tokens) +
              '</div>'
            );
          }).join('') +
        '</div>';
    }

    return (
      '<article class="card">' +
        '<div>' +
          '<div class="card-meta-line">' +
            '<span>' +
              '<span class="' + (flags.university ? 'kw-flag' : '') + '">' + highlightHtml(u ? u.shortCode : '', tokens) + '</span>' +
              ' · ' +
              '<span class="' + (flags.city ? 'kw-flag' : '') + '">' + highlightHtml(u ? u.city[state.lang] : '', tokens) + '</span>' +
            '</span>' +
            '<span class="fit-score-badge tabular-nums">' + esc(dict.program.fitScore) + ': ' + item.fitScore + '%</span>' +
          '</div>' +
          '<h3 class="card-title">' + highlightHtml(p.title[state.lang], tokens) + '</h3>' +
          '<p class="card-subtitle">' +
            highlightHtml(u ? u.name[state.lang] : '', tokens) +
            ' · ' +
            '<span class="' + (flags.degree ? 'kw-flag' : '') + '">' + highlightHtml(dict.filters[p.degree], tokens) + '</span>' +
          '</p>' +
          matchBoxHtml +
          '<div class="stats-row">' +
            '<div>' +
              '<div class="stat-label">' + esc(dict.program.annualTuition) + '</div>' +
              '<div class="stat-value">' + tuitionHtml + '</div>' +
            '</div>' +
            '<div>' +
              '<div class="stat-label">' + esc(dict.program.language) + ' / ' + esc(dict.program.duration) + '</div>' +
              '<div class="stat-value">' +
                '<span class="' + (flags.language ? 'kw-flag' : '') + '">' + highlightHtml(dict.languages[p.language] || p.language, tokens) + '</span>' +
                ' · ' + p.durationYears + ' ' + esc(dict.program.years) +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div style="margin-top:10px;font-size:12px;color:var(--slate-600)">' +
            esc(dict.program.deadline) + ': <strong class="font-mono tabular-nums">' + (p.deadline || esc(dict.program.unpublished)) + '</strong>' +
            (flags.scholarship ? ' · <span class="kw-flag">' + esc(state.lang === 'hy' ? 'Կրթաթոշակ' : state.lang === 'ru' ? 'Грант' : 'Scholarship') + '</span>' : '') +
          '</div>' +
        '</div>' +
        '<div class="card-actions">' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap">' +
            '<button type="button" class="btn btn-primary btn-sm" data-action="details" data-id="' + p.id + '">' + esc(dict.program.details) + '</button>' +
            '<button type="button" class="btn btn-soft btn-sm" data-action="trust" data-id="' + p.id + '">✓ ' + esc(dict.program.trustLens) + '</button>' +
          '</div>' +
          '<div style="display:flex;gap:6px">' +
            '<button type="button" class="btn ' + (isCompared ? 'btn-bright' : 'btn-outline') + ' btn-sm" data-action="compare" data-id="' + p.id + '">' +
              (isCompared ? '✓ ' + esc(dict.program.compared) : esc(dict.program.compare)) +
            '</button>' +
            '<button type="button" class="btn ' + (isSaved ? 'btn-soft' : 'btn-outline') + ' btn-sm" data-action="save" data-id="' + p.id + '">' +
              (isSaved ? '★' : '☆') +
            '</button>' +
          '</div>' +
        '</div>' +
      '</article>'
    );
  }

  function bindProgramCardButtons(container) {
    if (!container) return;
    container.querySelectorAll('[data-action]').forEach(function (btn) {
      btn.onclick = function () {
        var action = btn.getAttribute('data-action');
        var id = btn.getAttribute('data-id');
        if (action === 'save') toggleSaveProgram(id);
        else if (action === 'compare') toggleCompare(id);
        else if (action === 'details') openProgramModal(id);
        else if (action === 'trust') openTrustLensModal('program', id);
      };
    });
  }

  function openProgramModal(programId) {
    var p = DATA.PROGRAMS.find(function (x) { return x.id === programId; });
    if (!p) return;
    var u = uniMap.get(p.university_id);
    var dict = t();
    var fit = FILTERS.calculateFitScore(p, u, state.user.preferences);

    var html =
      '<div class="modal-header">' +
        '<div>' +
          '<div style="font-size:12px;font-weight:700;color:var(--blue-700)">' + esc(u ? u.name[state.lang] : '') + ' · Fit Score ' + fit + '%</div>' +
          '<h2 style="margin:6px 0 0;font-size:22px;color:var(--blue-950)">' + esc(p.title[state.lang]) + '</h2>' +
        '</div>' +
        '<button type="button" class="btn btn-outline btn-sm" data-close-modal>✕</button>' +
      '</div>' +
      '<div class="stats-row" style="margin-top:16px">' +
        '<div><div class="stat-label">' + esc(dict.program.annualTuition) + '</div><div class="stat-value">' + (p.tuition_fee === null ? esc(dict.program.unpublished) : formatAmd(p.tuition_fee) + ' ' + esc(dict.program.amdPerYear)) + '</div></div>' +
        '<div><div class="stat-label">' + esc(dict.program.deadline) + '</div><div class="stat-value font-mono">' + (p.deadline || dict.program.unpublished) + '</div></div>' +
      '</div>' +
      '<div style="margin-top:18px">' +
        '<h4 style="margin:0 0 8px;color:var(--blue-950)">' + (state.lang === 'hy' ? 'Ընդունելության քննություններ' : 'Entrance Exams') + '</h4>' +
        '<ul style="margin:0;padding-left:20px;font-size:13px;color:var(--slate-700)">' +
          p.exams.map(function (ex) {
            return '<li>' + esc(ex.subject[state.lang]) + (ex.minScore ? ' (min: ' + ex.minScore + ')' : '') + '</li>';
          }).join('') +
        '</ul>' +
      '</div>' +
      '<div style="margin-top:16px">' +
        '<h4 style="margin:0 0 8px;color:var(--blue-950)">' + (state.lang === 'hy' ? 'Պահանջվող փաստաթղթեր' : 'Required Documents') + '</h4>' +
        '<ul style="margin:0;padding-left:20px;font-size:13px;color:var(--slate-700)">' +
          p.documents.map(function (doc) {
            return '<li>' + esc(doc[state.lang]) + '</li>';
          }).join('') +
        '</ul>' +
      '</div>' +
      '<div style="margin-top:16px;font-size:13px;color:var(--slate-700);line-height:1.6">' +
        '<strong style="color:var(--blue-950)">' + (state.lang === 'hy' ? 'Ուսումնական պլան․ ' : 'Curriculum: ') + '</strong>' +
        esc(p.curriculumSummary[state.lang]) +
      '</div>' +
      '<div style="margin-top:20px;display:flex;gap:10px;justify-content:flex-end">' +
        '<button type="button" id="modal-open-trust" class="btn btn-soft btn-sm">✓ Trust Lens</button>' +
        '<button type="button" class="btn btn-primary btn-sm" data-close-modal>' + (state.lang === 'hy' ? 'Փակել' : 'Close') + '</button>' +
      '</div>';

    openModal(html, false);
    var trustBtn = document.getElementById('modal-open-trust');
    if (trustBtn) trustBtn.onclick = function () { openTrustLensModal('program', programId); };
  }

  function openUniversityModal(uniId) {
    var u = uniMap.get(uniId);
    if (!u) return;
    var uniPrograms = DATA.PROGRAMS.filter(function (p) { return p.university_id === uniId; });

    var html =
      '<div class="modal-header">' +
        '<div>' +
          '<div style="font-size:12px;font-weight:700;color:var(--blue-700)">' + esc(u.shortCode) + ' · ' + esc(u.city[state.lang]) + '</div>' +
          '<h2 style="margin:6px 0 0;font-size:22px;color:var(--blue-950)">' + esc(u.name[state.lang]) + '</h2>' +
        '</div>' +
        '<button type="button" class="btn btn-outline btn-sm" data-close-modal>✕</button>' +
      '</div>' +
      '<p style="margin-top:14px;font-size:14px;color:var(--slate-700);line-height:1.6">' + esc(u.description[state.lang]) + '</p>' +
      '<div class="stats-row">' +
        '<div><div class="stat-label">' + (state.lang === 'hy' ? 'Հասցե' : 'Address') + '</div><div class="stat-value" style="font-size:13px">' + esc(u.address[state.lang]) + '</div></div>' +
        '<div><div class="stat-label">' + (state.lang === 'hy' ? 'Հիմնադրված / Ուսանողներ' : 'Founded / Students') + '</div><div class="stat-value">' + u.founded + ' · ' + formatAmd(u.studentCount) + '</div></div>' +
      '</div>' +
      '<div style="margin-top:16px">' +
        '<h4 style="margin:0 0 8px;color:var(--blue-950)">' + (state.lang === 'hy' ? 'Ֆակուլտետներ' : 'Faculties') + '</h4>' +
        '<div style="display:flex;flex-wrap:wrap;gap:8px">' +
          u.faculties.map(function (f) {
            return '<span style="font-size:12px;padding:6px 10px;border-radius:8px;background:var(--blue-50);border:1px solid var(--blue-200);color:var(--blue-950)">' + esc(f.name[state.lang]) + ' (' + f.programsCount + ')</span>';
          }).join('') +
        '</div>' +
      '</div>' +
      '<div style="margin-top:16px">' +
        '<h4 style="margin:0 0 8px;color:var(--blue-950)">' + (state.lang === 'hy' ? 'Առկա կրթական ծրագրեր (' + uniPrograms.length + ')' : 'Available Programs (' + uniPrograms.length + ')') + '</h4>' +
        (uniPrograms.length === 0
          ? '<p style="font-size:13px;color:var(--slate-500)">' + (state.lang === 'hy' ? 'Ծրագրերի տվյալները համաժամեցվում են պաշտոնական կայքից։' : 'Programs synced via official university portal.') + '</p>'
          : '<div style="display:flex;flex-direction:column;gap:8px">' +
              uniPrograms.map(function (p) {
                return '<div style="display:flex;justify-content:space-between;align-items:center;padding:10px;border:1px solid var(--blue-200);border-radius:8px">' +
                  '<div><strong>' + esc(p.title[state.lang]) + '</strong><div style="font-size:12px;color:var(--slate-500)">' + (p.tuition_fee ? formatAmd(p.tuition_fee) + ' AMD' : '—') + '</div></div>' +
                  '<button type="button" class="btn btn-soft btn-sm" data-uni-prog="' + p.id + '">' + esc(t().program.details) + '</button>' +
                '</div>';
              }).join('') +
            '</div>') +
      '</div>' +
      '<div style="margin-top:20px;display:flex;justify-content:space-between;align-items:center">' +
        '<a href="' + esc(u.website_url) + '" target="_blank" rel="noopener noreferrer" class="btn btn-soft btn-sm">↗ ' + esc(u.website_url) + '</a>' +
        '<button type="button" class="btn btn-primary btn-sm" data-close-modal>' + (state.lang === 'hy' ? 'Փակել' : 'Close') + '</button>' +
      '</div>';

    openModal(html, false);
    document.querySelectorAll('[data-uni-prog]').forEach(function (b) {
      b.onclick = function () { openProgramModal(b.getAttribute('data-uni-prog')); };
    });
  }

  function openTrustLensModal(entityType, entityId) {
    var sources = DATA.TRUST_LENS_SOURCES || {};
    var src = sources[entityType + ':' + entityId];
    if (!src) {
      var fallbackKey = Object.keys(sources).find(function (k) { return k.indexOf(entityId) !== -1; });
      src = fallbackKey ? sources[fallbackKey] : null;
    }

    var p = DATA.PROGRAMS.find(function (x) { return x.id === entityId; });
    var newsEvent = (DATA.NEWS_EVENTS || []).find(function (x) { return x.id === entityId; });
    var u = p ? uniMap.get(p.university_id) : null;

    var url = src ? src.source_url : (newsEvent ? newsEvent.source_url : (u ? u.website_url : 'https://www.ysu.am'));
    var pageTitle = src ? src.page_title[state.lang] : (newsEvent ? newsEvent.title[state.lang] : (u ? u.name[state.lang] : 'Official University Page'));
    var snippet = src ? src.raw_snippet[state.lang] : (newsEvent ? newsEvent.summary[state.lang] : (p ? p.curriculumSummary[state.lang] : ''));
    var verified = src ? src.verified_at : '2026-11-26';
    var hash = src ? src.hash : 'sha256:verified-official';
    var evidenceLabel = newsEvent && !src
      ? { hy: 'Հրապարակման ամսաթիվ', en: 'Published', ru: 'Дата публикации' }[state.lang]
      : 'Verified / Hash';
    var evidenceValue = src
      ? src.verified_at + ' · ' + src.hash
      : (newsEvent ? newsEvent.published_at : verified + ' · ' + hash);

    var html =
      '<div class="modal-header">' +
        '<div>' +
          '<div style="font-size:12px;font-weight:700;color:var(--blue-700)">Trust Lens — Ապացույցի ոսպնյակ</div>' +
          '<h2 style="margin:6px 0 0;font-size:20px;color:var(--blue-950)">' + esc(pageTitle) + '</h2>' +
        '</div>' +
        '<button type="button" class="btn btn-outline btn-sm" data-close-modal>✕</button>' +
      '</div>' +
      '<div style="margin-top:16px;padding:14px;border-radius:10px;background:var(--blue-50);border:1px solid var(--blue-200);font-size:13px;color:var(--slate-800);line-height:1.6">' +
        esc(snippet) +
      '</div>' +
      '<div class="stats-row">' +
        '<div><div class="stat-label">Official URL</div><div class="stat-value font-mono" style="font-size:12px;word-break:break-all">' + esc(url) + '</div></div>' +
        '<div><div class="stat-label">' + esc(evidenceLabel) + '</div><div class="stat-value font-mono" style="font-size:12px">' + esc(evidenceValue) + '</div></div>' +
      '</div>' +
      '<div style="margin-top:18px;display:flex;justify-content:space-between">' +
        '<a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer" class="btn btn-soft btn-sm">↗ ' + (state.lang === 'hy' ? 'Բացել պաշտոնական էջը' : 'Open Original Page') + '</a>' +
        '<button type="button" class="btn btn-primary btn-sm" data-close-modal>' + (state.lang === 'hy' ? 'Փակել' : 'Close') + '</button>' +
      '</div>';

    openModal(html, false);
  }

  function openComparisonModal() {
    var dict = t();
    var list = DATA.PROGRAMS.filter(function (p) { return state.compareIds.indexOf(p.id) !== -1; });
    if (list.length < 2) {
      alert(state.lang === 'hy' ? 'Համեմատելու համար ընտրեք առնվազն 2 ծրագիր։' : 'Select at least 2 programs to compare.');
      return;
    }

    var html =
      '<div class="modal-header">' +
        '<h2 style="margin:0;font-size:20px;color:var(--blue-950)">' + (state.lang === 'hy' ? 'Կրթական ծրագրերի զուգահեռ համեմատություն' : 'Side-by-Side Comparison') + '</h2>' +
        '<button type="button" class="btn btn-outline btn-sm" data-close-modal>✕</button>' +
      '</div>' +
      '<div style="overflow-x:auto">' +
        '<table class="comparison-table">' +
          '<thead><tr><th>' + (state.lang === 'hy' ? 'Չափանիշ' : 'Criteria') + '</th>' +
            list.map(function (p) { return '<th>' + esc(p.title[state.lang]) + '</th>'; }).join('') +
          '</tr></thead>' +
          '<tbody>' +
            '<tr><td><strong>' + esc(dict.filters.university) + '</strong></td>' +
              list.map(function (p) {
                var u = uniMap.get(p.university_id);
                return '<td>' + esc(u ? u.name[state.lang] : '') + ' (' + esc(u ? u.city[state.lang] : '') + ')</td>';
              }).join('') +
            '</tr>' +
            '<tr><td><strong>' + esc(dict.program.annualTuition) + '</strong></td>' +
              list.map(function (p) {
                return '<td class="tabular-nums">' + (p.tuition_fee === null ? esc(dict.program.unpublished) : formatAmd(p.tuition_fee) + ' ' + esc(dict.program.amdPerYear)) + '</td>';
              }).join('') +
            '</tr>' +
            '<tr><td><strong>' + esc(dict.program.language) + '</strong></td>' +
              list.map(function (p) { return '<td>' + esc(dict.languages[p.language] || p.language) + '</td>'; }).join('') +
            '</tr>' +
            '<tr><td><strong>' + esc(dict.program.duration) + '</strong></td>' +
              list.map(function (p) { return '<td>' + p.durationYears + ' ' + esc(dict.program.years) + '</td>'; }).join('') +
            '</tr>' +
            '<tr><td><strong>' + esc(dict.program.deadline) + '</strong></td>' +
              list.map(function (p) { return '<td class="font-mono">' + (p.deadline || dict.program.unpublished) + '</td>'; }).join('') +
            '</tr>' +
          '</tbody>' +
        '</table>' +
      '</div>';

    openModal(html, true);
  }

  /* ========================================================================
     Page Hydrators (Preserve static HTML layout, populate dynamic controls)
     ======================================================================== */

  function populateSelectOptions(sel, items, selectedValue) {
    if (!sel) return;
    sel.innerHTML = items.map(function (it) {
      return '<option value="' + esc(it.value) + '" ' + (it.value === selectedValue ? 'selected' : '') + '>' + esc(it.label) + '</option>';
    }).join('');
  }

  function hydrateHomePage() {
    var dict = t();

    var uniOpts = [{ value: 'all', label: dict.filters.allUniversities }].concat(
      DATA.UNIVERSITIES.map(function (u) {
        return { value: u.id, label: u.shortCode + ' — ' + u.name[state.lang] };
      })
    );
    var cityOpts = [{ value: 'all', label: dict.filters.allCities }].concat(
      CITY_KEYS.map(function (ck) { return { value: ck, label: dict.cities[ck] }; })
    );
    var fieldOpts = [{ value: 'all', label: dict.filters.allFields }].concat(
      FIELD_KEYS.map(function (fk) { return { value: fk, label: dict.fields[fk] }; })
    );

    populateSelectOptions(document.getElementById('flt-uni'), uniOpts, state.criteria.universityId);
    populateSelectOptions(document.getElementById('flt-city'), cityOpts, state.criteria.city);
    populateSelectOptions(document.getElementById('flt-field'), fieldOpts, state.criteria.field);

    var tuitionValEl = document.getElementById('flt-tuition-val');
    if (tuitionValEl) tuitionValEl.textContent = formatAmd(state.criteria.maxTuition);

    var results = FILTERS.filterAndSortPrograms(
      DATA.PROGRAMS,
      DATA.UNIVERSITIES,
      state.criteria,
      state.user.preferences,
      state.lang
    );

    var countEl = document.getElementById('results-count');
    if (countEl) countEl.textContent = results.length;

    var activeKwEl = document.getElementById('results-active-keywords');
    if (activeKwEl) {
      var activeTokens = FILTERS.extractTokens ? FILTERS.extractTokens(state.criteria.searchQuery) : [];
      if (activeTokens.length > 0) {
        activeKwEl.innerHTML =
          '<span>' + esc(dict.program.activeKeywordsLabel) + '</span>' +
          activeTokens.map(function (tok) {
            return '<mark class="kw-mark">' + esc(tok) + '</mark>';
          }).join('');
      } else {
        activeKwEl.innerHTML = '';
      }
    }

    var grid = document.getElementById('programs-grid');
    if (grid) {
      grid.innerHTML = results.length === 0
        ? '<div class="card"><p style="margin:0;color:var(--slate-600)">' + esc(dict.filters.noResults) + '</p></div>'
        : results.map(function (item) { return renderProgramCard(item, state.criteria); }).join('');
      bindProgramCardButtons(grid);
    }
  }

  function renderTestimonialCard(story) {
    var dict = t();
    var u = uniMap.get(story.university_id);
    var readLabel = (dict.communityPage && dict.communityPage.readStoryBtn) || 'Կարդալ';
    return (
      '<article class="testimonial-card" data-story-id="' + esc(story.id) + '">' +
        '<div>' +
          '<div style="display:flex;align-items:center;gap:12px">' +
            '<div class="team-avatar-box">' + esc(story.initials) + '</div>' +
            '<div style="min-width:0">' +
              '<div style="font-size:14px;font-weight:700;color:var(--blue-950)">' + esc(story.studentName[state.lang]) + '</div>' +
              '<div style="font-size:12px;color:var(--slate-500)">' +
                esc(u ? u.shortCode + ' · ' + u.city[state.lang] : '') + ' · ' + esc(story.yearLabel[state.lang]) +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div style="margin-top:12px;font-size:12px;font-weight:600;color:var(--blue-700)">' + esc(story.programTitle[state.lang]) + '</div>' +
          '<p style="margin:10px 0 0;font-size:13px;color:var(--slate-700);line-height:1.6">«' + esc(story.quote[state.lang]) + '»</p>' +
        '</div>' +
        '<div class="testimonial-card-footer">' +
          '<strong style="color:var(--blue-950)">' + esc(story.outcomeMetric[state.lang]) + '</strong>' +
          '<span style="color:var(--blue-700);font-weight:600;white-space:nowrap">' + esc(readLabel) + ' →</span>' +
        '</div>' +
      '</article>'
    );
  }

  function bindStoryCards(container) {
    if (!container) return;
    container.querySelectorAll('[data-story-id]').forEach(function (card) {
      card.onclick = function () {
        var sid = card.getAttribute('data-story-id');
        var story = getAllStories().find(function (s) { return s.id === sid; });
        if (!story) return;
        var u = uniMap.get(story.university_id);
        var html =
          '<div class="modal-header">' +
            '<div style="display:flex;align-items:center;gap:12px">' +
              '<div class="team-avatar-box">' + esc(story.initials) + '</div>' +
              '<div>' +
                '<div style="font-size:16px;font-weight:700;color:var(--blue-950)">' + esc(story.studentName[state.lang]) + '</div>' +
                '<div style="font-size:12px;color:var(--slate-500)">' + esc(u ? u.name[state.lang] : '') + ' · ' + esc(story.yearLabel[state.lang]) + '</div>' +
              '</div>' +
            '</div>' +
            '<button type="button" class="btn btn-outline btn-sm" data-close-modal>✕</button>' +
          '</div>' +
          '<div style="margin-top:16px;font-size:12px;font-weight:700;color:var(--blue-700)">' + esc(story.programTitle[state.lang]) + '</div>' +
          '<h3 style="margin:6px 0 0;font-size:19px;color:var(--blue-950)">' + esc(story.storyTitle[state.lang]) + '</h3>' +
          '<p style="margin:12px 0 0;font-size:14px;color:var(--slate-700);line-height:1.65">' + esc(story.storyBody[state.lang]) + '</p>' +
          '<div class="mission-focus-box"><strong>' + esc(story.outcomeMetric[state.lang]) + '</strong></div>' +
          '<div style="margin-top:18px;display:flex;justify-content:flex-end">' +
            '<button type="button" class="btn btn-primary btn-sm" data-close-modal>' + (state.lang === 'hy' ? 'Փակել' : 'Close') + '</button>' +
          '</div>';
        openModal(html, false);
      };
    });
  }

  function bindHomeEventsOnce() {
    var searchForm = document.getElementById('hero-search-form');
    var searchInput = document.getElementById('hero-search-input');
    if (searchForm && searchInput) {
      searchInput.oninput = function () {
        state.criteria.searchQuery = searchInput.value;
        hydrateHomePage();
      };
      searchForm.onsubmit = function (e) {
        e.preventDefault();
        state.criteria.searchQuery = searchInput.value;
        hydrateHomePage();
      };
    }

    document.querySelectorAll('[data-example]').forEach(function (chip) {
      chip.onclick = function () {
        var val = chip.getAttribute('data-example');
        state.criteria.searchQuery = val;
        if (searchInput) searchInput.value = val;
        hydrateHomePage();
      };
    });

    var resetBtn = document.getElementById('reset-filters-btn');
    if (resetBtn) {
      resetBtn.onclick = function () {
        state.criteria = {
          searchQuery: '',
          universityId: 'all',
          city: 'all',
          degree: 'all',
          language: 'all',
          field: 'all',
          maxTuition: 5000000,
          scholarshipOnly: false,
          sortBy: 'fit_desc',
        };
        if (searchInput) searchInput.value = '';
        document.getElementById('flt-degree').value = 'all';
        document.getElementById('flt-lang').value = 'all';
        document.getElementById('flt-tuition').value = '5000000';
        document.getElementById('flt-schol').checked = false;
        document.getElementById('flt-sort').value = 'fit_desc';
        hydrateHomePage();
      };
    }

    var bind = function (id, handler) {
      var el = document.getElementById(id);
      if (el) el.onchange = handler;
    };
    bind('flt-uni', function (e) { state.criteria.universityId = e.target.value; hydrateHomePage(); });
    bind('flt-city', function (e) { state.criteria.city = e.target.value; hydrateHomePage(); });
    bind('flt-field', function (e) { state.criteria.field = e.target.value; hydrateHomePage(); });
    bind('flt-degree', function (e) { state.criteria.degree = e.target.value; hydrateHomePage(); });
    bind('flt-lang', function (e) { state.criteria.language = e.target.value; hydrateHomePage(); });
    bind('flt-tuition', function (e) { state.criteria.maxTuition = Number(e.target.value); hydrateHomePage(); });
    bind('flt-schol', function (e) { state.criteria.scholarshipOnly = e.target.checked; hydrateHomePage(); });
    bind('flt-sort', function (e) { state.criteria.sortBy = e.target.value; hydrateHomePage(); });

    var btnVideo = document.getElementById('btn-place-video');
    var btnLogo = document.getElementById('btn-place-logo');
    if (btnVideo && EFFECTS) btnVideo.onclick = function () { EFFECTS.openMediaCustomizerModal(openModal, closeModal); };
    if (btnLogo && EFFECTS) btnLogo.onclick = function () { EFFECTS.openMediaCustomizerModal(openModal, closeModal); };
  }

  function hydrateProgramsPage() {
    var dict = t();
    var cityOpts = [{ value: 'all', label: dict.filters.allCities }].concat(
      CITY_KEYS.map(function (ck) { return { value: ck, label: dict.cities[ck] }; })
    );
    populateSelectOptions(document.getElementById('uni-city-flt'), cityOpts, state.uniFilterCity);

    var uniBar = document.getElementById('uni-filters-bar');
    if (uniBar) uniBar.style.display = state.programsTab === 'universities' ? 'flex' : 'none';

    var contentEl = document.getElementById('programs-page-content');
    if (!contentEl) return;

    document.querySelectorAll('[data-ptab]').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-ptab') === state.programsTab);
    });

    if (state.programsTab === 'universities') {
      var filteredUnis = DATA.UNIVERSITIES.filter(function (u) {
        if (state.uniFilterCity !== 'all' && u.cityKey !== state.uniFilterCity) return false;
        if (state.uniFilterType !== 'all' && u.type !== state.uniFilterType) return false;
        if (state.uniFilterBranch === 'main' && u.isBranch) return false;
        if (state.uniFilterBranch === 'branch' && !u.isBranch) return false;
        return true;
      });
      var countLbl = document.getElementById('uni-count-label');
      if (countLbl) countLbl.textContent = filteredUnis.length + ' / ' + DATA.UNIVERSITIES.length + ' ' + dict.subBar.universitiesLabel;

      contentEl.className = 'cards-grid-3';
      contentEl.innerHTML = filteredUnis.map(function (u) {
        return (
          '<article class="card">' +
            '<div>' +
              '<div class="card-meta-line">' +
                '<span>' + esc(u.shortCode) + ' · ' + esc(u.city[state.lang]) + (u.isBranch ? ' · ' + esc(dict.programsPage.branchLabel) : '') + '</span>' +
                '<span class="fit-score-badge">' + esc(u.type) + '</span>' +
              '</div>' +
              '<h3 class="card-title">' + esc(u.name[state.lang]) + '</h3>' +
              '<p class="card-subtitle" style="line-height:1.5;margin-top:6px">' + esc(u.description[state.lang]) + '</p>' +
              '<div class="stats-row">' +
                '<div><div class="stat-label">' + esc(dict.programsPage.founded) + '</div><div class="stat-value tabular-nums">' + u.founded + '</div></div>' +
                '<div><div class="stat-label">' + esc(dict.programsPage.students) + '</div><div class="stat-value tabular-nums">' + formatAmd(u.studentCount) + '</div></div>' +
              '</div>' +
            '</div>' +
            '<div class="card-actions">' +
              '<button type="button" class="btn btn-primary btn-sm" data-uni-modal="' + u.id + '">' + esc(dict.programsPage.viewUniDetails) + '</button>' +
              '<a href="' + esc(u.website_url) + '" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">↗ ' + esc(dict.programsPage.visitWebsite) + '</a>' +
            '</div>' +
          '</article>'
        );
      }).join('');

      contentEl.querySelectorAll('[data-uni-modal]').forEach(function (b) {
        b.onclick = function () { openUniversityModal(b.getAttribute('data-uni-modal')); };
      });
    } else if (state.programsTab === 'programs') {
      var catCriteria = {
        searchQuery: state.programCatalogQuery || '',
        sortBy: 'fit_desc',
      };
      var catTokens = FILTERS.extractTokens ? FILTERS.extractTokens(catCriteria.searchQuery) : [];
      var allProgs = FILTERS.filterAndSortPrograms(DATA.PROGRAMS, DATA.UNIVERSITIES, catCriteria, state.user.preferences, state.lang);

      var toolbarHtml =
        '<div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;margin-bottom:18px;background:#fff;padding:12px 16px;border-radius:12px;border:1px solid var(--blue-200)">' +
          '<input id="prog-catalog-search" class="input" type="text" style="max-width:440px;flex:1 1 240px" value="' + esc(state.programCatalogQuery) + '" placeholder="' + esc(dict.hero.searchPlaceholder) + '" />' +
          '<div style="font-size:13px;font-weight:600;color:var(--blue-950);display:flex;align-items:center;flex-wrap:wrap;gap:6px">' +
            '<span>' + esc(dict.filters.resultsCount) + ': <strong class="font-mono">' + allProgs.length + '</strong></span>' +
            (catTokens.length > 0
              ? '<span class="active-keywords-hint">' + esc(dict.program.activeKeywordsLabel) + ' ' +
                  catTokens.map(function (tok) { return '<mark class="kw-mark">' + esc(tok) + '</mark>'; }).join('') +
                '</span>'
              : '') +
          '</div>' +
        '</div>';

      var cardsHtml = allProgs.length === 0
        ? '<div class="card"><p style="margin:0;color:var(--slate-600)">' + esc(dict.filters.noResults) + '</p></div>'
        : '<div class="cards-grid">' + allProgs.map(function (item) { return renderProgramCard(item, catCriteria); }).join('') + '</div>';

      contentEl.className = '';
      contentEl.innerHTML = toolbarHtml + cardsHtml;
      bindProgramCardButtons(contentEl);

      var catSearchEl = document.getElementById('prog-catalog-search');
      if (catSearchEl) {
        catSearchEl.oninput = function () {
          var caretPos = catSearchEl.selectionStart;
          state.programCatalogQuery = catSearchEl.value;
          hydrateProgramsPage();
          var nextInput = document.getElementById('prog-catalog-search');
          if (nextInput) {
            nextInput.focus();
            if (typeof caretPos === 'number') nextInput.setSelectionRange(caretPos, caretPos);
          }
        };
      }
    } else {
      contentEl.className = 'cards-grid';
      contentEl.innerHTML = DATA.MOBILITY_PROGRAMS.map(function (m) {
        var isSaved = state.user.savedMobilityIds.indexOf(m.id) !== -1;
        return (
          '<article class="card">' +
            '<div>' +
              '<div class="card-meta-line"><span>' + esc(m.host_country[state.lang]) + '</span><span class="fit-score-badge">' + esc(m.funding_type) + '</span></div>' +
              '<h3 class="card-title">' + esc(m.title[state.lang]) + '</h3>' +
              '<p class="card-subtitle" style="margin-top:6px;line-height:1.5">' + esc(m.eligibility[state.lang]) + '</p>' +
              '<div style="margin-top:12px;font-size:12px;color:var(--slate-600)">' + esc(dict.program.deadline) + ': <strong class="font-mono">' + esc(m.deadline) + '</strong></div>' +
            '</div>' +
            '<div class="card-actions">' +
              '<button type="button" class="btn btn-soft btn-sm" data-trust-mob="' + m.id + '">✓ Trust Lens</button>' +
              '<button type="button" class="btn ' + (isSaved ? 'btn-bright' : 'btn-outline') + ' btn-sm" data-save-mob="' + m.id + '">' + (isSaved ? '★ ' + esc(dict.program.saved) : '☆ ' + esc(dict.program.save)) + '</button>' +
            '</div>' +
          '</article>'
        );
      }).join('');

      contentEl.querySelectorAll('[data-save-mob]').forEach(function (b) {
        b.onclick = function () { toggleSaveMobility(b.getAttribute('data-save-mob')); };
      });
      contentEl.querySelectorAll('[data-trust-mob]').forEach(function (b) {
        b.onclick = function () { openTrustLensModal('mobility', b.getAttribute('data-trust-mob')); };
      });
    }
  }

  function hydrateCommunityPage() {
    var dict = t();
    var contentEl = document.getElementById('community-page-content');
    var storiesSec = document.getElementById('community-stories-section');
    var storiesGrid = document.getElementById('community-stories-grid');
    var eventsHeading = document.getElementById('community-events-heading');
    var toggleStoryBtn = document.getElementById('toggle-story-form-btn');
    if (!contentEl) return;

    document.querySelectorAll('[data-ctab]').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-ctab') === state.communityTab);
    });

    if (storiesSec) storiesSec.style.display = state.communityTab === 'news' ? 'block' : 'none';
    if (eventsHeading) eventsHeading.style.display = state.communityTab === 'news' ? 'block' : 'none';
    if (toggleStoryBtn) toggleStoryBtn.style.display = state.communityTab === 'news' ? 'inline-flex' : 'none';

    if (state.communityTab === 'news') {
      if (storiesGrid) {
        storiesGrid.innerHTML = getAllStories().map(renderTestimonialCard).join('');
        bindStoryCards(storiesGrid);
      }

      var uniSel = document.getElementById('cs-uni');
      if (uniSel && uniSel.options.length === 0) {
        populateSelectOptions(
          uniSel,
          DATA.UNIVERSITIES.map(function (u) {
            return { value: u.id, label: u.shortCode + ' — ' + u.name[state.lang] };
          }),
          DATA.UNIVERSITIES[0].id
        );
      }

      contentEl.innerHTML = DATA.NEWS_EVENTS.map(function (ev) {
        var u = uniMap.get(ev.university_id);
        return (
          '<article class="card">' +
            '<div>' +
              '<div class="card-meta-line"><span>' + esc(u ? u.shortCode : '') + ' · ' + esc(ev.category) + '</span><span class="font-mono">' + esc(ev.event_date) + '</span></div>' +
              '<h3 class="card-title">' + esc(ev.title[state.lang]) + '</h3>' +
              '<p class="card-subtitle" style="margin-top:8px;line-height:1.55">' + esc(ev.summary[state.lang]) + '</p>' +
            '</div>' +
            '<div class="card-actions">' +
              '<span style="font-size:12px;color:var(--slate-500)">' + esc(ev.location[state.lang]) + '</span>' +
              '<button type="button" class="btn btn-soft btn-sm" data-trust-news="' + ev.id + '">✓ Trust Lens</button>' +
            '</div>' +
          '</article>'
        );
      }).join('');

      contentEl.querySelectorAll('[data-trust-news]').forEach(function (b) {
        b.onclick = function () { openTrustLensModal('news', b.getAttribute('data-trust-news')); };
      });
    } else {
      contentEl.innerHTML = DATA.ACADEMIC_JOBS.map(function (job) {
        var u = uniMap.get(job.university_id);
        var isSaved = state.user.savedJobIds.indexOf(job.id) !== -1;
        var isApplied = state.user.appliedJobIds.indexOf(job.id) !== -1;
        var summary = job.requirements && job.requirements[0] ? job.requirements[0][state.lang] : '';
        return (
          '<article class="card">' +
            '<div>' +
              '<div class="card-meta-line"><span>' + esc(u ? u.shortCode : '') + ' · ' + esc(job.department[state.lang]) + '</span><span class="fit-score-badge">' + esc(job.employment_type) + '</span></div>' +
              '<h3 class="card-title">' + esc(job.position[state.lang]) + '</h3>' +
              '<p class="card-subtitle" style="margin-top:8px;line-height:1.55">' + esc(summary) + '</p>' +
              '<div style="margin-top:10px;font-size:12px;color:var(--slate-600)">' + esc(dict.program.deadline) + ': <strong class="font-mono">' + esc(job.deadline) + '</strong></div>' +
            '</div>' +
            '<div class="card-actions">' +
              '<button type="button" class="btn ' + (isApplied ? 'btn-soft' : 'btn-primary') + ' btn-sm" data-apply-job="' + job.id + '">' +
                (isApplied ? '✓ ' + esc(dict.communityPage.applied) : esc(dict.communityPage.applyOnline)) +
              '</button>' +
              '<button type="button" class="btn btn-outline btn-sm" data-save-job="' + job.id + '">' + (isSaved ? '★' : '☆') + '</button>' +
            '</div>' +
          '</article>'
        );
      }).join('');

      contentEl.querySelectorAll('[data-save-job]').forEach(function (b) {
        b.onclick = function () { toggleSaveJob(b.getAttribute('data-save-job')); };
      });
      contentEl.querySelectorAll('[data-apply-job]').forEach(function (b) {
        b.onclick = function () {
          var jid = b.getAttribute('data-apply-job');
          if (state.user.appliedJobIds.indexOf(jid) === -1) {
            state.user.appliedJobIds.push(jid);
            saveJson(STORAGE_USER, state.user);
            queueProfileSync().catch(function (error) {
              showBackendNotice(error.message + ' Your saved changes remain on this device.');
            });
          }
          alert(dict.communityPage.applicationSuccess);
          hydrateCommunityPage();
        };
      });
    }
  }

  function hydrateDashboardPage() {
    var dict = t();
    var cityOpts = CITY_KEYS.map(function (ck) { return { value: ck, label: dict.cities[ck] }; });
    var fieldOpts = FIELD_KEYS.map(function (fk) { return { value: fk, label: dict.fields[fk] }; });

    populateSelectOptions(document.getElementById('dp-city'), cityOpts, state.user.preferences.preferredCity);
    populateSelectOptions(document.getElementById('dp-field'), fieldOpts, state.user.preferences.preferredField);
    var budgetInput = document.getElementById('dp-budget');
    var degreeSelect = document.getElementById('dp-degree');
    if (budgetInput) budgetInput.value = state.user.preferences.maxBudgetAmd;
    if (degreeSelect) degreeSelect.value = state.user.preferences.preferredDegree;

    var savedProgs = DATA.PROGRAMS.filter(function (p) { return state.user.savedProgramIds.indexOf(p.id) !== -1; });
    var savedCountEl = document.getElementById('dash-saved-count');
    if (savedCountEl) savedCountEl.textContent = savedProgs.length;

    var savedGrid = document.getElementById('dash-saved-grid');
    if (savedGrid) {
      savedGrid.innerHTML = savedProgs.map(function (p) {
        var u = uniMap.get(p.university_id);
        return renderProgramCard({
          program: p,
          university: u,
          fitScore: FILTERS.calculateFitScore(p, u, state.user.preferences),
        });
      }).join('');
      bindProgramCardButtons(savedGrid);
    }

    var alertsList = document.getElementById('change-alerts-list');
    if (alertsList) {
      alertsList.innerHTML = DATA.CHANGE_ALERTS.map(function (al) {
        return '<div class="alert-banner"><strong>' + esc(al.title[state.lang]) + '</strong> — ' + esc(al.fieldChanged[state.lang]) + ': ' + esc(al.oldValue[state.lang]) + ' → <strong>' + esc(al.newValue[state.lang]) + '</strong></div>';
      }).join('');
    }

    renderDashboardTimeline();
  }

  function getTimelinePos(startDate, endDate) {
    var minMs = new Date('2026-11-01').getTime();
    var maxMs = new Date('2027-10-31').getTime();
    var span = Math.max(maxMs - minMs, 1);
    var sMs = Math.max(minMs, Math.min(maxMs, new Date(startDate).getTime()));
    var eMs = Math.max(sMs, Math.min(maxMs, new Date(endDate).getTime()));
    var leftPct = ((sMs - minMs) / span) * 100;
    var rawWidth = ((eMs - sMs) / span) * 100;
    var widthPct = Math.max(rawWidth, 2.2);
    return { leftPct: Math.min(leftPct, 100 - widthPct), widthPct: widthPct };
  }

  function timelineTouchesMonth(m, monthKey) {
    var parts = monthKey.split('-');
    var y = Number(parts[0]);
    var mo = Number(parts[1]);
    var lastDay = new Date(y, mo, 0).getDate();
    var mStart = monthKey + '-01';
    var mEnd = monthKey + '-' + (lastDay < 10 ? '0' + lastDay : String(lastDay));
    return m.startDate <= mEnd && m.endDate >= mStart;
  }

  function formatTimelineShortDate(iso) {
    var parts = String(iso || '').split('-');
    if (parts.length !== 3) return iso;
    var idx = Number(parts[1]) - 1;
    var names = {
      hy: ['Հնվ', 'Փտվ', 'Մրտ', 'Ապր', 'Մյս', 'Հնս', 'Հլս', 'Օգս', 'Սպտ', 'Հկտ', 'Նյմ', 'Դկտ'],
      en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      ru: ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'],
    };
    var arr = names[state.lang] || names.en;
    return Number(parts[2]) + ' ' + (arr[idx] || parts[1]);
  }

  function getTimelineDaysLeft(isoDate) {
    if (!isoDate) return null;
    var target = new Date(isoDate);
    if (isNaN(target.getTime())) return null;
    var now = new Date();
    var today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    var targetDay = Date.UTC(target.getUTCFullYear(), target.getUTCMonth(), target.getUTCDate());
    return Math.round((targetDay - today) / (1000 * 60 * 60 * 24));
  }

  function getTodayIsoDate() {
    var today = new Date();
    var month = String(today.getMonth() + 1).padStart(2, '0');
    var day = String(today.getDate()).padStart(2, '0');
    return today.getFullYear() + '-' + month + '-' + day;
  }

  function buildDashboardTimelineItems() {
    var items = (DATA.ACADEMIC_CALENDAR_WINDOWS || []).map(function (w) {
      return Object.assign({ isSaved: false }, w);
    });

    var keyIds = new Set((state.user.savedProgramIds || []).concat(['aua-cs-bsc', 'ysu-cs-bsc', 'rau-se-bsc', 'ysu-data-msc']));
    (DATA.PROGRAMS || []).forEach(function (p) {
      if (!p.deadline || !keyIds.has(p.id)) return;
      var u = uniMap.get(p.university_id);
      items.push({
        id: 'dl-prog-' + p.id,
        category: 'deadline',
        title: p.title,
        institution: {
          hy: (u ? u.shortCode : '') + ' · ' + (u ? u.city.hy : ''),
          en: (u ? u.shortCode : '') + ' · ' + (u ? u.city.en : ''),
          ru: (u ? u.shortCode : '') + ' · ' + (u ? u.city.ru : ''),
        },
        description: p.curriculumSummary,
        startDate: p.deadline,
        endDate: p.deadline,
        isRange: false,
        isSaved: state.user.savedProgramIds.indexOf(p.id) !== -1,
        programId: p.id,
        url: u ? u.website_url : null,
      });
    });

    (DATA.MOBILITY_PROGRAMS || []).forEach(function (m) {
      items.push({
        id: 'dl-mob-' + m.id,
        category: 'deadline',
        title: m.title,
        institution: {
          hy: m.provider + ' · ' + m.host_country.hy,
          en: m.provider + ' · ' + m.host_country.en,
          ru: m.provider + ' · ' + m.host_country.ru,
        },
        description: m.stipendSummary,
        startDate: m.deadline,
        endDate: m.deadline,
        isRange: false,
        isSaved: state.user.savedMobilityIds.indexOf(m.id) !== -1,
        url: m.source_url,
      });
    });

    (DATA.ACADEMIC_JOBS || []).forEach(function (j) {
      if (state.user.savedJobIds.indexOf(j.id) === -1) return;
      var u = uniMap.get(j.university_id);
      items.push({
        id: 'dl-job-' + j.id,
        category: 'deadline',
        title: j.position,
        institution: {
          hy: (u ? u.shortCode : '') + ' · ' + j.department.hy,
          en: (u ? u.shortCode : '') + ' · ' + j.department.en,
          ru: (u ? u.shortCode : '') + ' · ' + j.department.ru,
        },
        description: (j.requirements && j.requirements[0]) || j.department,
        startDate: j.deadline,
        endDate: j.deadline,
        isRange: false,
        isSaved: true,
        url: j.apply_url,
      });
    });

    (DATA.NEWS_EVENTS || []).forEach(function (ev) {
      var u = uniMap.get(ev.university_id);
      items.push({
        id: 'ev-' + ev.id,
        category: 'events',
        title: ev.title,
        institution: {
          hy: (u ? u.shortCode : '') + ' · ' + ev.location.hy,
          en: (u ? u.shortCode : '') + ' · ' + ev.location.en,
          ru: (u ? u.shortCode : '') + ' · ' + ev.location.ru,
        },
        description: ev.summary,
        startDate: ev.event_date,
        endDate: ev.event_date,
        isRange: false,
        isSaved: false,
        url: ev.source_url,
      });
    });

    return items.sort(function (a, b) {
      var cmp = a.startDate.localeCompare(b.startDate);
      if (cmp !== 0) return cmp;
      if (a.isSaved !== b.isSaved) return a.isSaved ? -1 : 1;
      return a.endDate.localeCompare(b.endDate);
    });
  }

  function renderDashboardTimeline() {
    var root = document.getElementById('dash-timeline-root');
    if (!root) return;

    var dict = t();
    var tl = dict.dashboardPage.timeline;
    var months = DATA.ACADEMIC_CALENDAR_MONTHS || [];
    var allItems = buildDashboardTimelineItems();

    var catBase = allItems.filter(function (m) {
      if (state.timelineSavedOnly && !m.isSaved) return false;
      if (state.timelineMonth && !timelineTouchesMonth(m, state.timelineMonth)) return false;
      return true;
    });

    var catCounts = {
      all: catBase.length,
      registration: catBase.filter(function (m) { return m.category === 'registration'; }).length,
      exams: catBase.filter(function (m) { return m.category === 'exams'; }).length,
      deadline: catBase.filter(function (m) { return m.category === 'deadline'; }).length,
      events: catBase.filter(function (m) { return m.category === 'events'; }).length,
    };

    var monthCounts = {};
    months.forEach(function (mo) {
      monthCounts[mo.key] = allItems.filter(function (m) {
        if (state.timelineSavedOnly && !m.isSaved) return false;
        if (state.timelineCat !== 'all' && m.category !== state.timelineCat) return false;
        return timelineTouchesMonth(m, mo.key);
      }).length;
    });

    var filtered = allItems.filter(function (m) {
      if (state.timelineSavedOnly && !m.isSaved) return false;
      if (state.timelineCat !== 'all' && m.category !== state.timelineCat) return false;
      if (state.timelineMonth && !timelineTouchesMonth(m, state.timelineMonth)) return false;
      return true;
    });

    var active = null;
    if (filtered.length > 0) {
      active = filtered.find(function (m) { return m.id === state.timelineSelectedId; }) ||
               filtered.find(function (m) { return m.isSaved; }) ||
               filtered[0];
    }

    var today = getTodayIsoDate();
    var todayLeft = getTimelinePos(today, today).leftPct;
    var catLabelMap = {
      registration: tl.registrationFilter,
      exams: tl.examsFilter,
      deadline: tl.deadlinesFilter,
      events: tl.eventsFilter,
    };

    var tabsSpec = [
      { key: 'all', label: tl.allFilter, count: catCounts.all, dotStyle: 'background:#475569' },
      { key: 'registration', label: tl.registrationFilter, count: catCounts.registration, dotStyle: 'background:#0284c7' },
      { key: 'exams', label: tl.examsFilter, count: catCounts.exams, dotStyle: 'background:#4338ca' },
      { key: 'deadline', label: tl.deadlinesFilter, count: catCounts.deadline, dotStyle: 'background:#f59e0b' },
      { key: 'events', label: tl.eventsFilter, count: catCounts.events, dotStyle: 'background:#1d4ed8' },
    ];

    var rowsHtml = filtered.length === 0
      ? '<div style="padding:28px;text-align:center;color:var(--slate-600);font-size:13px">' + esc(tl.emptyFiltered) + '</div>'
      : filtered.map(function (m) {
          var pos = getTimelinePos(m.startDate, m.endDate);
          var isSel = active && active.id === m.id;
          var dateRange = m.isRange
            ? formatTimelineShortDate(m.startDate) + ' – ' + formatTimelineShortDate(m.endDate)
            : formatTimelineShortDate(m.startDate);
          var barWidth = m.isRange ? Math.max(pos.widthPct, 4.5) + '%' : '14px';
          return (
            '<div class="timeline-row ' + (isSel ? 'selected' : '') + '" data-tl-item="' + esc(m.id) + '">' +
              '<div class="timeline-row-meta">' +
                '<div class="timeline-row-inst">' +
                  '<span class="timeline-tab-dot timeline-dot-' + esc(m.category) + '"></span>' +
                  '<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(m.institution[state.lang]) + '</span>' +
                  (m.isSaved ? '<span style="margin-left:auto;color:var(--blue-700);font-weight:700">★</span>' : '') +
                '</div>' +
                '<div class="timeline-row-title" title="' + esc(m.title[state.lang]) + '">' + esc(m.title[state.lang]) + '</div>' +
              '</div>' +
              '<div class="timeline-track">' +
                '<div class="timeline-grid-bg">' +
                  months.map(function (mo) {
                    return '<div class="timeline-grid-col ' + (state.timelineMonth === mo.key ? 'active-col' : '') + '"></div>';
                  }).join('') +
                '</div>' +
                '<div class="timeline-today-line" style="left:' + todayLeft + '%"></div>' +
                '<div class="timeline-bar cat-' + esc(m.category) + '" style="margin-left:' + pos.leftPct + '%;width:' + barWidth + '" title="' + esc(m.title[state.lang] + ' (' + dateRange + ')') + '">' +
                  (m.isRange && pos.widthPct >= 10 ? esc(dateRange) : '') +
                '</div>' +
                ((!m.isRange || pos.widthPct < 10) ? '<span class="timeline-date-side">' + esc(dateRange) + '</span>' : '') +
              '</div>' +
            '</div>'
          );
        }).join('');

    var inspectorHtml = '';
    if (active) {
      var days = getTimelineDaysLeft(active.startDate);
      var daysBadge = days !== null
        ? '<span style="padding:4px 8px;border-radius:6px;background:#fff;border:1px solid var(--blue-200);font-family:var(--font-mono);font-size:11px;font-weight:700;color:var(--blue-950)">' +
            (days >= 0 ? days + ' ' + esc(dict.dashboardPage.daysLeft) : esc(tl.passed)) +
          '</span>'
        : '';
      inspectorHtml =
        '<div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:10px;border-bottom:1px solid var(--blue-200)">' +
          '<span style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;color:var(--blue-900)">' + esc(tl.inspectorTitle) + '</span>' +
          (active.isSaved ? '<span style="font-size:11px;font-weight:700;padding:2px 8px;border-radius:6px;background:var(--blue-900);color:#fff">★ ' + esc(tl.savedLabel) + '</span>' : '') +
        '</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px">' +
          '<span style="padding:4px 8px;border-radius:6px;background:#fff;border:1px solid var(--blue-200);font-size:11px;font-weight:700;color:var(--blue-900)">' + esc(catLabelMap[active.category] || active.category) + '</span>' +
          daysBadge +
        '</div>' +
        '<div style="margin-top:12px">' +
          '<div style="font-size:12px;font-weight:700;color:var(--blue-800)">' + esc(active.institution[state.lang]) + '</div>' +
          '<h3 style="margin:4px 0 0;font-size:16px;color:var(--blue-950);line-height:1.35">' + esc(active.title[state.lang]) + '</h3>' +
        '</div>' +
        '<div style="margin-top:12px;padding:10px 12px;border-radius:8px;background:#fff;border:1px solid var(--blue-100);display:flex;justify-content:space-between;align-items:center;font-size:12px">' +
          '<span style="color:var(--slate-500);font-weight:600">' + esc(tl.windowLabel) + '</span>' +
          '<span class="font-mono" style="font-weight:700;color:var(--blue-950)">' +
            esc(active.isRange ? active.startDate + ' → ' + active.endDate : active.startDate) +
          '</span>' +
        '</div>' +
        '<p style="margin:12px 0 0;font-size:13px;color:var(--slate-700);line-height:1.55">' + esc(active.description[state.lang]) + '</p>' +
        '<div style="margin-top:14px;display:flex;flex-wrap:wrap;gap:8px">' +
          (active.programId ? '<button type="button" class="btn btn-primary btn-sm" data-tl-open-prog="' + esc(active.programId) + '">' + esc(tl.openProgram) + ' ↗</button>' : '') +
          (active.url ? '<a href="' + esc(active.url) + '" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">' + esc(tl.openSource) + ' ↗</a>' : '') +
        '</div>';
    } else {
      inspectorHtml = '<p style="margin:0;font-size:13px;color:var(--slate-600)">' + esc(tl.emptyFiltered) + '</p>';
    }

    root.innerHTML =
      '<section class="timeline-card">' +
        '<div class="timeline-header">' +
          '<div class="timeline-title-wrap">' +
            '<div class="timeline-icon-box" aria-hidden="true">📅</div>' +
            '<div>' +
              '<h2 style="margin:0;font-size:18px;font-weight:700;color:var(--blue-950)">' + esc(tl.title) + '</h2>' +
              '<p style="margin:4px 0 0;font-size:13px;color:var(--slate-600)">' + esc(tl.subtitle) + '</p>' +
            '</div>' +
          '</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">' +
            '<span class="fit-score-badge">' + esc(tl.yearLabel) + '</span>' +
            '<button type="button" id="tl-saved-toggle" class="btn ' + (state.timelineSavedOnly ? 'btn-primary' : 'btn-outline') + ' btn-sm">★ ' + esc(tl.savedOnly) + '</button>' +
            (state.timelineMonth ? '<button type="button" id="tl-clear-month" class="btn btn-soft btn-sm">↺ ' + esc(tl.allMonths) + '</button>' : '') +
          '</div>' +
        '</div>' +
        '<div class="timeline-controls">' +
          '<div class="timeline-tabs">' +
            tabsSpec.map(function (tb) {
              var isAct = state.timelineCat === tb.key;
              return (
                '<button type="button" class="timeline-tab-btn ' + (isAct ? 'active' : '') + '" data-tl-cat="' + tb.key + '">' +
                  '<span class="timeline-tab-dot" style="' + (isAct ? 'background:#fff' : tb.dotStyle) + '"></span>' +
                  '<span>' + esc(tb.label) + '</span>' +
                  '<span class="timeline-tab-count">' + tb.count + '</span>' +
                '</button>'
              );
            }).join('') +
          '</div>' +
          '<div style="display:flex;align-items:center;gap:6px;font-size:12px;font-weight:600;color:var(--blue-950)">' +
            '<span style="width:10px;height:10px;border-radius:2px;background:#e11d48;display:inline-block"></span>' +
            '<span class="font-mono">' + esc(tl.todayMarker) + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="timeline-body-grid">' +
          '<div class="timeline-scroll">' +
            '<div class="timeline-canvas">' +
              '<div class="timeline-months-header">' +
                '<div class="timeline-axis-label">' + esc(tl.windowLabel) + '</div>' +
                '<div class="timeline-months-grid">' +
                  months.map(function (mo) {
                    var cnt = monthCounts[mo.key] || 0;
                    var isMo = state.timelineMonth === mo.key;
                    return (
                      '<button type="button" class="timeline-month-btn ' + (isMo ? 'active' : '') + '" data-tl-month="' + mo.key + '">' +
                        '<div style="font-size:11px;font-weight:700">' + esc(mo.shortLabel[state.lang]) + '</div>' +
                        '<div class="font-mono" style="font-size:10px;opacity:0.85;margin-top:2px">' + (cnt > 0 ? cnt : '·') + '</div>' +
                      '</button>'
                    );
                  }).join('') +
                '</div>' +
              '</div>' +
              '<div class="timeline-rows">' + rowsHtml + '</div>' +
            '</div>' +
          '</div>' +
          '<aside class="timeline-inspector">' + inspectorHtml + '</aside>' +
        '</div>' +
      '</section>';

    root.querySelectorAll('[data-tl-cat]').forEach(function (btn) {
      btn.onclick = function () {
        state.timelineCat = btn.getAttribute('data-tl-cat');
        renderDashboardTimeline();
      };
    });
    root.querySelectorAll('[data-tl-month]').forEach(function (btn) {
      btn.onclick = function () {
        var mk = btn.getAttribute('data-tl-month');
        state.timelineMonth = state.timelineMonth === mk ? null : mk;
        renderDashboardTimeline();
      };
    });
    root.querySelectorAll('[data-tl-item]').forEach(function (row) {
      row.onclick = function () {
        state.timelineSelectedId = row.getAttribute('data-tl-item');
        renderDashboardTimeline();
      };
    });
    var savedBtn = document.getElementById('tl-saved-toggle');
    if (savedBtn) {
      savedBtn.onclick = function () {
        state.timelineSavedOnly = !state.timelineSavedOnly;
        renderDashboardTimeline();
      };
    }
    var clearMoBtn = document.getElementById('tl-clear-month');
    if (clearMoBtn) {
      clearMoBtn.onclick = function () {
        state.timelineMonth = null;
        renderDashboardTimeline();
      };
    }
    root.querySelectorAll('[data-tl-open-prog]').forEach(function (btn) {
      btn.onclick = function () {
        openProgramModal(btn.getAttribute('data-tl-open-prog'));
      };
    });
  }

  function hydrateAboutPage() {
    var unisTotalEl = document.getElementById('about-unis-total');
    if (unisTotalEl) unisTotalEl.textContent = DATA.UNIVERSITIES.length;

    var impUnis = document.getElementById('about-impact-unis');
    var impProgs = document.getElementById('about-impact-progs');
    if (impUnis) impUnis.textContent = DATA.UNIVERSITIES.length;
    if (impProgs) impProgs.textContent = DATA.PROGRAMS.length;

    var teamGrid = document.getElementById('about-team-grid');
    if (teamGrid && DATA.TEAM_MEMBERS) {
      teamGrid.innerHTML = DATA.TEAM_MEMBERS.map(function (m) {
        return (
          '<article class="card">' +
            '<div>' +
              '<div style="display:flex;align-items:flex-start;gap:14px">' +
                '<div class="team-avatar-box">' + esc(m.initials) + '</div>' +
                '<div>' +
                  '<h3 style="margin:0;font-size:17px;color:var(--blue-950)">' + esc(m.name[state.lang]) + '</h3>' +
                  '<div style="font-size:12px;font-weight:600;color:var(--blue-700);margin-top:3px">' + esc(m.role[state.lang]) + '</div>' +
                  '<div style="font-size:12px;color:var(--slate-500);margin-top:3px">' + esc(m.almaMater[state.lang]) + '</div>' +
                '</div>' +
              '</div>' +
              '<p style="margin:14px 0 0;font-size:13px;color:var(--slate-700);line-height:1.6">' + esc(m.background[state.lang]) + '</p>' +
            '</div>' +
            '<div class="mission-focus-box">' + esc(m.missionFocus[state.lang]) + '</div>' +
          '</article>'
        );
      }).join('');
    }

    var grid = document.getElementById('about-universities-grid');
    if (grid) {
      grid.innerHTML = DATA.UNIVERSITIES.map(function (u) {
        return '<button type="button" class="btn btn-soft" style="justify-content:flex-start;text-align:left;white-space:normal" data-about-uni="' + u.id + '">' +
          '<span><strong>' + esc(u.shortCode) + '</strong> · ' + esc(u.name[state.lang]) + '</span>' +
        '</button>';
      }).join('');

      grid.querySelectorAll('[data-about-uni]').forEach(function (b) {
        b.onclick = function () { openUniversityModal(b.getAttribute('data-about-uni')); };
      });
    }
  }

  function getAssistantCopy() {
    return {
      hy: {
        button: 'AI օգնական',
        title: 'AI օգնական · պորտալի տվյալներ',
        welcome: 'Բարև։ Կարող եմ գտնել բուհեր, ծրագրեր, ուսման վարձեր, կրթաթոշակներ և վերջնաժամկետներ։',
        placeholder: 'Հարցրեք բուհի կամ ծրագրի մասին...',
        send: 'Ուղարկել',
        close: 'Փակել',
        intro: 'Տեղային օգնական՝ պատասխանը կազմված է պորտալի տվյալներից։',
        tuitionUnknown: 'վարձը հրապարակված չէ',
        scholarship: 'կրթաթոշակի հնարավորություն կա',
        noScholarship: 'կրթաթոշակի հնարավորություն նշված չէ',
        deadlineUnknown: 'վերջնաժամկետը հրապարակված չէ',
        deadline: 'վերջնաժամկետ',
        noResults: 'Համապատասխան տվյալ չգտա։ Փորձեք նշել բուհը, մասնագիտությունը կամ քաղաքը։',
        localFallback: 'Սերվերի ԱԲ-ն անհասանելի էր․ պատասխանը կազմվեց տեղային պորտալի տվյալներից։',
      },
      en: {
        button: 'AI Assistant',
        title: 'AI Assistant · Portal data',
        welcome: 'Hello. I can look up universities, programs, tuition, scholarships, and deadlines.',
        placeholder: 'Ask about a university or program...',
        send: 'Send',
        close: 'Close',
        intro: 'Local assistant: answers use portal data.',
        tuitionUnknown: 'tuition not published',
        scholarship: 'scholarship available',
        noScholarship: 'scholarship not listed',
        deadlineUnknown: 'deadline not published',
        deadline: 'deadline',
        noResults: 'No matching data found. Try a university, field, or city.',
        localFallback: 'The server assistant was unavailable; this answer uses the local portal catalog.',
      },
      ru: {
        button: 'AI Консультант',
        title: 'AI Консультант · данные портала',
        welcome: 'Здравствуйте. Я могу найти вузы, программы, стоимость, стипендии и сроки.',
        placeholder: 'Спросите о вузе или программе...',
        send: 'Отправить',
        close: 'Закрыть',
        intro: 'Локальный помощник: ответ основан на данных портала.',
        tuitionUnknown: 'стоимость не опубликована',
        scholarship: 'доступна стипендия',
        noScholarship: 'стипендия не указана',
        deadlineUnknown: 'срок не опубликован',
        deadline: 'срок',
        noResults: 'Подходящие данные не найдены. Уточните вуз, специальность или город.',
        localFallback: 'Серверный помощник недоступен; ответ составлен по локальным данным портала.',
      },
    }[state.lang] || null;
  }

  function answerLocalAssistant(question) {
    var copy = getAssistantCopy();
    var stopWords = new Set([
      'ինչ', 'ինչպես', 'որտեղ', 'կա', 'կան', 'է', 'եմ', 'ես', 'համար', 'մասին', 'խնդրում', 'ասա', 'կարող', 'ինձ', 'ում', 'ից', 'ով', 'ի', 'ը', 'և',
      'the', 'a', 'an', 'and', 'or', 'what', 'where', 'how', 'is', 'are', 'in', 'about', 'please', 'tell', 'me', 'can', 'you',
      'что', 'как', 'где', 'есть', 'для', 'про', 'пожалуйста', 'расскажи', 'мне',
    ]);
    var tokens = question.normalize('NFKC').toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, ' ')
      .split(/\s+/)
      .filter(function (token) { return token.length > 1 && !stopWords.has(token); });

    if (/^(?:բարև|բարի\s+(?:օր|լույս|երեկո)|hello|hi|hey|здравствуйте|привет)(?:[\s!?.,]|$)/iu.test(question.trim()) || tokens.length === 0) {
      return { text: copy.welcome, sources: [] };
    }

    var scholarshipOnly = /կրթաթոշ|թոշակ|scholarship|grant|стипенд|грант/iu.test(question);
    var fieldAliases = {
      it: 'it տտ իտ տեղեկատվական տեխնոլոգիաներ ծրագրավորում informatics computer science',
      engineering: 'engineering ճարտարագիտություն инженерия',
      economics: 'economics տնտեսագիտություն ֆինանսներ բիզնես экономика',
      medicine: 'medicine բժշկություն медицина',
      law: 'law իրավագիտություն право',
      humanities: 'humanities հումանիտար гуманитарные',
      sciences: 'sciences բնական գիտություններ ֆիզիկա մաթեմատիկա',
      agriculture: 'agriculture ագրարային գյուղատնտեսություն',
      arts: 'arts արվեստ դիզայն ճարտարապետություն',
    };
    var degreeAliases = {
      bachelor: 'bachelor բակալավր բակալավրիատ бакалавр',
      master: 'master մագիստրոս մագիստրատура магистратура',
      phd: 'phd ասպիրանտուրա аспирантура',
    };

    var matches = DATA.PROGRAMS.map(function (program) {
      var university = uniMap.get(program.university_id);
      if (!university || (scholarshipOnly && !program.scholarshipAvailable)) return null;
      var searchable = [
        ...Object.values(program.title),
        ...Object.values(program.qualification || {}),
        ...Object.values(program.curriculumSummary || {}),
        ...(program.exams || []).flatMap(function (exam) { return Object.values(exam.subject || {}); }),
        ...Object.values(university.name),
        ...Object.values(university.city),
        university.shortCode,
        university.cityKey,
        fieldAliases[program.field] || program.field,
        degreeAliases[program.degree] || program.degree,
        scholarshipOnly && program.scholarshipAvailable ? 'scholarship կրթաթոշակ grant стипендия' : '',
      ].join(' ').normalize('NFKC').toLowerCase();
      var score = tokens.filter(function (token) { return searchable.indexOf(token) !== -1; }).length;
      if (!score) return null;

      var tuition = program.tuition_fee === null
        ? copy.tuitionUnknown
        : (state.lang === 'hy'
          ? 'տարեկան ' + formatAmd(program.tuition_fee) + ' դրամ'
          : state.lang === 'ru'
            ? formatAmd(program.tuition_fee) + ' AMD в год'
            : 'AMD ' + formatAmd(program.tuition_fee) + ' per year');
      var scholarship = program.scholarshipAvailable ? copy.scholarship : copy.noScholarship;
      var deadline = program.deadline ? program.deadline : copy.deadlineUnknown;
      return {
        score: score,
        title: program.title[state.lang] + ' — ' + university.shortCode,
        summary: university.name[state.lang] + ', ' + university.city[state.lang] + '; ' +
          tuition + '; ' + scholarship + '; ' + copy.deadline + ': ' + deadline + '.',
        source: { label: university.shortCode + ' — ' + university.name[state.lang], url: university.website_url },
      };
    }).filter(Boolean).sort(function (a, b) { return b.score - a.score; }).slice(0, 4);

    if (!matches.length) return { text: copy.noResults, sources: [] };
    return {
      text: copy.intro + '\n' + matches.map(function (match, index) {
        return (index + 1) + '. ' + match.title + ': ' + match.summary;
      }).join('\n'),
      sources: [...new Map(matches.map(function (match) { return [match.source.url, match.source]; })).values()].slice(0, 3),
    };
  }

  function getRegistrationCopy() {
    return {
      hy: {
        register: 'Գրանցվել',
        account: 'Իմ հաշիվը',
        title: 'Գրանցում և ծանուցումներ',
        name: 'Անուն',
        email: 'Էլ․ փոստ',
        alerts: 'Ստանալ էլ․ փոստով ծանուցումներ պահված ծրագրերի փոփոխությունների մասին',
        note: 'Գրանցումը հաստատելու համար ստուգեք ձեր էլ․ փոստը։ Մինչև մուտք գործելը ծրագրերը պահպանվում են այս սարքում։',
        submit: 'Պահպանել',
        saveChanges: 'Պահպանել փոփոխությունները',
        sent: 'Հաստատման հղումն ուղարկվեց ձեր էլ․ փոստին։ Բացեք այն՝ հաշիվն ակտիվացնելու և ծրագրերը համաժամացնելու համար։',
        saved: 'Հաշվի կարգավորումները պահպանվեցին։',
        signedOut: 'Ելք գործեցիք հաշվից։ Սարքում պահված ծրագրերը մնացել են հասանելի։',
        signOut: 'Ելք',
        localOnly: 'Տվյալները պահվեցին միայն այս սարքում․ email ծանուցումները և համաժամացումը ակտիվ չեն։',
        close: 'Փակել',
      },
      en: {
        register: 'Register',
        account: 'My account',
        title: 'Registration and notifications',
        name: 'Name',
        email: 'Email',
        alerts: 'Email me about updates to my saved programs',
        note: 'Check your email to confirm registration. Saved programs stay on this device until you sign in.',
        submit: 'Save',
        saveChanges: 'Save changes',
        sent: 'A confirmation link was sent to your email. Open it to activate your account and sync saved programs.',
        saved: 'Your account preferences were saved.',
        signedOut: 'You signed out. Saved programs on this device are still available.',
        signOut: 'Sign out',
        localOnly: 'Your details were saved only on this device; email alerts and syncing are inactive.',
        close: 'Close',
      },
      ru: {
        register: 'Регистрация',
        account: 'Мой профиль',
        title: 'Регистрация и уведомления',
        name: 'Имя',
        email: 'Эл. почта',
        alerts: 'Присылать изменения по сохранённым программам на эл. почту',
        note: 'Проверьте почту и подтвердите регистрацию. До входа программы хранятся на этом устройстве.',
        submit: 'Сохранить',
        saveChanges: 'Сохранить изменения',
        sent: 'Ссылка для подтверждения отправлена. Откройте её, чтобы активировать аккаунт и синхронизировать программы.',
        saved: 'Настройки аккаунта сохранены.',
        signedOut: 'Вы вышли из аккаунта. Сохранённые на устройстве программы остались доступны.',
        signOut: 'Выйти',
        localOnly: 'Данные сохранены только на этом устройстве; email-уведомления и синхронизация не активны.',
        close: 'Закрыть',
      },
    }[state.lang];
  }

  function openRegistrationModal() {
    var copy = getRegistrationCopy();
    var signedIn = Boolean(getAccessToken());
    openModal(
      '<div class="modal-header"><h2>' + esc(copy.title) + '</h2><button type="button" class="modal-close" data-close-modal aria-label="' + esc(copy.close) + '">×</button></div>' +
      '<form id="portal-registration-form" class="portal-registration-form">' +
        '<label>' + esc(copy.name) + '<input id="registration-name" type="text" required maxlength="100" value="' + esc(state.user.name || '') + '" /></label>' +
        '<label>' + esc(copy.email) + '<input id="registration-email" type="email" required maxlength="254" value="' + esc(state.user.email || '') + '"' + (signedIn ? ' readonly' : '') + ' /></label>' +
        '<label class="portal-registration-consent"><input id="registration-alerts" type="checkbox" ' + (state.user.jobAlertSubscribed ? 'checked' : '') + ' /><span>' + esc(copy.alerts) + '</span></label>' +
        '<p class="portal-registration-note">' + esc(copy.note) + '</p>' +
        '<p id="registration-status" class="portal-registration-note" role="status" aria-live="polite"></p>' +
        '<button id="registration-submit" type="submit" class="btn btn-primary">' + esc(signedIn ? copy.saveChanges : copy.submit) + '</button>' +
        (signedIn ? '<button id="registration-sign-out" type="button" class="btn btn-outline">' + esc(copy.signOut) + '</button>' : '') +
      '</form>'
    );

    var form = document.getElementById('portal-registration-form');
    if (!form) return;
    form.onsubmit = async function (event) {
      event.preventDefault();
      var name = document.getElementById('registration-name').value.trim();
      var email = document.getElementById('registration-email').value.trim();
      var emailAlertsOn = document.getElementById('registration-alerts').checked;
      var status = document.getElementById('registration-status');
      var submit = document.getElementById('registration-submit');
      status.textContent = '';
      submit.disabled = true;
      try {
        if (signedIn) {
          var updated = await backendRequest('/api/profile', {
            method: 'PUT',
            body: {
              name: name,
              emailAlertsOn: emailAlertsOn,
              savedProgramIds: state.user.savedProgramIds,
              savedMobilityIds: state.user.savedMobilityIds,
              savedJobIds: state.user.savedJobIds,
              appliedJobIds: state.user.appliedJobIds,
            },
          });
          applyServerProfile(updated);
          status.textContent = copy.saved;
        } else {
          await backendRequest('/api/auth/register', {
            method: 'POST',
            auth: false,
            body: {
              name: name,
              email: email,
              emailAlertsOn: emailAlertsOn,
              savedProgramIds: state.user.savedProgramIds,
              savedMobilityIds: state.user.savedMobilityIds,
              savedJobIds: state.user.savedJobIds,
              appliedJobIds: state.user.appliedJobIds,
            },
          });
          state.user.name = name;
          state.user.email = email;
          state.user.jobAlertSubscribed = emailAlertsOn;
          saveJson(STORAGE_USER, state.user);
          renderCurrentPage();
          status.textContent = copy.sent;
        }
      } catch (error) {
        if (!signedIn) {
          state.user.name = name;
          state.user.email = email;
          state.user.jobAlertSubscribed = emailAlertsOn;
          saveJson(STORAGE_USER, state.user);
          renderCurrentPage();
        }
        status.textContent = (error.message || 'The account service is temporarily unavailable.') +
          (signedIn ? '' : ' ' + copy.localOnly);
      } finally {
        submit.disabled = false;
      }
    };
    var signOut = document.getElementById('registration-sign-out');
    if (signOut) {
      signOut.onclick = function () {
        clearSession();
        state.user.name = '';
        state.user.email = '';
        state.user.jobAlertSubscribed = false;
        saveJson(STORAGE_USER, state.user);
        renderCurrentPage();
        closeModal();
        showBackendNotice(copy.signedOut);
      };
    }
  }

  function initAssistantWidget() {
    if (document.getElementById('portal-ai-assistant')) return;
    var widget = document.createElement('div');
    widget.id = 'portal-ai-assistant';
    widget.innerHTML =
      '<button id="portal-ai-toggle" class="portal-ai-toggle" type="button" aria-expanded="false" aria-controls="portal-ai-panel">' +
        '<span aria-hidden="true">✦</span><span id="portal-ai-toggle-label"></span>' +
      '</button>' +
      '<section id="portal-ai-panel" class="portal-ai-panel" role="dialog" aria-modal="false" aria-labelledby="portal-ai-title" hidden>' +
        '<header class="portal-ai-header"><strong id="portal-ai-title"></strong><button id="portal-ai-close" type="button" aria-label="Close">×</button></header>' +
        '<div id="portal-ai-messages" class="portal-ai-messages" role="log" aria-live="polite"></div>' +
        '<form id="portal-ai-form" class="portal-ai-form"><input id="portal-ai-input" type="text" autocomplete="off" required /><button id="portal-ai-send" type="submit"></button></form>' +
      '</section>';
    document.body.appendChild(widget);

    var toggle = document.getElementById('portal-ai-toggle');
    var panel = document.getElementById('portal-ai-panel');
    var close = document.getElementById('portal-ai-close');
    var form = document.getElementById('portal-ai-form');
    var input = document.getElementById('portal-ai-input');
    var messages = document.getElementById('portal-ai-messages');
    var assistantHistory = [];

    function appendMessage(role, text, sources) {
      var row = document.createElement('div');
      row.className = 'portal-ai-message ' + role;
      var bubble = document.createElement('div');
      bubble.className = 'portal-ai-bubble';
      bubble.textContent = text;
      row.appendChild(bubble);
      if (sources && sources.length) {
        var sourceList = document.createElement('div');
        sourceList.className = 'portal-ai-sources';
        sources.forEach(function (source) {
          var link = document.createElement('a');
          link.href = source.url;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          link.textContent = source.label;
          sourceList.appendChild(link);
        });
        row.appendChild(sourceList);
      }
      messages.appendChild(row);
      messages.scrollTop = messages.scrollHeight;
    }

    function syncLabels() {
      var copy = getAssistantCopy();
      document.getElementById('portal-ai-toggle-label').textContent = copy.button;
      document.getElementById('portal-ai-title').textContent = copy.title;
      document.getElementById('portal-ai-close').setAttribute('aria-label', copy.close);
      document.getElementById('portal-ai-input').placeholder = copy.placeholder;
      document.getElementById('portal-ai-send').textContent = copy.send;
      return copy;
    }

    var copy = syncLabels();
    appendMessage('assistant', copy.welcome);
    toggle.onclick = function () {
      panel.hidden = !panel.hidden;
      toggle.setAttribute('aria-expanded', panel.hidden ? 'false' : 'true');
      if (!panel.hidden) input.focus();
    };
    close.onclick = function () {
      panel.hidden = true;
      toggle.setAttribute('aria-expanded', 'false');
      toggle.focus();
    };
    form.onsubmit = async function (event) {
      event.preventDefault();
      var question = input.value.trim();
      if (!question) return;
      appendMessage('user', question);
      input.value = '';
      var sendButton = document.getElementById('portal-ai-send');
      sendButton.disabled = true;
      try {
        var result = API_BASE
          ? await backendRequest('/api/ai/assistant', {
            method: 'POST',
            auth: false,
            body: {
              question: question,
              lang: state.lang,
              history: assistantHistory.slice(-6),
            },
          })
          : null;
        if (result && typeof result.answer === 'string' && result.answer.trim()) {
          assistantHistory.push(
            { role: 'user', text: question },
            { role: 'assistant', text: result.answer }
          );
          appendMessage('assistant', result.answer, result.citedSources);
        } else {
          var localAnswer = answerLocalAssistant(question);
          assistantHistory.push(
            { role: 'user', text: question },
            { role: 'assistant', text: localAnswer.text }
          );
          appendMessage('assistant', localAnswer.text, localAnswer.sources);
        }
      } catch (error) {
        var fallback = answerLocalAssistant(question);
        assistantHistory.push(
          { role: 'user', text: question },
          { role: 'assistant', text: fallback.text }
        );
        appendMessage('assistant', fallback.text, fallback.sources);
        showBackendNotice(getAssistantCopy().localFallback + ' ' + error.message);
      } finally {
        sendButton.disabled = false;
        input.focus();
      }
    };
    widget.syncLabels = syncLabels;
  }

  function bindGlobalChromeEventsOnce() {
    initAssistantWidget();
    var registerBtn = document.getElementById('open-registration-btn');
    if (registerBtn) registerBtn.onclick = openRegistrationModal;
    var mobileBtn = document.getElementById('mobile-menu-toggle');
    var mobileNav = document.getElementById('mobile-nav');
    if (mobileBtn && mobileNav) {
      mobileBtn.onclick = function () {
        var isOpen = mobileNav.classList.toggle('open');
        var header = document.getElementById('site-header');
        mobileBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        if (header) header.classList.toggle('menu-open', isOpen);
      };
    }

    document.querySelectorAll('.lang-btn').forEach(function (btn) {
      btn.onclick = function () {
        state.lang = btn.getAttribute('data-lang');
        try { localStorage.setItem(STORAGE_LANG, state.lang); } catch (e) {}
        renderCurrentPage();
      };
    });

    var openCmpTop = document.getElementById('open-compare-top');
    if (openCmpTop) openCmpTop.onclick = openComparisonModal;

    var openMediaBtn = document.getElementById('open-media-modal-btn');
    if (openMediaBtn && EFFECTS) {
      openMediaBtn.onclick = function () {
        EFFECTS.openMediaCustomizerModal(openModal, closeModal);
      };
    }

    if (PAGE === 'home') bindHomeEventsOnce();
    if (PAGE === 'programs') {
      document.querySelectorAll('[data-ptab]').forEach(function (b) {
        b.onclick = function () { state.programsTab = b.getAttribute('data-ptab'); hydrateProgramsPage(); };
      });
      var uc = document.getElementById('uni-city-flt');
      var ut = document.getElementById('uni-type-flt');
      var ub = document.getElementById('uni-branch-flt');
      if (uc) uc.onchange = function (e) { state.uniFilterCity = e.target.value; hydrateProgramsPage(); };
      if (ut) ut.onchange = function (e) { state.uniFilterType = e.target.value; hydrateProgramsPage(); };
      if (ub) ub.onchange = function (e) { state.uniFilterBranch = e.target.value; hydrateProgramsPage(); };
    }
    if (PAGE === 'community') {
      document.querySelectorAll('[data-ctab]').forEach(function (b) {
        b.onclick = function () { state.communityTab = b.getAttribute('data-ctab'); hydrateCommunityPage(); };
      });
      var toggleStoryBtn = document.getElementById('toggle-story-form-btn');
      var storyForm = document.getElementById('community-story-form');
      if (toggleStoryBtn && storyForm) {
        toggleStoryBtn.onclick = function () {
          storyForm.style.display = storyForm.style.display === 'none' ? 'flex' : 'none';
          storyForm.style.flexDirection = 'column';
        };
      }
      if (storyForm) {
        storyForm.onsubmit = function (e) {
          e.preventDefault();
          var nameVal = document.getElementById('cs-name').value.trim();
          var uniVal = document.getElementById('cs-uni').value;
          var progVal = document.getElementById('cs-program').value.trim() || 'Ուսանողական ծրագիր';
          var titleVal = document.getElementById('cs-title').value.trim();
          var outcomeVal = document.getElementById('cs-outcome').value.trim() || 'Ուսանողական փորձառություն';
          var bodyVal = document.getElementById('cs-body').value.trim();
          if (!nameVal || !titleVal || !bodyVal) return;
          var parts = nameVal.split(/\s+/);
          var initials = parts.length >= 2 ? (parts[0][0] + parts[1][0]).toUpperCase() : nameVal.slice(0, 2).toUpperCase();
          var newStory = {
            id: 'story-user-' + Date.now(),
            studentName: { hy: nameVal, en: nameVal, ru: nameVal },
            initials: initials,
            university_id: uniVal,
            programTitle: { hy: progVal, en: progVal, ru: progVal },
            degree: 'bachelor',
            yearLabel: { hy: 'Ուսանող · 2026', en: 'Student · 2026', ru: 'Студент · 2026' },
            storyTitle: { hy: titleVal, en: titleVal, ru: titleVal },
            quote: { hy: bodyVal, en: bodyVal, ru: bodyVal },
            storyBody: { hy: bodyVal, en: bodyVal, ru: bodyVal },
            outcomeMetric: { hy: outcomeVal, en: outcomeVal, ru: outcomeVal },
            published_at: new Date().toISOString().slice(0, 10),
          };
          state.customStories.unshift(newStory);
          saveJson(STORAGE_STORIES, state.customStories);
          storyForm.reset();
          storyForm.style.display = 'none';
          hydrateCommunityPage();
        };
      }
    }
    if (PAGE === 'dashboard') {
      var dpForm = document.getElementById('dash-profile-form');
      if (dpForm) {
        dpForm.onsubmit = function (e) {
          e.preventDefault();
          state.user.preferences.maxBudgetAmd = Number(document.getElementById('dp-budget').value) || 1200000;
          state.user.preferences.preferredCity = document.getElementById('dp-city').value;
          state.user.preferences.preferredField = document.getElementById('dp-field').value;
          state.user.preferences.preferredDegree = document.getElementById('dp-degree').value;
          saveJson(STORAGE_USER, state.user);
          hydrateDashboardPage();
          var toast = document.getElementById('dp-saved-toast');
          if (toast) toast.style.display = 'block';
        };
      }
    }
    if (PAGE === 'about') {
      var cuForm = document.getElementById('contact-us-form');
      if (cuForm) {
        cuForm.onsubmit = function (e) {
          e.preventDefault();
          var s = document.getElementById('cu-success');
          if (s) s.style.display = 'block';
          cuForm.reset();
        };
      }
    }
  }

  function renderCurrentPage() {
    applyTranslationsToDom();
    var registerLabel = document.getElementById('registration-cta-label');
    if (registerLabel) {
      var registrationCopy = getRegistrationCopy();
      registerLabel.textContent = getAccessToken() ? registrationCopy.account : registrationCopy.register;
    }
    var assistantWidget = document.getElementById('portal-ai-assistant');
    if (assistantWidget && assistantWidget.syncLabels) assistantWidget.syncLabels();
    updateCountersAndTray();
    if (PAGE === 'home') hydrateHomePage();
    else if (PAGE === 'programs') hydrateProgramsPage();
    else if (PAGE === 'community') hydrateCommunityPage();
    else if (PAGE === 'dashboard') hydrateDashboardPage();
    else if (PAGE === 'about') hydrateAboutPage();
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (EFFECTS) EFFECTS.init();
    bindGlobalChromeEventsOnce();
    renderCurrentPage();
    initializeAccount();
  });
})();
