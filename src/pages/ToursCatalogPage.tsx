import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  MessageCircle,
  Phone,
  Search,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { useTarland } from '../context/TarlandContext';
import { IMAGES } from '../data/seedData';
import { translateKnownLabel } from '../data/seedTranslations';
import {
  countActiveTourFilters,
  extractCatalogDestinations,
  filterAndSortTours,
  getCatalogPriceBounds,
  getLocalized,
  type TourFilterState,
} from '../utils/tarlandLogic';
import {
  Breadcrumbs,
  PackageCard,
  Pagination,
  SeoUpdater,
  TourCard,
} from '../components/ui/DesignSystem';
import { BrandSelect } from '../components/ui/BrandSelect';
import { SafeImage } from '../components/ui/SafeImage';
import {
  ToursFilterSidebar,
  type TourDurationBucket,
  type TourFeatureFilterKey,
} from '../components/catalog/ToursFilterSidebar';
import type { HeroSearchFilters } from './HomePage';

function createInitialFilters(bounds: { min: number; max: number }): TourFilterState {
  return {
    search: '',
    categoryId: 'all',
    minPrice: bounds.min,
    maxPrice: bounds.max,
    destinations: [],
    durations: [],
    hotelStars: [],
    directFlightOnly: false,
    visaSupportOnly: false,
    azerbaijaniGuideOnly: false,
    transferIncludedOnly: false,
    sortBy: 'popular',
  };
}

