import React, { useState } from 'react';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { useTarland } from '../context/TarlandContext';
import { IMAGES } from '../data/seedData';
import { getLocalized } from '../utils/tarlandLogic';
import { Breadcrumbs, SeoUpdater, TourCard } from '../components/ui/DesignSystem';
import { SafeImage } from '../components/ui/SafeImage';

export const CategoryArchivePage: React.FC<{ slug: string }> = ({ slug }) => {
  const { locale, t, categories, tours, posts, navigate, openOrderModal } = useTarland();
  const [tab, setTab] = useState<'tours' | 'posts'>('tours');

  const category = categories.find((c) => c.slug === slug && !c.isDeleted);

  if (!category) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[#17152d]">{t.category.notFoundTitle}</h1>
        <button
          type="button"
          onClick={() => navigate('/turlar')}
          className="px-5 py-2.5 rounded-xl bg-[#119ec0] text-white text-sm font-semibold cursor-pointer"
        >
          {t.common.viewAllTours}
        </button>
      </div>
    );
  }

  const catName = getLocalized(category.name, locale);
  const catDesc = getLocalized(category.description, locale);
  const catTours = tours.filter(
    (x) => !x.isDeleted && x.status === 'published' && x.categoryId === category.id
  );
  const catPosts = posts.filter(
    (p) => !p.isDeleted && p.status === 'published' && p.categoryId === category.id
  );

  return (
    <div>
      <SeoUpdater title={catName} description={catDesc} />

      <section className="relative overflow-hidden bg-[#17152d] text-white py-14">
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <SafeImage
            src={category.coverImage || IMAGES.amalfi}
            alt=""
            loading="eager"
            className="w-full h-full object-cover opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#17152d]/82 via-[#17152d]/72 to-[#17152d]" />
        </div>
        <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <Breadcrumbs
            items={[
              { label: t.nav.home, path: '/' },
              { label: t.nav.tours, path: '/turlar' },
              { label: catName },
            ]}
            dark
          />
          <h1 className="text-3xl sm:text-4xl font-bold">{catName}</h1>
          <p className="text-[15px] text-white/75 max-w-2xl">{catDesc}</p>

          <div className="flex items-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => setTab('tours')}
              className={`px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer ${
                tab === 'tours'
                  ? 'bg-[#119ec0] text-white'
                  : 'bg-[#1f1c3b] text-white/80 border border-white/12'
              }`}
            >
              {t.common.toursTab} ({catTours.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('posts')}
              className={`px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer ${
                tab === 'posts'
                  ? 'bg-[#119ec0] text-white'
                  : 'bg-[#1f1c3b] text-white/80 border border-white/12'
              }`}
            >
              {t.category.blogPostsTab} ({catPosts.length})
            </button>
          </div>
        </div>
      </section>

      <section className="py-14 bg-[#fcf8ff]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {tab === 'tours' ? (
            catTours.length === 0 ? (
              <p className="text-sm text-[#8a88a0]">{t.category.noToursInCat}</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {catTours.map((tour) => (
                  <TourCard key={tour.id} tour={tour} />
                ))}
              </div>
            )
          ) : catPosts.length === 0 ? (
            <p className="text-sm text-[#8a88a0]">{t.category.noPostsInCat}</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {catPosts.map((post) => (
                <article key={post.id} className="card-elevated rounded-2xl overflow-hidden flex flex-col">
                  <div
                    className="aspect-[16/10] bg-[#17152d] cursor-pointer"
                    onClick={() => navigate(`/bloq/${post.slug}`)}
                  >
                    <SafeImage
                      src={post.coverImage}
                      alt={getLocalized(post.title, locale)}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-5 flex flex-col flex-1">
                    <p className="text-xs text-[#8a88a0] mb-1.5">{post.publishedAt}</p>
                    <h2 className="text-lg font-bold text-[#17152d] mb-2">
                      {getLocalized(post.title, locale)}
                    </h2>
                    <p className="text-sm text-[#8a88a0] flex-1 mb-4">
                      {getLocalized(post.excerpt, locale)}
                    </p>
                    <button
                      type="button"
                      onClick={() => navigate(`/bloq/${post.slug}`)}
                      className="text-sm font-semibold text-[#119ec0] inline-flex items-center gap-1.5 cursor-pointer w-fit"
                    >
                      {t.common.readMore}
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}

          <div className="rounded-2xl bg-[#17152d] text-white p-8 flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h2 className="text-2xl font-bold">
                {catName} {t.category.customOfferSuffix}
              </h2>
              <p className="text-sm text-white/75 mt-1">
                {t.category.customOfferDesc}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                openOrderModal({
                  itemType: 'custom',
                  itemId: `cat-${category.id}`,
                  itemTitle: `${catName} — ${t.category.customOrderSuffix}`,
                  itemUrl: window.location.href,
                  unitPrice: 0,
                  defaultGuests: 2,
                })
              }
              className="px-6 py-3 rounded-xl bg-[#119ec0] hover:bg-[#0e85a3] text-white text-sm font-semibold inline-flex items-center gap-2 cyan-glow whitespace-nowrap cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" />
              {t.category.writeWhatsappBtn}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
