import type { Locale } from '../types/tarland';

export interface UiDictionary {
  nav: {
    home: string;
    about: string;
    services: string;
    tours: string;
    blog: string;
    contact: string;
    whatsappOrder: string;
    adminPanel: string;
    selectLanguage: string;
    openMenu: string;
    closeMenu: string;
    mainMenuAria: string;
    mobileMenuAria: string;
    homeAria: string;
    quickOrderTitle: string;
  };
  common: {
    viewDetails: string;
    orderNow: string;
    orderViaWhatsapp: string;
    searchTours: string;
    searchPlaceholder: string;
    allTypes: string;
    anyBudget: string;
    perPerson: string;
    days: string;
    nights: string;
    reviews: string;
    fromPrice: string;
    toursCount: string;
    readMore: string;
    minRead: string;
    previous: string;
    next: string;
    resetFilters: string;
    backToList: string;
    share: string;
    save: string;
    saved: string;
    loading: string;
    loadingTitle: string;
    loadingSubtitle: string;
    noResults: string;
    allOffers: string;
    toursTab: string;
    packagesTab: string;
    subscribe: string;
    emailPlaceholder: string;
    cookieText: string;
    cookieAccept: string;
    notFoundTitle: string;
    notFoundDesc: string;
    goHome: string;
    hotel: string;
    flight: string;
    vipTransfer: string;
    guide: string;
    fullInsurance: string;
    sendInquiry: string;
    dismissNotice: string;
    paginationAria: string;
    errorTitle: string;
    errorDesc: string;
    reloadPage: string;
    close: string;
    codeLabel: string;
    openInMap: string;
    viewAllTours: string;
    starsAria: string;
  };
  home: {
    seoTitle: string;
    seoDesc: string;
    whyTitle: string;
    whySubtitle: string;
    whyKicker: string;
    whyItems: Array<{ title: string; desc: string; linkLabel: string }>;
    popularToursTitle: string;
    popularToursSubtitle: string;
    toursKicker: string;
    tourCategoriesAria: string;
    featuredPackagesTitle: string;
    featuredPackagesSubtitle: string;
    packagesKicker: string;
    allPackagesBtn: string;
    destinationsTitle: string;
    destinationsSubtitle: string;
    destinationsKicker: string;
    destItaly: string;
    destItalySubtitle: string;
    destDubai: string;
    destBali: string;
    destSwiss: string;
    destTurkey: string;
    testimonialsTitle: string;
    testimonialsSubtitle: string;
    testimonialsKicker: string;
    blogTitle: string;
    blogSubtitle: string;
    blogKicker: string;
    customCtaTitle: string;
    customCtaSubtitle: string;
    customCtaKicker: string;
    customCtaPoints: [string, string, string];
    talkWhatsapp: string;
    allToursBtn: string;
    allBlogBtn: string;
    destinationLabel: string;
    tourTypeLabel: string;
    dateLabel: string;
    budgetLabel: string;
    budgetUpTo1000: string;
    budgetUpTo2000: string;
    budgetUpTo3500: string;
    trustIata: string;
    trustInstallment: string;
    trustInsurance: string;
    quickConsultTitle: string;
    quickConsultSubtitle: string;
    fullNameLabel: string;
    fullNamePlaceholder: string;
    phoneLabel: string;
    quickCtaError: string;
    quickCtaDest: string;
    quickCtaMsg: string;
    quickCtaOrderTitle: string;
  };
  about: {
    seoTitle: string;
    seoDesc: string;
    heroKicker: string;
    heroTitle: string;
    directConsultBtn: string;
    directConsultOrderTitle: string;
    exploreToursBtn: string;
    iataTitle: string;
    iataSub: string;
    stats: Array<{ value: string; label: string }>;
    storyKicker: string;
    founderQuote: string;
    founderAttribution: string;
    npsLabel: string;
    npsNote: string;
    missionKicker: string;
    missionTitle: string;
    visionKicker: string;
    visionTitle: string;
    valuesKicker: string;
    valuesTitle: string;
    values: Array<{ title: string; desc: string }>;
    timelineKicker: string;
    timelineTitle: string;
    timeline: Array<{ year: string; title: string; desc: string; dark: boolean }>;
    teamKicker: string;
    teamTitle: string;
    teamSubtitle: string;
    yearsSuffix: string;
    partnersTitle: string;
    bottomCtaTitle: string;
    bottomCtaDesc: string;
    bottomCtaBtn: string;
    bottomCtaOrderTitle: string;
  };
  services: {
    seoTitle: string;
    seoDesc: string;
    notFoundTitle: string;
    backToServices: string;
    heroTitle: string;
    heroDesc: string;
    whatsIncluded: string;
    otherServices: string;
    processKicker: string;
    processTitle: string;
    processSteps: Array<{ num: string; title: string; desc: string }>;
    faqKicker: string;
    faqTitle: string;
  };
  catalog: {
    seoToursTitle: string;
    seoPackagesTitle: string;
    seoDesc: string;
    heroBadge: string;
    heroTitle: string;
    heroDesc: string;
    allOffersLabel: string;
    searchAria: string;
    searchPlaceholder: string;
    filtersTitle: string;
    closeFiltersAria: string;
    categoryHeading: string;
    allCategoriesOption: string;
    priceRangeHeading: string;
    minPriceLabel: string;
    maxPriceLabel: string;
    maxBudgetLabel: string;
    destinationHeading: string;
    clearSectionBtn: string;
    durationHeading: string;
    duration1to3: string;
    duration4to7: string;
    duration8to14: string;
    duration15plus: string;
    hotelStarsHeading: string;
    star5: string;
    star4: string;
    star3: string;
    featuresHeading: string;
    featDirectFlight: string;
    featVisaSupport: string;
    featAzGuide: string;
    featTransfer: string;
    corpTitle: string;
    corpDesc: string;
    corpBtn: string;
    showingPrefix: string;
    fullPackagesSuffix: string;
    showingToursSummary: string;
    sortLabel: string;
    sortPopular: string;
    sortPriceAsc: string;
    sortPriceDesc: string;
    sortRating: string;
    sortDuration: string;
    emptyResetHint: string;
    resetFiltersBtn: string;
    customCtaTitle: string;
    customCtaDesc: string;
    customCtaBtn: string;
    customOrderTitle: string;
    showResultsBtn: string;
  };
  tourDetail: {
    notFoundTitle: string;
    backToTours: string;
    shareCopiedTitle: string;
    shareCopiedDesc: string;
    shareReadyTitle: string;
    inquiryDefaultError: string;
    inquirySubjectPrefix: string;
    visaIncludedBadge: string;
    guaranteedGroup: string;
    photoAlt: string;
    morePhotosSuffix: string;
    durationFact: string;
    groupSizeFact: string;
    maxGuestsPrefix: string;
    transportFact: string;
    accommodationFact: string;
    centralHotelSuffix: string;
    overviewTitle: string;
    overviewFeatures: Array<{ title: string; desc: string }>;
    itineraryTitle: string;
    dayPrefix: string;
    mealsLabel: string;
    hotelLabel: string;
    includesExcludesTitle: string;
    includedTitle: string;
    excludedTitle: string;
    routeMapTitle: string;
    mainStopsKicker: string;
    coordinatesLabel: string;
    earlyBookingBadge: string;
    travelDateLabel: string;
    guestsLabel: string;
    decreaseGuestsAria: string;
    increaseGuestsAria: string;
    totalAmountLabel: string;
    whatsappInstantBtn: string;
    reservationInquiryBtn: string;
    inquirySuccessMsg: string;
    fullNamePlaceholder: string;
    phonePlaceholder: string;
    notePlaceholder: string;
    confirmInquiryBtn: string;
    consultantRole: string;
    refundGuarantee: string;
    relatedToursTitle: string;
    mobileTotalLabel: string;
    whatsappShortBtn: string;
    closeGalleryAria: string;
  };
  blog: {
    seoTitle: string;
    seoDesc: string;
    notFoundTitle: string;
    backToBlog: string;
    linkCopiedToast: string;
    linkReadyToast: string;
    commentValidationErr: string;
    allBlogPosts: string;
    commentsHeading: string;
    addCommentTitle: string;
    commentSuccessMsg: string;
    yourNameLabel: string;
    yourNamePlaceholder: string;
    yourCommentLabel: string;
    yourCommentPlaceholder: string;
    sendCommentBtn: string;
    matchingToursTitle: string;
    relatedPostsTitle: string;
    heroTitle: string;
    heroDesc: string;
    featuredArticleLabel: string;
    noArticlesFound: string;
    searchArticlesTitle: string;
    searchArticlesPlaceholder: string;
    popularPostsTitle: string;
    tagsTitle: string;
  };
  category: {
    notFoundTitle: string;
    blogPostsTab: string;
    noToursInCat: string;
    noPostsInCat: string;
    customOfferSuffix: string;
    customOfferDesc: string;
    customOrderSuffix: string;
    writeWhatsappBtn: string;
  };
  contact: {
    seoTitle: string;
    seoDesc: string;
    heroBadge: string;
    heroTitlePre: string;
    heroTitleAccent: string;
    heroTitlePost: string;
    heroDesc: string;
    headOfficeTitle: string;
    officeHoursLabel: string;
    phoneWhatsappTitle: string;
    cityPhoneLabel: string;
    emailSocialTitle: string;
    sendMessageTitle: string;
    sendMessageDesc: string;
    tabContact: string;
    tabTourInquiry: string;
    tabCustomTour: string;
    submittedTitle: string;
    submittedDesc: string;
    fullNameLabel: string;
    fullNamePlaceholder: string;
    phoneLabel: string;
    emailLabel: string;
    subjectLabel: string;
    subjectOptions: [string, string, string, string, string];
    tourSelectLabel: string;
    preferredDateLabel: string;
    guestsLabel: string;
    destinationLabel: string;
    destinationPlaceholder: string;
    budgetLabel: string;
    budgetOptions: [string, string, string, string];
    durationLabel: string;
    durationOptions: [string, string, string, string];
    specialRequestsLabel: string;
    messageLabel: string;
    messagePlaceholder: string;
    privacyText: string;
    sendMessageBtn: string;
    writeWhatsappNowBtn: string;
    waDirectTitle: string;
    officeLocationKicker: string;
    headOfficeName: string;
    nearbyMetro: string;
    parkingNote: string;
    guestLoungeTitle: string;
    guestLoungeDesc: string;
    faqKicker: string;
    faqTitle: string;
    moreQuestionsTitle: string;
    moreQuestionsDesc: string;
    callBtn: string;
    whatsappWriteBtn: string;
    faqOrderTitle: string;
    tourInquiryPrefix: string;
    customTourPrefix: string;
  };
  orderModal: {
    floatingAria: string;
    floatingTitle: string;
    modalKicker: string;
    closeAria: string;
    successTitle: string;
    orderCodeLabel: string;
    successDescAfterCode: string;
    customerLabel: string;
    dateGuestsLabel: string;
    estimatedTotalLabel: string;
    openWhatsappBtn: string;
    fullNameLabel: string;
    fullNamePlaceholder: string;
    phoneLabel: string;
    travelDateLabel: string;
    guestsLabel: string;
    decreaseAria: string;
    increaseAria: string;
    noteLabel: string;
    notePlaceholder: string;
    submittingBtn: string;
    continueWhatsappBtn: string;
  };
  toasts: {
    orderSavedTitle: string;
    orderSavedDesc: string;
    inquirySentTitle: string;
    inquirySentDesc: string;
    newsletterTitle: string;
    newsletterDesc: string;
    commentSentTitle: string;
    commentSentDesc: string;
    tourRemoved: string;
    tourSaved: string;
  };
  footer: {
    quickLinks: string;
    categories: string;
    contactTitle: string;
    privacy: string;
    terms: string;
    rights: string;
    visaSupport: string;
    telLabel: string;
    newsletterHeading: string;
    newsletterSubtitle: string;
    newsletterSubmitting: string;
    newsletterInvalidEmail: string;
    newsletterSuccess: string;
    newsletterAlreadySubscribed: string;
    newsletterErrorGeneric: string;
  };
  commerce: {
    favoritesNav: string;
    cartNav: string;
    accountNav: string;
    wishlistAddAria: string;
    wishlistRemoveAria: string;
    wishlistPageTitle: string;
    wishlistPageSubtitle: string;
    wishlistEmptyTitle: string;
    wishlistEmptyDesc: string;
    wishlistExploreBtn: string;
    wishlistAddedToast: string;
    wishlistRemovedToast: string;
    wishlistSyncBanner: string;
    wishlistLoginSyncBtn: string;
    cartDrawerTitle: string;
    cartEmptyTitle: string;
    cartEmptyDesc: string;
    cartAddBtn: string;
    cartAddedToastTitle: string;
    cartAddedToastDesc: string;
    cartRemoveAria: string;
    cartDecreaseAria: string;
    cartIncreaseAria: string;
    cartSubtotalLabel: string;
    cartItemsUnit: string;
    cartGuestsUnit: string;
    cartDateLabel: string;
    spotsLeftLabel: string;
    soldOutLabel: string;
    checkoutNameLabel: string;
    checkoutEmailLabel: string;
    checkoutPhoneLabel: string;
    checkoutNoteLabel: string;
    payByCardBtn: string;
    processingPayBtn: string;
    whatsappFallbackBtn: string;
    stripeMissingNotice: string;
    resultSuccessTitle: string;
    resultSuccessDesc: string;
    resultCancelTitle: string;
    resultCancelDesc: string;
    resultErrorTitle: string;
    resultErrorDesc: string;
    orderIdLabel: string;
    orderStatusLabel: string;
    orderTotalLabel: string;
    orderItemsTitle: string;
    backToToursBtn: string;
    retryCartBtn: string;
    statusPaid: string;
    statusPending: string;
    statusCancelled: string;
    statusFailed: string;
    authTitleLogin: string;
    authTitleRegister: string;
    authLoginTab: string;
    authRegisterTab: string;
    authFullNameLabel: string;
    authEmailLabel: string;
    authPhoneLabel: string;
    authPasswordLabel: string;
    authSubmitLogin: string;
    authSubmitRegister: string;
    authLogoutBtn: string;
    authSignedInAs: string;
    authMergedToastTitle: string;
    authMergedToastDesc: string;
  };
}