export const ToursCatalogPage: React.FC<{
  initialTab?: 'tours' | 'packages';
  initialSearch?: HeroSearchFilters | null;
  onClearInitialSearch?: () => void;
}> = ({ initialTab = 'tours', initialSearch, onClearInitialSearch }) => {
  const { locale, t, tours, packages, categories, settings, navigate, openOrderModal } =
    useTarland();
  const [activeTab, setActiveTab] = useState<'tours' | 'packages'>(initialTab);
  const [page, setPage] = useState(1);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const publishedCategories = useMemo(
    () => categories.filter((c) => !c.isDeleted && c.status === 'published'),
    [categories]
  );
  const publishedTours = useMemo(
    () => tours.filter((x) => !x.isDeleted && x.status === 'published'),
    [tours]
  );
  const publishedPackages = useMemo(
    () => packages.filter((x) => !x.isDeleted && x.status === 'published'),
    [packages]
  );

  const priceBounds = useMemo(() => getCatalogPriceBounds(publishedTours), [publishedTours]);
  const [filters, setFilters] = useState<TourFilterState>(() => createInitialFilters(priceBounds));
  const priceTouchedRef = useRef(false);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  // Keep default price bounds aligned when async tour data updates before user touches price sliders
  useEffect(() => {
    if (!priceTouchedRef.current) {
      setFilters((prev) => ({
        ...prev,
        minPrice: priceBounds.min,
        maxPrice: priceBounds.max,
      }));
    }
  }, [priceBounds.min, priceBounds.max]);

  useEffect(() => {
    if (initialSearch) {
      const requestedMax =
        typeof initialSearch.maxPrice === 'number'
          ? Math.max(priceBounds.min, Math.min(priceBounds.max, initialSearch.maxPrice))
          : undefined;
      if (typeof requestedMax === 'number' && requestedMax < priceBounds.max) {
        priceTouchedRef.current = true;
      }
      setPage(1);
      setFilters((prev) => ({
        ...prev,
        search: initialSearch.query ?? prev.search,
        categoryId: initialSearch.categoryId ?? prev.categoryId,
        maxPrice: requestedMax ?? prev.maxPrice,
      }));
      onClearInitialSearch?.();
    }
  }, [initialSearch, onClearInitialSearch, priceBounds.min, priceBounds.max]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const tour of publishedTours) {
      counts[tour.categoryId] = (counts[tour.categoryId] ?? 0) + 1;
    }
    return counts;
  }, [publishedTours]);

  const destinations = useMemo(
    () => extractCatalogDestinations(publishedTours, locale, translateKnownLabel),
    [publishedTours, locale]
  );

  const durationCounts = useMemo(() => {
    const counts: Record<TourDurationBucket, number> = {
      '1-3': 0,
      '4-7': 0,
      '8-14': 0,
      '15+': 0,
    };
    for (const tour of publishedTours) {
      if (tour.durationDays >= 1 && tour.durationDays <= 3) counts['1-3'] += 1;
      else if (tour.durationDays >= 4 && tour.durationDays <= 7) counts['4-7'] += 1;
      else if (tour.durationDays >= 8 && tour.durationDays <= 14) counts['8-14'] += 1;
      else if (tour.durationDays >= 15) counts['15+'] += 1;
    }
    return counts;
  }, [publishedTours]);

  const filteredTours = useMemo(
    () => filterAndSortTours(publishedTours, filters, locale),
    [publishedTours, filters, locale]
  );

  const activeFilterCount = useMemo(
    () => countActiveTourFilters(filters, priceBounds),
    [filters, priceBounds]
  );

  const pageSize = 6;
  const totalPages = Math.max(1, Math.ceil(filteredTours.length / pageSize));
  const paginatedTours = filteredTours.slice((page - 1) * pageSize, page * pageSize);

  const handleCategoryChange = (categoryId: string) => {
    setPage(1);
    setFilters((prev) => ({ ...prev, categoryId }));
  };

  const handlePriceRangeChange = (minPrice: number, maxPrice: number) => {
    priceTouchedRef.current = true;
    setPage(1);
    setFilters((prev) => ({ ...prev, minPrice, maxPrice }));
  };

  const handleToggleDestination = (destinationKey: string) => {
    setPage(1);
    setFilters((prev) => {
      const current = prev.destinations ?? [];
      const exists = current.some((d) => d.toLowerCase() === destinationKey.toLowerCase());
      return {
        ...prev,
        destinations: exists
          ? current.filter((d) => d.toLowerCase() !== destinationKey.toLowerCase())
          : [...current, destinationKey],
      };
    });
  };

  const handleClearDestinations = () => {
    setPage(1);
    setFilters((prev) => ({ ...prev, destinations: [] }));
  };

  const toggleDuration = (range: TourDurationBucket) => {
    setPage(1);
    setFilters((prev) => ({
      ...prev,
      durations: prev.durations.includes(range)
        ? prev.durations.filter((d) => d !== range)
        : [...prev.durations, range],
    }));
  };

  const toggleStar = (star: number) => {
    setPage(1);
    setFilters((prev) => ({
      ...prev,
      hotelStars: prev.hotelStars.includes(star)
        ? prev.hotelStars.filter((s) => s !== star)
        : [...prev.hotelStars, star],
    }));
  };

  const handleToggleFeature = (key: TourFeatureFilterKey, checked: boolean) => {
    setPage(1);
    setFilters((prev) => ({ ...prev, [key]: checked }));
  };

  const resetFilters = () => {
    priceTouchedRef.current = false;
    setFilters(createInitialFilters(priceBounds));
    setPage(1);
  };

  return (
    <div>
      <SeoUpdater
        title={activeTab === 'packages' ? t.catalog.seoPackagesTitle : t.catalog.seoToursTitle}
        description={t.catalog.seoDesc}
      />

      {/* Dark Hero */}
      <section className="relative overflow-hidden bg-[#17152d] text-white pt-12 pb-20">
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <SafeImage
            src={IMAGES.swiss}
            alt=""
            loading="eager"
            className="w-full h-full object-cover opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#17152d]/82 via-[#17152d]/72 to-[#17152d]" />
        </div>
        <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <Breadcrumbs items={[{ label: t.nav.home, path: '/' }, { label: t.nav.tours }]} dark />
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#119ec0]">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            {t.catalog.heroBadge}
          </p>
          <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight">
            {t.catalog.heroTitle}
          </h1>
          <p className="text-[15px] text-white/75 max-w-2xl">
            {t.catalog.heroDesc}
          </p>

          {/* Category Chips with Counts */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => handleCategoryChange('all')}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                filters.categoryId === 'all'
                  ? 'bg-[#119ec0] text-white'
                  : 'bg-[#1f1c3b] text-white/80 border border-white/12 hover:border-[#119ec0]'
              }`}
            >
              {t.catalog.allOffersLabel} ({publishedTours.length})
            </button>
            {publishedCategories.map((cat) => {
              const count = categoryCounts[cat.id] ?? 0;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategoryChange(cat.id)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    filters.categoryId === cat.id
                      ? 'bg-[#119ec0] text-white'
                      : 'bg-[#1f1c3b] text-white/80 border border-white/12 hover:border-[#119ec0]'
                  }`}
                >
                  {getLocalized(cat.name, locale)} ({count})
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Overlapping Search & Tab Bar */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 -mt-10 relative z-10">
        <div className="bg-white rounded-2xl p-4 overlay-shadow border border-[#17152d]/8 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-1.5 p-1 bg-[#fcf8ff] rounded-xl border border-[#17152d]/8 shrink-0">
            <button
              type="button"
              onClick={() => {
                setActiveTab('tours');
                navigate('/turlar');
              }}
              className={`flex-1 sm:flex-initial px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors text-center leading-tight sm:whitespace-nowrap cursor-pointer ${
                activeTab === 'tours'
                  ? 'bg-[#17152d] text-white'
                  : 'text-[#17152d] hover:text-[#119ec0]'
              }`}
            >
              {t.common.toursTab} ({publishedTours.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('packages');
                navigate('/turlar/paketler');
              }}
              className={`flex-1 sm:flex-initial px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors text-center leading-tight sm:whitespace-nowrap cursor-pointer ${
                activeTab === 'packages'
                  ? 'bg-[#17152d] text-white'
                  : 'text-[#17152d] hover:text-[#119ec0]'
              }`}
            >
              {t.common.packagesTab} ({publishedPackages.length})
            </button>
          </div>

          <div className="flex-1 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-[#119ec0] absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                aria-label={t.catalog.searchAria}
                value={filters.search}
                onChange={(e) => {
                  setPage(1);
                  setFilters((prev) => ({ ...prev, search: e.target.value }));
                }}
                placeholder={t.catalog.searchPlaceholder}
                className="input-brand w-full pl-10 pr-4 py-2.5 text-sm text-[#17152d]"
              />
            </div>

            {activeTab === 'tours' && (
              <button
                type="button"
                data-testid="mobile-filter-open-btn"
                onClick={() => setMobileFilterOpen(true)}
                className="lg:hidden px-4 py-2.5 rounded-xl border border-[#17152d]/15 text-[#17152d] text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <SlidersHorizontal className="w-4 h-4 text-[#119ec0]" aria-hidden="true" />
                <span>{t.catalog.filtersTitle}</span>
                {activeFilterCount > 0 && (
                  <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-md bg-[#119ec0] text-white text-[11px] font-bold tabular-nums">
                    {activeFilterCount}
                  </span>
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Catalog Area */}
      <section className="py-10 md:py-14 bg-[#fcf8ff]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          {activeTab === 'packages' ? (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <p className="text-sm text-[#8a88a0]">
                  {t.catalog.showingPrefix}{' '}
                  <strong className="text-[#17152d]">{publishedPackages.length}</strong>{' '}
                  {t.catalog.fullPackagesSuffix}
                </p>
              </div>
              {publishedPackages.map((pkg) => (
                <PackageCard key={pkg.id} pkg={pkg} />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Desktop Filter Sidebar */}
              <aside
                aria-label={t.catalog.filtersTitle}
                data-testid="tours-filter-sidebar"
                className="hidden lg:block lg:col-span-3 card-elevated rounded-2xl p-5 sticky top-24"
              >
                <ToursFilterSidebar
                  idPrefix="desktop"
                  filters={filters}
                  priceBounds={priceBounds}
                  categories={publishedCategories}
                  categoryCounts={categoryCounts}
                  totalToursCount={publishedTours.length}
                  destinations={destinations}
                  durationCounts={durationCounts}
                  activeFilterCount={activeFilterCount}
                  onCategoryChange={handleCategoryChange}
                  onPriceRangeChange={handlePriceRangeChange}
                  onToggleDestination={handleToggleDestination}
                  onClearDestinations={handleClearDestinations}
                  onToggleDuration={toggleDuration}
                  onToggleStar={toggleStar}
                  onToggleFeature={handleToggleFeature}
                  onReset={resetFilters}
                  onNavigateCorporate={() => navigate('/elaqe')}
                />
              </aside>

              {/* Results Grid */}
              <div className="lg:col-span-9 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white rounded-2xl px-5 py-3.5 border border-[#17152d]/8">
                  <p className="text-sm text-[#8a88a0] tabular-nums" data-testid="tours-results-count">
                    {t.catalog.showingPrefix}{' '}
                    <strong className="text-[#17152d]">
                      {t.catalog.showingToursSummary
                        .replace('{total}', String(publishedTours.length))
                        .replace('{shown}', String(filteredTours.length))}
                    </strong>
                  </p>
                  <div className="flex items-center gap-2.5 w-full sm:w-auto min-w-0">
                    <label htmlFor="sort-tours" className="text-xs font-medium text-[#8a88a0] shrink-0">
                      {t.catalog.sortLabel}
                    </label>
                    <BrandSelect
                      id="sort-tours"
                      testId="sort-tours-select"
                      variant="compact"
                      align="right"
                      className="min-w-0 flex-1 sm:flex-none sm:min-w-[210px]"
                      value={filters.sortBy}
                      onChange={(val) =>
                        setFilters((prev) => ({
                          ...prev,
                          sortBy: val as TourFilterState['sortBy'],
                        }))
                      }
                      options={[
                        { value: 'popular', label: t.catalog.sortPopular },
                        { value: 'price_asc', label: t.catalog.sortPriceAsc },
                        { value: 'price_desc', label: t.catalog.sortPriceDesc },
                        { value: 'rating', label: t.catalog.sortRating },
                        { value: 'duration', label: t.catalog.sortDuration },
                      ]}
                    />
                  </div>
                </div>

                {paginatedTours.length === 0 ? (
                  <div className="card-elevated rounded-2xl p-12 text-center space-y-4">
                    <p className="text-base font-bold text-[#17152d]">{t.common.noResults}</p>
                    <p className="text-sm text-[#8a88a0]">
                      {t.catalog.emptyResetHint}
                    </p>
                    <button
                      type="button"
                      data-testid="empty-reset-filters-btn"
                      onClick={resetFilters}
                      className="px-5 py-2.5 rounded-xl bg-[#119ec0] text-white text-sm font-semibold cursor-pointer"
                    >
                      {t.catalog.resetFiltersBtn}
                    </button>
                  </div>
                ) : (
                  <>
                    <div
                      data-testid="tours-results-grid"
                      className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6"
                    >
                      {paginatedTours.map((tour) => (
                        <TourCard key={tour.id} tour={tour} />
                      ))}
                    </div>
                    <Pagination currentPage={page} totalPages={totalPages} onChange={setPage} />
                  </>
                )}

                {/* Bottom Custom Tour Dark CTA */}
                <div className="rounded-2xl bg-[#17152d] text-white p-7 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
                  <div className="space-y-1.5 text-center md:text-left">
                    <h2 className="text-xl md:text-2xl font-bold">
                      {t.catalog.customCtaTitle}
                    </h2>
                    <p className="text-sm text-white/75">
                      {t.catalog.customCtaDesc}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        openOrderModal({
                          itemType: 'custom',
                          itemId: 'catalog-custom-tour',
                          itemTitle: t.catalog.customOrderTitle,
                          itemUrl: window.location.href,
                          unitPrice: 0,
                          defaultGuests: 2,
                        })
                      }
                      className="px-5 py-3 rounded-xl bg-[#119ec0] hover:bg-[#0e85a3] text-white text-sm font-semibold inline-flex items-center gap-2 cyan-glow whitespace-nowrap cursor-pointer"
                    >
                      <MessageCircle className="w-4 h-4" aria-hidden="true" />
                      {t.catalog.customCtaBtn}
                    </button>
                    <a
                      href={`tel:${settings.mobilePhone.replace(/\s/g, '')}`}
                      className="px-4 py-3 rounded-xl border border-white/20 text-white text-sm font-semibold inline-flex items-center gap-2 tabular-nums hover:border-[#119ec0]"
                    >
                      <Phone className="w-4 h-4 text-[#119ec0]" aria-hidden="true" />
                      {settings.mobilePhone}
                    </a>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Mobile Filters Bottom Sheet */}
      {mobileFilterOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex items-end"
          role="dialog"
          aria-modal="true"
          aria-label={t.catalog.filtersTitle}
        >
          <div
            className="fixed inset-0 bg-[#17152d]/65 backdrop-blur-sm"
            onClick={() => setMobileFilterOpen(false)}
          />
          <div className="relative z-10 w-full bg-white rounded-t-3xl p-6 max-h-[85vh] overflow-y-auto overlay-shadow">
            <ToursFilterSidebar
              idPrefix="mobile"
              filters={filters}
              priceBounds={priceBounds}
              categories={publishedCategories}
              categoryCounts={categoryCounts}
              totalToursCount={publishedTours.length}
              destinations={destinations}
              durationCounts={durationCounts}
              activeFilterCount={activeFilterCount}
              onCategoryChange={handleCategoryChange}
              onPriceRangeChange={handlePriceRangeChange}
              onToggleDestination={handleToggleDestination}
              onClearDestinations={handleClearDestinations}
              onToggleDuration={toggleDuration}
              onToggleStar={toggleStar}
              onToggleFeature={handleToggleFeature}
              onReset={resetFilters}
              onClose={() => setMobileFilterOpen(false)}
              onNavigateCorporate={() => {
                setMobileFilterOpen(false);
                navigate('/elaqe');
              }}
            />
            <button
              type="button"
              data-testid="mobile-filter-apply-btn"
              onClick={() => setMobileFilterOpen(false)}
              className="mt-6 w-full py-3 rounded-xl bg-[#119ec0] text-white text-sm font-semibold cursor-pointer"
            >
              {t.catalog.showResultsBtn} ({filteredTours.length})
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
