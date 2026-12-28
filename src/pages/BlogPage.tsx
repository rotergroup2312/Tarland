import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  MessageSquare,
  Search,
  Share2,
  Tag,
  User,
} from 'lucide-react';
import { useTarland } from '../context/TarlandContext';
import { IMAGES } from '../data/seedData';
import { translateKnownLabel } from '../data/seedTranslations';
import { getLocalized } from '../utils/tarlandLogic';
import {
  Breadcrumbs,
  Pagination,
  SeoUpdater,
  TourCard,
} from '../components/ui/DesignSystem';
import { SafeImage } from '../components/ui/SafeImage';

export const BlogPage: React.FC<{ slug?: string }> = ({ slug }) => {
  const {
    locale,
    t,
    posts,
    categories,
    tours,
    comments,
    navigate,
    submitBlogComment,
    pushToast,
  } = useTarland();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedTag, setSelectedTag] = useState('');
  const [page, setPage] = useState(1);

  // Comment state
  const [commentName, setCommentName] = useState('');
  const [commentBody, setCommentBody] = useState('');
  const [commentErr, setCommentErr] = useState('');
  const [commentSent, setCommentSent] = useState(false);

  const publishedPosts = useMemo(
    () => posts.filter((p) => !p.isDeleted && p.status === 'published'),
    [posts]
  );

  // Post Detail View
  if (slug) {
    const post = publishedPosts.find((p) => p.slug === slug);
    if (!post) {
      return (
        <div className="max-w-[1280px] mx-auto px-4 py-24 text-center space-y-4">
          <h1 className="text-2xl font-bold text-[#17152d]">{t.blog.notFoundTitle}</h1>
          <button
            type="button"
            onClick={() => navigate('/bloq')}
            className="px-5 py-2.5 rounded-xl bg-[#119ec0] text-white text-sm font-semibold cursor-pointer"
          >
            {t.blog.backToBlog}
          </button>
        </div>
      );
    }

    const title = getLocalized(post.title, locale);
    const content = getLocalized(post.content, locale);
    const excerpt = getLocalized(post.excerpt, locale);
    const category = categories.find((c) => c.id === post.categoryId);
    const relatedPosts = publishedPosts.filter((p) => p.id !== post.id).slice(0, 3);
    const relatedTours = tours
      .filter((x) => !x.isDeleted && x.status === 'published' && x.categoryId === post.categoryId)
      .slice(0, 2);
    const postComments = comments.filter(
      (c) => c.postId === post.id && c.status === 'approved'
    );

    const handleShare = async () => {
      try {
        if (navigator.clipboard) await navigator.clipboard.writeText(window.location.href);
        pushToast(t.blog.linkCopiedToast);
      } catch {
        pushToast(t.blog.linkReadyToast);
      }
    };

    const handleCommentSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setCommentErr('');
      if (commentName.trim().length < 2 || commentBody.trim().length < 5) {
        setCommentErr(t.blog.commentValidationErr);
        return;
      }
      await submitBlogComment(post.id, commentName, commentBody);
      setCommentName('');
      setCommentBody('');
      setCommentSent(true);
    };

    return (
      <div className="bg-white">
        <SeoUpdater
          title={title}
          description={excerpt}
          jsonLd={{
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: title,
            description: excerpt,
            author: { '@type': 'Person', name: post.author },
            datePublished: post.publishedAt,
          }}
        />

        <section className="relative overflow-hidden bg-[#17152d] text-white py-12 md:py-16">
          <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
            <SafeImage
              src={post.coverImage || IMAGES.japan}
              alt=""
              loading="eager"
              className="w-full h-full object-cover opacity-35"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#17152d]/84 via-[#17152d]/76 to-[#17152d]" />
          </div>
          <div className="relative z-10 max-w-[960px] mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
            <Breadcrumbs
              items={[
                { label: t.nav.home, path: '/' },
                { label: t.nav.blog, path: '/bloq' },
                { label: title },
              ]}
              dark
            />
            {category && (
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#119ec0]">
                {getLocalized(category.name, locale)}
              </p>
            )}
            <h1 className="text-3xl sm:text-4xl font-bold leading-tight [text-wrap:balance]">
              {title}
            </h1>
            <div className="flex flex-wrap items-center justify-between gap-4 pt-2 text-xs text-white/75">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                  <User className="w-3.5 h-3.5 text-[#119ec0]" aria-hidden="true" />
                  {post.author} · {translateKnownLabel(post.authorRole, locale)}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{post.publishedAt}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-[#119ec0]" aria-hidden="true" />
                  {post.readingTimeMin} {t.common.minRead}
                </span>
              </div>
              <button
                type="button"
                onClick={handleShare}
                className="px-3.5 py-2 rounded-xl bg-[#1f1c3b] border border-white/15 text-white hover:border-[#119ec0] inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5 text-[#119ec0]" aria-hidden="true" />
                {t.common.share}
              </button>
            </div>
          </div>
        </section>

        <article className="max-w-[960px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
          <div className="rounded-2xl overflow-hidden aspect-[16/9] bg-[#17152d]">
            <SafeImage src={post.coverImage} alt={title} loading="eager" className="w-full h-full object-cover" />
          </div>

          <div className="space-y-4 text-[16px] leading-[28px] text-[#17152d]/85">
            {content.split('\n\n').map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-[#17152d]/10">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#8a88a0]">
              <Tag className="w-3.5 h-3.5 text-[#119ec0]" aria-hidden="true" />
              {post.tags.map((tag, i) => (
                <React.Fragment key={tag}>
                  {i > 0 && <span aria-hidden="true">·</span>}
                  <span className="font-medium text-[#17152d]">
                    {translateKnownLabel(tag, locale)}
                  </span>
                </React.Fragment>
              ))}
            </div>
            <button
              type="button"
              onClick={() => navigate('/bloq')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#119ec0] hover:text-[#0e85a3] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              {t.blog.allBlogPosts}
            </button>
          </div>

          {/* Moderated Comments */}
          <div className="pt-8 border-t border-[#17152d]/10 space-y-6">
            <h2 className="text-xl font-bold text-[#17152d] flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-[#119ec0]" aria-hidden="true" />
              {t.blog.commentsHeading} ({postComments.length})
            </h2>

            {postComments.length > 0 && (
              <div className="space-y-3">
                {postComments.map((c) => (
                  <div
                    key={c.id}
                    className="rounded-2xl bg-[#fcf8ff] border border-[#17152d]/8 p-5 space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#17152d]">{c.authorName}</span>
                      <span className="text-[#8a88a0] tabular-nums">
                        {c.createdAt.slice(0, 10)}
                      </span>
                    </div>
                    <p className="text-sm text-[#17152d]/85">{c.body}</p>
                  </div>
                ))}
              </div>
            )}

            <form
              onSubmit={handleCommentSubmit}
              className="card-elevated rounded-2xl p-6 space-y-4"
              noValidate
            >
              <h3 className="text-base font-bold text-[#17152d]">{t.blog.addCommentTitle}</h3>
              {commentSent && (
                <p className="text-xs font-semibold text-[#119ec0]">
                  {t.blog.commentSuccessMsg}
                </p>
              )}
              <div>
                <label htmlFor="cmt-name" className="block text-xs font-semibold text-[#17152d] mb-1.5">
                  {t.blog.yourNameLabel}
                </label>
                <input
                  id="cmt-name"
                  type="text"
                  value={commentName}
                  onChange={(e) => setCommentName(e.target.value)}
                  placeholder={t.blog.yourNamePlaceholder}
                  className="input-brand w-full px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="cmt-body" className="block text-xs font-semibold text-[#17152d] mb-1.5">
                  {t.blog.yourCommentLabel}
                </label>
                <textarea
                  id="cmt-body"
                  rows={3}
                  value={commentBody}
                  onChange={(e) => setCommentBody(e.target.value)}
                  placeholder={t.blog.yourCommentPlaceholder}
                  className="input-brand w-full px-3.5 py-2.5 text-sm resize-none"
                />
              </div>
              {commentErr && <p className="text-xs text-[#119ec0]">{commentErr}</p>}
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#119ec0] hover:bg-[#0e85a3] text-white text-sm font-semibold cursor-pointer"
              >
                {t.blog.sendCommentBtn}
              </button>
            </form>
          </div>
        </article>

        {/* Related Tours & Posts */}
        <section className="py-14 bg-[#fcf8ff] border-t border-[#17152d]/8">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            {relatedTours.length > 0 && (
              <div className="space-y-5">
                <h2 className="text-2xl font-bold text-[#17152d]">{t.blog.matchingToursTitle}</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {relatedTours.map((tour) => (
                    <TourCard key={tour.id} tour={tour} />
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-5">
              <h2 className="text-2xl font-bold text-[#17152d]">{t.blog.relatedPostsTitle}</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {relatedPosts.map((rp) => (
                  <article
                    key={rp.id}
                    className="card-elevated rounded-2xl overflow-hidden flex flex-col"
                  >
                    <div
                      className="aspect-[16/10] bg-[#17152d] cursor-pointer"
                      onClick={() => navigate(`/bloq/${rp.slug}`)}
                    >
                      <SafeImage
                        src={rp.coverImage}
                        alt={getLocalized(rp.title, locale)}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-5 flex flex-col flex-1">
                      <p className="text-xs text-[#8a88a0] mb-1.5">{rp.publishedAt}</p>
                      <h3 className="text-base font-bold text-[#17152d] mb-3 flex-1">
                        <button
                          type="button"
                          onClick={() => navigate(`/bloq/${rp.slug}`)}
                          className="text-left hover:text-[#119ec0] cursor-pointer"
                        >
                          {getLocalized(rp.title, locale)}
                        </button>
                      </h3>
                      <button
                        type="button"
                        onClick={() => navigate(`/bloq/${rp.slug}`)}
                        className="text-xs font-semibold text-[#119ec0] inline-flex items-center gap-1 cursor-pointer"
                      >
                        {t.common.readMore}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  // Listing View
  const allTags = Array.from(new Set(publishedPosts.flatMap((p) => p.tags)));
  const featuredPost = publishedPosts.find((p) => p.featured) || publishedPosts[0];

  const filteredPosts = publishedPosts.filter((post) => {
    if (selectedCategory !== 'all' && post.categoryId !== selectedCategory) return false;
    if (selectedTag && !post.tags.includes(selectedTag)) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const translatedTags = post.tags.map((tag) => translateKnownLabel(tag, locale)).join(' ');
      const hay = `${getLocalized(post.title, locale)} ${getLocalized(post.excerpt, locale)} ${post.tags.join(' ')} ${translatedTags}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const pageSize = 6;
  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / pageSize));
  const pagedPosts = filteredPosts.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div>
      <SeoUpdater title={t.blog.seoTitle} description={t.blog.seoDesc} />

      <section className="relative overflow-hidden bg-[#17152d] text-white py-14">
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <SafeImage
            src={IMAGES.japan}
            alt=""
            loading="eager"
            className="w-full h-full object-cover opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#17152d]/82 via-[#17152d]/72 to-[#17152d]" />
        </div>
        <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <Breadcrumbs items={[{ label: t.nav.home, path: '/' }, { label: t.nav.blog }]} dark />
          <h1 className="text-3xl sm:text-4xl font-bold">{t.blog.heroTitle}</h1>
          <p className="text-[15px] text-white/75 max-w-2xl">
            {t.blog.heroDesc}
          </p>
        </div>
      </section>

      <section className="py-12 md:py-16 bg-[#fcf8ff]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Featured Large Post */}
          {featuredPost && !searchQuery && selectedCategory === 'all' && !selectedTag && (
            <article className="card-elevated rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 group">
              <div
                className="lg:col-span-6 aspect-[16/10] lg:aspect-auto bg-[#17152d] cursor-pointer overflow-hidden"
                onClick={() => navigate(`/bloq/${featuredPost.slug}`)}
              >
                <SafeImage
                  src={featuredPost.coverImage}
                  alt={getLocalized(featuredPost.title, locale)}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="lg:col-span-6 p-7 md:p-9 flex flex-col justify-center space-y-4">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#119ec0]">
                  {t.blog.featuredArticleLabel} · {featuredPost.publishedAt}
                </p>
                <h2 className="text-2xl md:text-3xl font-bold text-[#17152d] leading-snug">
                  <button
                    type="button"
                    onClick={() => navigate(`/bloq/${featuredPost.slug}`)}
                    className="text-left hover:text-[#119ec0] transition-colors cursor-pointer"
                  >
                    {getLocalized(featuredPost.title, locale)}
                  </button>
                </h2>
                <p className="text-sm text-[#8a88a0] leading-relaxed">
                  {getLocalized(featuredPost.excerpt, locale)}
                </p>
                <div className="flex items-center justify-between pt-3 border-t border-[#17152d]/8">
                  <span className="text-xs font-semibold text-[#17152d]">
                    {featuredPost.author} · {featuredPost.readingTimeMin} {t.common.minRead}
                  </span>
                  <button
                    type="button"
                    onClick={() => navigate(`/bloq/${featuredPost.slug}`)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#119ec0] hover:text-[#0e85a3] cursor-pointer"
                  >
                    {t.common.readMore}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </article>
          )}

          {/* Filter & Grid + Sidebar */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 space-y-6">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('all');
                    setPage(1);
                  }}
                  className={`px-4 py-2 rounded-full text-xs font-semibold cursor-pointer ${
                    selectedCategory === 'all'
                      ? 'bg-[#119ec0] text-white'
                      : 'bg-white border border-[#17152d]/12 text-[#17152d]'
                  }`}
                >
                  {t.common.allOffers}
                </button>
                {categories
                  .filter((c) => !c.isDeleted && c.status === 'published')
                  .map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setSelectedCategory(cat.id);
                        setPage(1);
                      }}
                      className={`px-4 py-2 rounded-full text-xs font-semibold cursor-pointer ${
                        selectedCategory === cat.id
                          ? 'bg-[#119ec0] text-white'
                          : 'bg-white border border-[#17152d]/12 text-[#17152d]'
                      }`}
                    >
                      {getLocalized(cat.name, locale)}
                    </button>
                  ))}
              </div>

              {pagedPosts.length === 0 ? (
                <div className="card-elevated rounded-2xl p-10 text-center text-sm text-[#8a88a0]">
                  {t.blog.noArticlesFound}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {pagedPosts.map((post) => {
                    const postTitle = getLocalized(post.title, locale);
                    const cat = categories.find((c) => c.id === post.categoryId);
                    return (
                      <article
                        key={post.id}
                        className="card-elevated rounded-2xl overflow-hidden flex flex-col group"
                      >
                        <div
                          className="aspect-[16/10] bg-[#17152d] cursor-pointer overflow-hidden"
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
                            <span className="font-semibold text-[#119ec0]">
                              {cat ? getLocalized(cat.name, locale) : t.nav.blog}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{post.publishedAt}</span>
                          </div>
                          <h3 className="text-lg font-bold text-[#17152d] mb-2 line-clamp-2">
                            <button
                              type="button"
                              onClick={() => navigate(`/bloq/${post.slug}`)}
                              className="text-left hover:text-[#119ec0] cursor-pointer"
                            >
                              {postTitle}
                            </button>
                          </h3>
                          <p className="text-sm text-[#8a88a0] line-clamp-2 flex-1 mb-4">
                            {getLocalized(post.excerpt, locale)}
                          </p>
                          <div className="flex items-center justify-between pt-3 border-t border-[#17152d]/8 text-xs text-[#8a88a0]">
                            <span>{post.author}</span>
                            <span>
                              {post.readingTimeMin} {t.common.minRead}
                            </span>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}

              <Pagination currentPage={page} totalPages={totalPages} onChange={setPage} />
            </div>

            {/* Sidebar */}
            <aside className="lg:col-span-4 space-y-6">
              <div className="card-elevated rounded-2xl p-5 space-y-3">
                <h3 className="text-sm font-bold text-[#17152d]">{t.blog.searchArticlesTitle}</h3>
                <div className="relative">
                  <Search
                    className="w-4 h-4 text-[#119ec0] absolute left-3.5 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setPage(1);
                    }}
                    placeholder={t.blog.searchArticlesPlaceholder}
                    className="input-brand w-full pl-10 pr-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="card-elevated rounded-2xl p-5 space-y-4">
                <h3 className="text-sm font-bold text-[#17152d]">{t.blog.popularPostsTitle}</h3>
                <div className="space-y-3">
                  {publishedPosts.slice(0, 4).map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => navigate(`/bloq/${p.slug}`)}
                      className="w-full text-left flex items-center gap-3 group cursor-pointer"
                    >
                      <SafeImage
                        src={p.coverImage}
                        alt={getLocalized(p.title, locale)}
                        className="w-16 h-12 rounded-xl object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#17152d] line-clamp-2 group-hover:text-[#119ec0]">
                          {getLocalized(p.title, locale)}
                        </p>
                        <p className="text-[11px] text-[#8a88a0] mt-0.5">{p.publishedAt}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="card-elevated rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#17152d]">{t.blog.tagsTitle}</h3>
                  {selectedTag && (
                    <button
                      type="button"
                      onClick={() => setSelectedTag('')}
                      className="text-xs font-semibold text-[#119ec0] cursor-pointer"
                    >
                      {t.common.resetFilters}
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {allTags.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setSelectedTag(selectedTag === tag ? '' : tag)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                        selectedTag === tag
                          ? 'bg-[#119ec0] border-[#119ec0] text-white'
                          : 'bg-[#fcf8ff] border-[#17152d]/10 text-[#17152d] hover:border-[#119ec0]'
                      }`}
                    >
                      {translateKnownLabel(tag, locale)}
                    </button>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
};