export const UI_TRANSLATIONS: Record<Locale, UiDictionary> = {
  az: {
    nav: {
      home: 'Ana səhifə',
      about: 'Haqqımızda',
      services: 'Xidmətlər',
      tours: 'Turlar',
      blog: 'Bloq',
      contact: 'Əlaqə',
      whatsappOrder: 'WhatsApp ilə sifariş',
      adminPanel: 'İdarə paneli',
      selectLanguage: 'Dil seçin',
      openMenu: 'Menyunu aç',
      closeMenu: 'Menyunu bağla',
      mainMenuAria: 'Əsas menyu',
      mobileMenuAria: 'Mobil menyu',
      homeAria: 'Tarland Travel — Ana səhifə',
      quickOrderTitle: 'Ümumi Tur & Səyahət Sifarişi',
    },
    common: {
      viewDetails: 'Ətraflı bax',
      orderNow: 'Sifariş et',
      orderViaWhatsapp: 'WhatsApp ilə sifariş et',
      searchTours: 'Turları axtar',
      searchPlaceholder: 'Hara getmək istəyirsiniz?',
      allTypes: 'Bütün növlər',
      anyBudget: 'İstənilən büdcə',
      perPerson: 'nəfər',
      days: 'gün',
      nights: 'gecə',
      reviews: 'rəy',
      fromPrice: '-dən',
      toursCount: 'tur',
      readMore: 'Oxumağa davam et',
      minRead: 'dəq oxuma',
      previous: 'Əvvəlki',
      next: 'Növbəti',
      resetFilters: 'Sıfırla',
      backToList: 'Siyahıya qayıt',
      share: 'Paylaş',
      save: 'Yadda saxla',
      saved: 'Yadda saxlanıldı',
      loading: 'Yüklənir...',
      loadingTitle: 'Marşrutunuz hazırlanır',
      loadingSubtitle: 'Turlar, qiymətlər və mövcud yerlər yenilənir',
      noResults: 'Seçilmiş filtrlərə uyğun təklif tapılmadı.',
      allOffers: 'Hamısı',
      toursTab: 'Turlar',
      packagesTab: 'Tur paketləri',
      subscribe: 'Abunə ol',
      emailPlaceholder: 'E-poçt ünvanınız',
      cookieText:
        'Saytımız təcrübənizi təkmilləşdirmək və sizə ən uyğun tur təkliflərini göstərmək üçün kukilərdən (cookies) istifadə edir.',
      cookieAccept: 'Qəbul edirəm',
      notFoundTitle: 'Axtardığınız marşrut tapılmadı',
      notFoundDesc:
        'Daxil etdiyiniz ünvan köçürülmüş və ya silinmiş ola bilər. Ana səhifəyə qayıdıb yeni turlarımızı kəşf edə bilərsiniz.',
      goHome: 'Ana səhifəyə qayıt',
      hotel: 'Otel',
      flight: 'Aviabilet',
      vipTransfer: 'VIP Transfer',
      guide: 'Bələdçi',
      fullInsurance: 'Tam sığorta',
      sendInquiry: 'Sorğu göndər',
      dismissNotice: 'Bildirişi bağla',
      paginationAria: 'Səhifələmə',
      errorTitle: 'Texniki xəta baş verdi',
      errorDesc: 'Səhifəni yeniləyərək davam edə bilərsiniz. Problem təkrarlanarsa bizimlə əlaqə saxlayın.',
      reloadPage: 'Yenidən yüklə',
      close: 'Bağla',
      codeLabel: 'Kod',
      openInMap: 'Xəritədə aç',
      viewAllTours: 'Bütün turlara bax',
      starsAria: '5 ulduz',
    },
    home: {
      seoTitle: 'Ana səhifə — Xarici və Daxili Turlar',
      seoDesc:
        'Tarland Travel — Bakıdan Avropa, Dubay, Türkiyə, Bali və Azərbaycanın bölgələrinə premium turlar və paketlər.',
      whyTitle: 'Niyə Məhz Tarland Travel?',
      whySubtitle: 'Hər səyahətdə şəffaf qiymət, rəsmi zəmanət və 7/24 fərdi qayğı.',
      whyKicker: 'Üstünlüklərimiz',
      whyItems: [
        {
          title: '10+ İllik Təcrübə',
          desc: '2016-cı ildən Bakıda 25,000+ fərdi və korporativ səyahətçiyə qüsursuz xidmət.',
          linkLabel: 'Haqqımızda',
        },
        {
          title: '24/7 Müştəri Dəstəyi',
          desc: 'Uçuş öncəsi və səyahət boyunca WhatsApp və telefonla fasiləsiz müşayiət.',
          linkLabel: 'Əlaqə saxla',
        },
        {
          title: 'Ən Yaxşı Qiymət Zəmanəti',
          desc: 'Birbaşa otel və aviaşirkət müqavilələri ilə gizli ödənişsiz şəffaf tariflər.',
          linkLabel: 'Turlara bax',
        },
        {
          title: '100% Viza Dəstəyi',
          desc: '98.4% təsdiq göstəricisi ilə Şengen, ABŞ, Yaponiya və Böyük Britaniya sənədləşməsi.',
          linkLabel: 'Viza xidməti',
        },
      ],
      popularToursTitle: 'Populyar Turlar və Xüsusi Təkliflər',
      popularToursSubtitle: '2026 mövsümünün ən çox seçilən xarici və daxili marşrutları.',
      toursKicker: 'Seçilmiş Marşrutlar',
      tourCategoriesAria: 'Tur kateqoriyaları',
      featuredPackagesTitle: 'Tam Paket Səyahətlər',
      featuredPackagesSubtitle: 'Aviabilet, otel, transfer və sığorta bir paketdə — əlavə xərclərsiz.',
      packagesKicker: 'Tur Paketləri',
      allPackagesBtn: 'Bütün paketlər',
      destinationsTitle: 'Populyar İstiqamətlər',
      destinationsSubtitle: 'Bakıdan birbaşa və rahat uçuşlarla ən sevilən ölkələr.',
      destinationsKicker: 'İstiqamətlər',
      destItaly: 'İtaliya',
      destItalySubtitle: 'Amalfi Sahilinin Sehrini Kəşf Edin',
      destDubai: 'BƏƏ · Dubay',
      destBali: 'İndoneziya · Bali',
      destSwiss: 'İsveçrə',
      destTurkey: 'Türkiyə',
      testimonialsTitle: 'Müştərilərimizin Təcrübələri',
      testimonialsSubtitle: 'Bizimlə səyahət edən 25,000+ müştərimizin real rəyləri.',
      testimonialsKicker: 'Rəylər',
      blogTitle: 'Son Bloq Yazıları',
      blogSubtitle: 'Viza bələdçiləri, marşrut tövsiyələri və səyahət məsləhətləri.',
      blogKicker: 'Səyahət Jurnalı',
      customCtaTitle: 'Fərdi Tur Planlaması İstəyirsiniz?',
      customCtaSubtitle:
        'İstədiyiniz tarixə, büdcəyə və maraqlarınıza uyğun xüsusi marşrutu 30 dəqiqə ərzində hazırlayaq.',
      customCtaKicker: 'Fərdi Səyahət Dizaynı',
      customCtaPoints: [
        'İstədiyiniz ölkə, otel ulduzu və uçuş tarixinə tam uyğunlaşdırılmış proqram',
        '15 dəqiqə ərzində 3 fərqli büdcə variantında fərdi təklif',
        'Rəsmi müqavilə, viza müşayiəti və 7/24 şəxsi səyahət meneceri',
      ],
      talkWhatsapp: 'WhatsApp Vasitəsilə Danış',
      allToursBtn: 'Bütün turlara bax',
      allBlogBtn: 'Bütün məqalələr',
      destinationLabel: 'Təyinat',
      tourTypeLabel: 'Tur növü',
      dateLabel: 'Tarix',
      budgetLabel: 'Büdcə',
      budgetUpTo1000: '₼ 1,000-dək',
      budgetUpTo2000: '₼ 2,000-dək',
      budgetUpTo3500: '₼ 3,500-dək',
      trustIata: 'IATA və Dövlət Turizm Agentliyi lisenziyası',
      trustInstallment: 'Rəsmi və Faizsiz Hissə-Hissə ödəniş',
      trustInsurance: 'Səyahətdə 7/24 tam tibbi və uçuş sığortası',
      quickConsultTitle: 'Sürətli Konsultasiya',
      quickConsultSubtitle: 'Nömrənizi qeyd edin, səyahət mütəxəssisimiz dərhal əlaqə saxlasın.',
      fullNameLabel: 'Ad və Soyad *',
      fullNamePlaceholder: 'Məs: Orxan Rəhimov',
      phoneLabel: 'Telefon / WhatsApp *',
      quickCtaError: 'Zəhmət olmasa adınızı və düzgün telefon nömrənizi daxil edin.',
      quickCtaDest: 'Fərdi tur planlaması (Ana səhifə)',
      quickCtaMsg: 'Ana səhifədən sürətli fərdi tur konsultasiyası sorğusu.',
      quickCtaOrderTitle: 'Fərdi Tur Planlaması',
    },
    about: {
      seoTitle: 'Haqqımızda',
      seoDesc: 'Tarland Travel — 2016-cı ildən Bakıda fəaliyyət göstərən IATA akkreditəli premium turizm agentliyi.',
      heroKicker: 'Etibarlı – Yerli Turizm Agentliyi',
      heroTitle: 'Dünyanı Kəşf Etməyiniz Üçün Etibarlı Bələdçiniz',
      directConsultBtn: 'Birbaşa Məsləhət Alın',
      directConsultOrderTitle: 'Birbaşa Səyahət Məsləhəti',
      exploreToursBtn: 'Turlarla Tanış Olun',
      iataTitle: 'IATA Akkreditə Olunmuş Agentlik',
      iataSub: 'Dövlət Turizm Agentliyi Rəsmi Reyestri',
      stats: [
        { value: '10+', label: 'İllik təcrübə' },
        { value: '25,000+', label: 'Məmnun müştəri' },
        { value: '80+', label: 'Ölkə və marşrut' },
        { value: '98.4%', label: 'Viza uğur göstəricisi' },
      ],
      storyKicker: 'Hekayəmiz',
      founderQuote:
        '“Məqsədimiz müştərilərimizin hava limanına addım atdığı andan evə qayıdana qədər özlərini tam rahat və dəyərli hiss etmələridir.”',
      founderAttribution: '— Tərlan Məmmədov, Təsisçi & İcraçı Direktor',
      npsLabel: 'Müştəri Məmnuniyyəti İndeksi (NPS)',
      npsNote: '2025–2026 mövsümündə 3,400+ geri bildirim anketi əsasında hesablanıb.',
      missionKicker: 'Missiyamız',
      missionTitle: 'Hər Səyahətdə Yüksək Standart',
      visionKicker: 'Vizyonumuz',
      visionTitle: 'Regionun Lider Səyahət Evi',
      valuesKicker: 'Prinsiplərimiz',
      valuesTitle: 'Bizi Fərqləndirən Əsas Dəyərlərimiz',
      values: [
        {
          title: 'Şəffaflıq və Etibar',
          desc: 'Müqavilə, aviabilet və otel şərtlərində 100% açıq siyasət — heç bir gizli ödəniş yoxdur.',
        },
        {
          title: 'Fərdi Yanaşma',
          desc: 'Hər səyahətçinin maraqlarını və tempini öyrənərək standart deyil, sizə özəl proqram qururuq.',
        },
        {
          title: 'Qlobal Partnyor Şəbəkəsi',
          desc: 'Dünyanın 500,000+ oteli və aparıcı aviaşirkətləri ilə birbaşa B2B əməkdaşlıq.',
        },
        {
          title: 'Səyahətdə 7/24 Dəstək',
          desc: 'Xaricdə olduğunuz hər an komandamız WhatsApp və telefon xəttində yanınızdadır.',
        },
      ],
      timelineKicker: 'İnkişaf Yolumuz',
      timelineTitle: 'Rəqəmlərlə Tarland Travel',
      timeline: [
        {
          year: '2016',
          title: 'Bakıda Təsis Olunma',
          desc: 'Nizami küçəsində ilk ofisimiz açıldı və ilk Avropa qrup turlarımıza start verildi.',
          dark: false,
        },
        {
          year: '2019',
          title: 'IATA Akkreditasiyası',
          desc: 'Beynəlxalq Hava Nəqliyyatı Assosiasiyasının (IATA) rəsmi akkreditə olunmuş agentliyi olduq.',
          dark: false,
        },
        {
          year: '2022',
          title: 'Korporativ & VIP Departament',
          desc: 'B2B korporativ səyahət, MICE tədbirləri və lüks bal ayı dizaynı şöbəsi fəaliyyətə başladı.',
          dark: false,
        },
        {
          year: '2026',
          title: '25,000+ Səyahətçi & Rəqəmsal CMS',
          desc: '80-dən artıq ölkədə tərəfdaş şəbəkəsi, 98.4% viza uğuru və anında WhatsApp rezervasiya sistemi.',
          dark: true,
        },
      ],
      teamKicker: 'Mütəxəssislər',
      teamTitle: 'Peşəkar Komandamızla Tanış Olun',
      teamSubtitle: 'Viza, aviabilet, lüks və korporativ səyahətlər üzrə sertifikatlı məsləhətçilərimiz.',
      yearsSuffix: '+ il',
      partnersTitle: 'Rəsmi Lisenziya & Aviaşirkət Partnyorlarımız',
      bottomCtaTitle: 'Xəyallarınızdakı səyahəti birlikdə planlaşdıraq!',
      bottomCtaDesc: 'Bakı baş ofisimizdə çay süfrəsi arxasında və ya WhatsApp vasitəsilə pulsuz konsultasiya alın.',
      bottomCtaBtn: 'WhatsApp ilə əlaqə saxla',
      bottomCtaOrderTitle: 'Fərdi Səyahət Konsultasiyası',
    },
    services: {
      seoTitle: 'Xidmətlər',
      seoDesc:
        'Aviabilet, otel rezervasiyası, Şengen viza dəstəyi, VIP transfer, səyahət sığortası və korporativ turizm xidmətləri.',
      notFoundTitle: 'Xidmət tapılmadı',
      backToServices: 'Bütün xidmətlərə qayıt',
      heroTitle: 'Turizm və Korporativ Xidmətlərimiz',
      heroDesc:
        'Təkcə hazır turlar deyil — aviabiletdən viza müşayiətinə, VIP transferdən korporativ MICE tədbirlərinə qədər bütün səyahət ehtiyaclarınız tək ünvanda.',
      whatsIncluded: 'Xidmətə Nələr Daxildir?',
      otherServices: 'Digər Xidmətlər',
      processKicker: 'İş Prosesi',
      processTitle: 'Necə İşləyirik?',
      processSteps: [
        {
          num: '01',
          title: 'Sorğu və Məsləhət',
          desc: 'WhatsApp və ya sayt vasitəsilə istəyinizi paylaşın — 15 dəqiqəyə cavab alın.',
        },
        {
          num: '02',
          title: 'Fərdi Təklif Hazırlığı',
          desc: 'Büdcənizə uyğun optimal uçuş, otel və viza seçimlərini müqayisəli təqdim edirik.',
        },
        {
          num: '03',
          title: 'Rəsmi Bron & Sənədləşmə',
          desc: 'Müqavilə, aviabilet, otel vauçeri, viza və sığorta tam şəkildə rəsmiləşdirilir.',
        },
        {
          num: '04',
          title: '7/24 Səyahət Müşayiəti',
          desc: 'Səfər bitənədək bütün suallarınızda növbətçi meneceriniz yanınızdadır.',
        },
      ],
      faqKicker: 'Suallar',
      faqTitle: 'Tez-tez Verilən Suallar',
    },
    catalog: {
      seoToursTitle: 'Bütün Turlar və Səyahət Paketləri',
      seoPackagesTitle: 'Tur Paketləri',
      seoDesc: 'Xarici turlar, daxili turlar, bal ayı paketləri və 2026 mövsümünün eksklüziv təklifləri.',
      heroBadge: '2026 Mövsümünün eksklüziv təklifləri',
      heroTitle: 'Bütün Turlar və Səyahət Paketləri',
      heroDesc:
        'İstədiyiniz ölkə, büdcə və tarixə uyğun turları filtrləyin və ya uçuş+otel+transfer daxil tam paketlərə baxın.',
      allOffersLabel: 'Bütün Təkliflər',
      searchAria: 'Ölkə, şəhər və ya tur adı axtar',
      searchPlaceholder: 'Ölkə, şəhər və ya tur adı (məs: İtaliya, Şahdağ, Dubay)...',
      filtersTitle: 'Filtrlər',
      closeFiltersAria: 'Filtrləri bağla',
      categoryHeading: 'Kateqoriya',
      allCategoriesOption: 'Bütün kateqoriyalar',
      priceRangeHeading: 'Qiymət aralığı',
      minPriceLabel: 'Min. qiymət',
      maxPriceLabel: 'Maks. qiymət',
      maxBudgetLabel: 'Maksimum büdcə',
      destinationHeading: 'İstiqamət',
      clearSectionBtn: 'Təmizlə',
      durationHeading: 'Müddət',
      duration1to3: '1–3 gün (Həftəsonu)',
      duration4to7: '4–7 gün (Standart)',
      duration8to14: '8–14 gün (Geniş)',
      duration15plus: '15+ gün',
      hotelStarsHeading: 'Otel dərəcəsi',
      star5: '5★ Lüks',
      star4: '4★ Premium',
      star3: '3★ Standart',
      featuresHeading: 'Xüsusiyyətlər',
      featDirectFlight: 'Birbaşa uçuş təminatlı',
      featVisaSupport: 'Viza dəstəyi pulsuz',
      featAzGuide: 'Azərbaycan dilli bələdçi',
      featTransfer: 'Transfer daxildir',
      corpTitle: 'Korporativ səfərlər – Qruplara 15%-dək endirim',
      corpDesc: 'Şirkət komandaları və MICE səfərləri üçün rəsmi müqavilə və xüsusi tariflər.',
      corpBtn: 'Korporativ təklif al',
      showingPrefix: 'Göstərilir:',
      fullPackagesSuffix: 'tam daxil tur paketi',
      showingToursSummary: '{total} aktiv turdan {shown}-i',
      sortLabel: 'Sıralama:',
      sortPopular: 'Ən populyar',
      sortPriceAsc: 'Qiymət: aşağıdan yuxarı',
      sortPriceDesc: 'Qiymət: yuxarıdan aşağı',
      sortRating: 'Ən yüksək reytinq',
      sortDuration: 'Müddət: qısadan uzuna',
      emptyResetHint: 'Büdcə və ya kateqoriya filtrlərini sıfırlayaraq bütün turlara baxa bilərsiniz.',
      resetFiltersBtn: 'Filtrləri sıfırla',
      customCtaTitle: 'Axtardığınız turu tapa bilmədiniz?',
      customCtaDesc: 'İstədiyiniz tarix və ölkə üzrə fərdi proqramı 30 dəqiqəyə hazırlayaq.',
      customCtaBtn: 'WhatsApp ilə fərdi tur istəyin',
      customOrderTitle: 'Fərdi Tur Sifarişi',
      showResultsBtn: 'Nəticələri göstər',
    },
    tourDetail: {
      notFoundTitle: 'Tur tapılmadı',
      backToTours: 'Bütün turlara qayıt',
      shareCopiedTitle: 'Link kopyalandı',
      shareCopiedDesc: 'Turu dostlarınızla paylaşa bilərsiniz.',
      shareReadyTitle: 'Link hazırdır',
      inquiryDefaultError: 'Zəhmət olmasa xanaları düzgün doldurun',
      inquirySubjectPrefix: 'Tur sorğusu:',
      visaIncludedBadge: 'Viza dəstəyi ilə',
      guaranteedGroup: 'Zəmanətli qrup turu',
      photoAlt: 'foto',
      morePhotosSuffix: 'Şəkil',
      durationFact: 'Müddət',
      groupSizeFact: 'Qrup həcmi',
      maxGuestsPrefix: 'Maks.',
      transportFact: 'Nəqliyyat',
      accommodationFact: 'Yerləşmə',
      centralHotelSuffix: 'Mərkəzi otel',
      overviewTitle: 'Tur Haqqında Ümumi Məlumat',
      overviewFeatures: [
        {
          title: 'Tam Sığortalanmış',
          desc: 'Səyahət boyunca 30,000 € təminatlı beynəlxalq tibbi sığorta.',
        },
        {
          title: 'Premium Nəqliyyat',
          desc: 'Hava limanı transferləri və komfortlu şəhərlərarası keçidlər.',
        },
        {
          title: 'Növbəsiz Girişlər',
          desc: 'Əsas tarixi abidə və muzeylərə öncədən bron edilmiş biletlər.',
        },
      ],
      itineraryTitle: 'Günbəgün Tur Proqramı (Marşrut)',
      dayPrefix: 'Gün',
      mealsLabel: 'Qidalanma:',
      hotelLabel: 'Otel:',
      includesExcludesTitle: 'Qiymətə Daxildir və Daxil Deyil',
      includedTitle: 'Qiymətə daxildir',
      excludedTitle: 'Qiymətə daxil deyil',
      routeMapTitle: 'Marşrut Xəritəsi',
      mainStopsKicker: 'Əsas Dayanacaqlar',
      coordinatesLabel: 'Koordinatlar:',
      earlyBookingBadge: 'Erkən rezervasiya',
      travelDateLabel: 'Səyahət tarixi',
      guestsLabel: 'Səyahətçi sayı',
      decreaseGuestsAria: 'Səyahətçi sayını azalt',
      increaseGuestsAria: 'Səyahətçi sayını artır',
      totalAmountLabel: 'Cəmi məbləğ',
      whatsappInstantBtn: 'WhatsApp ilə dərhal sifariş et',
      reservationInquiryBtn: 'Rezervasiya sorğusu göndər',
      inquirySuccessMsg: 'Tur sorğunuz qeydə alındı! Menecerimiz sizinlə 15 dəqiqəyə əlaqə saxlayacaq.',
      fullNamePlaceholder: 'Ad və Soyad *',
      phonePlaceholder: 'Telefon nömrəsi *',
      notePlaceholder: 'Qeydiniz (istəyə bağlı)',
      confirmInquiryBtn: 'Sorğunu təsdiqlə',
      consultantRole: 'Tur Məsləhətçisi',
      refundGuarantee: '100% Pul Geri Qaytarma Zəmanəti (şərtlərə uyğun)',
      relatedToursTitle: 'Oxşar Populyar Turlar',
      mobileTotalLabel: 'Cəmi',
      whatsappShortBtn: 'WhatsApp ilə sifariş',
      closeGalleryAria: 'Qalereyanı bağla',
    },
    blog: {
      seoTitle: 'Bloq — Səyahət Jurnalı',
      seoDesc: 'Şengen viza bələdçisi, Kapadokya, Dubay, Şahdağ və Yaponiya haqqında peşəkar səyahət məqalələri.',
      notFoundTitle: 'Məqalə tapılmadı',
      backToBlog: 'Bloqa qayıt',
      linkCopiedToast: 'Məqalə linki kopyalandı',
      linkReadyToast: 'Link hazırdır',
      commentValidationErr: 'Adınızı (min. 2 simvol) və rəy mətnini (min. 5 simvol) daxil edin.',
      allBlogPosts: 'Bütün bloq yazıları',
      commentsHeading: 'Rəylər',
      addCommentTitle: 'Rəy əlavə edin',
      commentSuccessMsg: 'Rəyiniz qəbul edildi və moderasiyadan sonra dərc ediləcək.',
      yourNameLabel: 'Adınız *',
      yourNamePlaceholder: 'Məs: Murad Vəliyev',
      yourCommentLabel: 'Rəyiniz *',
      yourCommentPlaceholder: 'Məqalə haqqında fikrinizi və ya sualınızı yazın...',
      sendCommentBtn: 'Rəyi göndər',
      matchingToursTitle: 'Bu Məqaləyə Uyğun Turlar',
      relatedPostsTitle: 'Oxşar Bloq Yazıları',
      heroTitle: 'Səyahət Bloqu və Bələdçilər',
      heroDesc:
        'Viza yenilikləri, mövsümi istiqamətlər, büdcə məsləhətləri və komandamızın real səyahət təcrübələri.',
      featuredArticleLabel: 'Seçilmiş Məqalə',
      noArticlesFound: 'Axtarışınıza uyğun məqalə tapılmadı.',
      searchArticlesTitle: 'Məqalə axtar',
      searchArticlesPlaceholder: 'Məs: Şengen, Kapadokya...',
      popularPostsTitle: 'Populyar Yazılar',
      tagsTitle: 'Teqlər',
    },
    category: {
      notFoundTitle: 'Kateqoriya tapılmadı',
      blogPostsTab: 'Bloq yazıları',
      noToursInCat: 'Bu kateqoriyada hazırda aktiv tur yoxdur.',
      noPostsInCat: 'Bu kateqoriyada hələ bloq yazısı yoxdur.',
      customOfferSuffix: 'üzrə fərdi təklif istəyirsiniz?',
      customOfferDesc: 'Tarix və büdcənizi deyin, mütəxəssislərimiz dərhal marşrut hazırlasın.',
      customOrderSuffix: 'Fərdi Sorğu',
      writeWhatsappBtn: 'WhatsApp ilə yazın',
    },
    contact: {
      seoTitle: 'Əlaqə',
      seoDesc:
        'Tarland Travel Bakı baş ofisi — Nizami küçəsi 142. 7/24 WhatsApp dəstəyi, tur sorğusu və fərdi tur sifarişi.',
      heroBadge: '7/24 Peşəkar Dəstək Xidməti',
      heroTitlePre: 'Bizimlə ',
      heroTitleAccent: 'Əlaqə',
      heroTitlePost: ' Saxlayın',
      heroDesc:
        'Dərhal Reaksiya: mesajlara 15 dəqiqə ərzində cavab verilir. Ofisimizə yaxınlaşın, zəng edin və ya aşağıdakı formlarla sorğunuzu göndərin.',
      headOfficeTitle: 'Baş Ofisimiz',
      officeHoursLabel: 'İş saatları:',
      phoneWhatsappTitle: 'Telefon və WhatsApp',
      cityPhoneLabel: 'Şəhər:',
      emailSocialTitle: 'E-poçt & Şəbəkələr',
      sendMessageTitle: 'Bizə Mesaj Göndərin',
      sendMessageDesc:
        'Ehtiyacınıza uyğun sorğu formasını seçin — məlumatlar birbaşa CRM bazamıza düşür.',
      tabContact: 'Ümumi əlaqə',
      tabTourInquiry: 'Tur sorğusu',
      tabCustomTour: 'Fərdi tur sifarişi',
      submittedTitle: 'Müraciətiniz uğurla qeydə alındı!',
      submittedDesc: 'Məsləhətçimiz 15 dəqiqə ərzində qeyd etdiyiniz nömrə ilə əlaqə saxlayacaq.',
      fullNameLabel: 'Ad və Soyad *',
      fullNamePlaceholder: 'Məs: Aynur Məmmədova',
      phoneLabel: 'Telefon nömrəsi *',
      emailLabel: 'E-poçt ünvanı',
      subjectLabel: 'Maraqlandığınız xidmət *',
      subjectOptions: [
        'Xarici tur sorğusu',
        'Daxili tur (Şahdağ / Qəbələ / Şəki)',
        'Şengen və digər viza dəstəyi',
        'Aviabilet və Otel bronu',
        'Korporativ səyahət (MICE)',
      ],
      tourSelectLabel: 'Tur seçimi *',
      preferredDateLabel: 'İstənilən tarix *',
      guestsLabel: 'Nəfər sayı *',
      destinationLabel: 'Təyinat (Ölkə / Şəhər) *',
      destinationPlaceholder: 'Məs: İtaliya və İsveçrə',
      budgetLabel: 'Nəfər başı büdcə *',
      budgetOptions: [
        '₼ 500 – ₼ 1,200',
        '₼ 1,500 – ₼ 2,500',
        '₼ 2,500 – ₼ 4,000',
        '₼ 4,000+ (Lüks / VIP)',
      ],
      durationLabel: 'Müddət *',
      durationOptions: ['1–3 gün', '4–7 gün', '8–14 gün', '15+ gün'],
      specialRequestsLabel: 'Xüsusi istəkləriniz',
      messageLabel: 'Mesajınız *',
      messagePlaceholder: 'Səyahət tarixləri, otel ulduzu, uşaq sayı və digər detalları qeyd edin...',
      privacyText: 'Məlumatlarımın yalnız sorğuma cavab verilməsi məqsədilə emalına razıyam (Məxfilik siyasəti).',
      sendMessageBtn: 'Mesajı Göndər',
      writeWhatsappNowBtn: 'WhatsApp ilə dərhal yazın',
      waDirectTitle: 'WhatsApp Birbaşa Müraciət',
      officeLocationKicker: 'Baş Ofis Mövqeyi',
      headOfficeName: 'Tarland Travel Baş Ofis',
      nearbyMetro: 'Yaxınlıqdakı metro: 28 May və Sahil stansiyaları (6 dəq piyada)',
      parkingNote: 'Qonaqlar üçün ofis önündə parklanma mövcuddur.',
      guestLoungeTitle: 'Bakı Qonaq Otağımız',
      guestLoungeDesc: 'Şəxsi konsultasiya və sənədlərin təhvil verilməsi üçün hər gün qapılarımız açıqdır.',
      faqKicker: 'Sürətli Cavablar',
      faqTitle: 'Tez-tez Verilən Suallar',
      moreQuestionsTitle: 'Başqa bir sualınız qaldı?',
      moreQuestionsDesc: 'Səyahət məsləhətçimiz sizə birbaşa kömək etməyə hazırdır.',
      callBtn: 'Zəng edin',
      whatsappWriteBtn: 'WhatsApp Yazın',
      faqOrderTitle: 'Sual və Məsləhət',
      tourInquiryPrefix: 'Tur sorğusu:',
      customTourPrefix: 'Fərdi tur:',
    },
    orderModal: {
      floatingAria: 'WhatsApp ilə sifariş et',
      floatingTitle: 'Sürətli WhatsApp Konsultasiyası',
      modalKicker: 'WhatsApp Sürətli Sifariş',
      closeAria: 'Modalı bağla',
      successTitle: 'Sifarişiniz uğurla qeydə alındı!',
      orderCodeLabel: 'Sifariş kodu:',
      successDescAfterCode: 'Aşağıdakı düyməyə toxunaraq hazır mesajla WhatsApp söhbətinə keçin.',
      customerLabel: 'Müştəri:',
      dateGuestsLabel: 'Tarix və nəfər:',
      estimatedTotalLabel: 'Təxmini məbləğ:',
      openWhatsappBtn: 'WhatsApp-da aç',
      fullNameLabel: 'Ad və Soyad *',
      fullNamePlaceholder: 'Məs: Aynur Məmmədova',
      phoneLabel: 'Telefon / WhatsApp *',
      travelDateLabel: 'Səyahət tarixi *',
      guestsLabel: 'Nəfər sayı *',
      decreaseAria: 'Nəfər sayını azalt',
      increaseAria: 'Nəfər sayını artır',
      noteLabel: 'Əlavə qeyd (istəyə bağlı)',
      notePlaceholder: 'Otel seçimi, uşaq sayı, viza ehtiyacı və s.',
      submittingBtn: 'Göndərilir...',
      continueWhatsappBtn: 'WhatsApp-da davam et',
    },
    toasts: {
      orderSavedTitle: 'Sifarişiniz qeydə alındı',
      orderSavedDesc: 'WhatsApp keçidi hazırdır — menecerimiz 15 dəqiqə ərzində cavab verəcək.',
      inquirySentTitle: 'Sorğunuz uğurla göndərildi',
      inquirySentDesc: 'Mütəxəssisimiz ən qısa zamanda sizinlə əlaqə saxlayacaq.',
      newsletterTitle: 'Abunəlik təsdiqləndi',
      newsletterDesc: 'Yeni endirimli turlar haqqında ilk siz xəbərdar olacaqsınız.',
      commentSentTitle: 'Rəyiniz göndərildi',
      commentSentDesc: 'Moderasiya təsdiqindən sonra məqalədə görünəcək.',
      tourRemoved: 'Seçilmişlərdən çıxarıldı',
      tourSaved: 'Tur yadda saxlanıldı',
    },
    footer: {
      quickLinks: 'Sürətli Keçidlər',
      categories: 'Tur Kateqoriyaları',
      contactTitle: 'Əlaqə & Bülleten',
      privacy: 'Məxfilik siyasəti',
      terms: 'İstifadə qaydaları',
      rights: '© 2026 Tarland Travel. Bütün hüquqlar qorunur.',
      visaSupport: 'Viza dəstəyi',
      telLabel: 'Tel:',
      newsletterHeading: 'Kampaniya & Endirim Bülleteni',
      newsletterSubtitle: 'Xüsusi tur təklifləri və mövsümi endirimlər üçün e-poçtunuzu qeyd edin.',
      newsletterSubmitting: 'Göndərilir...',
      newsletterInvalidEmail: 'Düzgün e-poçt ünvanı daxil edin',
      newsletterSuccess: 'Təşəkkür edirik! Bülletenimizə abunə oldunuz.',
      newsletterAlreadySubscribed: 'Bu e-poçt ünvanı artıq abunə siyahımızdadır.',
      newsletterErrorGeneric: 'Abunəlik zamanı xəta baş verdi. Zəhmət olmasa yenidən cəhd edin.',
    },
    commerce: {
      favoritesNav: 'Favorilərim',
      cartNav: 'Səbət',
      accountNav: 'Hesab',
      wishlistAddAria: 'Favorilərə əlavə et',
      wishlistRemoveAria: 'Favorilərdən çıxar',
      wishlistPageTitle: 'Favori Turlarım',
      wishlistPageSubtitle: 'Bəyəndiyiniz və sonradan baxmaq üçün seçdiyiniz turlar.',
      wishlistEmptyTitle: 'Hələ favori turunuz yoxdur',
      wishlistEmptyDesc: 'Kataloqdakı turların üzərindəki ürək ikonuna toxunaraq burada toplaya bilərsiniz.',
      wishlistExploreBtn: 'Turları kəşf et',
      wishlistAddedToast: 'Favorilərə əlavə edildi',
      wishlistRemovedToast: 'Favorilərdən çıxarıldı',
      wishlistSyncBanner: 'Favorilərinizi hesabınıza bağlamaq üçün daxil olun.',
      wishlistLoginSyncBtn: 'Daxil ol və sinxronlaşdır',
      cartDrawerTitle: 'Səyahət Səbətiniz',
      cartEmptyTitle: 'Səbətiniz boşdur',
      cartEmptyDesc: 'Səyahət paketləri və turları seçib səbətə əlavə edə bilərsiniz.',
      cartAddBtn: 'Səbətə əlavə et',
      cartAddedToastTitle: 'Tur səbətə əlavə edildi',
      cartAddedToastDesc: 'Səbət çekmecəsindən sifarişə davam edə bilərsiniz.',
      cartRemoveAria: 'Kalemi səbətdən sil',
      cartDecreaseAria: 'Sərnişin sayını azalt',
      cartIncreaseAria: 'Sərnişin sayını artır',
      cartSubtotalLabel: 'Ümumi məbləğ',
      cartItemsUnit: 'tur',
      cartGuestsUnit: 'nəfər',
      cartDateLabel: 'Tarix:',
      spotsLeftLabel: 'Mövcud yer:',
      soldOutLabel: 'Yer qalmayıb',
      checkoutNameLabel: 'Ad və Soyad',
      checkoutEmailLabel: 'E-poçt (qəbz üçün)',
      checkoutPhoneLabel: 'Telefon nömrəsi',
      checkoutNoteLabel: 'Əlavə qeyd (opsional)',
      payByCardBtn: 'Kartla Onlayn Ödə',
      processingPayBtn: 'Stripe-a yönləndirilir...',
      whatsappFallbackBtn: 'WhatsApp ilə Sifariş Ver',
      stripeMissingNotice: 'Kartla onlayn ödəniş müvəqqəti hazır deyil. WhatsApp ilə dərhal sifariş verə bilərsiniz.',
      resultSuccessTitle: 'Ödənişiniz Uğurla Tamamlandı',
      resultSuccessDesc: 'Rezervasiyanız təsdiqləndi. Tur menecerimiz sizinlə qısa zamanda əlaqə saxlayacaq.',
      resultCancelTitle: 'Ödəniş Ləğv Edildi',
      resultCancelDesc: 'Kart ödənişi tamamlanmadı. Səbətinizdəki turlarla yenidən cəhd edə və ya WhatsApp-la sifariş verə bilərsiniz.',
      resultErrorTitle: 'Ödəniş Zamanı Xəta Baş Verdi',
      resultErrorDesc: 'Kart əməliyyatı təsdiqlənmədi. Zəhmət olmasa məlumatları yoxlayıb yenidən cəhd edin.',
      orderIdLabel: 'Sifariş kodu',
      orderStatusLabel: 'Ödəniş statusu',
      orderTotalLabel: 'Cəmi ödəniş',
      orderItemsTitle: 'Seçilmiş Turlar',
      backToToursBtn: 'Turlara qayıt',
      retryCartBtn: 'Səbətə bax',
      statusPaid: 'Ödənildi',
      statusPending: 'Gözlənilir',
      statusCancelled: 'Ləğv edildi',
      statusFailed: 'Uğursuz oldu',
      authTitleLogin: 'Müştəri Girişi',
      authTitleRegister: 'Yeni Müştəri Hesabı',
      authLoginTab: 'Daxil ol',
      authRegisterTab: 'Qeydiyyat',
      authFullNameLabel: 'Ad və Soyad',
      authEmailLabel: 'E-poçt ünvanı',
      authPhoneLabel: 'Telefon (opsional)',
      authPasswordLabel: 'Şifrə',
      authSubmitLogin: 'Hesaba daxil ol',
      authSubmitRegister: 'Hesab yarat',
      authLogoutBtn: 'Çıxış et',
      authSignedInAs: 'Daxil olunub:',
      authMergedToastTitle: 'Hesabınız sinxronlaşdırıldı',
      authMergedToastDesc: 'Qonaq olaraq seçdiyiniz favori və səbət məlumatları hesabınıza köçürüldü.',
    },
  },

  en: {
    nav: {
      home: 'Home',
      about: 'About Us',
      services: 'Services',
      tours: 'Tours',
      blog: 'Blog',
      contact: 'Contact',
      whatsappOrder: 'Order via WhatsApp',
      adminPanel: 'Admin CMS',
      selectLanguage: 'Language',
      openMenu: 'Open menu',
      closeMenu: 'Close menu',
      mainMenuAria: 'Primary navigation',
      mobileMenuAria: 'Mobile navigation',
      homeAria: 'Tarland Travel — Home',
      quickOrderTitle: 'General Tour & Travel Order',
    },
    common: {
      viewDetails: 'View Details',
      orderNow: 'Book Now',
      orderViaWhatsapp: 'Order via WhatsApp',
      searchTours: 'Search Tours',
      searchPlaceholder: 'Where would you like to go?',
      allTypes: 'All categories',
      anyBudget: 'Any budget',
      perPerson: 'person',
      days: 'days',
      nights: 'nights',
      reviews: 'reviews',
      fromPrice: 'from',
      toursCount: 'tours',
      readMore: 'Read article',
      minRead: 'min read',
      previous: 'Previous',
      next: 'Next',
      resetFilters: 'Reset',
      backToList: 'Back to list',
      share: 'Share',
      save: 'Save',
      saved: 'Saved',
      loading: 'Loading...',
      loadingTitle: 'Preparing your itinerary',
      loadingSubtitle: 'Syncing curated tours, availability, and fares',
      noResults: 'No tours match your current filters.',
      allOffers: 'All',
      toursTab: 'Tours',
      packagesTab: 'Tour Packages',
      subscribe: 'Subscribe',
      emailPlaceholder: 'Your email address',
      cookieText: 'We use cookies to personalize your journey and improve site performance.',
      cookieAccept: 'Accept',
      notFoundTitle: 'Destination not found',
      notFoundDesc:
        'The page you are looking for may have been moved or removed. Return home to explore our latest tours.',
      goHome: 'Return Home',
      hotel: 'Hotel',
      flight: 'Flights',
      vipTransfer: 'VIP Transfer',
      guide: 'Tour Guide',
      fullInsurance: 'Full Insurance',
      sendInquiry: 'Send Inquiry',
      dismissNotice: 'Dismiss notice',
      paginationAria: 'Pagination',
      errorTitle: 'Something went wrong',
      errorDesc: 'Please reload the page to continue. Contact our support team if the issue persists.',
      reloadPage: 'Reload page',
      close: 'Close',
      codeLabel: 'Code',
      openInMap: 'Open in Maps',
      viewAllTours: 'Explore all tours',
      starsAria: '5 stars',
    },
    home: {
      seoTitle: 'Home — International & Domestic Tours',
      seoDesc:
        'Tarland Travel — Premier international and domestic tours from Baku to Europe, Dubai, Turkey, Bali, and Azerbaijan.',
      whyTitle: 'Why Choose Tarland Travel?',
      whySubtitle: 'Transparent pricing, official licensing, and 24/7 concierge care on every trip.',
      whyKicker: 'Our Advantages',
      whyItems: [
        {
          title: '10+ Years Experience',
          desc: 'Serving 25,000+ leisure and corporate travelers from Baku seamlessly since 2016.',
          linkLabel: 'About us',
        },
        {
          title: '24/7 Guest Support',
          desc: 'Uninterrupted WhatsApp and phone concierge before departure and throughout your trip.',
          linkLabel: 'Contact us',
        },
        {
          title: 'Best Price Guarantee',
          desc: 'Transparent fares with zero hidden fees through direct hotel and airline partnerships.',
          linkLabel: 'Browse tours',
        },
        {
          title: '100% Visa Assistance',
          desc: '98.4% approval rate for Schengen, US, Japan, and UK visa documentation.',
          linkLabel: 'Visa service',
        },
      ],
      popularToursTitle: 'Popular Tours & Special Offers',
      popularToursSubtitle: 'Most-booked international and domestic itineraries for the 2026 season.',
      toursKicker: 'Curated Itineraries',
      tourCategoriesAria: 'Tour categories',
      featuredPackagesTitle: 'All-Inclusive Tour Packages',
      featuredPackagesSubtitle: 'Flights, hotels, airport transfers, and travel insurance bundled seamlessly.',
      packagesKicker: 'Tour Packages',
      allPackagesBtn: 'All packages',
      destinationsTitle: 'Popular Destinations',
      destinationsSubtitle: 'Direct and convenient departures from Baku to top destinations.',
      destinationsKicker: 'Destinations',
      destItaly: 'Italy',
      destItalySubtitle: 'Discover the Magic of the Amalfi Coast',
      destDubai: 'UAE · Dubai',
      destBali: 'Indonesia · Bali',
      destSwiss: 'Switzerland',
      destTurkey: 'Turkey',
      testimonialsTitle: 'Traveler Stories',
      testimonialsSubtitle: 'Verified reviews from over 25,000 happy Tarland Travel guests.',
      testimonialsKicker: 'Testimonials',
      blogTitle: 'Latest Travel Journal',
      blogSubtitle: 'Visa guides, seasonal itineraries, and insider tips from our experts.',
      blogKicker: 'Travel Journal',
      customCtaTitle: 'Need a Tailor-Made Itinerary?',
      customCtaSubtitle: 'Share your dates and preferences—our specialists craft your custom route within 30 minutes.',
      customCtaKicker: 'Bespoke Travel Design',
      customCtaPoints: [
        'Program tailored to your destination, hotel tier, and exact travel dates',
        '3 personalized budget proposals delivered within 15 minutes',
        'Official contract, visa guidance, and 24/7 personal travel manager',
      ],
      talkWhatsapp: 'Chat via WhatsApp',
      allToursBtn: 'Explore all tours',
      allBlogBtn: 'All articles',
      destinationLabel: 'Destination',
      tourTypeLabel: 'Tour Type',
      dateLabel: 'Date',
      budgetLabel: 'Budget',
      budgetUpTo1000: 'Up to ₼ 1,000',
      budgetUpTo2000: 'Up to ₼ 2,000',
      budgetUpTo3500: 'Up to ₼ 3,500',
      trustIata: 'IATA & State Tourism Agency licensed',
      trustInstallment: 'Official interest-free installment plans',
      trustInsurance: '24/7 full medical and flight insurance included',
      quickConsultTitle: 'Quick Consultation',
      quickConsultSubtitle: 'Leave your number and our travel specialist will reach out promptly.',
      fullNameLabel: 'Full Name *',
      fullNamePlaceholder: 'e.g. Orkhan Rahimov',
      phoneLabel: 'Phone / WhatsApp *',
      quickCtaError: 'Please enter your name and a valid phone number.',
      quickCtaDest: 'Custom tour planning (Home)',
      quickCtaMsg: 'Quick bespoke tour consultation inquiry from home page.',
      quickCtaOrderTitle: 'Custom Tour Planning',
    },
    about: {
      seoTitle: 'About Us',
      seoDesc: 'Tarland Travel — IATA accredited premier travel agency operating in Baku since 2016.',
      heroKicker: 'Trusted Local Travel Agency',
      heroTitle: 'Your Trusted Guide to Discovering the World',
      directConsultBtn: 'Get Direct Advice',
      directConsultOrderTitle: 'Direct Travel Consultation',
      exploreToursBtn: 'Explore Tours',
      iataTitle: 'IATA Accredited Agency',
      iataSub: 'Official State Tourism Agency Registry',
      stats: [
        { value: '10+', label: 'Years of experience' },
        { value: '25,000+', label: 'Happy travelers' },
        { value: '80+', label: 'Countries & routes' },
        { value: '98.4%', label: 'Visa approval rate' },
      ],
      storyKicker: 'Our Story',
      founderQuote:
        '“Our goal is for every guest to feel completely relaxed and valued from the moment they step into the airport until they return home.”',
      founderAttribution: '— Tarlan Mammadov, Founder & CEO',
      npsLabel: 'Customer Satisfaction Index (NPS)',
      npsNote: 'Calculated from 3,400+ verified traveler surveys across the 2025–2026 season.',
      missionKicker: 'Our Mission',
      missionTitle: 'Elevated Standards on Every Journey',
      visionKicker: 'Our Vision',
      visionTitle: 'The Region’s Premier Travel House',
      valuesKicker: 'Our Principles',
      valuesTitle: 'Core Values That Set Us Apart',
      values: [
        {
          title: 'Transparency & Trust',
          desc: '100% open policy on contracts, airfares, and hotels — zero hidden charges.',
        },
        {
          title: 'Personal Approach',
          desc: 'We study your travel style and pace to craft tailored itineraries instead of cookie-cutter trips.',
        },
        {
          title: 'Global Partner Network',
          desc: 'Direct B2B access to 500,000+ hotels and leading international airlines worldwide.',
        },
        {
          title: '24/7 Trip Support',
          desc: 'Wherever you are abroad, our team stays right beside you via WhatsApp and phone.',
        },
      ],
      timelineKicker: 'Our Milestones',
      timelineTitle: 'Tarland Travel Over the Years',
      timeline: [
        {
          year: '2016',
          title: 'Founded in Baku',
          desc: 'Opened our first office on Nizami Street and launched our inaugural European group tours.',
          dark: false,
        },
        {
          year: '2019',
          title: 'IATA Accreditation',
          desc: 'Became an officially accredited agency of the International Air Transport Association (IATA).',
          dark: false,
        },
        {
          year: '2022',
          title: 'Corporate & VIP Division',
          desc: 'Launched dedicated B2B corporate travel, MICE events, and luxury honeymoon design.',
          dark: false,
        },
        {
          year: '2026',
          title: '25,000+ Travelers & Digital Platform',
          desc: 'Partner network across 80+ countries, 98.4% visa success, and instant WhatsApp booking.',
          dark: true,
        },
      ],
      teamKicker: 'Specialists',
      teamTitle: 'Meet Our Expert Team',
      teamSubtitle: 'Certified consultants in visa processing, ticketing, luxury getaways, and corporate travel.',
      yearsSuffix: '+ yrs',
      partnersTitle: 'Official Licenses & Airline Partners',
      bottomCtaTitle: 'Let’s plan your dream journey together!',
      bottomCtaDesc: 'Visit our Baku head office for tea or get a free consultation via WhatsApp.',
      bottomCtaBtn: 'Chat on WhatsApp',
      bottomCtaOrderTitle: 'Personal Travel Consultation',
    },
    services: {
      seoTitle: 'Services',
      seoDesc:
        'Flight tickets, hotel reservations, Schengen visa support, VIP transfers, travel insurance, and corporate travel.',
      notFoundTitle: 'Service not found',
      backToServices: 'Back to all services',
      heroTitle: 'Our Travel & Corporate Services',
      heroDesc:
        'Beyond curated tours — from flights and visa processing to VIP transfers and corporate MICE events, all under one roof.',
      whatsIncluded: 'What’s Included?',
      otherServices: 'Other Services',
      processKicker: 'How It Works',
      processTitle: 'Our 4-Step Process',
      processSteps: [
        {
          num: '01',
          title: 'Inquiry & Consultation',
          desc: 'Share your plans via WhatsApp or our website and get a reply within 15 minutes.',
        },
        {
          num: '02',
          title: 'Tailored Proposal',
          desc: 'We present comparative flight, hotel, and visa options tailored to your budget.',
        },
        {
          num: '03',
          title: 'Booking & Documentation',
          desc: 'Contracts, flights, hotel vouchers, visas, and insurance are issued seamlessly.',
        },
        {
          num: '04',
          title: '24/7 Travel Concierge',
          desc: 'Our on-duty manager supports every detail until you safely return home.',
        },
      ],
      faqKicker: 'Questions',
      faqTitle: 'Frequently Asked Questions',
    },
    catalog: {
      seoToursTitle: 'All Tours & Travel Packages',
      seoPackagesTitle: 'Tour Packages',
      seoDesc: 'International tours, domestic getaways, honeymoon packages, and exclusive 2026 offers.',
      heroBadge: 'Exclusive 2026 season offers',
      heroTitle: 'All Tours & Travel Packages',
      heroDesc:
        'Filter tours by country, budget, and duration — or explore all-inclusive packages with flights, hotels, and transfers.',
      allOffersLabel: 'All Offers',
      searchAria: 'Search country, city, or tour name',
      searchPlaceholder: 'Country, city, or tour name (e.g. Italy, Shahdag, Dubai)...',
      filtersTitle: 'Filters',
      closeFiltersAria: 'Close filters',
      categoryHeading: 'Category',
      allCategoriesOption: 'All categories',
      priceRangeHeading: 'Price range',
      minPriceLabel: 'Min. price',
      maxPriceLabel: 'Max. price',
      maxBudgetLabel: 'Maximum budget',
      destinationHeading: 'Destination',
      clearSectionBtn: 'Clear',
      durationHeading: 'Duration',
      duration1to3: '1–3 days (Weekend)',
      duration4to7: '4–7 days (Standard)',
      duration8to14: '8–14 days (Extended)',
      duration15plus: '15+ days',
      hotelStarsHeading: 'Hotel Rating',
      star5: '5★ Luxury',
      star4: '4★ Premium',
      star3: '3★ Standard',
      featuresHeading: 'Features',
      featDirectFlight: 'Direct flight included',
      featVisaSupport: 'Free visa support',
      featAzGuide: 'Guided tour leader',
      featTransfer: 'Transfer included',
      corpTitle: 'Corporate Trips – Up to 15% Off for Groups',
      corpDesc: 'Official contracts and dedicated rates for company teams and MICE events.',
      corpBtn: 'Request corporate quote',
      showingPrefix: 'Showing:',
      fullPackagesSuffix: 'all-inclusive tour packages',
      showingToursSummary: '{shown} of {total} active tours',
      sortLabel: 'Sort by:',
      sortPopular: 'Most popular',
      sortPriceAsc: 'Price: low to high',
      sortPriceDesc: 'Price: high to low',
      sortRating: 'Highest rated',
      sortDuration: 'Duration: shortest first',
      emptyResetHint: 'Try resetting your budget or category filters to browse all available tours.',
      resetFiltersBtn: 'Reset filters',
      customCtaTitle: 'Didn’t find the exact tour you’re looking for?',
      customCtaDesc: 'We can design a custom itinerary for your dates and destination in 30 minutes.',
      customCtaBtn: 'Request custom tour on WhatsApp',
      customOrderTitle: 'Custom Tour Request',
      showResultsBtn: 'Show results',
    },
    tourDetail: {
      notFoundTitle: 'Tour not found',
      backToTours: 'Back to all tours',
      shareCopiedTitle: 'Link copied',
      shareCopiedDesc: 'You can now share this tour with friends.',
      shareReadyTitle: 'Link ready',
      inquiryDefaultError: 'Please fill out all required fields properly.',
      inquirySubjectPrefix: 'Tour inquiry:',
      visaIncludedBadge: 'Visa support included',
      guaranteedGroup: 'Guaranteed group tour',
      photoAlt: 'photo',
      morePhotosSuffix: 'Photos',
      durationFact: 'Duration',
      groupSizeFact: 'Group Size',
      maxGuestsPrefix: 'Max.',
      transportFact: 'Transport',
      accommodationFact: 'Accommodation',
      centralHotelSuffix: 'Central hotel',
      overviewTitle: 'Tour Overview',
      overviewFeatures: [
        {
          title: 'Fully Insured',
          desc: 'International medical travel insurance with €30,000 coverage throughout the trip.',
        },
        {
          title: 'Premium Transport',
          desc: 'Seamless airport transfers and comfortable intercity connections.',
        },
        {
          title: 'Skip-the-Line Access',
          desc: 'Pre-booked tickets for major historical landmarks and museums.',
        },
      ],
      itineraryTitle: 'Day-by-Day Itinerary',
      dayPrefix: 'Day',
      mealsLabel: 'Meals:',
      hotelLabel: 'Hotel:',
      includesExcludesTitle: 'What’s Included & Excluded',
      includedTitle: 'Included in Price',
      excludedTitle: 'Not Included',
      routeMapTitle: 'Route Map',
      mainStopsKicker: 'Main Stops',
      coordinatesLabel: 'Coordinates:',
      earlyBookingBadge: 'Early Booking',
      travelDateLabel: 'Departure Date',
      guestsLabel: 'Travelers',
      decreaseGuestsAria: 'Decrease travelers',
      increaseGuestsAria: 'Increase travelers',
      totalAmountLabel: 'Total Price',
      whatsappInstantBtn: 'Order instantly via WhatsApp',
      reservationInquiryBtn: 'Send reservation inquiry',
      inquirySuccessMsg: 'Your tour inquiry has been received! Our manager will contact you within 15 minutes.',
      fullNamePlaceholder: 'Full Name *',
      phonePlaceholder: 'Phone number *',
      notePlaceholder: 'Your note (optional)',
      confirmInquiryBtn: 'Confirm inquiry',
      consultantRole: 'Travel Consultant',
      refundGuarantee: '100% Refund Guarantee (per booking terms)',
      relatedToursTitle: 'Similar Popular Tours',
      mobileTotalLabel: 'Total',
      whatsappShortBtn: 'Order via WhatsApp',
      closeGalleryAria: 'Close gallery',
    },
    blog: {
      seoTitle: 'Blog — Travel Journal',
      seoDesc: 'Expert travel articles on Schengen visas, Cappadocia, Dubai, Shahdag, and Japan.',
      notFoundTitle: 'Article not found',
      backToBlog: 'Back to blog',
      linkCopiedToast: 'Article link copied',
      linkReadyToast: 'Link ready',
      commentValidationErr: 'Please enter your name (min. 2 chars) and comment (min. 5 chars).',
      allBlogPosts: 'All blog articles',
      commentsHeading: 'Comments',
      addCommentTitle: 'Leave a comment',
      commentSuccessMsg: 'Your comment has been received and will appear after moderation.',
      yourNameLabel: 'Your Name *',
      yourNamePlaceholder: 'e.g. Murad Valiyev',
      yourCommentLabel: 'Your Comment *',
      yourCommentPlaceholder: 'Share your thoughts or questions about this article...',
      sendCommentBtn: 'Post comment',
      matchingToursTitle: 'Tours Matching This Article',
      relatedPostsTitle: 'Related Articles',
      heroTitle: 'Travel Blog & Guides',
      heroDesc: 'Visa updates, seasonal destinations, budget tips, and real stories from our travel team.',
      featuredArticleLabel: 'Featured Article',
      noArticlesFound: 'No articles match your search.',
      searchArticlesTitle: 'Search articles',
      searchArticlesPlaceholder: 'e.g. Schengen, Cappadocia...',
      popularPostsTitle: 'Popular Articles',
      tagsTitle: 'Tags',
    },
    category: {
      notFoundTitle: 'Category not found',
      blogPostsTab: 'Blog articles',
      noToursInCat: 'There are currently no active tours in this category.',
      noPostsInCat: 'There are no blog articles in this category yet.',
      customOfferSuffix: '— want a tailored proposal?',
      customOfferDesc: 'Share your dates and budget and our specialists will craft your route immediately.',
      customOrderSuffix: 'Custom Request',
      writeWhatsappBtn: 'Message on WhatsApp',
    },
    contact: {
      seoTitle: 'Contact',
      seoDesc: 'Tarland Travel Baku Head Office — 142 Nizami Street. 24/7 WhatsApp support and custom tour requests.',
      heroBadge: '24/7 Professional Support',
      heroTitlePre: 'Get in ',
      heroTitleAccent: 'Touch',
      heroTitlePost: ' With Us',
      heroDesc:
        'Fast response guaranteed within 15 minutes. Visit our Baku office, call us, or send your request using the forms below.',
      headOfficeTitle: 'Head Office',
      officeHoursLabel: 'Hours:',
      phoneWhatsappTitle: 'Phone & WhatsApp',
      cityPhoneLabel: 'Office:',
      emailSocialTitle: 'Email & Socials',
      sendMessageTitle: 'Send Us a Message',
      sendMessageDesc: 'Choose the form that best fits your need — requests go directly to our travel desk.',
      tabContact: 'General inquiry',
      tabTourInquiry: 'Tour inquiry',
      tabCustomTour: 'Custom tour request',
      submittedTitle: 'Your request has been received!',
      submittedDesc: 'Our consultant will contact you within 15 minutes on the number provided.',
      fullNameLabel: 'Full Name *',
      fullNamePlaceholder: 'e.g. Aynur Mammadova',
      phoneLabel: 'Phone Number *',
      emailLabel: 'Email Address',
      subjectLabel: 'Service of Interest *',
      subjectOptions: [
        'International tour inquiry',
        'Domestic tour (Shahdag / Gabala / Sheki)',
        'Schengen & global visa support',
        'Flight tickets & hotel booking',
        'Corporate travel (MICE)',
      ],
      tourSelectLabel: 'Select Tour *',
      preferredDateLabel: 'Preferred Date *',
      guestsLabel: 'Travelers *',
      destinationLabel: 'Destination (Country / City) *',
      destinationPlaceholder: 'e.g. Italy & Switzerland',
      budgetLabel: 'Budget per Person *',
      budgetOptions: [
        '₼ 500 – ₼ 1,200',
        '₼ 1,500 – ₼ 2,500',
        '₼ 2,500 – ₼ 4,000',
        '₼ 4,000+ (Luxury / VIP)',
      ],
      durationLabel: 'Duration *',
      durationOptions: ['1–3 days', '4–7 days', '8–14 days', '15+ days'],
      specialRequestsLabel: 'Special Requests',
      messageLabel: 'Your Message *',
      messagePlaceholder: 'Share travel dates, hotel rating, number of children, or other preferences...',
      privacyText: 'I agree to the processing of my data solely to respond to my inquiry (Privacy Policy).',
      sendMessageBtn: 'Send Message',
      writeWhatsappNowBtn: 'Message via WhatsApp',
      waDirectTitle: 'Direct WhatsApp Inquiry',
      officeLocationKicker: 'Head Office Location',
      headOfficeName: 'Tarland Travel Head Office',
      nearbyMetro: 'Nearest metro: 28 May & Sahil stations (6 min walk)',
      parkingNote: 'Guest parking is available directly outside our office.',
      guestLoungeTitle: 'Our Baku Guest Lounge',
      guestLoungeDesc: 'Our doors are open daily for in-person consultations and document drop-offs.',
      faqKicker: 'Quick Answers',
      faqTitle: 'Frequently Asked Questions',
      moreQuestionsTitle: 'Still have a question?',
      moreQuestionsDesc: 'Our travel consultant is ready to assist you directly.',
      callBtn: 'Call Us',
      whatsappWriteBtn: 'WhatsApp Us',
      faqOrderTitle: 'Question & Consultation',
      tourInquiryPrefix: 'Tour inquiry:',
      customTourPrefix: 'Custom tour:',
    },
    orderModal: {
      floatingAria: 'Order via WhatsApp',
      floatingTitle: 'Quick WhatsApp Consultation',
      modalKicker: 'WhatsApp Quick Order',
      closeAria: 'Close modal',
      successTitle: 'Your order has been registered!',
      orderCodeLabel: 'Order code:',
      successDescAfterCode: 'Tap the button below to continue on WhatsApp with your pre-filled details.',
      customerLabel: 'Guest:',
      dateGuestsLabel: 'Date & travelers:',
      estimatedTotalLabel: 'Estimated total:',
      openWhatsappBtn: 'Open in WhatsApp',
      fullNameLabel: 'Full Name *',
      fullNamePlaceholder: 'e.g. Aynur Mammadova',
      phoneLabel: 'Phone / WhatsApp *',
      travelDateLabel: 'Travel Date *',
      guestsLabel: 'Travelers *',
      decreaseAria: 'Decrease guests',
      increaseAria: 'Increase guests',
      noteLabel: 'Additional Note (optional)',
      notePlaceholder: 'Hotel preference, children, visa assistance, etc.',
      submittingBtn: 'Submitting...',
      continueWhatsappBtn: 'Continue to WhatsApp',
    },
    toasts: {
      orderSavedTitle: 'Order registered',
      orderSavedDesc: 'Your WhatsApp link is ready — our manager will respond within 15 minutes.',
      inquirySentTitle: 'Inquiry sent successfully',
      inquirySentDesc: 'Our specialist will reach out to you shortly.',
      newsletterTitle: 'Subscription confirmed',
      newsletterDesc: 'You’ll be the first to hear about new tour deals.',
      commentSentTitle: 'Comment submitted',
      commentSentDesc: 'It will appear on the article once approved.',
      tourRemoved: 'Removed from saved tours',
      tourSaved: 'Tour saved',
    },
    footer: {
      quickLinks: 'Quick Links',
      categories: 'Tour Categories',
      contactTitle: 'Contact & Newsletter',
      privacy: 'Privacy Policy',
      terms: 'Terms of Use',
      rights: '© 2026 Tarland Travel. All rights reserved.',
      visaSupport: 'Visa Support',
      telLabel: 'Tel:',
      newsletterHeading: 'Deals & Campaign Newsletter',
      newsletterSubtitle: 'Join our list for seasonal offers, early-bird tours, and travel deals.',
      newsletterSubmitting: 'Subscribing...',
      newsletterInvalidEmail: 'Please enter a valid email address',
      newsletterSuccess: 'Thank you! You are now subscribed to our newsletter.',
      newsletterAlreadySubscribed: 'This email address is already subscribed.',
      newsletterErrorGeneric: 'Could not complete your subscription. Please try again.',
    },
    commerce: {
      favoritesNav: 'Favorites',
      cartNav: 'Cart',
      accountNav: 'Account',
      wishlistAddAria: 'Add to favorites',
      wishlistRemoveAria: 'Remove from favorites',
      wishlistPageTitle: 'My Favorite Tours',
      wishlistPageSubtitle: 'Tours you have bookmarked to compare or book later.',
      wishlistEmptyTitle: 'No favorite tours yet',
      wishlistEmptyDesc: 'Tap the heart icon on any tour card to save it to your wishlist.',
      wishlistExploreBtn: 'Explore Tours',
      wishlistAddedToast: 'Added to favorites',
      wishlistRemovedToast: 'Removed from favorites',
      wishlistSyncBanner: 'Sign in to sync your saved favorites across devices.',
      wishlistLoginSyncBtn: 'Sign in & Sync',
      cartDrawerTitle: 'Your Travel Cart',
      cartEmptyTitle: 'Your cart is empty',
      cartEmptyDesc: 'Select departure dates and guests on any tour to add it here.',
      cartAddBtn: 'Add to Cart',
      cartAddedToastTitle: 'Added to cart',
      cartAddedToastDesc: 'Review your items or proceed to checkout in the cart drawer.',
      cartRemoveAria: 'Remove item from cart',
      cartDecreaseAria: 'Decrease guests',
      cartIncreaseAria: 'Increase guests',
      cartSubtotalLabel: 'Total',
      cartItemsUnit: 'tour(s)',
      cartGuestsUnit: 'guests',
      cartDateLabel: 'Date:',
      spotsLeftLabel: 'Available spots:',
      soldOutLabel: 'Sold out',
      checkoutNameLabel: 'Full Name',
      checkoutEmailLabel: 'Email (for receipt)',
      checkoutPhoneLabel: 'Phone Number',
      checkoutNoteLabel: 'Order note (optional)',
      payByCardBtn: 'Pay Online by Card',
      processingPayBtn: 'Redirecting to Stripe...',
      whatsappFallbackBtn: 'Order via WhatsApp',
      stripeMissingNotice: 'Online card payment is not configured yet. You can complete your order via WhatsApp.',
      resultSuccessTitle: 'Payment Confirmed',
      resultSuccessDesc: 'Your booking has been received and our travel specialist will reach out shortly.',
      resultCancelTitle: 'Payment Cancelled',
      resultCancelDesc: 'The card checkout was cancelled. You can return to your cart or order via WhatsApp.',
      resultErrorTitle: 'Payment Failed',
      resultErrorDesc: 'Your card transaction could not be completed. Please try again or use WhatsApp.',
      orderIdLabel: 'Order ID',
      orderStatusLabel: 'Payment Status',
      orderTotalLabel: 'Total Paid',
      orderItemsTitle: 'Booked Tours',
      backToToursBtn: 'Back to Tours',
      retryCartBtn: 'Open Cart',
      statusPaid: 'Paid',
      statusPending: 'Pending',
      statusCancelled: 'Cancelled',
      statusFailed: 'Failed',
      authTitleLogin: 'Customer Sign In',
      authTitleRegister: 'Create Customer Account',
      authLoginTab: 'Sign In',
      authRegisterTab: 'Register',
      authFullNameLabel: 'Full Name',
      authEmailLabel: 'Email Address',
      authPhoneLabel: 'Phone (optional)',
      authPasswordLabel: 'Password',
      authSubmitLogin: 'Sign In',
      authSubmitRegister: 'Create Account',
      authLogoutBtn: 'Sign Out',
      authSignedInAs: 'Signed in as:',
      authMergedToastTitle: 'Account synced',
      authMergedToastDesc: 'Your guest wishlist and cart items were merged into your account.',
    },
  },

  ru: {
    nav: {
      home: 'Главная',
      about: 'О нас',
      services: 'Услуги',
      tours: 'Туры',
      blog: 'Блог',
      contact: 'Контакты',
      whatsappOrder: 'Заказ в WhatsApp',
      adminPanel: 'Админ CMS',
      selectLanguage: 'Язык',
      openMenu: 'Открыть меню',
      closeMenu: 'Закрыть меню',
      mainMenuAria: 'Главное меню',
      mobileMenuAria: 'Мобильное меню',
      homeAria: 'Tarland Travel — Главная',
      quickOrderTitle: 'Общий заказ тура и поездки',
    },
    common: {
      viewDetails: 'Подробнее',
      orderNow: 'Забронировать',
      orderViaWhatsapp: 'Заказать в WhatsApp',
      searchTours: 'Найти туры',
      searchPlaceholder: 'Куда вы хотите поехать?',
      allTypes: 'Все категории',
      anyBudget: 'Любой бюджет',
      perPerson: 'чел.',
      days: 'дней',
      nights: 'ночей',
      reviews: 'отзывов',
      fromPrice: 'от',
      toursCount: 'туров',
      readMore: 'Читать далее',
      minRead: 'мин чтения',
      previous: 'Назад',
      next: 'Далее',
      resetFilters: 'Сбросить',
      backToList: 'Назад к списку',
      share: 'Поделиться',
      save: 'Сохранить',
      saved: 'Сохранено',
      loading: 'Загрузка...',
      loadingTitle: 'Готовим ваш маршрут',
      loadingSubtitle: 'Обновляем туры, тарифы и свободные места',
      noResults: 'По выбранным фильтрам туры не найдены.',
      allOffers: 'Все',
      toursTab: 'Туры',
      packagesTab: 'Турпакеты',
      subscribe: 'Подписаться',
      emailPlaceholder: 'Ваш e-mail',
      cookieText: 'Мы используем файлы cookie для улучшения работы сайта и подбора лучших предложений.',
      cookieAccept: 'Принять',
      notFoundTitle: 'Маршрут не найден',
      notFoundDesc:
        'Запрашиваемая страница перемещена или удалена. Вернитесь на главную, чтобы открыть наши новые туры.',
      goHome: 'На главную',
      hotel: 'Отель',
      flight: 'Авиабилет',
      vipTransfer: 'VIP-трансфер',
      guide: 'Гид',
      fullInsurance: 'Полная страховка',
      sendInquiry: 'Отправить запрос',
      dismissNotice: 'Закрыть уведомление',
      paginationAria: 'Навигация по страницам',
      errorTitle: 'Произошла техническая ошибка',
      errorDesc: 'Обновите страницу, чтобы продолжить. Если ошибка повторится, свяжитесь с нами.',
      reloadPage: 'Обновить страницу',
      close: 'Закрыть',
      codeLabel: 'Код',
      openInMap: 'Открыть на карте',
      viewAllTours: 'Все туры',
      starsAria: '5 звёзд',
    },
    home: {
      seoTitle: 'Главная — Зарубежные и внутренние туры',
      seoDesc:
        'Tarland Travel — премиальные туры из Баку в Европу, Дубай, Турцию, на Бали и по регионам Азербайджана.',
      whyTitle: 'Почему Tarland Travel?',
      whySubtitle: 'Прозрачные цены, официальная лицензия и поддержка 24/7.',
      whyKicker: 'Преимущества',
      whyItems: [
        {
          title: 'Опыт более 10 лет',
          desc: 'С 2016 года безупречный сервис в Баку для более 25 000 частных и корпоративных клиентов.',
          linkLabel: 'О компании',
        },
        {
          title: 'Поддержка 24/7',
          desc: 'Непрерывное сопровождение в WhatsApp и по телефону до вылета и во время всей поездки.',
          linkLabel: 'Связаться',
        },
        {
          title: 'Гарантия лучшей цены',
          desc: 'Прозрачные тарифы без скрытых комиссий благодаря прямым контрактам с отелями и авиакомпаниями.',
          linkLabel: 'Смотреть туры',
        },
        {
          title: '100% Визовая поддержка',
          desc: '98,4% одобрений при оформлении виз Шенген, США, Японии и Великобритании.',
          linkLabel: 'Визовые услуги',
        },
      ],
      popularToursTitle: 'Популярные туры и спецпредложения',
      popularToursSubtitle: 'Лучшие зарубежные и внутренние маршруты сезона 2026.',
      toursKicker: 'Избранные маршруты',
      tourCategoriesAria: 'Категории туров',
      featuredPackagesTitle: 'Готовые турпакеты',
      featuredPackagesSubtitle: 'Перелёт, отель, трансфер и страховка в одном пакете без скрытых доплат.',
      packagesKicker: 'Турпакеты',
      allPackagesBtn: 'Все пакеты',
      destinationsTitle: 'Популярные направления',
      destinationsSubtitle: 'Удобные вылеты из Баку в любимые страны.',
      destinationsKicker: 'Направления',
      destItaly: 'Италия',
      destItalySubtitle: 'Откройте магию Амальфитанского побережья',
      destDubai: 'ОАЭ · Дубай',
      destBali: 'Индонезия · Бали',
      destSwiss: 'Швейцария',
      destTurkey: 'Турция',
      testimonialsTitle: 'Отзывы наших клиентов',
      testimonialsSubtitle: 'Реальные впечатления более 25 000 путешественников.',
      testimonialsKicker: 'Отзывы',
      blogTitle: 'Последние статьи блога',
      blogSubtitle: 'Гиды по визам, маршруты и советы экспертов.',
      blogKicker: 'Тревел-журнал',
      customCtaTitle: 'Хотите индивидуальный тур?',
      customCtaSubtitle: 'Подберём маршрут под ваши даты, интересы и бюджет за 30 минут.',
      customCtaKicker: 'Индивидуальный дизайн поездок',
      customCtaPoints: [
        'Программа, идеально подобранная под выбранную страну, звёздность отеля и даты',
        '3 индивидуальных предложения под разный бюджет в течение 15 минут',
        'Официальный договор, визовое сопровождение и личный тревел-менеджер 24/7',
      ],
      talkWhatsapp: 'Написать в WhatsApp',
      allToursBtn: 'Все туры',
      allBlogBtn: 'Все статьи',
      destinationLabel: 'Направление',
      tourTypeLabel: 'Тип тура',
      dateLabel: 'Дата',
      budgetLabel: 'Бюджет',
      budgetUpTo1000: 'До ₼ 1,000',
      budgetUpTo2000: 'До ₼ 2,000',
      budgetUpTo3500: 'До ₼ 3,500',
      trustIata: 'Лицензия IATA и Госагентства по туризму',
      trustInstallment: 'Официальная беспроцентная рассрочка',
      trustInsurance: 'Полная медицинская и авиастраховка 24/7',
      quickConsultTitle: 'Быстрая консультация',
      quickConsultSubtitle: 'Оставьте номер, и наш специалист свяжется с вами в ближайшее время.',
      fullNameLabel: 'Имя и фамилия *',
      fullNamePlaceholder: 'Напр.: Орхан Рагимов',
      phoneLabel: 'Телефон / WhatsApp *',
      quickCtaError: 'Пожалуйста, укажите имя и корректный номер телефона.',
      quickCtaDest: 'Индивидуальный тур (Главная)',
      quickCtaMsg: 'Быстрый запрос на подбор индивидуального тура с главной страницы.',
      quickCtaOrderTitle: 'Индивидуальный подбор тура',
    },
    about: {
      seoTitle: 'О нас',
      seoDesc: 'Tarland Travel — аккредитованное IATA премиальное туристическое агентство в Баку с 2016 года.',
      heroKicker: 'Надёжное локальное турагентство',
      heroTitle: 'Ваш надёжный гид в открытии мира',
      directConsultBtn: 'Получить консультацию',
      directConsultOrderTitle: 'Прямая тревел-консультация',
      exploreToursBtn: 'Смотреть туры',
      iataTitle: 'Агентство с аккредитацией IATA',
      iataSub: 'Официальный реестр Госагентства по туризму',
      stats: [
        { value: '10+', label: 'Лет опыта' },
        { value: '25,000+', label: 'Довольных туристов' },
        { value: '80+', label: 'Стран и маршрутов' },
        { value: '98.4%', label: 'Одобрение виз' },
      ],
      storyKicker: 'Наша история',
      founderQuote:
        '«Наша цель — чтобы клиенты чувствовали полную заботу и комфорт с момента прибытия в аэропорт и до возвращения домой».',
      founderAttribution: '— Тарлан Мамедов, Основатель и генеральный директор',
      npsLabel: 'Индекс удовлетворённости клиентов (NPS)',
      npsNote: 'Рассчитано по результатам 3 400+ анкет клиентов в сезоне 2025–2026.',
      missionKicker: 'Наша миссия',
      missionTitle: 'Высокий стандарт в каждом путешествии',
      visionKicker: 'Наше видение',
      visionTitle: 'Ведущий тревел-дом региона',
      valuesKicker: 'Наши принципы',
      valuesTitle: 'Главные ценности, которые нас отличают',
      values: [
        {
          title: 'Прозрачность и доверие',
          desc: '100% честные условия договоров, авиабилетов и отелей — без скрытых доплат.',
        },
        {
          title: 'Индивидуальный подход',
          desc: 'Учитываем интересы и ритм каждого путешественника, создавая персональные маршруты.',
        },
        {
          title: 'Глобальная сеть партнёров',
          desc: 'Прямое B2B-сотрудничество с 500 000+ отелями и ведущими авиакомпаниями мира.',
        },
        {
          title: 'Поддержка в поездке 24/7',
          desc: 'В любой точке мира наша команда на связи в WhatsApp и по телефону.',
        },
      ],
      timelineKicker: 'Путь развития',
      timelineTitle: 'Tarland Travel в цифрах и датах',
      timeline: [
        {
          year: '2016',
          title: 'Основание в Баку',
          desc: 'Открытие первого офиса на улице Низами и запуск первых групповых туров по Европе.',
          dark: false,
        },
        {
          year: '2019',
          title: 'Аккредитация IATA',
          desc: 'Получили статус официального аккредитованного агентства Международной ассоциации воздушного транспорта.',
          dark: false,
        },
        {
          year: '2022',
          title: 'Корпоративный и VIP-отдел',
          desc: 'Запустили направление корпоративных поездок, MICE-мероприятий и люксового медового месяца.',
          dark: false,
        },
        {
          year: '2026',
          title: '25 000+ клиентов и цифровая платформа',
          desc: 'Партнёры более чем в 80 странах, 98,4% визовых одобрений и мгновенное бронирование в WhatsApp.',
          dark: true,
        },
      ],
      teamKicker: 'Эксперты',
      teamTitle: 'Познакомьтесь с нашей командой',
      teamSubtitle: 'Сертифицированные консультанты по визам, авиабилетам, люксовому и корпоративному туризму.',
      yearsSuffix: '+ лет',
      partnersTitle: 'Официальные лицензии и авиапартнёры',
      bottomCtaTitle: 'Давайте спланируем путешествие вашей мечты вместе!',
      bottomCtaDesc: 'Приходите в наш офис в Баку на чашку чая или получите бесплатную консультацию в WhatsApp.',
      bottomCtaBtn: 'Связаться в WhatsApp',
      bottomCtaOrderTitle: 'Индивидуальная тревел-консультация',
    },
    services: {
      seoTitle: 'Услуги',
      seoDesc:
        'Авиабилеты, бронирование отелей, визовая поддержка Шенген, VIP-трансфер, страховка и корпоративный туризм.',
      notFoundTitle: 'Услуга не найдена',
      backToServices: 'Вернуться ко всем услугам',
      heroTitle: 'Туристические и корпоративные услуги',
      heroDesc:
        'Не только готовые туры — от авиабилетов и визовой поддержки до VIP-трансферов и MICE-мероприятий в одном месте.',
      whatsIncluded: 'Что входит в услугу?',
      otherServices: 'Другие услуги',
      processKicker: 'Процесс работы',
      processTitle: 'Как мы работаем?',
      processSteps: [
        {
          num: '01',
          title: 'Запрос и консультация',
          desc: 'Опишите ваши пожелания в WhatsApp или на сайте — ответ в течение 15 минут.',
        },
        {
          num: '02',
          title: 'Персональное предложение',
          desc: 'Подбираем и сравниваем лучшие варианты перелётов, отелей и виз под ваш бюджет.',
        },
        {
          num: '03',
          title: 'Официальное оформление',
          desc: 'Договор, авиабилеты, ваучеры отелей, виза и страховка оформляются под ключ.',
        },
        {
          num: '04',
          title: 'Сопровождение 24/7',
          desc: 'Дежурный менеджер на связи по любым вопросам до завершения поездки.',
        },
      ],
      faqKicker: 'Вопросы',
      faqTitle: 'Часто задаваемые вопросы',
    },
    catalog: {
      seoToursTitle: 'Все туры и турпакеты',
      seoPackagesTitle: 'Турпакеты',
      seoDesc: 'Зарубежные и внутренние туры, свадебные пакеты и эксклюзивные предложения сезона 2026.',
      heroBadge: 'Эксклюзивные предложения сезона 2026',
      heroTitle: 'Все туры и турпакеты',
      heroDesc:
        'Фильтруйте туры по стране, бюджету и длительности или выберите готовый пакет с перелётом, отелем и трансфером.',
      allOffersLabel: 'Все предложения',
      searchAria: 'Поиск по стране, городу или названию тура',
      searchPlaceholder: 'Страна, город или тур (напр.: Италия, Шахдаг, Дубай)...',
      filtersTitle: 'Фильтры',
      closeFiltersAria: 'Закрыть фильтры',
      categoryHeading: 'Категория',
      allCategoriesOption: 'Все категории',
      priceRangeHeading: 'Диапазон цен',
      minPriceLabel: 'Мин. цена',
      maxPriceLabel: 'Макс. цена',
      maxBudgetLabel: 'Максимальный бюджет',
      destinationHeading: 'Направление',
      clearSectionBtn: 'Сбросить',
      durationHeading: 'Длительность',
      duration1to3: '1–3 дня (Выходные)',
      duration4to7: '4–7 дней (Стандарт)',
      duration8to14: '8–14 дней (Расширенный)',
      duration15plus: '15+ дней',
      hotelStarsHeading: 'Уровень отеля',
      star5: '5★ Люкс',
      star4: '4★ Премиум',
      star3: '3★ Стандарт',
      featuresHeading: 'Особенности',
      featDirectFlight: 'Прямой перелёт',
      featVisaSupport: 'Бесплатная визовая поддержка',
      featAzGuide: 'Сопровождение гида',
      featTransfer: 'Трансфер включён',
      corpTitle: 'Корпоративные поездки — скидки группам до 15%',
      corpDesc: 'Официальный договор и специальные тарифы для команд и MICE-мероприятий.',
      corpBtn: 'Запросить корпоративное предложение',
      showingPrefix: 'Показано:',
      fullPackagesSuffix: 'полных турпакетов',
      showingToursSummary: '{shown} из {total} активных туров',
      sortLabel: 'Сортировка:',
      sortPopular: 'По популярности',
      sortPriceAsc: 'Цена: по возрастанию',
      sortPriceDesc: 'Цена: по убыванию',
      sortRating: 'Высокий рейтинг',
      sortDuration: 'Длительность: от коротких',
      emptyResetHint: 'Сбросьте фильтры бюджета или категории, чтобы увидеть все доступные туры.',
      resetFiltersBtn: 'Сбросить фильтры',
      customCtaTitle: 'Не нашли подходящий тур?',
      customCtaDesc: 'Подготовим индивидуальную программу под ваши даты и страну за 30 минут.',
      customCtaBtn: 'Заказать авторский тур в WhatsApp',
      customOrderTitle: 'Заказ индивидуального тура',
      showResultsBtn: 'Показать результаты',
    },
    tourDetail: {
      notFoundTitle: 'Тур не найден',
      backToTours: 'Вернуться ко всем турам',
      shareCopiedTitle: 'Ссылка скопирована',
      shareCopiedDesc: 'Вы можете поделиться туром с друзьями.',
      shareReadyTitle: 'Ссылка готова',
      inquiryDefaultError: 'Пожалуйста, корректно заполните все поля.',
      inquirySubjectPrefix: 'Запрос по туру:',
      visaIncludedBadge: 'С визовой поддержкой',
      guaranteedGroup: 'Гарантированный групповой тур',
      photoAlt: 'фото',
      morePhotosSuffix: 'Фото',
      durationFact: 'Длительность',
      groupSizeFact: 'Размер группы',
      maxGuestsPrefix: 'Макс.',
      transportFact: 'Транспорт',
      accommodationFact: 'Размещение',
      centralHotelSuffix: 'Центральный отель',
      overviewTitle: 'Общая информация о туре',
      overviewFeatures: [
        {
          title: 'Полная страховка',
          desc: 'Международная медицинская страховка с покрытием 30 000 € на весь период.',
        },
        {
          title: 'Премиум-транспорт',
          desc: 'Трансферы из аэропорта и комфортабельные переезды между городами.',
        },
        {
          title: 'Вход без очередей',
          desc: 'Заранее забронированные билеты в главные музеи и достопримечательности.',
        },
      ],
      itineraryTitle: 'Программа тура по дням',
      dayPrefix: 'День',
      mealsLabel: 'Питание:',
      hotelLabel: 'Отель:',
      includesExcludesTitle: 'Что включено и не включено в цену',
      includedTitle: 'Включено в стоимость',
      excludedTitle: 'Не включено',
      routeMapTitle: 'Карта маршрута',
      mainStopsKicker: 'Ключевые точки',
      coordinatesLabel: 'Координаты:',
      earlyBookingBadge: 'Раннее бронирование',
      travelDateLabel: 'Дата поездки',
      guestsLabel: 'Количество туристов',
      decreaseGuestsAria: 'Уменьшить число туристов',
      increaseGuestsAria: 'Увеличить число туристов',
      totalAmountLabel: 'Итоговая сумма',
      whatsappInstantBtn: 'Быстрый заказ в WhatsApp',
      reservationInquiryBtn: 'Отправить запрос на бронь',
      inquirySuccessMsg: 'Запрос принят! Наш менеджер свяжется с вами в течение 15 минут.',
      fullNamePlaceholder: 'Имя и фамилия *',
      phonePlaceholder: 'Номер телефона *',
      notePlaceholder: 'Комментарий (по желанию)',
      confirmInquiryBtn: 'Подтвердить запрос',
      consultantRole: 'Тревел-консультант',
      refundGuarantee: '100% гарантия возврата средств (по условиям договора)',
      relatedToursTitle: 'Похожие популярные туры',
      mobileTotalLabel: 'Итого',
      whatsappShortBtn: 'Заказ в WhatsApp',
      closeGalleryAria: 'Закрыть галерею',
    },
    blog: {
      seoTitle: 'Блог — Тревел-журнал',
      seoDesc: 'Полезные статьи о визах Шенген, Каппадокии, Дубае, Шахдаге и Японии.',
      notFoundTitle: 'Статья не найдена',
      backToBlog: 'Вернуться в блог',
      linkCopiedToast: 'Ссылка на статью скопирована',
      linkReadyToast: 'Ссылка готова',
      commentValidationErr: 'Введите имя (мин. 2 символа) и текст комментария (мин. 5 символов).',
      allBlogPosts: 'Все статьи блога',
      commentsHeading: 'Комментарии',
      addCommentTitle: 'Оставить комментарий',
      commentSuccessMsg: 'Ваш комментарий принят и появится после модерации.',
      yourNameLabel: 'Ваше имя *',
      yourNamePlaceholder: 'Напр.: Мурад Велиев',
      yourCommentLabel: 'Комментарий *',
      yourCommentPlaceholder: 'Поделитесь мнением или задайте вопрос по статье...',
      sendCommentBtn: 'Отправить комментарий',
      matchingToursTitle: 'Подходящие туры по этой теме',
      relatedPostsTitle: 'Похожие статьи',
      heroTitle: 'Тревел-блог и гиды',
      heroDesc: 'Новости по визам, сезонные направления, советы по бюджету и опыт нашей команды.',
      featuredArticleLabel: 'Избранная статья',
      noArticlesFound: 'По вашему запросу статьи не найдены.',
      searchArticlesTitle: 'Поиск статей',
      searchArticlesPlaceholder: 'Напр.: Шенген, Каппадокия...',
      popularPostsTitle: 'Популярные статьи',
      tagsTitle: 'Теги',
    },
    category: {
      notFoundTitle: 'Категория не найдена',
      blogPostsTab: 'Статьи блога',
      noToursInCat: 'В этой категории сейчас нет активных туров.',
      noPostsInCat: 'В этой категории пока нет статей.',
      customOfferSuffix: '— хотите персональное предложение?',
      customOfferDesc: 'Сообщите даты и бюджет, и наши эксперты сразу подготовят маршрут.',
      customOrderSuffix: 'Индивидуальный запрос',
      writeWhatsappBtn: 'Написать в WhatsApp',
    },
    contact: {
      seoTitle: 'Контакты',
      seoDesc: 'Главный офис Tarland Travel в Баку — ул. Низами 142. Поддержка 24/7 и подбор туров.',
      heroBadge: 'Профессиональная поддержка 24/7',
      heroTitlePre: 'Свяжитесь ',
      heroTitleAccent: 'с нами',
      heroTitlePost: '',
      heroDesc:
        'Мгновенный отклик: отвечаем на сообщения в течение 15 минут. Заходите в наш офис, звоните или оставьте заявку ниже.',
      headOfficeTitle: 'Главный офис',
      officeHoursLabel: 'Часы работы:',
      phoneWhatsappTitle: 'Телефон и WhatsApp',
      cityPhoneLabel: 'Городской:',
      emailSocialTitle: 'E-mail и соцсети',
      sendMessageTitle: 'Отправьте нам сообщение',
      sendMessageDesc: 'Выберите нужную форму обращения — заявки сразу поступают нашим менеджерам.',
      tabContact: 'Общее обращение',
      tabTourInquiry: 'Запрос по туру',
      tabCustomTour: 'Индивидуальный тур',
      submittedTitle: 'Ваша заявка успешно принята!',
      submittedDesc: 'Наш консультант свяжется с вами в течение 15 минут по указанному номеру.',
      fullNameLabel: 'Имя и фамилия *',
      fullNamePlaceholder: 'Напр.: Айнур Мамедова',
      phoneLabel: 'Номер телефона *',
      emailLabel: 'Электронная почта',
      subjectLabel: 'Интересующая услуга *',
      subjectOptions: [
        'Запрос на зарубежный тур',
        'Внутренний тур (Шахдаг / Габала / Шеки)',
        'Визовая поддержка Шенген и др.',
        'Авиабилеты и бронирование отелей',
        'Корпоративный туризм (MICE)',
      ],
      tourSelectLabel: 'Выбор тура *',
      preferredDateLabel: 'Желаемая дата *',
      guestsLabel: 'Количество человек *',
      destinationLabel: 'Направление (Страна / Город) *',
      destinationPlaceholder: 'Напр.: Италия и Швейцария',
      budgetLabel: 'Бюджет на человека *',
      budgetOptions: [
        '₼ 500 – ₼ 1,200',
        '₼ 1,500 – ₼ 2,500',
        '₼ 2,500 – ₼ 4,000',
        '₼ 4,000+ (Люкс / VIP)',
      ],
      durationLabel: 'Длительность *',
      durationOptions: ['1–3 дня', '4–7 дней', '8–14 дней', '15+ дней'],
      specialRequestsLabel: 'Особые пожелания',
      messageLabel: 'Ваше сообщение *',
      messagePlaceholder: 'Укажите даты поездки, звёздность отеля, количество детей и другие детали...',
      privacyText:
        'Я согласен(на) на обработку данных исключительно для ответа на моё обращение (Политика конфиденциальности).',
      sendMessageBtn: 'Отправить сообщение',
      writeWhatsappNowBtn: 'Написать в WhatsApp сейчас',
      waDirectTitle: 'Прямое обращение в WhatsApp',
      officeLocationKicker: 'Расположение офиса',
      headOfficeName: 'Главный офис Tarland Travel',
      nearbyMetro: 'Ближайшие станции метро: 28 Мая и Сахиль (6 мин пешком)',
      parkingNote: 'Для гостей доступна парковка перед офисом.',
      guestLoungeTitle: 'Наш гостевой зал в Баку',
      guestLoungeDesc: 'Двери нашего офиса открыты каждый день для личных консультаций и подачи документов.',
      faqKicker: 'Быстрые ответы',
      faqTitle: 'Часто задаваемые вопросы',
      moreQuestionsTitle: 'Остались вопросы?',
      moreQuestionsDesc: 'Наш тревел-консультант готов помочь вам прямо сейчас.',
      callBtn: 'Позвонить',
      whatsappWriteBtn: 'Написать в WhatsApp',
      faqOrderTitle: 'Вопрос и консультация',
      tourInquiryPrefix: 'Запрос по туру:',
      customTourPrefix: 'Индивидуальный тур:',
    },
    orderModal: {
      floatingAria: 'Заказать в WhatsApp',
      floatingTitle: 'Быстрая консультация в WhatsApp',
      modalKicker: 'Быстрый заказ в WhatsApp',
      closeAria: 'Закрыть окно',
      successTitle: 'Ваш заказ успешно зарегистрирован!',
      orderCodeLabel: 'Код заказа:',
      successDescAfterCode: 'Нажмите кнопку ниже, чтобы перейти в чат WhatsApp с готовым сообщением.',
      customerLabel: 'Клиент:',
      dateGuestsLabel: 'Дата и гости:',
      estimatedTotalLabel: 'Ориентировочная сумма:',
      openWhatsappBtn: 'Открыть в WhatsApp',
      fullNameLabel: 'Имя и фамилия *',
      fullNamePlaceholder: 'Напр.: Айнур Мамедова',
      phoneLabel: 'Телефон / WhatsApp *',
      travelDateLabel: 'Дата поездки *',
      guestsLabel: 'Количество человек *',
      decreaseAria: 'Уменьшить количество',
      increaseAria: 'Увеличить количество',
      noteLabel: 'Дополнительный комментарий (по желанию)',
      notePlaceholder: 'Выбор отеля, дети, визовая поддержка и т.д.',
      submittingBtn: 'Отправка...',
      continueWhatsappBtn: 'Продолжить в WhatsApp',
    },
    toasts: {
      orderSavedTitle: 'Заказ принят',
      orderSavedDesc: 'Ссылка для WhatsApp готова — менеджер ответит в течение 15 минут.',
      inquirySentTitle: 'Запрос успешно отправлен',
      inquirySentDesc: 'Наш специалист свяжется с вами в ближайшее время.',
      newsletterTitle: 'Подписка оформлена',
      newsletterDesc: 'Вы первыми узнаете о новых скидках и турах.',
      commentSentTitle: 'Комментарий отправлен',
      commentSentDesc: 'Он появится под статьёй после проверки модератором.',
      tourRemoved: 'Удалено из сохранённых',
      tourSaved: 'Тур сохранён',
    },
    footer: {
      quickLinks: 'Быстрые ссылки',
      categories: 'Категории туров',
      contactTitle: 'Контакты и рассылка',
      privacy: 'Политика конфиденциальности',
      terms: 'Условия использования',
      rights: '© 2026 Tarland Travel. Все права защищены.',
      visaSupport: 'Визовая поддержка',
      telLabel: 'Тел.:',
      newsletterHeading: 'Рассылка акций и скидок',
      newsletterSubtitle: 'Подпишитесь, чтобы получать сезонные предложения и горящие туры.',
      newsletterSubmitting: 'Отправка...',
      newsletterInvalidEmail: 'Введите корректный e-mail адрес',
      newsletterSuccess: 'Спасибо! Вы подписались на нашу рассылку.',
      newsletterAlreadySubscribed: 'Этот e-mail уже подписан на нашу рассылку.',
      newsletterErrorGeneric: 'Не удалось оформить подписку. Попробуйте ещё раз.',
    },
    commerce: {
      favoritesNav: 'Избранное',
      cartNav: 'Корзина',
      accountNav: 'Кабинет',
      wishlistAddAria: 'Добавить в избранное',
      wishlistRemoveAria: 'Убрать из избранного',
      wishlistPageTitle: 'Избранные туры',
      wishlistPageSubtitle: 'Туры, которые вы сохранили для просмотра и бронирования.',
      wishlistEmptyTitle: 'В избранном пока нет туров',
      wishlistEmptyDesc: 'Нажмите на иконку сердца на карточке тура, чтобы сохранить его сюда.',
      wishlistExploreBtn: 'Смотреть туры',
      wishlistAddedToast: 'Добавлено в избранное',
      wishlistRemovedToast: 'Удалено из избранного',
      wishlistSyncBanner: 'Войдите, чтобы синхронизировать избранное с вашим аккаунтом.',
      wishlistLoginSyncBtn: 'Войти и сохранить',
      cartDrawerTitle: 'Ваша корзина туров',
      cartEmptyTitle: 'Корзина пуста',
      cartEmptyDesc: 'Выберите дату выезда и количество гостей на странице тура.',
      cartAddBtn: 'Добавить в корзину',
      cartAddedToastTitle: 'Тур добавлен в корзину',
      cartAddedToastDesc: 'Вы можете изменить состав или оформить заказ в корзине.',
      cartRemoveAria: 'Удалить из корзины',
      cartDecreaseAria: 'Уменьшить число гостей',
      cartIncreaseAria: 'Увеличить число гостей',
      cartSubtotalLabel: 'Итого',
      cartItemsUnit: 'тур(а)',
      cartGuestsUnit: 'чел.',
      cartDateLabel: 'Дата:',
      spotsLeftLabel: 'Свободных мест:',
      soldOutLabel: 'Мест нет',
      checkoutNameLabel: 'Имя и фамилия',
      checkoutEmailLabel: 'E-mail (для чека)',
      checkoutPhoneLabel: 'Номер телефона',
      checkoutNoteLabel: 'Комментарий (необязательно)',
      payByCardBtn: 'Оплатить картой онлайн',
      processingPayBtn: 'Переход к Stripe...',
      whatsappFallbackBtn: 'Заказать через WhatsApp',
      stripeMissingNotice: 'Онлайн-оплата картой сейчас недоступна. Оформите заказ через WhatsApp.',
      resultSuccessTitle: 'Оплата успешно завершена',
      resultSuccessDesc: 'Ваше бронирование подтверждено. Наш менеджер скоро свяжется с вами.',
      resultCancelTitle: 'Оплата отменена',
      resultCancelDesc: 'Оплата картой не была завершена. Вы можете вернуться в корзину или написать в WhatsApp.',
      resultErrorTitle: 'Ошибка при оплате',
      resultErrorDesc: 'Не удалось провести платёж. Попробуйте снова или свяжитесь через WhatsApp.',
      orderIdLabel: 'Номер заказа',
      orderStatusLabel: 'Статус оплаты',
      orderTotalLabel: 'Сумма',
      orderItemsTitle: 'Выбранные туры',
      backToToursBtn: 'К турам',
      retryCartBtn: 'Открыть корзину',
      statusPaid: 'Оплачен',
      statusPending: 'Ожидается',
      statusCancelled: 'Отменён',
      statusFailed: 'Ошибка',
      authTitleLogin: 'Вход для клиентов',
      authTitleRegister: 'Регистрация клиента',
      authLoginTab: 'Войти',
      authRegisterTab: 'Регистрация',
      authFullNameLabel: 'Имя и фамилия',
      authEmailLabel: 'E-mail адрес',
      authPhoneLabel: 'Телефон (необязательно)',
      authPasswordLabel: 'Пароль',
      authSubmitLogin: 'Войти в кабинет',
      authSubmitRegister: 'Создать аккаунт',
      authLogoutBtn: 'Выйти',
      authSignedInAs: 'Вы вошли как:',
      authMergedToastTitle: 'Данные синхронизированы',
      authMergedToastDesc: 'Гостевое избранное и корзина объединены с вашим аккаунтом.',
    },
  },

  tr: {
    nav: {
      home: 'Ana Sayfa',
      about: 'Hakkımızda',
      services: 'Hizmetler',
      tours: 'Turlar',
      blog: 'Blog',
      contact: 'İletişim',
      whatsappOrder: 'WhatsApp ile Sipariş',
      adminPanel: 'Yönetim CMS',
      selectLanguage: 'Dil Seçin',
      openMenu: 'Menüyü aç',
      closeMenu: 'Menüyü kapat',
      mainMenuAria: 'Ana menü',
      mobileMenuAria: 'Mobil menü',
      homeAria: 'Tarland Travel — Ana Sayfa',
      quickOrderTitle: 'Genel Tur & Seyahat Siparişi',
    },
    common: {
      viewDetails: 'Detayları Gör',
      orderNow: 'Sipariş Ver',
      orderViaWhatsapp: 'WhatsApp ile Sipariş Ver',
      searchTours: 'Turları Ara',
      searchPlaceholder: 'Nereye gitmek istersiniz?',
      allTypes: 'Tüm kategoriler',
      anyBudget: 'Her bütçe',
      perPerson: 'kişi',
      days: 'gün',
      nights: 'gece',
      reviews: 'yorum',
      fromPrice: "'den başlayan",
      toursCount: 'tur',
      readMore: 'Devamını oku',
      minRead: 'dk okuma',
      previous: 'Önceki',
      next: 'Sonraki',
      resetFilters: 'Sıfırla',
      backToList: 'Listeye dön',
      share: 'Paylaş',
      save: 'Kaydet',
      saved: 'Kaydedildi',
      loading: 'Yükleniyor...',
      loadingTitle: 'Rotanız hazırlanıyor',
      loadingSubtitle: 'Turlar, güncel fiyatlar ve kontenjanlar yükleniyor',
      noResults: 'Seçili filtrelere uygun tur bulunamadı.',
      allOffers: 'Tümü',
      toursTab: 'Turlar',
      packagesTab: 'Tur Paketleri',
      subscribe: 'Abone Ol',
      emailPlaceholder: 'E-posta adresiniz',
      cookieText: 'Size daha iyi bir deneyim sunmak ve en uygun teklifleri göstermek için çerezler kullanıyoruz.',
      cookieAccept: 'Kabul Et',
      notFoundTitle: 'Aradığınız rota bulunamadı',
      notFoundDesc:
        'Aradığınız sayfa taşınmış veya kaldırılmış olabilir. Ana sayfaya dönerek yeni turlarımızı keşfedebilirsiniz.',
      goHome: 'Ana Sayfaya Dön',
      hotel: 'Otel',
      flight: 'Uçak Bileti',
      vipTransfer: 'VIP Transfer',
      guide: 'Rehber',
      fullInsurance: 'Tam Sigorta',
      sendInquiry: 'Talep Gönder',
      dismissNotice: 'Bildirimi kapat',
      paginationAria: 'Sayfalama',
      errorTitle: 'Teknik bir hata oluştu',
      errorDesc: 'Devam etmek için sayfayı yenileyebilirsiniz. Sorun sürerse bizimle iletişime geçin.',
      reloadPage: 'Sayfayı Yenile',
      close: 'Kapat',
      codeLabel: 'Kod',
      openInMap: 'Haritada Aç',
      viewAllTours: 'Tüm turları gör',
      starsAria: '5 yıldız',
    },
    home: {
      seoTitle: 'Ana Sayfa — Yurt Dışı ve Yurt İçi Turlar',
      seoDesc:
        'Tarland Travel — Bakü çıkışlı Avrupa, Dubai, Türkiye, Bali ve Azerbaycan bölgelerine premium turlar ve paketler.',
      whyTitle: 'Neden Tarland Travel?',
      whySubtitle: 'Şeffaf fiyatlandırma, resmi garanti ve 7/24 kişisel destek.',
      whyKicker: 'Avantajlarımız',
      whyItems: [
        {
          title: '10+ Yıllık Deneyim',
          desc: '2016’dan beri Bakü’de 25.000+ bireysel ve kurumsal gezgine kusursuz hizmet.',
          linkLabel: 'Hakkımızda',
        },
        {
          title: '7/24 Müşteri Desteği',
          desc: 'Uçuş öncesi ve seyahat boyunca WhatsApp ve telefonla kesintisiz danışmanlık.',
          linkLabel: 'İletişime geç',
        },
        {
          title: 'En İyi Fiyat Garantisi',
          desc: 'Doğrudan otel ve havayolu anlaşmalarıyla gizli ücret olmadan şeffaf tarifeler.',
          linkLabel: 'Turları incele',
        },
        {
          title: '%100 Vize Desteği',
          desc: '%98,4 onay oranıyla Schengen, ABD, Japonya ve Birleşik Krallık vize evrak hazırlığı.',
          linkLabel: 'Vize hizmeti',
        },
      ],
      popularToursTitle: 'Popüler Turlar ve Özel Fırsatlar',
      popularToursSubtitle: '2026 sezonunun en çok tercih edilen yurt dışı ve yurt içi rotaları.',
      toursKicker: 'Seçkin Rotalar',
      tourCategoriesAria: 'Tur kategorileri',
      featuredPackagesTitle: 'Her Şey Dahil Tur Paketleri',
      featuredPackagesSubtitle: 'Uçak bileti, otel, transfer ve sigorta tek pakette — sürpriz masrafsız.',
      packagesKicker: 'Tur Paketleri',
      allPackagesBtn: 'Tüm paketler',
      destinationsTitle: 'Popüler Rotalar',
      destinationsSubtitle: 'Bakü çıkışlı direkt ve konforlu uçuşlarla en sevilen ülkeler.',
      destinationsKicker: 'Rotalar',
      destItaly: 'İtalya',
      destItalySubtitle: 'Amalfi Kıyısının Büyüsünü Keşfedin',
      destDubai: 'BAE · Dubai',
      destBali: 'Endonezya · Bali',
      destSwiss: 'İsviçre',
      destTurkey: 'Türkiye',
      testimonialsTitle: 'Misafir Deneyimleri',
      testimonialsSubtitle: '25.000+ mutlu gezginimizin gerçek değerlendirmeleri.',
      testimonialsKicker: 'Yorumlar',
      blogTitle: 'Son Blog Yazıları',
      blogSubtitle: 'Vize rehberleri, rota önerileri ve seyahat ipuçları.',
      blogKicker: 'Seyahat Dergisi',
      customCtaTitle: 'Özel Tur Planlaması İster Misiniz?',
      customCtaSubtitle: 'Tarihinize, bütçenize ve ilgi alanlarınıza özel rotayı 30 dakikada hazırlayalım.',
      customCtaKicker: 'Kişiye Özel Seyahat Tasarımı',
      customCtaPoints: [
        'İstediğiniz ülke, otel yıldızı ve uçuş tarihine tam uyarlanmış program',
        '15 dakika içinde 3 farklı bütçe seçeneğinde özel teklif',
        'Resmi sözleşme, vize danışmanlığı ve 7/24 kişisel seyahat yöneticisi',
      ],
      talkWhatsapp: 'WhatsApp ile Görüş',
      allToursBtn: 'Tüm turları gör',
      allBlogBtn: 'Tüm yazılar',
      destinationLabel: 'Varış Noktası',
      tourTypeLabel: 'Tur Türü',
      dateLabel: 'Tarih',
      budgetLabel: 'Bütçe',
      budgetUpTo1000: '₼ 1,000’ye kadar',
      budgetUpTo2000: '₼ 2,000’ye kadar',
      budgetUpTo3500: '₼ 3,500’ye kadar',
      trustIata: 'IATA ve Devlet Turizm Ajansı lisanslı',
      trustInstallment: 'Resmi ve faizsiz taksit seçenekleri',
      trustInsurance: 'Seyahatte 7/24 tam sağlık ve uçuş sigortası',
      quickConsultTitle: 'Hızlı Danışmanlık',
      quickConsultSubtitle: 'Numaranızı bırakın, seyahat uzmanımız hemen sizinle iletişime geçsin.',
      fullNameLabel: 'Ad ve Soyad *',
      fullNamePlaceholder: 'Örn: Orhan Rahimov',
      phoneLabel: 'Telefon / WhatsApp *',
      quickCtaError: 'Lütfen adınızı ve geçerli telefon numaranızı girin.',
      quickCtaDest: 'Özel tur planlaması (Ana sayfa)',
      quickCtaMsg: 'Ana sayfadan hızlı özel tur danışmanlık talebi.',
      quickCtaOrderTitle: 'Özel Tur Planlaması',
    },
    about: {
      seoTitle: 'Hakkımızda',
      seoDesc: 'Tarland Travel — 2016’dan bu yana Bakü’de faaliyet gösteren IATA akrediteli premium turizm acentesi.',
      heroKicker: 'Güvenilir Yerel Turizm Acentesi',
      heroTitle: 'Dünyayı Keşfetmeniz İçin Güvenilir Rehberiniz',
      directConsultBtn: 'Doğrudan Danışmanlık Alın',
      directConsultOrderTitle: 'Doğrudan Seyahat Danışmanlığı',
      exploreToursBtn: 'Turları İnceleyin',
      iataTitle: 'IATA Akrediteli Acente',
      iataSub: 'Devlet Turizm Ajansı Resmi Sicili',
      stats: [
        { value: '10+', label: 'Yıllık deneyim' },
        { value: '25,000+', label: 'Mutlu misafir' },
        { value: '80+', label: 'Ülke ve rota' },
        { value: '98.4%', label: 'Vize onay oranı' },
      ],
      storyKicker: 'Hikayemiz',
      founderQuote:
        '“Amacımız misafirlerimizin havalimanına adım attıkları andan eve dönene kadar kendilerini tamamen rahat ve değerli hissetmeleridir.”',
      founderAttribution: '— Tarlan Mammadov, Kurucu & Genel Müdür',
      npsLabel: 'Müşteri Memnuniyeti Endeksi (NPS)',
      npsNote: '2025–2026 sezonunda 3.400+ misafir değerlendirmesi üzerinden hesaplanmıştır.',
      missionKicker: 'Misyonumuz',
      missionTitle: 'Her Seyahatte Yüksek Standart',
      visionKicker: 'Vizyonumuz',
      visionTitle: 'Bölgenin Lider Seyahat Evi',
      valuesKicker: 'İlkelerimiz',
      valuesTitle: 'Bizi Farklı Kılan Temel Değerlerimiz',
      values: [
        {
          title: 'Şeffaflık ve Güven',
          desc: 'Sözleşme, uçak bileti ve otel koşullarında %100 açık politika — gizli masraf yok.',
        },
        {
          title: 'Kişisel Yaklaşım',
          desc: 'Her gezginin ilgi alanlarını ve temposunu dinleyerek standart değil, size özel programlar hazırlıyoruz.',
        },
        {
          title: 'Küresel Partner Ağı',
          desc: 'Dünya genelinde 500.000+ otel ve lider havayollarıyla doğrudan B2B iş birliği.',
        },
        {
          title: 'Seyahatte 7/24 Destek',
          desc: 'Yurt dışında olduğunuz her an ekibimiz WhatsApp ve telefon hattında yanınızda.',
        },
      ],
      timelineKicker: 'Gelişim Yolculuğumuz',
      timelineTitle: 'Rakamlarla Tarland Travel',
      timeline: [
        {
          year: '2016',
          title: 'Bakü’de Kuruluş',
          desc: 'Nizami Caddesi’ndeki ilk ofisimiz açıldı ve ilk Avrupa grup turlarımıza başladık.',
          dark: false,
        },
        {
          year: '2019',
          title: 'IATA Akreditasyonu',
          desc: 'Uluslararası Hava Taşımacılığı Birliği (IATA) resmi akrediteli acentesi olduk.',
          dark: false,
        },
        {
          year: '2022',
          title: 'Kurumsal & VIP Departman',
          desc: 'B2B kurumsal seyahat, MICE etkinlikleri ve lüks balayı tasarımı bölümü faaliyete geçti.',
          dark: false,
        },
        {
          year: '2026',
          title: '25.000+ Gezgin & Dijital Platform',
          desc: '80’den fazla ülkede partner ağı, %98,4 vize başarısı ve anında WhatsApp rezervasyon sistemi.',
          dark: true,
        },
      ],
      teamKicker: 'Uzmanlarımız',
      teamTitle: 'Profesyonel Ekibimizle Tanışın',
      teamSubtitle: 'Vize, uçak bileti, lüks ve kurumsal seyahatlerde sertifikalı danışmanlarımız.',
      yearsSuffix: '+ yıl',
      partnersTitle: 'Resmi Lisanslar & Havayolu Partnerlerimiz',
      bottomCtaTitle: 'Hayalinizdeki seyahati birlikte planlayalım!',
      bottomCtaDesc: 'Bakü merkez ofisimizde çay eşliğinde veya WhatsApp üzerinden ücretsiz danışmanlık alın.',
      bottomCtaBtn: 'WhatsApp ile İletişime Geç',
      bottomCtaOrderTitle: 'Kişisel Seyahat Danışmanlığı',
    },
    services: {
      seoTitle: 'Hizmetler',
      seoDesc:
        'Uçak bileti, otel rezervasyonu, Schengen vize desteği, VIP transfer, seyahat sigortası ve kurumsal turizm hizmetleri.',
      notFoundTitle: 'Hizmet bulunamadı',
      backToServices: 'Tüm hizmetlere dön',
      heroTitle: 'Turizm ve Kurumsal Hizmetlerimiz',
      heroDesc:
        'Sadece hazır turlar değil — uçak biletinden vize desteğine, VIP transferden kurumsal MICE etkinliklerine kadar tüm seyahat ihtiyaçlarınız tek adreste.',
      whatsIncluded: 'Hizmete Neler Dahil?',
      otherServices: 'Diğer Hizmetler',
      processKicker: 'İş Süreci',
      processTitle: 'Nasıl Çalışıyoruz?',
      processSteps: [
        {
          num: '01',
          title: 'Talep ve Danışmanlık',
          desc: 'WhatsApp veya web sitemizden talebinizi iletin — 15 dakika içinde yanıt alın.',
        },
        {
          num: '02',
          title: 'Özel Teklif Hazırlığı',
          desc: 'Bütçenize uygun en ideal uçuş, otel ve vize seçeneklerini karşılaştırmalı sunuyoruz.',
        },
        {
          num: '03',
          title: 'Resmi Rezervasyon & Evrak',
          desc: 'Sözleşme, uçak bileti, otel voucher’ı, vize ve sigorta eksiksiz hazırlanır.',
        },
        {
          num: '04',
          title: '7/24 Seyahat Desteği',
          desc: 'Seyahatiniz bitene kadar nöbetçi danışmanınız her sorunuzda yanınızdadır.',
        },
      ],
      faqKicker: 'Sorular',
      faqTitle: 'Sıkça Sorulan Sorular',
    },
    catalog: {
      seoToursTitle: 'Tüm Turlar ve Seyahat Paketleri',
      seoPackagesTitle: 'Tur Paketleri',
      seoDesc: 'Yurt dışı turlar, yurt içi turlar, balayı paketleri ve 2026 sezonunun özel fırsatları.',
      heroBadge: '2026 Sezonunun özel fırsatları',
      heroTitle: 'Tüm Turlar ve Seyahat Paketleri',
      heroDesc:
        'İstediğiniz ülke, bütçe ve süreye göre turları filtreleyin veya uçuş+otel+transfer dahil tam paketleri keşfedin.',
      allOffersLabel: 'Tüm Fırsatlar',
      searchAria: 'Ülke, şehir veya tur adı ara',
      searchPlaceholder: 'Ülke, şehir veya tur adı (örn: İtalya, Şahdağ, Dubai)...',
      filtersTitle: 'Filtreler',
      closeFiltersAria: 'Filtreleri kapat',
      categoryHeading: 'Kategori',
      allCategoriesOption: 'Tüm kategoriler',
      priceRangeHeading: 'Fiyat aralığı',
      minPriceLabel: 'Min. fiyat',
      maxPriceLabel: 'Maks. fiyat',
      maxBudgetLabel: 'Maksimum bütçe',
      destinationHeading: 'Destinasyon',
      clearSectionBtn: 'Temizle',
      durationHeading: 'Süre',
      duration1to3: '1–3 gün (Hafta sonu)',
      duration4to7: '4–7 gün (Standart)',
      duration8to14: '8–14 gün (Uzun)',
      duration15plus: '15+ gün',
      hotelStarsHeading: 'Otel Derecesi',
      star5: '5★ Lüks',
      star4: '4★ Premium',
      star3: '3★ Standart',
      featuresHeading: 'Özellikler',
      featDirectFlight: 'Direkt uçuş dahil',
      featVisaSupport: 'Ücretsiz vize desteği',
      featAzGuide: 'Rehberli tur lideri',
      featTransfer: 'Transfer dahil',
      corpTitle: 'Kurumsal Seyahatler – Gruplara %15’e Varan İndirim',
      corpDesc: 'Şirket ekipleri ve MICE seyahatleri için resmi sözleşme ve özel tarifeler.',
      corpBtn: 'Kurumsal teklif al',
      showingPrefix: 'Gösterilen:',
      fullPackagesSuffix: 'her şey dahil tur paketi',
      showingToursSummary: '{total} aktif turdan {shown} tanesi',
      sortLabel: 'Sıralama:',
      sortPopular: 'En popüler',
      sortPriceAsc: 'Fiyat: artan',
      sortPriceDesc: 'Fiyat: azalan',
      sortRating: 'En yüksek puan',
      sortDuration: 'Süre: kısadan uzuna',
      emptyResetHint: 'Bütçe veya kategori filtrelerini sıfırlayarak tüm turları inceleyebilirsiniz.',
      resetFiltersBtn: 'Filtreleri sıfırla',
      customCtaTitle: 'Aradığınız turu bulamadınız mı?',
      customCtaDesc: 'İstediğiniz tarih ve ülke için özel programı 30 dakikada hazırlayalım.',
      customCtaBtn: 'WhatsApp ile özel tur isteyin',
      customOrderTitle: 'Özel Tur Siparişi',
      showResultsBtn: 'Sonuçları göster',
    },
    tourDetail: {
      notFoundTitle: 'Tur bulunamadı',
      backToTours: 'Tüm turlara dön',
      shareCopiedTitle: 'Bağlantı kopyalandı',
      shareCopiedDesc: 'Turu arkadaşlarınızla paylaşabilirsiniz.',
      shareReadyTitle: 'Bağlantı hazır',
      inquiryDefaultError: 'Lütfen tüm alanları doğru şekilde doldurun.',
      inquirySubjectPrefix: 'Tur talebi:',
      visaIncludedBadge: 'Vize destekli',
      guaranteedGroup: 'Garantili grup turu',
      photoAlt: 'fotoğraf',
      morePhotosSuffix: 'Fotoğraf',
      durationFact: 'Süre',
      groupSizeFact: 'Grup Boyutu',
      maxGuestsPrefix: 'Maks.',
      transportFact: 'Ulaşım',
      accommodationFact: 'Konaklama',
      centralHotelSuffix: 'Merkezi otel',
      overviewTitle: 'Tur Hakkında Genel Bilgiler',
      overviewFeatures: [
        {
          title: 'Tam Sigortalı',
          desc: 'Seyahat boyunca 30.000 € teminatlı uluslararası sağlık sigortası.',
        },
        {
          title: 'Premium Ulaşım',
          desc: 'Havalimanı transferleri ve konforlu şehirlerarası geçişler.',
        },
        {
          title: 'Sırasız Girişler',
          desc: 'Önemli tarihi mekan ve müzelere önceden rezerve edilmiş biletler.',
        },
      ],
      itineraryTitle: 'Günübirlik Tur Programı (Rota)',
      dayPrefix: 'Gün',
      mealsLabel: 'Yemekler:',
      hotelLabel: 'Otel:',
      includesExcludesTitle: 'Fiyata Dahil Olan ve Olmayan Hizmetler',
      includedTitle: 'Fiyata Dahildir',
      excludedTitle: 'Fiyata Dahil Değildir',
      routeMapTitle: 'Rota Haritası',
      mainStopsKicker: 'Ana Duraklar',
      coordinatesLabel: 'Koordinatlar:',
      earlyBookingBadge: 'Erken Rezervasyon',
      travelDateLabel: 'Seyahat Tarihi',
      guestsLabel: 'Yolcu Sayısı',
      decreaseGuestsAria: 'Yolcu sayısını azalt',
      increaseGuestsAria: 'Yolcu sayısını artır',
      totalAmountLabel: 'Toplam Tutar',
      whatsappInstantBtn: 'WhatsApp ile hemen sipariş ver',
      reservationInquiryBtn: 'Rezervasyon talebi gönder',
      inquirySuccessMsg: 'Tur talebiniz alındı! Danışmanımız 15 dakika içinde sizinle iletişime geçecektir.',
      fullNamePlaceholder: 'Ad ve Soyad *',
      phonePlaceholder: 'Telefon numarası *',
      notePlaceholder: 'Notunuz (isteğe bağlı)',
      confirmInquiryBtn: 'Talebi Onayla',
      consultantRole: 'Tur Danışmanı',
      refundGuarantee: '%100 Ücret İade Garantisi (koşullara uygun)',
      relatedToursTitle: 'Benzer Popüler Turlar',
      mobileTotalLabel: 'Toplam',
      whatsappShortBtn: 'WhatsApp ile sipariş',
      closeGalleryAria: 'Galeriyi kapat',
    },
    blog: {
      seoTitle: 'Blog — Seyahat Dergisi',
      seoDesc: 'Schengen vize rehberi, Kapadokya, Dubai, Şahdağ ve Japonya hakkında profesyonel seyahat yazıları.',
      notFoundTitle: 'Yazı bulunamadı',
      backToBlog: 'Bloga dön',
      linkCopiedToast: 'Yazı bağlantısı kopyalandı',
      linkReadyToast: 'Bağlantı hazır',
      commentValidationErr: 'Lütfen adınızı (en az 2 karakter) ve yorumunuzu (en az 5 karakter) girin.',
      allBlogPosts: 'Tüm blog yazıları',
      commentsHeading: 'Yorumlar',
      addCommentTitle: 'Yorum yapın',
      commentSuccessMsg: 'Yorumunuz alındı ve onaylandıktan sonra yayınlanacaktır.',
      yourNameLabel: 'Adınız *',
      yourNamePlaceholder: 'Örn: Murat Veliyev',
      yourCommentLabel: 'Yorumunuz *',
      yourCommentPlaceholder: 'Yazı hakkındaki düşüncelerinizi veya sorunuzu yazın...',
      sendCommentBtn: 'Yorumu Gönder',
      matchingToursTitle: 'Bu Yazıya Uygun Turlar',
      relatedPostsTitle: 'Benzer Blog Yazıları',
      heroTitle: 'Seyahat Blogu ve Rehberler',
      heroDesc: 'Vize yenilikleri, mevsimlik rotalar, bütçe tavsiyeleri ve ekibimizin gerçek deneyimleri.',
      featuredArticleLabel: 'Öne Çıkan Yazı',
      noArticlesFound: 'Aramanıza uygun yazı bulunamadı.',
      searchArticlesTitle: 'Yazı ara',
      searchArticlesPlaceholder: 'Örn: Schengen, Kapadokya...',
      popularPostsTitle: 'Popüler Yazılar',
      tagsTitle: 'Etiketler',
    },
    category: {
      notFoundTitle: 'Kategori bulunamadı',
      blogPostsTab: 'Blog yazıları',
      noToursInCat: 'Bu kategoride şu anda aktif tur bulunmuyor.',
      noPostsInCat: 'Bu kategoride henüz blog yazısı bulunmuyor.',
      customOfferSuffix: 'için özel teklif ister misiniz?',
      customOfferDesc: 'Tarih ve bütçenizi paylaşın, uzmanlarımız hemen size özel rota hazırlasın.',
      customOrderSuffix: 'Özel Talep',
      writeWhatsappBtn: 'WhatsApp ile yazın',
    },
    contact: {
      seoTitle: 'İletişim',
      seoDesc:
        'Tarland Travel Bakü Merkez Ofisi — Nizami Caddesi 142. 7/24 WhatsApp desteği ve özel tur talepleri.',
      heroBadge: '7/24 Profesyonel Destek Hizmeti',
      heroTitlePre: 'Bizimle ',
      heroTitleAccent: 'İletişime',
      heroTitlePost: ' Geçin',
      heroDesc:
        'Hızlı dönüş: mesajlara 15 dakika içinde yanıt verilir. Ofisimizi ziyaret edin, arayın veya aşağıdaki formlardan talebinizi iletin.',
      headOfficeTitle: 'Merkez Ofisimiz',
      officeHoursLabel: 'Çalışma saatleri:',
      phoneWhatsappTitle: 'Telefon ve WhatsApp',
      cityPhoneLabel: 'Sabit:',
      emailSocialTitle: 'E-posta & Sosyal Medya',
      sendMessageTitle: 'Bize Mesaj Gönderin',
      sendMessageDesc: 'İhtiyacınıza uygun formu seçin — talepleriniz doğrudan ekibimize iletilir.',
      tabContact: 'Genel iletişim',
      tabTourInquiry: 'Tur talebi',
      tabCustomTour: 'Özel tur siparişi',
      submittedTitle: 'Talebiniz başarıyla kaydedildi!',
      submittedDesc: 'Danışmanımız 15 dakika içinde belirttiğiniz numaradan sizinle iletişime geçecektir.',
      fullNameLabel: 'Ad ve Soyad *',
      fullNamePlaceholder: 'Örn: Aynur Memmedova',
      phoneLabel: 'Telefon Numarası *',
      emailLabel: 'E-posta Adresi',
      subjectLabel: 'İlgilendiğiniz Hizmet *',
      subjectOptions: [
        'Yurt dışı tur talebi',
        'Yurt içi tur (Şahdağ / Gebele / Şeki)',
        'Schengen ve diğer vize desteği',
        'Uçak bileti ve otel rezervasyonu',
        'Kurumsal seyahat (MICE)',
      ],
      tourSelectLabel: 'Tur Seçimi *',
      preferredDateLabel: 'Tercih Edilen Tarih *',
      guestsLabel: 'Kişi Sayısı *',
      destinationLabel: 'Varış Noktası (Ülke / Şehir) *',
      destinationPlaceholder: 'Örn: İtalya ve İsviçre',
      budgetLabel: 'Kişi Başı Bütçe *',
      budgetOptions: [
        '₼ 500 – ₼ 1,200',
        '₼ 1,500 – ₼ 2,500',
        '₼ 2,500 – ₼ 4,000',
        '₼ 4,000+ (Lüks / VIP)',
      ],
      durationLabel: 'Süre *',
      durationOptions: ['1–3 gün', '4–7 gün', '8–14 gün', '15+ gün'],
      specialRequestsLabel: 'Özel İstekleriniz',
      messageLabel: 'Mesajınız *',
      messagePlaceholder: 'Seyahat tarihleri, otel yıldızı, çocuk sayısı ve diğer detayları belirtin...',
      privacyText:
        'Bilgilerimin yalnızca talebime yanıt verilmesi amacıyla işlenmesini kabul ediyorum (Gizlilik Politikası).',
      sendMessageBtn: 'Mesajı Gönder',
      writeWhatsappNowBtn: 'WhatsApp ile hemen yazın',
      waDirectTitle: 'WhatsApp Doğrudan Başvuru',
      officeLocationKicker: 'Merkez Ofis Konumu',
      headOfficeName: 'Tarland Travel Merkez Ofisi',
      nearbyMetro: 'Yakın metro: 28 May ve Sahil istasyonları (6 dk yürüme)',
      parkingNote: 'Misafirlerimiz için ofis önünde otopark mevcuttur.',
      guestLoungeTitle: 'Bakü Misafir Salonumuz',
      guestLoungeDesc: 'Yüz yüze danışmanlık ve evrak teslimi için kapılarımız her gün açıktır.',
      faqKicker: 'Hızlı Yanıtlar',
      faqTitle: 'Sıkça Sorulan Sorular',
      moreQuestionsTitle: 'Başka bir sorunuz mu var?',
      moreQuestionsDesc: 'Seyahat danışmanımız size doğrudan yardımcı olmaya hazır.',
      callBtn: 'Bizi Arayın',
      whatsappWriteBtn: 'WhatsApp’tan Yazın',
      faqOrderTitle: 'Soru ve Danışmanlık',
      tourInquiryPrefix: 'Tur talebi:',
      customTourPrefix: 'Özel tur:',
    },
    orderModal: {
      floatingAria: 'WhatsApp ile sipariş ver',
      floatingTitle: 'Hızlı WhatsApp Danışmanlığı',
      modalKicker: 'WhatsApp Hızlı Sipariş',
      closeAria: 'Pencereyi kapat',
      successTitle: 'Siparişiniz başarıyla kaydedildi!',
      orderCodeLabel: 'Sipariş kodu:',
      successDescAfterCode: 'Hazır mesajla WhatsApp sohbetine geçmek için aşağıdaki butona dokunun.',
      customerLabel: 'Misafir:',
      dateGuestsLabel: 'Tarih ve kişi sayısı:',
      estimatedTotalLabel: 'Tahmini tutar:',
      openWhatsappBtn: 'WhatsApp’ta Aç',
      fullNameLabel: 'Ad ve Soyad *',
      fullNamePlaceholder: 'Örn: Aynur Memmedova',
      phoneLabel: 'Telefon / WhatsApp *',
      travelDateLabel: 'Seyahat Tarihi *',
      guestsLabel: 'Kişi Sayısı *',
      decreaseAria: 'Kişi sayısını azalt',
      increaseAria: 'Kişi sayısını artır',
      noteLabel: 'Ek Not (isteğe bağlı)',
      notePlaceholder: 'Otel tercihi, çocuk sayısı, vize desteği vb.',
      submittingBtn: 'Gönderiliyor...',
      continueWhatsappBtn: 'WhatsApp’ta Devam Et',
    },
    toasts: {
      orderSavedTitle: 'Siparişiniz kaydedildi',
      orderSavedDesc: 'WhatsApp bağlantınız hazır — danışmanımız 15 dakika içinde dönüş yapacaktır.',
      inquirySentTitle: 'Talebiniz başarıyla gönderildi',
      inquirySentDesc: 'Uzmanımız en kısa sürede sizinle iletişime geçecektir.',
      newsletterTitle: 'Abonelik onaylandı',
      newsletterDesc: 'Yeni indirimli turlardan ilk siz haberdar olacaksınız.',
      commentSentTitle: 'Yorumunuz gönderildi',
      commentSentDesc: 'Onaylandıktan sonra yazının altında görünecektir.',
      tourRemoved: 'Kaydedilenlerden çıkarıldı',
      tourSaved: 'Tur kaydedildi',
    },
    footer: {
      quickLinks: 'Hızlı Bağlantılar',
      categories: 'Tur Kategorileri',
      contactTitle: 'İletişim & Bülten',
      privacy: 'Gizlilik Politikası',
      terms: 'Kullanım Şartları',
      rights: '© 2026 Tarland Travel. Tüm hakları saklıdır.',
      visaSupport: 'Vize Desteği',
      telLabel: 'Tel:',
      newsletterHeading: 'Kampanya ve Fırsat Bülteni',
      newsletterSubtitle: 'Özel tur fırsatları ve sezonluk indirimler için e-postanızı bırakın.',
      newsletterSubmitting: 'Gönderiliyor...',
      newsletterInvalidEmail: 'Lütfen geçerli bir e-posta adresi girin',
      newsletterSuccess: 'Teşekkürler! Bültenimize abone oldunuz.',
      newsletterAlreadySubscribed: 'Bu e-posta adresi zaten bültenimize kayıtlı.',
      newsletterErrorGeneric: 'Abonelik işlemi tamamlanamadı. Lütfen tekrar deneyin.',
    },
    commerce: {
      favoritesNav: 'Favorilerim',
      cartNav: 'Sepet',
      accountNav: 'Hesabım',
      wishlistAddAria: 'Favorilere ekle',
      wishlistRemoveAria: 'Favorilerden çıkar',
      wishlistPageTitle: 'Favori Turlarım',
      wishlistPageSubtitle: 'Beğendiğiniz ve incelemek için kaydettiğiniz turlar.',
      wishlistEmptyTitle: 'Henüz favori turunuz yok',
      wishlistEmptyDesc: 'Tur kartlarındaki kalp ikonuna tıklayarak favorilerinize ekleyebilirsiniz.',
      wishlistExploreBtn: 'Turları Keşfet',
      wishlistAddedToast: 'Favorilere eklendi',
      wishlistRemovedToast: 'Favorilerden çıkarıldı',
      wishlistSyncBanner: 'Favorilerinizi hesabınızla eşitlemek için giriş yapın.',
      wishlistLoginSyncBtn: 'Giriş Yap & Eşitle',
      cartDrawerTitle: 'Seyahat Sepetiniz',
      cartEmptyTitle: 'Sepetiniz boş',
      cartEmptyDesc: 'Tur detay sayfasından tarih ve kişi sayısı seçerek sepete ekleyebilirsiniz.',
      cartAddBtn: 'Sepete Ekle',
      cartAddedToastTitle: 'Tur sepete eklendi',
      cartAddedToastDesc: 'Sepet çekmecesinden yolcu sayısını güncelleyebilir veya ödemeye geçebilirsiniz.',
      cartRemoveAria: 'Ürünü sepetten çıkar',
      cartDecreaseAria: 'Yolcu sayısını azalt',
      cartIncreaseAria: 'Yolcu sayısını artır',
      cartSubtotalLabel: 'Toplam Tutar',
      cartItemsUnit: 'tur',
      cartGuestsUnit: 'kişi',
      cartDateLabel: 'Tarih:',
      spotsLeftLabel: 'Müsait kontenjan:',
      soldOutLabel: 'Kontenjan doldu',
      checkoutNameLabel: 'Ad Soyad',
      checkoutEmailLabel: 'E-posta (makbuz için)',
      checkoutPhoneLabel: 'Telefon Numarası',
      checkoutNoteLabel: 'Sipariş notu (opsiyonel)',
      payByCardBtn: 'Kart ile Online Öde',
      processingPayBtn: 'Stripe sayfasına yönlendiriliyor...',
      whatsappFallbackBtn: 'WhatsApp ile Sipariş Ver',
      stripeMissingNotice: 'Kart ile ödeme şu an yapılandırılmamış. Siparişinizi WhatsApp ile tamamlayabilirsiniz.',
      resultSuccessTitle: 'Ödemeniz Başarıyla Tamamlandı',
      resultSuccessDesc: 'Rezervasyonunuz onaylandı. Seyahat danışmanımız kısa süre içinde sizinle iletişime geçecektir.',
      resultCancelTitle: 'Ödeme İptal Edildi',
      resultCancelDesc: 'Kart ödemesi tamamlanmadı. Sepetinize dönebilir veya WhatsApp ile sipariş verebilirsiniz.',
      resultErrorTitle: 'Ödeme Sırasında Hata Oluştu',
      resultErrorDesc: 'Kart işlemi onaylanamadı. Lütfen bilgilerinizi kontrol edip tekrar deneyin.',
      orderIdLabel: 'Sipariş No',
      orderStatusLabel: 'Ödeme Durumu',
      orderTotalLabel: 'Ödenen Tutar',
      orderItemsTitle: 'Seçilen Turlar',
      backToToursBtn: 'Turlara Dön',
      retryCartBtn: 'Sepeti Aç',
      statusPaid: 'Ödendi',
      statusPending: 'Beklemede',
      statusCancelled: 'İptal Edildi',
      statusFailed: 'Başarısız',
      authTitleLogin: 'Müşteri Girişi',
      authTitleRegister: 'Müşteri Hesabı Oluştur',
      authLoginTab: 'Giriş Yap',
      authRegisterTab: 'Kayıt Ol',
      authFullNameLabel: 'Ad Soyad',
      authEmailLabel: 'E-posta Adresi',
      authPhoneLabel: 'Telefon (opsiyonel)',
      authPasswordLabel: 'Şifre',
      authSubmitLogin: 'Giriş Yap',
      authSubmitRegister: 'Hesap Oluştur',
      authLogoutBtn: 'Çıkış Yap',
      authSignedInAs: 'Giriş yapıldı:',
      authMergedToastTitle: 'Hesabınız senkronize edildi',
      authMergedToastDesc: 'Misafir favori ve sepet öğeleriniz hesabınızla birleştirildi.',
    },
  },
};

