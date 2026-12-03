import type { Lang } from '../types/schema';

export interface Translations {
  brandName: string;
  nav: {
    home: string;
    programs: string;
    community: string;
    dashboard: string;
    about: string;
  };
  aiAssistantBtn: string;
  subBar: {
    officialSources: string;
    savedCount: string;
    compareCount: string;
    register: string;
    account: string;
  };
  registration: {
    title: string;
    name: string;
    email: string;
    emailAlerts: string;
    note: string;
    save: string;
    close: string;
    saved: string;
  };
  hero: {
    kicker: string;
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    smartAiBtn: string;
    aiParsing: string;
    quickExamplesLabel: string;
    examples: string[];
    parsedLabel: string;
    clearFilters: string;
  };
  filters: {
    title: string;
    university: string;
    allUniversities: string;
    city: string;
    allCities: string;
    yerevan: string;
    gyumri: string;
    vanadzor: string;
    gavar: string;
    goris: string;
    kapan: string;
    ijevan: string;
    sisian: string;
    yeghegnadzor: string;
    degree: string;
    allDegrees: string;
    bachelor: string;
    master: string;
    phd: string;
    language: string;
    allLanguages: string;
    hy: string;
    en: string;
    ru: string;
    fr: string;
    field: string;
    allFields: string;
    maxTuition: string;
    scholarshipOnly: string;
    resultsCount: string;
    sortBy: string;
    sortFit: string;
    sortTuitionAsc: string;
    sortTuitionDesc: string;
    noResults: string;
  };
  fields: {
    it: string;
    engineering: string;
    economics: string;
    medicine: string;
    law: string;
    humanities: string;
    sciences: string;
    agriculture: string;
    arts: string;
  };
  program: {
    fitScore: string;
    annualTuition: string;
    amdPerYear: string;
    duration: string;
    years: string;
    language: string;
    deadline: string;
    scholarshipYes: string;
    scholarshipNo: string;
    unpublished: string;
    compare: string;
    compared: string;
    save: string;
    saved: string;
    details: string;
    trustLens: string;
    examsTitle: string;
    documentsTitle: string;
    curriculumTitle: string;
    mobilityTitle: string;
    minScore: string;
    matchReasonLabel: string;
    matchCurriculum: string;
    matchQualification: string;
    matchExams: string;
    matchAltTitle: string;
    matchField: string;
    matchBranch: string;
    activeKeywordsLabel: string;
    keywordFilterPlaceholder: string;
  };
  compare: {
    trayTitle: string;
    openMatrix: string;
    clear: string;
    minTwoNotice: string;
    maxFourNotice: string;
    modalTitle: string;
    rowUniversity: string;
    rowTuition: string;
    rowDuration: string;
    rowLanguage: string;
    rowExams: string;
    rowDocuments: string;
    rowDeadline: string;
    rowMobility: string;
    close: string;
  };
  trustLens: {
    title: string;
    subtitle: string;
    officialUrl: string;
    pageTitle: string;
    exactSnippet: string;
    collectedAt: string;
    verifiedAt: string;
    contentHash: string;
    notPublishedBanner: string;
    openOriginal: string;
    close: string;
  };
  programsPage: {
    title: string;
    subtitle: string;
    tabUniversities: string;
    tabPrograms: string;
    tabMobility: string;
    uniTypeState: string;
    uniTypePrivate: string;
    uniTypeIntl: string;
    allTypes: string;
    campusAll: string;
    campusMain: string;
    campusBranch: string;
    branchLabel: string;
    founded: string;
    students: string;
    faculties: string;
    programsCount: string;
    visitWebsite: string;
    viewUniDetails: string;
    hostCountry: string;
    fundingFull: string;
    fundingPartial: string;
    eligibility: string;
    partnerUnis: string;
  };
  communityPage: {
    title: string;
    subtitle: string;
    tabNews: string;
    tabJobs: string;
    filterByUni: string;
    filterByCategory: string;
    allCategories: string;
    catConference: string;
    catOlympiad: string;
    catHackathon: string;
    catOpenDay: string;
    catAdmissions: string;
    jobDegreeReq: string;
    jobMaster: string;
    jobPhd: string;
    jobDoctor: string;
    jobEmployment: string;
    jobFullTime: string;
    jobPartTime: string;
    applyOnline: string;
    applied: string;
    subscribeAlerts: string;
    subscribedAlerts: string;
    submitApplication: string;
    applicantName: string;
    applicantEmail: string;
    coverNote: string;
    applicationSuccess: string;
    storiesSectionTitle: string;
    storiesSectionSubtitle: string;
    storiesTabBadge: string;
    shareStoryBtn: string;
    closeFormBtn: string;
    storyFormTitle: string;
    storyStudentName: string;
    storyUniversity: string;
    storyProgram: string;
    storyHeadline: string;
    storyText: string;
    storyOutcome: string;
    publishStoryBtn: string;
    storyPublishedToast: string;
    readStoryBtn: string;
    eventsSectionTitle: string;
  };
  testimonials: {
    kicker: string;
    title: string;
    subtitle: string;
    outcomeLabel: string;
    readMoreCta: string;
    shareOwnCta: string;
  };
  dashboardPage: {
    title: string;
    subtitle: string;
    roleTitle: string;
    roles: {
      applicant: string;
      international: string;
      parent: string;
      lecturer: string;
    };
    authNote: string;
    profileTitle: string;
    budgetLabel: string;
    gpaLabel: string;
    englishLabel: string;
    preferredField: string;
    preferredLang: string;
    preferredCity: string;
    preferredDegree: string;
    saveProfile: string;
    profileSavedToast: string;
    savedProgramsTitle: string;
    savedMobilityTitle: string;
    savedJobsTitle: string;
    calendarTitle: string;
    daysLeft: string;
    changesTitle: string;
    changesSubtitle: string;
    oldLabel: string;
    newLabel: string;
    markRead: string;
    emptySaved: string;
    timeline: {
      title: string;
      subtitle: string;
      yearLabel: string;
      todayMarker: string;
      allFilter: string;
      deadlinesFilter: string;
      examsFilter: string;
      registrationFilter: string;
      eventsFilter: string;
      savedOnly: string;
      allMonths: string;
      inspectorTitle: string;
      openProgram: string;
      openSource: string;
      savedLabel: string;
      windowLabel: string;
      emptyFiltered: string;
      passed: string;
    };
  };
  aboutPage: {
    title: string;
    subtitle: string;
    missionTitle: string;
    missionBody: string;
    pillarsTitle: string;
    howItWorksTitle: string;
    step1Title: string;
    step1Body: string;
    step2Title: string;
    step2Body: string;
    step3Title: string;
    step3Body: string;
    partnersTitle: string;
    contactTitle: string;
    contactSubtitle: string;
    contactAddressLabel: string;
    contactAddressValue: string;
    contactPhoneLabel: string;
    contactEmailLabel: string;
    contactHoursLabel: string;
    contactHoursValue: string;
    contactNameLabel: string;
    contactSubjectLabel: string;
    contactMsgLabel: string;
    contactSendBtn: string;
    contactSuccess: string;
    reportTitle: string;
    reportSubtitle: string;
    reportTypeIssue: string;
    reportTypePartner: string;
    reportUniLabel: string;
    reportMessageLabel: string;
    reportEmailLabel: string;
    reportSubmit: string;
    reportSuccess: string;
    storyLeadTitle: string;
    storyLeadBody: string;
    teamKicker: string;
    teamTitle: string;
    teamSubtitle: string;
    teamMissionLabel: string;
    impactCitiesLabel: string;
    impactCampusesLabel: string;
    impactProgramsLabel: string;
    impactChecksLabel: string;
  };
  assistant: {
    title: string;
    subtitle: string;
    placeholder: string;
    send: string;
    thinking: string;
    welcome: string;
    prompts: string[];
    sourcesLabel: string;
  };
  footer: {
    tagline: string;
    description: string;
    copyright: string;
    homeCopyright: string;
    basedOn: string;
    navTitle: string;
    exploreTitle: string;
    resourcesTitle: string;
    coverageCitiesLabel: string;
    coverageCitiesList: string;
    campusesLabel: string;
    programsLabel: string;
    officialDataNote: string;
    exploreLinks: {
      programs: string;
      branches: string;
      scholarships: string;
      deadlines: string;
      reportData: string;
    };
    officialResources: {
      escs: string;
      atc: string;
      anqa: string;
    };
    locationLabel: string;
    contactPageLink: string;
  };
}

