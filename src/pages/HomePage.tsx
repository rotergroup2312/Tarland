import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  Calendar,
  Check,
  Clock,
  Compass,
  CreditCard,
  Headphones,
  MapPin,
  MessageCircle,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Wallet,
} from 'lucide-react';
import { useTarland } from '../context/TarlandContext';
import { IMAGES } from '../data/seedData';
import { translateKnownLabel } from '../data/seedTranslations';
import { formatAzn, getLocalized } from '../utils/tarlandLogic';
import { PackageCard, SectionHeader, SeoUpdater, TourCard } from '../components/ui/DesignSystem';
import { BrandSelect } from '../components/ui/BrandSelect';
import { SafeImage } from '../components/ui/SafeImage';

export interface HeroSearchFilters {
  query?: string;
  categoryId?: string;
  maxPrice?: number;
}

export const HomePage: React.FC<{ onApplySearch: (filters: HeroSearchFilters) => void }> = ({
  onApplySearch,
}) => {
  const {
    locale,
    t,
    categories,
    tours,
    packages,
    posts,
    testimonials,
    pageBlocks,
    navigate,
    submitInquiry,
    openOrderModal,
  } = useTarland();

  const [searchText, setSearchText] = useState('');
  const [searchCategory, setSearchCategory] = useState('all');
  const [searchDate, setSearchDate] = useState('2026-06-15');
  const [searchBudget, setSearchBudget] = useState('all');
  const [activeHomeCat, setActiveHomeCat] = useState('all');

  // Quick Custom Tour CTA form state
  const [ctaName, setCtaName] = useState('');
  const [ctaPhone, setCtaPhone] = useState('');
  const [ctaError, setCtaError] = useState('');

  const publishedTours = tours.filter((item) => !item.isDeleted && item.status === 'published');
  const publishedPackages = packages.filter((item) => !item.isDeleted && item.status === 'published');
  const publishedPosts = posts.filter((item) => !item.isDeleted && item.status === 'published');
  const publishedCategories = categories.filter((c) => !c.isDeleted && c.status === 'published');

  const filteredHomeTours =
    activeHomeCat === 'all'
      ? publishedTours.filter((x) => x.featured).slice(0, 4)
      : publishedTours.filter((x) => x.categoryId === activeHomeCat).slice(0, 4);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onApplySearch({
      query: searchText,
      categoryId: searchCategory,
      maxPrice: searchBudget === 'all' ? 3500 : Number(searchBudget) || 3500,
    });
    navigate('/turlar');
  };

  const handleQuickCtaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCtaError('');
    if (ctaName.trim().length < 2 || ctaPhone.trim().length < 7) {
      setCtaError(t.home.quickCtaError);
      return;
    }
    await submitInquiry({
      formType: 'custom_tour',
      fullName: ctaName.trim(),
      phone: ctaPhone.trim(),
      destination: t.home.quickCtaDest,
      message: t.home.quickCtaMsg,
    });
    openOrderModal({
      itemType: 'custom',
      itemId: 'home-custom-cta',
      itemTitle: t.home.quickCtaOrderTitle,
      itemUrl: window.location.href,
      unitPrice: 0,
      defaultGuests: 2,
    });
    setCtaName('');
    setCtaPhone('');
  };

  const destinations = [
    {
      name: t.home.destItaly,
      subtitle: t.home.destItalySubtitle,
      count: 14,
      fromPrice: 1250,
      image: IMAGES.amalfi,
      query: t.home.destItaly,
      featured: true,
    },
    {
      name: t.home.destDubai,
      count: 12,
      fromPrice: 1120,
      image: IMAGES.dubai,
      query: locale === 'az' ? 'Dubay' : locale === 'ru' ? 'Дубай' : 'Dubai',
    },
    {
      name: t.home.destBali,
      count: 7,
      fromPrice: 2490,
      image: IMAGES.bali,
      query: locale === 'ru' ? 'Бали' : 'Bali',
    },
    {
      name: t.home.destSwiss,
      count: 9,
      fromPrice: 2190,
      image: IMAGES.swiss,
      query: t.home.destSwiss,
    },
    {
      name: t.home.destTurkey,
      count: 18,
      fromPrice: 780,
      image: IMAGES.cappadocia,
      query: t.home.destTurkey,
    },
  ];

  const whyMeta = [
    { icon: Award, path: '/haqqimizda' },
    { icon: Headphones, path: '/elaqe' },
    { icon: Wallet, path: '/turlar' },
    { icon: ShieldCheck, path: '/xidmetler/viza-desteyi' },
  ];
  const whyItems = t.home.whyItems.map((item, idx) => ({
    ...item,
    icon: whyMeta[idx]?.icon ?? Award,
    path: whyMeta[idx]?.path ?? '/turlar',
  }));

  return (
    <div>
      <SeoUpdater
        title={t.home.seoTitle}
        description={t.home.seoDesc}
      />

      {/* 1. Dark Atmospheric Hero + Floating Segmented Search Bar */}
      <section className="relative bg-[#17152d] text-white z-20">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <SafeImage
            src={IMAGES.amalfi}
            alt={`${t.home.destItaly} — Tarland Travel`}
            loading="eager"
            className="w-full h-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#17152d]/82 via-[#17152d]/68 to-[#17152d]" />
        </div>

        <div className="relative max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-20 md:pt-20 md:pb-24">
          <div className="max-w-3xl space-y-5">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#119ec0]">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              {getLocalized(pageBlocks.homeHeroBadge, locale)}
            </p>
            <h1 className="text-[34px] leading-[42px] sm:text-[46px] sm:leading-[54px] lg:text-[56px] lg:leading-[64px] font-bold tracking-tight text-white [text-wrap:balance]">
              {getLocalized(pageBlocks.homeHeroTitle, locale)}
            </h1>
            <p className="text-[15px] sm:text-[17px] leading-relaxed text-white/80 max-w-2xl">
              {getLocalized(pageBlocks.homeHeroSubtitle, locale)}
            </p>
          </div>

          {/* Horizontal Segmented Search & Booking Bar */}
          <form
            onSubmit={handleHeroSearch}
            className="mt-9 bg-white text-[#17152d] rounded-2xl p-2.5 overlay-shadow grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1.25fr)_minmax(0,1.15fr)_minmax(0,1fr)_auto] gap-2 items-center"
          >
            <div className="min-w-0 px-3.5 py-2.5 rounded-xl hover:bg-[#fcf8ff] focus-within:bg-[#119ec0]/8 transition-colors">
              <label
                htmlFor="hero-dest"
                className="block text-[11px] font-semibold uppercase tracking-wider text-[#8a88a0] mb-1"
              >
                {t.home.destinationLabel}
              </label>
              <div className="flex items-center gap-2 min-w-0">
                <MapPin className="w-4 h-4 text-[#119ec0] shrink-0" aria-hidden="true" />
                <input
                  id="hero-dest"
                  type="text"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder={t.common.searchPlaceholder}
                  className="w-full min-w-0 text-sm font-semibold text-[#17152d] placeholder:text-[#8a88a0] bg-transparent focus:outline-none"
                />
              </div>
            </div>

            <div className="min-w-0 px-3.5 py-2.5 rounded-xl lg:border-l border-[#17152d]/10 hover:bg-[#fcf8ff] focus-within:bg-[#119ec0]/8 transition-colors">
              <label
                htmlFor="hero-cat"
                className="block text-[11px] font-semibold uppercase tracking-wider text-[#8a88a0] mb-1"
              >
                {t.home.tourTypeLabel}
              </label>
              <BrandSelect
                id="hero-cat"
                testId="hero-category-select"
                variant="ghost"
                value={searchCategory}
                onChange={setSearchCategory}
                icon={<Compass className="w-4 h-4" aria-hidden="true" />}
                options={[
                  { value: 'all', label: t.common.allTypes },
                  ...publishedCategories.map((cat) => ({
                    value: cat.id,
                    label: getLocalized(cat.name, locale),
                  })),
                ]}
              />
            </div>

            <div className="min-w-0 px-3.5 py-2.5 rounded-xl lg:border-l border-[#17152d]/10 hover:bg-[#fcf8ff] focus-within:bg-[#119ec0]/8 transition-colors">
              <label
                htmlFor="hero-date"
                className="block text-[11px] font-semibold uppercase tracking-wider text-[#8a88a0] mb-1"
              >
                {t.home.dateLabel}
              </label>
              <div className="flex items-center gap-2 min-w-0">
                <Calendar className="w-4 h-4 text-[#119ec0] shrink-0" aria-hidden="true" />
                <input
                  id="hero-date"
                  type="date"
                  value={searchDate}
                  onChange={(e) => setSearchDate(e.target.value)}
                  className="date-input-clean w-full min-w-0 text-sm font-semibold text-[#17152d] bg-transparent focus:outline-none tabular-nums cursor-pointer"
                />
              </div>
            </div>

            <div className="min-w-0 px-3.5 py-2.5 rounded-xl lg:border-l border-[#17152d]/10 hover:bg-[#fcf8ff] focus-within:bg-[#119ec0]/8 transition-colors">
              <label
                htmlFor="hero-budget"
                className="block text-[11px] font-semibold uppercase tracking-wider text-[#8a88a0] mb-1"
              >
                {t.home.budgetLabel}
              </label>
              <BrandSelect
                id="hero-budget"
                testId="hero-budget-select"
                variant="ghost"
                align="right"
                tabular
                value={searchBudget}
                onChange={setSearchBudget}
                icon={<Wallet className="w-4 h-4" aria-hidden="true" />}
                options={[
                  { value: 'all', label: t.common.allOffers },
                  { value: '1000', label: t.home.budgetUpTo1000 },
                  { value: '2000', label: t.home.budgetUpTo2000 },
                  { value: '3500', label: t.home.budgetUpTo3500 },
                ]}
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-1">
              <button
                type="submit"
                className="w-full min-h-[52px] px-5 py-3 rounded-xl bg-[#119ec0] hover:bg-[#0e85a3] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cyan-glow transition-colors whitespace-nowrap cursor-pointer"
              >
                <Search className="w-4 h-4 shrink-0" aria-hidden="true" />
                {t.common.searchTours}
              </button>
            </div>
          </form>

          {/* Trust Signals Row */}
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-white/12 text-xs sm:text-[13px] text-white/85">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#119ec0] shrink-0" aria-hidden="true" />
              <span>{t.home.trustIata}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <CreditCard className="w-4 h-4 text-[#119ec0] shrink-0" aria-hidden="true" />
              <span>{t.home.trustInstallment}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Compass className="w-4 h-4 text-[#119ec0] shrink-0" aria-hidden="true" />
              <span>{t.home.trustInsurance}</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Why Tarland Travel */}
      <section className="py-14 md:py-20 bg-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            kicker={t.home.whyKicker}
            title={t.home.whyTitle}
            subtitle={t.home.whySubtitle}
          />
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {whyItems.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="card-elevated rounded-2xl p-6 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="w-12 h-12 rounded-2xl bg-[#119ec0]/10 text-[#119ec0] flex items-center justify-center mb-4">
                      <Icon className="w-6 h-6" aria-hidden="true" />
                    </div>
                    <h3 className="text-lg font-bold text-[#17152d] mb-2">{item.title}</h3>
                    <p className="text-sm text-[#8a88a0] leading-relaxed">{item.desc}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate(item.path)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#119ec0] hover:text-[#0e85a3] cursor-pointer w-fit"
                  >
                    {item.linkLabel}
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Popular Tours & Special Offers */}
      <section className="py-14 md:py-20 bg-[#fcf8ff] border-y border-[#17152d]/6">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            kicker={t.home.toursKicker}
            title={t.home.popularToursTitle}
            subtitle={t.home.popularToursSubtitle}
            action={
              <button
                type="button"
                onClick={() => navigate('/turlar')}
                className="px-5 py-2.5 rounded-xl border border-[#119ec0]/30 text-[#119ec0] hover:bg-[#119ec0]/10 text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
              >
                {t.home.allToursBtn}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            }
          />

          {/* Interactive Category Tabs */}
          <div
            className="mt-7 flex flex-wrap items-center gap-2"
            role="tablist"
            aria-label={t.home.tourCategoriesAria}
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeHomeCat === 'all'}
              onClick={() => setActiveHomeCat('all')}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                activeHomeCat === 'all'
                  ? 'bg-[#119ec0] text-white'
                  : 'bg-white border border-[#17152d]/12 text-[#17152d] hover:border-[#119ec0]'
              }`}
            >
              {t.common.allOffers}
            </button>
            {publishedCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={activeHomeCat === cat.id}
                onClick={() => setActiveHomeCat(cat.id)}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  activeHomeCat === cat.id
                    ? 'bg-[#119ec0] text-white'
                    : 'bg-white border border-[#17152d]/12 text-[#17152d] hover:border-[#119ec0]'
                }`}
              >
                {getLocalized(cat.name, locale)}
              </button>
            ))}
          </div>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredHomeTours.map((tour) => (
              <TourCard key={tour.id} tour={tour} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. Popular Destinations Editorial Mosaic */}
      <section className="py-14 md:py-20 bg-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            kicker={t.home.destinationsKicker}
            title={t.home.destinationsTitle}
            subtitle={t.home.destinationsSubtitle}
          />

          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Large Featured Tile */}
            <button
              type="button"
              onClick={() => {
                onApplySearch({ query: destinations[0].query });
                navigate('/turlar');
              }}
              className="lg:col-span-6 relative min-h-[360px] lg:min-h-[440px] rounded-2xl overflow-hidden text-left group cursor-pointer bg-[#17152d]"
            >
              <SafeImage
                src={destinations[0].image}
                alt={destinations[0].name}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="photo-scrim absolute inset-0" />
              <div className="absolute top-5 left-5 px-3 py-1 rounded-xl bg-[#119ec0] text-white text-xs font-semibold">
                {destinations[0].count} {t.common.toursCount}
              </div>
              <div className="absolute bottom-6 left-6 right-6 text-white space-y-2">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#119ec0]">
                  {destinations[0].name}
                </p>
                <h3 className="text-2xl md:text-3xl font-bold leading-tight">
                  {destinations[0].subtitle}
                </h3>
                <p className="text-sm font-semibold text-white/90 tabular-nums">
                  {locale === 'en' || locale === 'ru'
                    ? `${t.common.fromPrice} ${formatAzn(destinations[0].fromPrice)}`
                    : `${formatAzn(destinations[0].fromPrice)}${t.common.fromPrice}`}
                </p>
              </div>
            </button>

            {/* 4 Destination Tiles */}
            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {destinations.slice(1).map((dest) => (
                <button
                  key={dest.name}
                  type="button"
                  onClick={() => {
                    onApplySearch({ query: dest.query });
                    navigate('/turlar');
                  }}
                  className="relative min-h-[210px] rounded-2xl overflow-hidden text-left group cursor-pointer bg-[#17152d]"
                >
                  <SafeImage
                    src={dest.image}
                    alt={dest.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="photo-scrim absolute inset-0" />
                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <p className="text-xs text-white/75 tabular-nums">
                      {dest.count} {t.common.toursCount}
                    </p>
                    <h3 className="text-lg font-bold">{dest.name}</h3>
                    <p className="text-xs font-semibold text-[#119ec0] mt-0.5 tabular-nums">
                      {locale === 'en' || locale === 'ru'
                        ? `${t.common.fromPrice} ${formatAzn(dest.fromPrice)}`
                        : `${formatAzn(dest.fromPrice)}${t.common.fromPrice}`}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. Featured All-Inclusive Packages Preview */}
      <section className="py-14 md:py-20 bg-[#f6f1ff] border-y border-[#17152d]/6">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            kicker={t.home.packagesKicker}
            title={t.home.featuredPackagesTitle}
            subtitle={t.home.featuredPackagesSubtitle}
            action={
              <button
                type="button"
                onClick={() => navigate('/turlar/paketler')}
                className="px-5 py-2.5 rounded-xl bg-[#17152d] hover:bg-[#1f1c3b] text-white text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
              >
                {t.home.allPackagesBtn}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            }
          />
          <div className="mt-10 space-y-6">
            {publishedPackages.slice(0, 2).map((pkg) => (
              <PackageCard key={pkg.id} pkg={pkg} />
            ))}
          </div>
        </div>
      </section>

      {/* 6. Testimonials */}
      <section className="py-14 md:py-20 bg-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            kicker={t.home.testimonialsKicker}
            title={t.home.testimonialsTitle}
            subtitle={t.home.testimonialsSubtitle}
          />
          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.slice(0, 3).map((item) => {
              const initials = item.customerName
                .split(' ')
                .map((w) => w[0])
                .slice(0, 2)
                .join('')
                .toUpperCase();
              return (
                <article key={item.id} className="card-elevated rounded-2xl p-6 flex flex-col gap-4">
                  <div
                    className="flex items-center gap-1 text-[#119ec0]"
                    aria-label={t.common.starsAria.replace('5', String(item.rating))}
                  >
                    {Array.from({ length: item.rating }).map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-[#119ec0]" aria-hidden="true" />
                    ))}
                  </div>
                  <p className="text-sm text-[#17152d]/85 leading-relaxed flex-1">
                    “{getLocalized(item.quote, locale)}”
                  </p>
                  <div className="pt-4 border-t border-[#17152d]/8 flex items-center gap-3">
                    <span className="w-10 h-10 rounded-full bg-[#17152d] text-white text-xs font-bold flex items-center justify-center shrink-0">
                      {initials}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#17152d] truncate">
                        {item.customerName}
                      </p>
                      <p className="text-xs text-[#8a88a0] truncate">
                        {translateKnownLabel(item.tourTitle, locale)}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. Dark Custom Tour CTA Block */}
      <section className="py-14 md:py-20 bg-[#17152d] text-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#119ec0]">
                {t.home.customCtaKicker}
              </p>
              <h2 className="text-3xl md:text-4xl font-bold leading-tight [text-wrap:balance]">
                {t.home.customCtaTitle}
              </h2>
              <p className="text-[15px] text-white/75 leading-relaxed max-w-xl">
                {t.home.customCtaSubtitle}
              </p>
              <ul className="space-y-2.5 pt-2 text-sm text-white/90">
                {t.home.customCtaPoints.map((line) => (
                  <li key={line} className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#119ec0]/20 text-[#119ec0] flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-5">
              <form
                onSubmit={handleQuickCtaSubmit}
                className="bg-white text-[#17152d] rounded-2xl p-6 md:p-7 overlay-shadow space-y-4"
                noValidate
              >
                <div>
                  <h3 className="text-lg font-bold text-[#17152d]">{t.home.quickConsultTitle}</h3>
                  <p className="text-xs text-[#8a88a0] mt-1">
                    {t.home.quickConsultSubtitle}
                  </p>
                </div>

                <div>
                  <label htmlFor="cta-name" className="block text-xs font-semibold text-[#17152d] mb-1.5">
                    {t.home.fullNameLabel}
                  </label>
                  <input
                    id="cta-name"
                    type="text"
                    value={ctaName}
                    onChange={(e) => setCtaName(e.target.value)}
                    placeholder={t.home.fullNamePlaceholder}
                    className="input-brand w-full px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="cta-phone" className="block text-xs font-semibold text-[#17152d] mb-1.5">
                    {t.home.phoneLabel}
                  </label>
                  <input
                    id="cta-phone"
                    type="tel"
                    value={ctaPhone}
                    onChange={(e) => setCtaPhone(e.target.value)}
                    placeholder="+994 50 000 00 00"
                    className="input-brand w-full px-3.5 py-2.5 text-sm tabular-nums"
                  />
                </div>

                {ctaError && <p className="text-xs text-[#119ec0]">{ctaError}</p>}

                <button
                  type="submit"
                  className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#119ec0] hover:bg-[#0e85a3] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cyan-glow transition-colors cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  {t.home.talkWhatsapp}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Latest Blog Posts */}
      <section className="py-14 md:py-20 bg-[#fcf8ff]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            kicker={t.home.blogKicker}
            title={t.home.blogTitle}
            subtitle={t.home.blogSubtitle}
            action={
              <button
                type="button"
                onClick={() => navigate('/bloq')}
                className="px-5 py-2.5 rounded-xl border border-[#119ec0]/30 text-[#119ec0] hover:bg-[#119ec0]/10 text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
              >
                {t.home.allBlogBtn}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            }
          />

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {publishedPosts.slice(0, 3).map((post) => {
              const postTitle = getLocalized(post.title, locale);
              const postExcerpt = getLocalized(post.excerpt, locale);
              return (
                <article
                  key={post.id}
                  className="card-elevated rounded-2xl overflow-hidden flex flex-col group"
                >
                  <div
                    className="aspect-[16/10] bg-[#17152d] overflow-hidden cursor-pointer"
                    onClick={() => navigate(`/bloq/${post.slug}`)}
                  >
                    <SafeImage
                      src={post.coverImage}
                      alt={postTitle}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-5 flex flex-col flex-1">
                    <div className="flex items-center gap-2 text-xs text-[#8a88a0] mb-2">
                      <span>{post.publishedAt}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-[#119ec0]" aria-hidden="true" />
                        {post.readingTimeMin} {t.common.minRead}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-[#17152d] mb-2 line-clamp-2 group-hover:text-[#119ec0] transition-colors">
                      <button
                        type="button"
                        onClick={() => navigate(`/bloq/${post.slug}`)}
                        className="text-left cursor-pointer"
                      >
                        {postTitle}
                      </button>
                    </h3>
                    <p className="text-sm text-[#8a88a0] line-clamp-2 mb-4 flex-1">{postExcerpt}</p>
                    <button
                      type="button"
                      onClick={() => navigate(`/bloq/${post.slug}`)}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#119ec0] hover:text-[#0e85a3] cursor-pointer w-fit"
                    >
                      {t.common.readMore}
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
