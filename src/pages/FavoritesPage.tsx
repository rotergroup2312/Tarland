import React, { useMemo } from 'react';
import { ArrowRight, Heart, UserCheck } from 'lucide-react';
import { useTarland } from '../context/TarlandContext';
import { IMAGES } from '../data/seedData';
import { Breadcrumbs, SeoUpdater, TourCard } from '../components/ui/DesignSystem';
import { SafeImage } from '../components/ui/SafeImage';

export const FavoritesPage: React.FC = () => {
  const {
    t,
    tours,
    savedTourIds,
    featureFlags,
    customerUser,
    openCustomerAuthModal,
    navigate,
  } = useTarland();

  const cDict = t.commerce;

  const savedTours = useMemo(() => {
    const idSet = new Set(savedTourIds);
    return tours.filter((item) => !item.isDeleted && item.status === 'published' && idSet.has(item.id));
  }, [tours, savedTourIds]);

  return (
    <div className="bg-[#fcf8ff] min-h-[70vh]">
      <SeoUpdater title={cDict.wishlistPageTitle} description={cDict.wishlistPageSubtitle} />

      <section className="relative overflow-hidden bg-[#17152d] text-white py-12 md:py-16 border-b border-white/10">
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <SafeImage
            src={IMAGES.bali}
            alt=""
            loading="eager"
            className="w-full h-full object-cover opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#17152d]/82 via-[#17152d]/72 to-[#17152d]" />
        </div>
        <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <Breadcrumbs
            dark
            items={[
              { label: t.nav.home, path: '/' },
              { label: cDict.wishlistPageTitle },
            ]}
          />
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <h1 className="text-3xl md:text-[38px] font-bold tracking-tight flex items-center gap-3">
                <Heart className="w-7 h-7 text-[#119ec0] fill-[#119ec0]" aria-hidden="true" />
                {cDict.wishlistPageTitle}
              </h1>
              <p className="text-sm md:text-base text-white/75">{cDict.wishlistPageSubtitle}</p>
            </div>

            {featureFlags.wishlistEnabled && !customerUser && (
              <button
                type="button"
                onClick={openCustomerAuthModal}
                className="px-4 py-2.5 rounded-xl bg-[#119ec0] hover:bg-[#0e85a3] text-white text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap self-start cursor-pointer"
              >
                <UserCheck className="w-4 h-4" aria-hidden="true" />
                {cDict.wishlistLoginSyncBtn}
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="py-12 md:py-16">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          {!featureFlags.wishlistEnabled ? (
            <div className="card-elevated rounded-2xl p-10 text-center max-w-lg mx-auto space-y-4">
              <Heart className="w-10 h-10 text-[#8a88a0] mx-auto" aria-hidden="true" />
              <h2 className="text-xl font-bold text-[#17152d]">{cDict.wishlistEmptyTitle}</h2>
              <button
                type="button"
                onClick={() => navigate('/turlar')}
                className="px-5 py-2.5 rounded-xl bg-[#119ec0] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                {cDict.wishlistExploreBtn}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          ) : savedTours.length === 0 ? (
            <div
              data-testid="favorites-empty"
              className="card-elevated rounded-2xl p-10 text-center max-w-lg mx-auto space-y-4"
            >
              <div className="w-14 h-14 rounded-2xl bg-[#119ec0]/12 text-[#119ec0] flex items-center justify-center mx-auto">
                <Heart className="w-7 h-7" aria-hidden="true" />
              </div>
              <h2 className="text-xl font-bold text-[#17152d]">{cDict.wishlistEmptyTitle}</h2>
              <p className="text-sm text-[#8a88a0]">{cDict.wishlistEmptyDesc}</p>
              <button
                type="button"
                onClick={() => navigate('/turlar')}
                className="px-5 py-3 rounded-xl bg-[#119ec0] hover:bg-[#0e85a3] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                {cDict.wishlistExploreBtn}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {!customerUser && (
                <div className="rounded-2xl bg-white border border-[#17152d]/10 px-5 py-4 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs sm:text-sm text-[#17152d] font-medium">
                    {cDict.wishlistSyncBanner}
                  </p>
                  <button
                    type="button"
                    onClick={openCustomerAuthModal}
                    className="px-4 py-2 rounded-xl bg-[#17152d] text-white text-xs font-semibold cursor-pointer"
                  >
                    {cDict.wishlistLoginSyncBtn}
                  </button>
                </div>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="favorites-grid">
                {savedTours.map((tour) => (
                  <TourCard key={tour.id} tour={tour} />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