export const I18N: Record<Lang, Translations> = {
  hy: {
    brandName: 'ՀՀ ԲՈՒՀ Պորտալ',
    nav: {
      home: 'Գլխավոր',
      programs: 'Կրթական ծրագրեր',
      community: 'Համայնք',
      dashboard: 'Աշխատասենյակ',
      about: 'Մեր մասին',
    },
    aiAssistantBtn: 'AI Խորհրդատու',
    subBar: {
      officialSources: 'Ստուգված պաշտոնական աղբյուրներ',
      savedCount: 'Պահպանված',
      compareCount: 'Համեմատվող',
      register: 'Գրանցվել',
      account: 'Իմ հաշիվը',
    },
    registration: {
      title: 'Գրանցում և ծանուցումներ',
      name: 'Անուն',
      email: 'Էլ․ փոստ',
      emailAlerts: 'Ստանալ էլ․ փոստով ծանուցումներ պահված ծրագրերի փոփոխությունների մասին',
      note: 'Ծրագրերը և ծանուցման նախընտրությունը պահվում են այս սարքում։ Էլ․ նամակների իրական ուղարկման համար պետք է կարգավորել փոստային ծառայությունը։',
      save: 'Պահպանել',
      close: 'Փակել',
      saved: 'Տվյալները պահպանվեցին այս սարքում։',
    },
    hero: {
      kicker: 'ՀՀ ԲՈՒՀ-երի պարզ և հարմար ուղեցույց',
      title: 'Համեմատեք ՀՀ բոլոր բուհերի ծրագրերը, վարձավճարները և քննությունները մեկ տեղում',
      subtitle:
        'Տվյալներ ՀՀ պետական, մասնավոր, միջազգային բուհերի և մարզային մասնաճյուղերի պաշտոնական կայքերից՝ արագ համեմատմամբ և AI օգնականով։',
      searchPlaceholder: 'Օրինակ՝ «Ուզում եմ ԻՏ բակալավրիատ Երևանում, հայերենով, տարեկան մինչև 1 մլն դրամ»',
      smartAiBtn: 'AI Որոնում',
      aiParsing: 'Վերլուծվում է...',
      quickExamplesLabel: 'Փորձեք հարցումը.',
      examples: [
        'ԻՏ բակալավրիատ Երևանում, հայերենով, մինչև 1 մլն դրամ',
        'Ագրարային կամ ճարտարապետական ծրագրեր ՀԱԱՀ-ում կամ ՃՇՀԱՀ-ում',
        'Կրթական ծրագրեր Գյումրիում, Վանաձորում, Կապանում կամ Իջևանում',
      ],
      parsedLabel: 'AI-ն առանձնացրեց պարամետրերը.',
      clearFilters: 'Մաքրել ֆիլտրերը',
    },
    filters: {
      title: 'Արագ և ընդլայնված ֆիլտրեր',
      university: 'ԲՈՒՀ',
      allUniversities: 'Բոլոր բուհերը',
      city: 'Քաղաք',
      allCities: 'Բոլոր քաղաքները',
      yerevan: 'Երևան',
      gyumri: 'Գյումրի',
      vanadzor: 'Վանաձոր',
      gavar: 'Գավառ',
      goris: 'Գորիս',
      kapan: 'Կապան',
      ijevan: 'Իջևան',
      sisian: 'Սիսիան',
      yeghegnadzor: 'Եղեգնաձոր',
      degree: 'Կրթական աստիճան',
      allDegrees: 'Բոլոր աստիճանները',
      bachelor: 'Բակալավրիատ',
      master: 'Մագիստրատուրա',
      phd: 'Ասպիրանտուրա',
      language: 'Ուսուցման լեզու',
      allLanguages: 'Բոլոր լեզուները',
      hy: 'Հայերեն',
      en: 'Անգլերեն',
      ru: 'Ռուսերեն',
      fr: 'Ֆրանսերեն / Հայերեն',
      field: 'Ոլորտ',
      allFields: 'Բոլոր ոլորտները',
      maxTuition: 'Տարեկան առավելագույն վարձ (ՀՀ դրամ)',
      scholarshipOnly: 'Միայն կրթաթոշակի / պետպատվերի հնարավորությամբ',
      resultsCount: 'Գտնվել է ծրագիր',
      sortBy: 'Դասավորել.',
      sortFit: 'Ըստ Fit Score-ի',
      sortTuitionAsc: 'Վարձը՝ աճման կարգով',
      sortTuitionDesc: 'Վարձը՝ նվազման կարգով',
      noResults: 'Ընտրված պարամետրերով կրթական ծրագրեր չեն գտնվել։ Փորձեք ընդլայնել բյուջեն կամ մաքրել ֆիլտրերը։',
    },
    fields: {
      it: 'Տեղեկատվական տեխնոլոգիաներ',
      engineering: 'Ճարտարագիտություն և ճարտարապետություն',
      economics: 'Տնտեսագիտություն և բիզնես',
      medicine: 'Բժշկություն և սպորտ',
      law: 'Իրավագիտություն և կառավարում',
      humanities: 'Հումանիտար և մանկավարժություն',
      sciences: 'Բնական գիտություններ',
      agriculture: 'Ագրարային գիտություններ և գինեգործություն',
      arts: 'Արվեստ, երաժշտություն և կինո',
    },
    program: {
      fitScore: 'Fit Score',
      annualTuition: 'Տարեկան վարձ',
      amdPerYear: 'դրամ / տարի',
      duration: 'Տևողություն',
      years: 'տարի',
      language: 'Լեզու',
      deadline: 'Դիմելու վերջնաժամ',
      scholarshipYes: 'Կրթաթոշակ / զեղչ առկա է',
      scholarshipNo: 'Միայն վճարովի',
      unpublished: 'Այս տեղեկատվությունը բուհը չի հրապարակել',
      compare: 'Համեմատել',
      compared: 'Ընտրված է',
      save: 'Պահպանել',
      saved: 'Պահպանված է',
      details: 'Մանրամասներ',
      trustLens: 'Trust Lens',
      examsTitle: 'Ընդունելության քննություններ և անցողիկ շեմեր',
      documentsTitle: 'Պահանջվող փաստաթղթեր',
      curriculumTitle: 'Ուսումնական պլանի ամփոփագիր',
      mobilityTitle: 'Պրակտիկա և միջազգային փոխանակում',
      minScore: 'Անցողիկ նվազագույն շեմ.',
      matchReasonLabel: 'Համընկնում հարցմանը.',
      matchCurriculum: 'Ուս. պլան',
      matchQualification: 'Որակավորում',
      matchExams: 'Քննություն',
      matchAltTitle: 'Անվանում',
      matchField: 'Ոլորտ',
      matchBranch: 'Տեսակ',
      activeKeywordsLabel: 'Ընդգծված բառեր.',
      keywordFilterPlaceholder: 'Որոնել ծրագիր, քննություն, բուհ...',
    },
    compare: {
      trayTitle: 'Ծրագրերի համեմատում (2–4 ծրագիր)',
      openMatrix: 'Բացել համեմատման աղյուսակը',
      clear: 'Մաքրել',
      minTwoNotice: 'Ընտրեք առնվազն 2 ծրագիր համեմատելու համար',
      maxFourNotice: 'Կարող եք համեմատել առավելագույնը 4 ծրագիր',
      modalTitle: 'Կրթական ծրագրերի զուգահեռ համեմատություն',
      rowUniversity: 'Համալսարան և տեղակայում',
      rowTuition: 'Տարեկան վարձ, զեղչեր և կրթաթոշակ',
      rowDuration: 'Տևողություն և որակավորում',
      rowLanguage: 'Ուսուցման լեզու',
      rowExams: 'Քննություններ և նվազագույն շեմ',
      rowDocuments: 'Պահանջվող փաստաթղթեր',
      rowDeadline: 'Դիմելու վերջնաժամ',
      rowMobility: 'Պրակտիկա և միջազգային փոխանակում',
      close: 'Փակել',
    },
    trustLens: {
      title: 'Trust Lens — Ապացույցի ոսպնյակ',
      subtitle: 'Պաշտոնական սկզբնաղբյուրի և փաստի վավերացման պատուհան',
      officialUrl: 'ԲՈՒՀ-ի պաշտոնական կայքի URL',
      pageTitle: 'Աղբյուրի էջի վերնագիր',
      exactSnippet: 'Բնօրինակ մեջբերում (Exact Snippet)',
      collectedAt: 'Հավաքագրման ամսաթիվ',
      verifiedAt: 'Վերջին ստուգման ամսաթիվ',
      contentHash: 'Տեքստի հեշ (Content Hash)',
      notPublishedBanner: 'Այս տեղեկատվությունը բուհը չի հրապարակել։ Համակարգը բացառում է ենթադրությունները և արհեստական թվերի հորինումը։',
      openOriginal: 'Բացել պաշտոնական էջը',
      close: 'Փակել',
    },
    programsPage: {
      title: 'ՀՀ բոլոր բուհերը, կրթական ծրագրերը և շարժունությունը',
      subtitle: 'Հավատարմագրված պետական, մասնավոր, միջազգային և մարզային բուհերի ամբողջական կատալոգը և փոխանակման ծրագրերը։',
      tabUniversities: 'ՀՀ բուհեր (Կատալոգ)',
      tabPrograms: 'Կրթական ծրագրեր',
      tabMobility: 'Միջազգային շարժունություն',
      uniTypeState: 'Պետական բուհ',
      uniTypePrivate: 'Մասնավոր բուհ',
      uniTypeIntl: 'Միջազգային / Միջպետական',
      allTypes: 'Բոլոր տեսակները',
      campusAll: 'Հիմնական ԲՈՒՀ-եր և մասնաճյուղեր',
      campusMain: 'Միայն հիմնական ԲՈՒՀ-եր',
      campusBranch: 'Միայն մարզային մասնաճյուղեր',
      branchLabel: 'Մասնաճյուղ',
      founded: 'Հիմնադրված է',
      students: 'Ուսանողներ',
      faculties: 'Ֆակուլտետներ և ինստիտուտներ',
      programsCount: 'ծրագիր',
      visitWebsite: 'Պաշտոնական կայք',
      viewUniDetails: 'Բուհի էջ և ծրագրեր',
      hostCountry: 'Ընդունող երկիր',
      fundingFull: 'Լրիվ ֆինանսավորում',
      fundingPartial: 'Մասնակի ֆինանսավորում',
      eligibility: 'Մասնակցության պահանջներ',
      partnerUnis: 'Գործընկեր ՀՀ բուհեր',
    },
    communityPage: {
      title: 'Ուսանողական համայնք և կարիերա',
      subtitle: 'Ուսանողական պատմություններ, միջոցառումներ և բուհերի թափուր հաստիքներ մեկ էջում։',
      tabNews: 'Ուսանողական նորություններ և միջոցառումներ',
      tabJobs: 'Ակադեմիական կարիերա (Թափուր հաստիքներ)',
      filterByUni: 'Ֆիլտրել ըստ ԲՈՒՀ-ի',
      filterByCategory: 'Միջոցառման տեսակ',
      allCategories: 'Բոլորը',
      catConference: 'Գիտաժողով',
      catOlympiad: 'Օլիմպիադա',
      catHackathon: 'Հաքաթոն',
      catOpenDay: 'Բաց դռների օր',
      catAdmissions: 'Ընդունելություն',
      jobDegreeReq: 'Գիտական աստիճանի պահանջ',
      jobMaster: 'Մագիստրոս',
      jobPhd: 'Գիտությունների թեկնածու (PhD)',
      jobDoctor: 'Գիտությունների դոկտոր',
      jobEmployment: 'Զբաղվածություն',
      jobFullTime: 'Լրիվ դրույք',
      jobPartTime: 'Համատեղությամբ',
      applyOnline: 'Դիմել առցանց',
      applied: 'Դիմումը ուղարկված է',
      subscribeAlerts: 'Բաժանորդագրվել նոր հաստիքների ծանուցումներին',
      subscribedAlerts: 'Բաժանորդագրված եք ծանուցումներին',
      submitApplication: 'Ուղարկել մրցութային հայտը',
      applicantName: 'Անուն Ազգանուն',
      applicantEmail: 'Էլեկտրոնային հասցե',
      coverNote: 'Ուղեկցող նամակ / գիտական փորձի համառոտ նկարագրություն',
      applicationSuccess: 'Ձեր հայտը գրանցված է և փոխանցվել է բուհի մրցութային հանձնաժողովին։',
      storiesSectionTitle: 'Ուսանողական պատմություններ և փորձառություն',
      storiesSectionSubtitle: 'Իրական ուսանողների և շրջանավարտների պատմություններ ՀՀ բուհերից և մարզային մասնաճյուղերից՝ ընդունելության, կրթաթոշակների ու կարիերայի մասին։',
      storiesTabBadge: 'Պատմություններ',
      shareStoryBtn: 'Կիսվել ուսանողական պատմությամբ',
      closeFormBtn: 'Փակել ձևաթուղթը',
      storyFormTitle: 'Հրապարակեք ձեր ուսանողական պատմությունը',
      storyStudentName: 'Ձեր անունը և ազգանունը',
      storyUniversity: 'ԲՈՒՀ կամ մարզային մասնաճյուղ',
      storyProgram: 'Մասնագիտություն և կուրս',
      storyHeadline: 'Պատմության վերնագիր',
      storyText: 'Ձեր փորձառությունը (ինչպե՞ս ընտրեցիք և ի՞նչ արդյունքի հասաք)',
      storyOutcome: 'Հիմնական արդյունքը (օր.՝ կրթաթոշակ, Erasmus+, աշխատանք)',
      publishStoryBtn: 'Հրապարակել պատմությունը',
      storyPublishedToast: 'Շնորհակալություն․ ձեր ուսանողական պատմությունը հրապարակվեց համայնքի լրահոսում։',
      readStoryBtn: 'Կարդալ ամբողջ պատմությունը',
      eventsSectionTitle: 'Պաշտոնական միջոցառումներ, օլիմպիադաներ և բաց դռների օրեր',
    },
    testimonials: {
      kicker: 'Համայնքի ձայնը',
      title: 'Ուսանողական պատմություններ և կարծիքներ',
      subtitle: 'Իմացեք՝ ինչպես են դիմորդներն ու ուսանողները Երևանից, Գյումրիից, Վանաձորից և Իջևանից ընտրել իրենց բուհը, ստացել կրթաթոշակ կամ մեկնել փոխանակման։',
      outcomeLabel: 'Արդյունքը՝',
      readMoreCta: 'Բոլոր պատմությունները համայնքում',
      shareOwnCta: 'Կիսվել ձեր պատմությամբ',
    },
    dashboardPage: {
      title: 'Անձնական աշխատասենյակ և Fit Score կարգավորումներ',
      subtitle: 'Կառավարեք ձեր ակադեմիական պրոֆիլը, պահպանված ծրագրերը, վերջնաժամկետների օրացույցը և «Ի՞նչ է փոխվել» ծանուցումները։',
      roleTitle: 'Օգտատիրոջ կարգավիճակ (Դեր)',
      roles: {
        applicant: 'Դիմորդ / Ուսանող',
        international: 'Միջազգային ուսանող',
        parent: 'Ծնող / Խորհրդատու',
        lecturer: 'Դասախոս / Գիտաշխատող',
      },
      authNote: 'Մուտքագրված է որպես՝',
      profileTitle: 'Անձնական պրոֆիլ (Fit Score հաշվարկ)',
      budgetLabel: 'Տարեկան առավելագույն բյուջե (ՀՀ դրամ)',
      gpaLabel: 'ՄՈԳ / Ավարտական միջին գնահատական (0–20)',
      englishLabel: 'Անգլերենի մակարդակ',
      preferredField: 'Նախընտրած մասնագիտական ոլորտ',
      preferredLang: 'Նախընտրած ուսուցման լեզու',
      preferredCity: 'Նախընտրած քաղաք',
      preferredDegree: 'Կրթական աստիճան',
      saveProfile: 'Պահպանել և վերահաշվարկել Fit Score-ը',
      profileSavedToast: 'Պրոֆիլը թարմացվեց․ Fit Score ցուցիչները վերահաշվարկված են։',
      savedProgramsTitle: 'Պահպանված կրթական ծրագրեր',
      savedMobilityTitle: 'Պահպանված միջազգային փոխանակումներ',
      savedJobsTitle: 'Պահպանված թափուր հաստիքներ',
      calendarTitle: 'Վերջնաժամկետների անձնական օրացույց',
      daysLeft: 'օր է մնացել',
      changesTitle: '«Ի՞նչ է փոխվել» (Change Detection)',
      changesSubtitle: 'Crawler-ի կողմից արձանագրված վերջին փոփոխությունները բուհերի պաշտոնական կայքերում',
      oldLabel: 'Նախկինը.',
      newLabel: 'Նորը.',
      markRead: 'Նշել կարդացված',
      emptySaved: 'Դեռևս պահպանված տարրեր չկան։ Պահպանեք ծրագրեր որոնման էջից։',
      timeline: {
        title: '2026–2027 ակադեմիական տարվա ինտերակտիվ օրացույց',
        subtitle: 'Սեղմեք ամսվա կամ ժամանակացույցի ցանկացած շերտի վրա՝ դիտելու ընդունելության գրանցման պատուհանները, քննաշրջանները և վերջնաժամկետները։',
        yearLabel: '2026–2027 ուստարի',
        todayMarker: 'Այսօր (30 Նյմ)',
        allFilter: 'Բոլորը',
        deadlinesFilter: 'Վերջնաժամկետներ',
        examsFilter: 'Քննաշրջաններ',
        registrationFilter: 'Գրանցման փուլեր',
        eventsFilter: 'Բաց դռներ և օլիմպիադաներ',
        savedOnly: 'Միայն պահպանվածները',
        allMonths: 'Բոլոր ամիսները',
        inspectorTitle: 'Ընտրված փուլի մանրամասները',
        openProgram: 'Բացել ծրագրի էջը',
        openSource: 'Պաշտոնական էջ',
        savedLabel: 'Պահպանված է',
        windowLabel: 'Ժամանակահատված',
        emptyFiltered: 'Ընտրված ամսվա կամ ֆիլտրի համար միջոցառումներ չկան։',
        passed: 'Անցած փուլ',
      },
    },
    aboutPage: {
      title: 'Մեր մասին և կապ',
      subtitle: 'Ստեղծվել է ՎՊՊՔ ուսանողների կողմից՝ բուհ ընտրելու ընթացքում իրենց առջև ծառացած խնդիրները լուծելու համար։',
      missionTitle: 'Մեր նպատակը',
      missionBody:
        'Հավաքել Հայաստանի բոլոր բուհերի և մարզային մասնաճյուղերի մասին ամենակարևոր տվյալները մեկ պարզ կայքում, որպեսզի դիմորդներն ու քոլեջի շրջանավարտները հեշտությամբ գտնեն իրենց հարմար մասնագիտությունը։',
      pillarsTitle: 'Ինչո՞վ է օգտակար կայքը',
      howItWorksTitle: 'Ինչպե՞ս ենք հավաքում և ստուգում տվյալները',
      step1Title: '01. Միայն պաշտոնական կայքերից',
      step1Body: 'Բոլոր վարձավճարները, քննություններն ու ժամկետները վերցնում ենք բուհերի պաշտոնական էջերից և պարբերաբար թարմացնում։',
      step2Title: '02. Առանց հորինված թվերի',
      step2Body: 'Եթե բուհը որևէ վարձ կամ շեմ դեռ չի հրապարակել, մենք չենք գուշակում և բացահայտ գրում ենք, որ տվյալը հրապարակված չէ։',
      step3Title: '03. Պաշտոնական հղում յուրաքանչյուր քարտում',
      step3Body: 'Յուրաքանչյուր ծրագրի կողքին կա ուղիղ հղում դեպի բուհի կայք, որպեսզի կարողանաք ինքնուրույն էլ համոզվել։',
      partnersTitle: 'Համակարգում ընդգրկված ԲՈՒՀ-եր',
      contactTitle: 'Կապ մեզ հետ',
      contactSubtitle: 'Ունե՞ք հարցեր, առաջարկներ կամ նկատել եք հին տվյալ։ Գրեք մեր ուսանողական թիմին։',
      contactAddressLabel: 'Հասցե',
      contactAddressValue: 'Վանաձոր, ՀՀ (ՎՊՊՔ ուսանողական նախաձեռնություն)',
      contactPhoneLabel: 'Հեռախոսահամար',
      contactEmailLabel: 'Էլ. փոստ',
      contactHoursLabel: 'Կապի եղանակը',
      contactHoursValue: 'Առցանց ձևաթղթով և էլ. փոստով (պատասխանում ենք օրվա ընթացքում)',
      contactNameLabel: 'Անուն Ազգանուն',
      contactSubjectLabel: 'Թեմա',
      contactMsgLabel: 'Ձեր հաղորդագրությունը',
      contactSendBtn: 'Ուղարկել նամակը',
      contactSuccess: 'Շնորհակալություն․ ձեր նամակը ուղարկված է ՎՊՊՔ ուսանողական թիմին։ Կպատասխանենք հնարավորինս արագ։',
      reportTitle: 'Սխալ տվյալի ուղղում կամ համագործակցություն',
      reportSubtitle: 'Նկատե՞լ եք անճշտություն կամ ուզում եք ավելացնել նոր ծրագիր։',
      reportTypeIssue: 'Հաղորդել սխալ տվյալի մասին',
      reportTypePartner: 'Ավելացնել ԲՈՒՀ / համագործակցել',
      reportUniLabel: 'Ուսումնական հաստատություն',
      reportMessageLabel: 'Նկարագրություն կամ պաշտոնական էջի հղում',
      reportEmailLabel: 'Ձեր էլ. փոստը',
      reportSubmit: 'Ուղարկել',
      reportSuccess: 'Շնորհակալություն․ ձեր նշումը ստացվել է, մեր թիմը կստուգի և կթարմացնի։',
      storyLeadTitle: 'Ինչո՞ւ են ՎՊՊՔ ուսանողները ստեղծել այս կայքը',
      storyLeadBody:
        'Սա ստեղծվել է ՎՊՊՔ (Վանաձորի պետական պոլիտեխնիկական քոլեջ) ուսանողների կողմից՝ իրենց առջև ծառացած խնդիրները լուծելու համար։ Երբ քոլեջն ավարտելիս փորձում էինք բուհ ընտրել, վարձավճարները, քննությունները և մարզային մասնաճյուղերի մասին տվյալները ցրված էին տարբեր կայքերում ու անհարմար PDF ֆայլերում։ Այդ պատճառով որոշեցինք ստեղծել մեկ պարզ կայք, որտեղ ամեն ինչ հավաքված է և հեշտ համեմատելի։',
      teamKicker: 'Մեր ուսանողական թիմը',
      teamTitle: 'Ովքե՞ր ենք մենք և ինչ ենք ուզում փոխել',
      teamSubtitle: 'ՎՊՊՔ ուսանողներ ենք, ովքեր անձամբ անցել են բուհ փնտրելու դժվարությունների միջով և ստեղծել են այս պորտալը մյուս ուսանողների ու դիմորդների գործը հեշտացնելու համար։',
      teamMissionLabel: 'Մեր նպատակը',
      impactCitiesLabel: 'Քաղաք Հայաստանում',
      impactCampusesLabel: 'ԲՈՒՀ և մասնաճյուղ',
      impactProgramsLabel: 'Կրթական ծրագիր',
      impactChecksLabel: 'Շաբաթական ստուգում',
    },
    assistant: {
      title: 'Եռալեզու AI Օգնական',
      subtitle: 'Պատասխանում է կայքում հավաքված բուհերի պաշտոնական տվյալների հիման վրա',
      placeholder: 'Հարցրեք վարձերի, քննությունների, բուհերի մասին...',
      send: 'Ուղարկել',
      thinking: 'Փնտրում եմ տվյալները...',
      welcome:
        'Բարև ձեզ։ Ես ՀՀ ԲՈՒՀ Պորտալի AI օգնականն եմ։ Հարցրեք Երևանի և մարզերի բուհերի, մասնաճյուղերի, վարձավճարների ու քննությունների մասին։',
      prompts: [
        'Ո՞ր բուհում է ԻՏ բակալավրիատն ամենամատչելին Երևանում',
        'Ի՞նչ մասնագիտություններ կան ՀԱԱՀ-ում (Ագրարային համալսարան)',
        'Ի՞նչ ծրագրեր կան Գյումրիում, Վանաձորում, Կապանում կամ Գավառում',
      ],
      sourcesLabel: 'Աղբյուրներ.',
    },
    footer: {
      tagline: 'ՀՀ բուհերի և մարզային մասնաճյուղերի պարզ ուղեցույց',
      description:
        'Մեկ հարթակում հավաքված են ՀՀ պետական, մասնավոր, միջազգային բուհերի ու մարզային մասնաճյուղերի վարձավճարները, ընդունելության քննությունները և վերջնաժամկետները։',
      copyright: '© 2026–2027 ՀՀ ԲՈՒՀ Պորտալ',
      homeCopyright: '© 2026–2027',
      basedOn: 'Ստեղծված է ՎՊՊՔ ուսանողների նախաձեռնությամբ',
      navTitle: 'Պորտալի բաժիններ',
      exploreTitle: 'Օգտակար ուղեցույց',
      resourcesTitle: 'Պաշտոնական ռեսուրսներ և կապ',
      coverageCitiesLabel: 'Ընդգրկված քաղաքներ (9)՝',
      coverageCitiesList: 'Երևան, Գյումրի, Վանաձոր, Գավառ, Գորիս, Կապան, Իջևան, Սիսիան, Եղեգնաձոր',
      campusesLabel: 'ԲՈՒՀ և մասնաճյուղ',
      programsLabel: 'Կրթական ծրագիր',
      officialDataNote: 'Տվյալները հավաքագրված են բուհերի պաշտոնական կայքերից · Չհրապարակված թվերը չեն հորինվում',
      exploreLinks: {
        programs: 'Բոլոր ծրագրերի համեմատում',
        branches: 'Երևանի և մարզային մասնաճյուղեր',
        scholarships: 'Կրթաթոշակներ և Erasmus+',
        deadlines: 'Վերջնաժամկետներ և Fit Score',
        reportData: 'Հաղորդել անճշտության մասին',
      },
      officialResources: {
        escs: 'ԿԳՄՍ նախարարություն (escs.am)',
        atc: 'Գնահատման և թեստավորման կենտրոն (atc.am)',
        anqa: 'Որակի ապահովման կենտրոն (anqa.am)',
      },
      locationLabel: 'Վանաձոր, ՀՀ (ՎՊՊՔ ուսանողական թիմ)',
      contactPageLink: 'Գրել ուսանողական թիմին',
    },
  },
  en: {
    brandName: 'Armenia UniPortal',
    nav: {
      home: 'Home',
      programs: 'Programs',
      community: 'Community',
      dashboard: 'Dashboard',
      about: 'About & Contact',
    },
    aiAssistantBtn: 'AI Advisor',
    subBar: {
      officialSources: 'Verified official sources',
      savedCount: 'Saved',
      compareCount: 'Compare',
      register: 'Register',
      account: 'My account',
    },
    registration: {
      title: 'Registration and notifications',
      name: 'Name',
      email: 'Email',
      emailAlerts: 'Email me about updates to my saved programs',
      note: 'Saved programs and notification preferences stay on this device. Email delivery requires a configured mail service.',
      save: 'Save',
      close: 'Close',
      saved: 'Your details were saved on this device.',
    },
    hero: {
      kicker: 'Simple Guide to Armenian Universities',
      title: 'Compare Armenian university programs, tuition fees, and entrance exams in one place',
      subtitle:
        'Clear information from official state, private, international, and regional university websites—with quick comparison and an AI helper.',
      searchPlaceholder: 'Try: "IT bachelor in Yerevan, taught in Armenian, under 1M AMD per year"',
      smartAiBtn: 'AI Smart Search',
      aiParsing: 'Analyzing...',
      quickExamplesLabel: 'Try a query:',
      examples: [
        'IT bachelor in Yerevan in Armenian under 1,000,000 AMD',
        'Agriculture, winemaking, or architecture at ANAU or NUACA',
        'University programs in Gyumri, Vanadzor, Kapan, or Ijevan',
      ],
      parsedLabel: 'AI extracted search parameters:',
      clearFilters: 'Reset filters',
    },
    filters: {
      title: 'Quick & Advanced Filters',
      university: 'University',
      allUniversities: 'All Universities',
      city: 'City',
      allCities: 'All Cities',
      yerevan: 'Yerevan',
      gyumri: 'Gyumri',
      vanadzor: 'Vanadzor',
      gavar: 'Gavar',
      goris: 'Goris',
      kapan: 'Kapan',
      ijevan: 'Ijevan',
      sisian: 'Sisian',
      yeghegnadzor: 'Yeghegnadzor',
      degree: 'Degree Level',
      allDegrees: 'All Degrees',
      bachelor: 'Bachelor',
      master: 'Master',
      phd: 'PhD / Doctoral',
      language: 'Language',
      allLanguages: 'All Languages',
      hy: 'Armenian',
      en: 'English',
      ru: 'Russian',
      fr: 'French / Armenian',
      field: 'Academic Field',
      allFields: 'All Fields',
      maxTuition: 'Max Annual Tuition (AMD)',
      scholarshipOnly: 'Scholarships or state-funded seats only',
      resultsCount: 'Programs found',
      sortBy: 'Sort by:',
      sortFit: 'Best Fit Score',
      sortTuitionAsc: 'Tuition: Low to High',
      sortTuitionDesc: 'Tuition: High to Low',
      noResults: 'No programs match your current criteria. Try increasing the budget limit or resetting filters.',
    },
    fields: {
      it: 'Information Technology',
      engineering: 'Engineering & Architecture',
      economics: 'Economics & Business',
      medicine: 'Medicine & Sports',
      law: 'Law & Public Governance',
      humanities: 'Humanities & Pedagogy',
      sciences: 'Natural Sciences',
      agriculture: 'Agrarian Sciences & Enology',
      arts: 'Arts, Music & Cinema',
    },
    program: {
      fitScore: 'Fit Score',
      annualTuition: 'Annual Tuition',
      amdPerYear: 'AMD / yr',
      duration: 'Duration',
      years: 'yrs',
      language: 'Language',
      deadline: 'Application Deadline',
      scholarshipYes: 'Scholarships / waivers available',
      scholarshipNo: 'Tuition-only track',
      unpublished: 'Not published by the university',
      compare: 'Compare',
      compared: 'Selected',
      save: 'Save',
      saved: 'Saved',
      details: 'Program Profile',
      trustLens: 'Trust Lens',
      examsTitle: 'Entrance Exams & Passing Thresholds',
      documentsTitle: 'Required Documents',
      curriculumTitle: 'Curriculum Overview',
      mobilityTitle: 'Internships & International Exchange',
      minScore: 'Min passing score:',
      matchReasonLabel: 'Matched:',
      matchCurriculum: 'Curriculum',
      matchQualification: 'Degree title',
      matchExams: 'Exam',
      matchAltTitle: 'Alt title',
      matchField: 'Field',
      matchBranch: 'Campus',
      activeKeywordsLabel: 'Highlighted keywords:',
      keywordFilterPlaceholder: 'Filter by keyword, exam, university...',
    },
    compare: {
      trayTitle: 'Compare Programs (2–4 programs)',
      openMatrix: 'Open Comparison Table',
      clear: 'Clear',
      minTwoNotice: 'Select at least 2 programs to compare side-by-side',
      maxFourNotice: 'You can compare up to 4 programs simultaneously',
      modalTitle: 'Side-by-Side Academic Comparison',
      rowUniversity: 'University & Location',
      rowTuition: 'Annual Tuition, Waivers & Scholarships',
      rowDuration: 'Duration & Qualification',
      rowLanguage: 'Language of Instruction',
      rowExams: 'Admissions Exams & Min Scores',
      rowDocuments: 'Required Documents',
      rowDeadline: 'Application Deadline',
      rowMobility: 'Internships & Exchange Opportunities',
      close: 'Close',
    },
    trustLens: {
      title: 'Trust Lens — Evidence Verifier',
      subtitle: 'Official institutional source & audit trail for this data point',
      officialUrl: 'Official University URL',
      pageTitle: 'Source Page Title',
      exactSnippet: 'Exact Original Snippet',
      collectedAt: 'Collected On',
      verifiedAt: 'Last Verified On',
      contentHash: 'Content Hash',
      notPublishedBanner: 'This information has not been published by the university. The portal strictly prohibits guessing or fabricating missing figures.',
      openOriginal: 'Open Official Source',
      close: 'Close',
    },
    programsPage: {
      title: 'All Armenian Universities, Programs & Mobility',
      subtitle: 'Complete catalog of accredited state, private, international, and regional Armenian universities plus international exchange opportunities.',
      tabUniversities: 'Universities Directory',
      tabPrograms: 'Programs Catalog',
      tabMobility: 'Exchange & Mobility',
      uniTypeState: 'State University',
      uniTypePrivate: 'Private University',
      uniTypeIntl: 'International / Intergovernmental',
      allTypes: 'All Types',
      campusAll: 'Main Campuses & Branches',
      campusMain: 'Main Campuses Only',
      campusBranch: 'Regional Branches Only',
      branchLabel: 'Branch',
      founded: 'Founded',
      students: 'Students',
      faculties: 'Faculties & Institutes',
      programsCount: 'programs',
      visitWebsite: 'Official Website',
      viewUniDetails: 'University Profile',
      hostCountry: 'Host Country',
      fundingFull: 'Full Funding',
      fundingPartial: 'Partial Funding',
      eligibility: 'Eligibility Criteria',
      partnerUnis: 'Partner Armenian Universities',
    },
    communityPage: {
      title: 'Student Community & Career Board',
      subtitle: 'Real student stories, campus events, and university teaching or research openings in one place.',
      tabNews: 'Student News & Events',
      tabJobs: 'Academic Career Board',
      filterByUni: 'Filter by University',
      filterByCategory: 'Event Category',
      allCategories: 'All Categories',
      catConference: 'Conference',
      catOlympiad: 'Olympiad',
      catHackathon: 'Hackathon',
      catOpenDay: 'Open Day',
      catAdmissions: 'Admissions',
      jobDegreeReq: 'Required Degree',
      jobMaster: 'Master’s Degree',
      jobPhd: 'PhD / Candidate',
      jobDoctor: 'Doctor of Sciences',
      jobEmployment: 'Employment Type',
      jobFullTime: 'Full-Time',
      jobPartTime: 'Part-Time',
      applyOnline: 'Apply Online',
      applied: 'Applied',
      subscribeAlerts: 'Subscribe to New Vacancy Alerts',
      subscribedAlerts: 'Subscribed to Vacancy Alerts',
      submitApplication: 'Submit Academic Application',
      applicantName: 'Full Name',
      applicantEmail: 'Email Address',
      coverNote: 'Cover Note / Research & Teaching Summary',
      applicationSuccess: 'Your application has been recorded and forwarded to the university selection committee.',
      storiesSectionTitle: 'Student Stories & Campus Perspectives',
      storiesSectionSubtitle: 'Verified student and alumni stories from Yerevan and regional Armenian campuses covering admissions, scholarships, and career outcomes.',
      storiesTabBadge: 'Student Stories',
      shareStoryBtn: 'Share Your Student Story',
      closeFormBtn: 'Close Form',
      storyFormTitle: 'Publish Your University Experience',
      storyStudentName: 'Your Full Name',
      storyUniversity: 'University or Regional Branch',
      storyProgram: 'Program & Year',
      storyHeadline: 'Story Headline',
      storyText: 'Your experience (how you chose your track and what changed)',
      storyOutcome: 'Key Outcome (e.g. scholarship, Erasmus+, internship)',
      publishStoryBtn: 'Publish Student Story',
      storyPublishedToast: 'Thank you! Your student story has been added to the Community feed.',
      readStoryBtn: 'Read full story',
      eventsSectionTitle: 'Official Campus Events, Olympiads & Open Days',
    },
    testimonials: {
      kicker: 'Student Voices',
      title: 'Student Testimonials',
      subtitle: 'Real outcomes from students across Yerevan, Gyumri, Vanadzor, and Ijevan who compared verified programs, earned scholarships, or joined global exchanges.',
      outcomeLabel: 'Outcome:',
      readMoreCta: 'Explore all stories in Community',
      shareOwnCta: 'Share your story',
    },
    dashboardPage: {
      title: 'Personal Workspace & Fit Score Settings',
      subtitle: 'Manage your academic role, Fit Score criteria, saved lists, personal deadlines calendar, and tracked website change alerts.',
      roleTitle: 'User Role',
      roles: {
        applicant: 'Applicant / Student',
        international: 'International Student',
        parent: 'Parent / Counselor',
        lecturer: 'Lecturer / Researcher',
      },
      authNote: 'Signed in as:',
      profileTitle: 'Personal Profile (Fit Score Engine)',
      budgetLabel: 'Max Annual Budget (AMD)',
      gpaLabel: 'GPA / Average Grade (0–20)',
      englishLabel: 'English Proficiency',
      preferredField: 'Preferred Field',
      preferredLang: 'Preferred Language',
      preferredCity: 'Preferred City',
      preferredDegree: 'Target Degree',
      saveProfile: 'Save & Recalculate Fit Scores',
      profileSavedToast: 'Profile saved. Fit Scores recalculated across all programs.',
      savedProgramsTitle: 'Saved Educational Programs',
      savedMobilityTitle: 'Saved Exchange Programs',
      savedJobsTitle: 'Saved Academic Vacancies',
      calendarTitle: 'Personal Deadlines Calendar',
      daysLeft: 'days left',
      changesTitle: 'What Changed? (Change Detection)',
      changesSubtitle: 'Recent official updates detected by our automated university crawler',
      oldLabel: 'Previous:',
      newLabel: 'Updated:',
      markRead: 'Mark as read',
      emptySaved: 'No saved items yet. Save programs or vacancies from the catalog.',
      timeline: {
        title: '2026–2027 Interactive Academic Calendar Timeline',
        subtitle: 'Click any month or timeline bar to inspect registration windows, unified exam periods, and your saved application deadlines.',
        yearLabel: 'Academic Year 2026–2027',
        todayMarker: 'Today (Nov 30)',
        allFilter: 'All',
        deadlinesFilter: 'Deadlines',
        examsFilter: 'Exam Periods',
        registrationFilter: 'Registration',
        eventsFilter: 'Events & Open Days',
        savedOnly: 'My Saved Only',
        allMonths: 'All Months',
        inspectorTitle: 'Selected Milestone Details',
        openProgram: 'View Program Profile',
        openSource: 'Official Website',
        savedLabel: 'Saved',
        windowLabel: 'Window',
        emptyFiltered: 'No milestones match this month or filter.',
        passed: 'Completed',
      },
    },
    aboutPage: {
      title: 'About Us & Contact',
      subtitle: 'Created by VSPC (ՎՊՊՔ) students to solve the real difficulties we faced when choosing a university.',
      missionTitle: 'Our Goal',
      missionBody:
        'Bring together tuition fees, exam rules, and regional campus programs across Armenia in one plain website so college graduates, high schoolers, and parents can compare options easily.',
      pillarsTitle: 'How the Portal Helps',
      howItWorksTitle: 'How We Check Data',
      step1Title: '01. Official Websites Only',
      step1Body: 'We take tuition fees, exam subjects, and deadlines directly from official university pages and keep them updated.',
      step2Title: '02. No Made-Up Numbers',
      step2Body: 'If a university has not published a fee or threshold, we do not guess—we state clearly that it is unpublished.',
      step3Title: '03. Direct Official Links',
      step3Body: 'Every program card links straight to the university’s official source page so you can verify it yourself.',
      partnersTitle: 'Covered Armenian Universities',
      contactTitle: 'Contact Us',
      contactSubtitle: 'Have a question, suggestion, or spotted outdated info? Write to our student team.',
      contactAddressLabel: 'Location',
      contactAddressValue: 'Vanadzor, Armenia (VSPC Student Initiative)',
      contactPhoneLabel: 'Phone',
      contactEmailLabel: 'Email',
      contactHoursLabel: 'How We Respond',
      contactHoursValue: 'Via the online form & email (we reply within the day)',
      contactNameLabel: 'Full Name',
      contactSubjectLabel: 'Subject',
      contactMsgLabel: 'Message',
      contactSendBtn: 'Send Message',
      contactSuccess: 'Thank you! Your message has been sent to the VSPC student team. We will reply soon.',
      reportTitle: 'Fix Data or Suggest a University',
      reportSubtitle: 'Spotted an outdated fee or want us to add a campus program?',
      reportTypeIssue: 'Report Outdated Info',
      reportTypePartner: 'Suggest a University / Program',
      reportUniLabel: 'University',
      reportMessageLabel: 'Details or Official Source URL',
      reportEmailLabel: 'Your Email',
      reportSubmit: 'Send Note',
      reportSuccess: 'Thank you! Our student team will review and update this.',
      storyLeadTitle: 'Why VSPC (ՎՊՊՔ) Students Created This Portal',
      storyLeadBody:
        'This portal was built by students of VSPC (Vanadzor State Polytechnic College) to solve the problems we ran into ourselves. When finishing college and looking for a university, tuition fees, exam requirements, and regional branch details were scattered across dozens of confusing sites and PDFs. So we built one simple, clear place for everyone.',
      teamKicker: 'Our Student Team',
      teamTitle: 'Who Built This & What We Aim to Solve',
      teamSubtitle: 'We are VSPC students who faced the exact same admissions maze and built this site to make choosing a university simpler for future applicants.',
      teamMissionLabel: 'Main Focus',
      impactCitiesLabel: 'Armenian Cities',
      impactCampusesLabel: 'Campuses & Branches',
      impactProgramsLabel: 'Programs Listed',
      impactChecksLabel: 'Checks Per Week',
    },
    assistant: {
      title: 'Trilingual AI Helper',
      subtitle: 'Answers using the official university information collected on this site',
      placeholder: 'Ask about tuition, entrance exams, or scholarships...',
      send: 'Send',
      thinking: 'Looking up details...',
      welcome:
        'Hello! I am the Armenia UniPortal AI Helper. Ask me about programs, tuition fees, regional branches, and entrance exams across Armenia.',
      prompts: [
        'Which IT bachelor program in Yerevan is most affordable?',
        'What programs does ANAU (Agrarian University) offer?',
        'What universities operate in Gyumri, Vanadzor, Kapan, or Gavar?',
      ],
      sourcesLabel: 'Sources:',
    },
    footer: {
      tagline: 'Simple Guide to Armenian Universities & Regional Campuses',
      description:
        'Tuition fees, entrance exams, deadlines, and regional branch details across Armenia’s state, private, and international universities in one clear place.',
      copyright: '© 2026–2027 Armenia UniPortal',
      homeCopyright: '© 2026–2027',
      basedOn: 'Created by VSPC (ՎՊՊՔ) Students',
      navTitle: 'Sections',
      exploreTitle: 'Quick Guide',
      resourcesTitle: 'Official Resources & Contact',
      coverageCitiesLabel: 'Covered Cities (9):',
      coverageCitiesList: 'Yerevan, Gyumri, Vanadzor, Gavar, Goris, Kapan, Ijevan, Sisian, Yeghegnadzor',
      campusesLabel: 'Campuses & Branches',
      programsLabel: 'Academic Programs',
      officialDataNote: 'Sourced from official university websites · Unpublished data is never fabricated',
      exploreLinks: {
        programs: 'Compare all programs',
        branches: 'Yerevan & regional campuses',
        scholarships: 'Scholarships & Erasmus+ mobility',
        deadlines: 'Deadlines & Fit Score',
        reportData: 'Report outdated info',
      },
      officialResources: {
        escs: 'Ministry of Education (escs.am)',
        atc: 'Assessment & Testing Center (atc.am)',
        anqa: 'Quality Assurance Center (anqa.am)',
      },
      locationLabel: 'Vanadzor, Armenia (VSPC Student Initiative)',
      contactPageLink: 'Contact the student team',
    },
  },
  ru: {
    brandName: 'Портал ВУЗов РА',
    nav: {
      home: 'Главная',
      programs: 'Программы',
      community: 'Сообщество',
      dashboard: 'Кабинет',
      about: 'О нас и контакты',
    },
    aiAssistantBtn: 'AI Консультант',
    subBar: {
      officialSources: 'Проверенные официальные источники',
      savedCount: 'Сохранено',
      compareCount: 'Сравнение',
      register: 'Регистрация',
      account: 'Мой профиль',
    },
    registration: {
      title: 'Регистрация и уведомления',
      name: 'Имя',
      email: 'Эл. почта',
      emailAlerts: 'Присылать изменения по сохранённым программам на эл. почту',
      note: 'Программы и настройки уведомлений хранятся на этом устройстве. Для отправки писем нужна настройка почтового сервиса.',
      save: 'Сохранить',
      close: 'Закрыть',
      saved: 'Данные сохранены на этом устройстве.',
    },
    hero: {
      kicker: 'Простой навигатор по вузам Армении',
      title: 'Сравнивайте программы, стоимость и экзамены всех вузов Армении в одном месте',
      subtitle:
        'Понятная информация с официальных сайтов государственных, частных, международных и региональных вузов с быстрым сравнением и AI-помощником.',
      searchPlaceholder: 'Например: «Бакалавриат по ИТ в Ереване, на армянском, до 1 млн драмов в год»',
      smartAiBtn: 'AI Поиск',
      aiParsing: 'Анализ...',
      quickExamplesLabel: 'Примеры запросов:',
      examples: [
        'ИТ бакалавриат в Ереване, на армянском, до 1 млн драмов',
        'Аграрные науки, виноделие или архитектура в НАУА и НУАСА',
        'Программы обучения в Гюмри, Ванадзоре, Капане или Иджеване',
      ],
      parsedLabel: 'AI распознал параметры запроса:',
      clearFilters: 'Сбросить фильтры',
    },
    filters: {
      title: 'Быстрые и расширенные фильтры',
      university: 'ВУЗ',
      allUniversities: 'Все вузы',
      city: 'Город',
      allCities: 'Все города',
      yerevan: 'Ереван',
      gyumri: 'Гюмри',
      vanadzor: 'Ванадзор',
      gavar: 'Гавар',
      goris: 'Горис',
      kapan: 'Капан',
      ijevan: 'Иджеван',
      sisian: 'Сисиан',
      yeghegnadzor: 'Ехегнадзор',
      degree: 'Степень',
      allDegrees: 'Все степени',
      bachelor: 'Бакалавриат',
      master: 'Магистратура',
      phd: 'Аспирантура (PhD)',
      language: 'Язык обучения',
      allLanguages: 'Все языки',
      hy: 'Армянский',
      en: 'Английский',
      ru: 'Русский',
      fr: 'Французский / Армянский',
      field: 'Направление',
      allFields: 'Все направления',
      maxTuition: 'Макс. годовая плата (AMD)',
      scholarshipOnly: 'Только с наличием грантов / стипендий',
      resultsCount: 'Найдено программ',
      sortBy: 'Сортировка:',
      sortFit: 'По Fit Score',
      sortTuitionAsc: 'Цена: по возрастанию',
      sortTuitionDesc: 'Цена: по убыванию',
      noResults: 'Программы по заданным параметрам не найдены. Попробуйте увеличить бюджет или сбросить фильтры.',
    },
    fields: {
      it: 'Информационные технологии',
      engineering: 'Инженерия и архитектура',
      economics: 'Экономика и бизнес',
      medicine: 'Медицина и спорт',
      law: 'Юриспруденция и управление',
      humanities: 'Гуманитарные и педагогика',
      sciences: 'Естественные науки',
      agriculture: 'Аграрные науки и виноделие',
      arts: 'Искусство, музыка и кино',
    },
    program: {
      fitScore: 'Fit Score',
      annualTuition: 'Стоимость в год',
      amdPerYear: 'AMD / год',
      duration: 'Длительность',
      years: 'г./лет',
      language: 'Язык',
      deadline: 'Крайний срок',
      scholarshipYes: 'Есть гранты / скидки',
      scholarshipNo: 'Только платное обучение',
      unpublished: 'Вуз не опубликовал данную информацию',
      compare: 'Сравнить',
      compared: 'Выбрано',
      save: 'Сохранить',
      saved: 'Сохранено',
      details: 'Подробнее',
      trustLens: 'Trust Lens',
      examsTitle: 'Вступительные экзамены и проходные баллы',
      documentsTitle: 'Необходимые документы',
      curriculumTitle: 'Краткий учебный план',
      mobilityTitle: 'Стажировки и международный обмен',
      minScore: 'Проходной минимум:',
      matchReasonLabel: 'Совпадение:',
      matchCurriculum: 'Учебный план',
      matchQualification: 'Квалификация',
      matchExams: 'Экзамен',
      matchAltTitle: 'Название',
      matchField: 'Направление',
      matchBranch: 'Тип кампуса',
      activeKeywordsLabel: 'Подсвеченные слова:',
      keywordFilterPlaceholder: 'Поиск по названию, экзамену, вузу...',
    },
    compare: {
      trayTitle: 'Сравнение программ (2–4 программы)',
      openMatrix: 'Открыть таблицу сравнения',
      clear: 'Очистить',
      minTwoNotice: 'Выберите минимум 2 программы для сравнения',
      maxFourNotice: 'Можно сравнить не более 4 программ одновременно',
      modalTitle: 'Параллельное сравнение образовательных программ',
      rowUniversity: 'Университет и город',
      rowTuition: 'Годовая плата, скидки и стипендии',
      rowDuration: 'Срок обучения и квалификация',
      rowLanguage: 'Язык обучения',
      rowExams: 'Экзамены и минимальный балл',
      rowDocuments: 'Требуемые документы',
      rowDeadline: 'Крайний срок подачи',
      rowMobility: 'Стажировки и программы обмена',
      close: 'Закрыть',
    },
    trustLens: {
      title: 'Trust Lens — Линза доказательств',
      subtitle: 'Официальный первоисточник и история проверки данных',
      officialUrl: 'Официальный URL сайта вуза',
      pageTitle: 'Заголовок страницы-источника',
      exactSnippet: 'Оригинальная цитата (Exact Snippet)',
      collectedAt: 'Дата сбора',
      verifiedAt: 'Дата последней проверки',
      contentHash: 'Хэш контента',
      notPublishedBanner: 'Данная информация не опубликована университетом. Система строго исключает домыслы и генерацию вымышленных цифр.',
      openOriginal: 'Открыть официальную страницу',
      close: 'Закрыть',
    },
    programsPage: {
      title: 'Все вузы Армении, программы и мобильность',
      subtitle: 'Полный каталог аккредитованных государственных, частных, международных и региональных вузов РА.',
      tabUniversities: 'Каталог ВУЗов',
      tabPrograms: 'Образовательные программы',
      tabMobility: 'Международный обмен',
      uniTypeState: 'Государственный вуз',
      uniTypePrivate: 'Частный вуз',
      uniTypeIntl: 'Международный / Межгосударственный',
      allTypes: 'Все типы',
      campusAll: 'Головные вузы и филиалы',
      campusMain: 'Только головные вузы',
      campusBranch: 'Только региональные филиалы',
      branchLabel: 'Филиал',
      founded: 'Основан в',
      students: 'Студентов',
      faculties: 'Факультеты и институты',
      programsCount: 'программ',
      visitWebsite: 'Официальный сайт',
      viewUniDetails: 'Профиль вуза',
      hostCountry: 'Принимающая страна',
      fundingFull: 'Полное финансирование',
      fundingPartial: 'Частичное финансирование',
      eligibility: 'Требования к участникам',
      partnerUnis: 'Партнерские вузы РА',
    },
    communityPage: {
      title: 'Студенческое сообщество и карьера',
      subtitle: 'Истории студентов, мероприятия вузов и открытые преподавательские вакансии в одном разделе.',
      tabNews: 'Студенческие новости и события',
      tabJobs: 'Академическая карьера (Вакансии)',
      filterByUni: 'Фильтр по ВУЗу',
      filterByCategory: 'Категория',
      allCategories: 'Все',
      catConference: 'Конференция',
      catOlympiad: 'Олимпиада',
      catHackathon: 'Хакатон',
      catOpenDay: 'День открытых дверей',
      catAdmissions: 'Приемная кампания',
      jobDegreeReq: 'Требуемая степень',
      jobMaster: 'Магистр',
      jobPhd: 'Кандидат наук (PhD)',
      jobDoctor: 'Доктор наук',
      jobEmployment: 'Занятость',
      jobFullTime: 'Полная ставка',
      jobPartTime: 'Совместительство',
      applyOnline: 'Подать заявку',
      applied: 'Заявка отправлена',
      subscribeAlerts: 'Подписаться на уведомления о вакансиях',
      subscribedAlerts: 'Вы подписаны на уведомления',
      submitApplication: 'Отправить конкурсную заявку',
      applicantName: 'ФИО',
      applicantEmail: 'Электронная почта',
      coverNote: 'Сопроводительное письмо / описание научного опыта',
      applicationSuccess: 'Ваша заявка зарегистрирована и передана конкурсной комиссии вуза.',
      storiesSectionTitle: 'Студенческие истории и опыт поступления',
      storiesSectionSubtitle: 'Реальные истории студентов и выпускников из Еревана и региональных филиалов о выборе программы, грантах и карьерном старте.',
      storiesTabBadge: 'Истории студентов',
      shareStoryBtn: 'Поделиться своей историей',
      closeFormBtn: 'Скрыть форму',
      storyFormTitle: 'Опубликуйте свою студенческую историю',
      storyStudentName: 'Имя и фамилия',
      storyUniversity: 'ВУЗ или региональный филиал',
      storyProgram: 'Специальность и курс',
      storyHeadline: 'Заголовок истории',
      storyText: 'Ваш опыт (как выбирали направление и к чему это привело)',
      storyOutcome: 'Ключевой результат (например, грант, Erasmus+, работа)',
      publishStoryBtn: 'Опубликовать историю',
      storyPublishedToast: 'Спасибо! Ваша студенческая история добавлена в ленту сообщества.',
      readStoryBtn: 'Читать полностью',
      eventsSectionTitle: 'Официальные события, олимпиады и дни открытых дверей',
    },
    testimonials: {
      kicker: 'Голос студентов',
      title: 'Истории и отзывы студентов',
      subtitle: 'Узнайте, как студенты из Еревана, Гюмри, Ванадзора и Иджевана выбрали вуз, получили стипендии и прошли международные обмены.',
      outcomeLabel: 'Результат:',
      readMoreCta: 'Все истории в разделе Сообщество',
      shareOwnCta: 'Поделиться историей',
    },
    dashboardPage: {
      title: 'Личный кабинет и настройка Fit Score',
      subtitle: 'Управляйте академическим профилем, сохраненными программами, календарем дедлайнов и уведомлениями об изменениях.',
      roleTitle: 'Роль пользователя',
      roles: {
        applicant: 'Абитуриент / Студент',
        international: 'Иностранный студент',
        parent: 'Родитель / Консультант',
        lecturer: 'Преподаватель / Исследователь',
      },
      authNote: 'Вы вошли как:',
      profileTitle: 'Личный профиль (Расчет Fit Score)',
      budgetLabel: 'Макс. годовой бюджет (AMD)',
      gpaLabel: 'Средний балл / GPA (0–20)',
      englishLabel: 'Уровень английского',
      preferredField: 'Предпочитаемое направление',
      preferredLang: 'Язык обучения',
      preferredCity: 'Город',
      preferredDegree: 'Степень',
      saveProfile: 'Сохранить и пересчитать Fit Score',
      profileSavedToast: 'Профиль обновлен. Показатели Fit Score пересчитаны.',
      savedProgramsTitle: 'Сохраненные образовательные программы',
      savedMobilityTitle: 'Сохраненные программы обмена',
      savedJobsTitle: 'Сохраненные вакансии',
      calendarTitle: 'Персональный календарь дедлайнов',
      daysLeft: 'дн. осталось',
      changesTitle: 'Что изменилось? (Change Detection)',
      changesSubtitle: 'Последние изменения, зафиксированные краулером на сайтах вузов',
      oldLabel: 'Было:',
      newLabel: 'Стало:',
      markRead: 'Отметить прочитанным',
      emptySaved: 'Пока нет сохраненных позиций. Сохраните программы из каталога.',
      timeline: {
        title: 'Интерактивный календарь 2026–2027 учебного года',
        subtitle: 'Нажмите на любой месяц или полосу на шкале, чтобы увидеть окна регистрации, экзаменационные сессии и ваши дедлайны.',
        yearLabel: '2026–2027 учебный год',
        todayMarker: 'Сегодня (30 ноя)',
        allFilter: 'Все',
        deadlinesFilter: 'Дедлайны',
        examsFilter: 'Экзамены',
        registrationFilter: 'Регистрация',
        eventsFilter: 'События и олимпиады',
        savedOnly: 'Только сохраненные',
        allMonths: 'Все месяцы',
        inspectorTitle: 'Детали выбранного этапа',
        openProgram: 'Открыть программу',
        openSource: 'Официальный сайт',
        savedLabel: 'Сохранено',
        windowLabel: 'Период',
        emptyFiltered: 'По выбранному фильтру или месяцу событий не найдено.',
        passed: 'Завершено',
      },
    },
    aboutPage: {
      title: 'О проекте и контакты',
      subtitle: 'Создано студентами ВГПК (ՎՊՊՔ), чтобы решить реальные трудности при выборе вуза.',
      missionTitle: 'Наша цель',
      missionBody:
        'Собрать стоимость обучения, список экзаменов и программы столичных и региональных филиалов в одном простом сайте, чтобы выпускникам колледжей и школ было легче ориентироваться.',
      pillarsTitle: 'Чем полезен сайт',
      howItWorksTitle: 'Как мы собираем данные',
      step1Title: '01. Только с официальных сайтов',
      step1Body: 'Мы берем цены, экзамены и сроки подачи прямо с официальных страниц вузов и регулярно обновляем их.',
      step2Title: '02. Без выдуманных цифр',
      step2Body: 'Если вуз не опубликовал стоимость или проходной балл, мы не угадываем — честно пишем, что данных нет.',
      step3Title: '03. Прямая ссылка в каждой карточке',
      step3Body: 'Рядом с каждой программой есть ссылка на сайт вуза, чтобы вы могли все проверить самостоятельно.',
      partnersTitle: 'Вузы в системе',
      contactTitle: 'Связаться с нами',
      contactSubtitle: 'Есть вопрос, предложение или заметили неточность? Напишите нашей студенческой команде.',
      contactAddressLabel: 'Где мы',
      contactAddressValue: 'Ванадзор, РА (Студенческая инициатива ВГПК / ՎՊՊՔ)',
      contactPhoneLabel: 'Телефон',
      contactEmailLabel: 'Email',
      contactHoursLabel: 'Как мы отвечаем',
      contactHoursValue: 'Через форму на сайте или по почте (отвечаем в течение дня)',
      contactNameLabel: 'ФИО',
      contactSubjectLabel: 'Тема',
      contactMsgLabel: 'Сообщение',
      contactSendBtn: 'Отправить сообщение',
      contactSuccess: 'Спасибо! Ваше сообщение отправлено студенческой команде ВГПК. Мы скоро ответим.',
      reportTitle: 'Исправить данные или добавить вуз',
      reportSubtitle: 'Заметили старую цену или хотите дополнить каталог?',
      reportTypeIssue: 'Сообщить об ошибке в данных',
      reportTypePartner: 'Предложить вуз / программу',
      reportUniLabel: 'Учебное заведение',
      reportMessageLabel: 'Описание или официальная ссылка',
      reportEmailLabel: 'Ваш Email',
      reportSubmit: 'Отправить',
      reportSuccess: 'Спасибо! Наша команда проверит и обновит информацию.',
      storyLeadTitle: 'Почему студенты ВГПК (ՎՊՊՔ) создали этот сайт',
      storyLeadBody:
        'Этот портал создан студентами ВГПК (Ванадзорского государственного политехнического колледжа), чтобы решить проблемы, с которыми мы столкнулись сами. Когда после колледжа мы выбирали вуз, цены, правила экзаменов и данные о региональных филиалах были разбросаны по неудобным PDF и разным сайтам. Поэтому мы собрали все в одном понятном месте.',
      teamKicker: 'Наша студенческая команда',
      teamTitle: 'Кто сделал этот проект и зачем',
      teamSubtitle: 'Мы студенты ВГПК, которые сами прошли через сложности поиска вуза и решили сделать понятный справочник для других абитуриентов и студентов.',
      teamMissionLabel: 'Главная цель',
      impactCitiesLabel: 'Городов Армении',
      impactCampusesLabel: 'ВУЗов и филиалов',
      impactProgramsLabel: 'Программ в базе',
      impactChecksLabel: 'Проверок в неделю',
    },
    assistant: {
      title: 'Трехъязычный AI Помощник',
      subtitle: 'Отвечает по официальным данным вузов, собранным на сайте',
      placeholder: 'Спросите о стоимости, экзаменах или стипендиях...',
      send: 'Отправить',
      thinking: 'Ищу информацию...',
      welcome:
        'Здравствуйте! Я AI-помощник Портала ВУЗов РА. Спрашивайте о программах, ценах, филиалах и экзаменах в вузах Армении.',
      prompts: [
        'Где в Ереване самый доступный бакалавриат по ИТ?',
        'Какие специальности есть в НАУА (Аграрном университете)?',
        'Какие вузы работают в Гюмри, Ванадзоре, Капане и Гаваре?',
      ],
      sourcesLabel: 'Источники:',
    },
    footer: {
      tagline: 'Простой справочник вузов и филиалов Армении',
      description:
        'Стоимость обучения, вступительные экзамены, сроки подачи и данные о региональных филиалах государственных, частных и международных вузов РА в одном месте.',
      copyright: '© 2026–2027 Портал ВУЗов РА',
      homeCopyright: '© 2026–2027',
      basedOn: 'Создано по инициативе студентов ВГПК (ՎՊՊՔ)',
      navTitle: 'Разделы портала',
      exploreTitle: 'Полезные разделы',
      resourcesTitle: 'Официальные ресурсы и связь',
      coverageCitiesLabel: 'Города в базе (9):',
      coverageCitiesList: 'Ереван, Гюмри, Ванадзор, Гавар, Горис, Капан, Иджеван, Сисиан, Ехегнадзор',
      campusesLabel: 'ВУЗов и филиалов',
      programsLabel: 'Образовательных программ',
      officialDataNote: 'Данные взяты с официальных сайтов вузов · Неопубликованные цифры не выдумываются',
      exploreLinks: {
        programs: 'Сравнение всех программ',
        branches: 'Ереван и региональные филиалы',
        scholarships: 'Стипендии и обмены Erasmus+',
        deadlines: 'Дедлайны и расчет Fit Score',
        reportData: 'Сообщить о неточности',
      },
      officialResources: {
        escs: 'Министерство образования РА (escs.am)',
        atc: 'Центр оценки и тестирования (atc.am)',
        anqa: 'Центр обеспечения качества (anqa.am)',
      },
      locationLabel: 'Ванадзор, РА (Студенческая команда ВГПК)',
      contactPageLink: 'Написать студенческой команде',
    },
  },
};

export function formatAmd(amount: number | null, lang: Lang): string {
  if (amount === null) return I18N[lang].program.unpublished;
  const formatted = new Intl.NumberFormat('en-US').format(amount);
  const unit = lang === 'hy' ? 'ՀՀ դրամ' : 'AMD';
  return `${formatted} ${unit}`;
}
