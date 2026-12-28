import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  Building2,
  Calendar,
  Car,
  Check,
  Clock,
  CreditCard,
  ExternalLink,
  Heart,
  MapPin,
  MessageCircle,
  Minus,
  Phone,
  Plane,
  Plus,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Star,
  Ticket,
  Users,
  X,
} from 'lucide-react';
import { useTarland } from '../context/TarlandContext';
import { translateKnownLabel } from '../data/seedTranslations';
import {
  calculateTotalPrice,
  formatAzn,
  getLocalized,
  tourInquirySchema,
} from '../utils/tarlandLogic';
import { getTourAvailableSpots } from '../utils/commerceLogic';
import {
  AccordionItem,
  Breadcrumbs,
  SeoUpdater,
  TourCard,
} from '../components/ui/DesignSystem';
import { BrandSelect } from '../components/ui/BrandSelect';
import { SafeImage } from '../components/ui/SafeImage';

export const TourDetailPage: React.FC<{ slug: string }> = ({ slug }) => {
  const {
    locale,
    t,
    tours,
    settings,
    navigate,
    openOrderModal,
    submitInquiry,
    savedTourIds,
    toggleSavedTour,
    pushToast,
    featureFlags,
    stripeStatus,
    addToCart,
    openCartDrawer,
    cartSummary,
    startStripeCheckout,
  } = useTarland();

  const tour = tours.find((item) => item.slug === slug && !item.isDeleted);

  const [selectedDate, setSelectedDate] = useState(tour?.departureDates[0] || '2026-06-12');
  const [guests, setGuests] = useState(2);
  const [addingCart, setAddingCart] = useState(false);
  const [directPayOpen, setDirectPayOpen] = useState(false);
  const [directPayName, setDirectPayName] = useState('');
  const [directPayEmail, setDirectPayEmail] = useState('');
  const [directPayPhone, setDirectPayPhone] = useState('');
  const [directPayNote, setDirectPayNote] = useState('');
  const [directPayError, setDirectPayError] = useState('');
  const [directPayLoading, setDirectPayLoading] = useState(false);
  const [lightboxImg, setLightboxImg] = useState<string | null>(null);
  const [showInquiryBox, setShowInquiryBox] = useState(false);
  const [inqName, setInqName] = useState('');
  const [inqPhone, setInqPhone] = useState('');
  const [inqNote, setInqNote] = useState('');
  const [inqError, setInqError] = useState('');
  const [inqSent, setInqSent] = useState(false);

  useEffect(() => {
    setSelectedDate(tour?.departureDates[0] || '2026-06-12');
    setGuests(2);
    setDirectPayOpen(false);
    setDirectPayError('');
  }, [tour?.id]);

  const relatedTours = useMemo(() => {
    if (!tour) return [];
    return tours
      .filter((x) => !x.isDeleted && x.status === 'published' && x.id !== tour.id)
      .slice(0, 3);
  }, [tours, tour]);

  if (!tour) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[#17152d]">{t.tourDetail.notFoundTitle}</h1>
        <button
          type="button"
          onClick={() => navigate('/turlar')}
          className="px-5 py-2.5 rounded-xl bg-[#119ec0] text-white text-sm font-semibold cursor-pointer"
        >
          {t.tourDetail.backToTours}
        </button>
      </div>
    );
  }

  const title = getLocalized(tour.title, locale);
  const destination = getLocalized(tour.destination, locale);
  const summary = getLocalized(tour.summary, locale);
  const description = getLocalized(tour.description, locale);
  const isSaved = savedTourIds.includes(tour.id);
  const maxSpots = getTourAvailableSpots(tour);
  const totalPrice = calculateTotalPrice(tour.price, guests);
  const gallery = tour.gallery.length > 0 ? tour.gallery : [tour.coverImage];

  const handleShare = async () => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(window.location.href);
      }
      pushToast(t.tourDetail.shareCopiedTitle, t.tourDetail.shareCopiedDesc);
    } catch {
      pushToast(t.tourDetail.shareReadyTitle, window.location.href);
    }
  };

  const handleDirectOrder = () => {
    openOrderModal({
      itemType: 'tour',
      itemId: tour.id,
      itemTitle: title,
      itemUrl: window.location.href,
      unitPrice: tour.price,
      defaultDate: selectedDate,
      defaultGuests: guests,
    });
  };

  const handleAddToCart = async (openDrawerAfter = true) => {
    if (!featureFlags.cartEnabled) return;
    setAddingCart(true);
    try {
      await addToCart({
        tourId: tour.id,
        travelDate: selectedDate,
        guests,
        quantity: 1,
      });
      if (openDrawerAfter) {
        openCartDrawer();
      }
    } catch (err) {
      pushToast('Xəta', (err as Error).message || 'Səbətə əlavə edilmədi.', 'dark');
    } finally {
      setAddingCart(false);
    }
  };

  const handleDirectCardCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setDirectPayError('');
    if (directPayName.trim().length < 2) {
      setDirectPayError('Ad və soyad daxil edin.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(directPayEmail.trim())) {
      setDirectPayError('Qəbz üçün düzgün e-poçt ünvanı daxil edin.');
      return;
    }
    if (directPayPhone.trim().length < 7) {
      setDirectPayError('Düzgün telefon nömrəsi daxil edin.');
      return;
    }
    setDirectPayLoading(true);
    try {
      const session = await startStripeCheckout({
        mode: 'direct',
        directItem: {
          tourId: tour.id,
          travelDate: selectedDate,
          guests,
          quantity: 1,
        },
        customerName: directPayName.trim(),
        customerEmail: directPayEmail.trim(),
        customerPhone: directPayPhone.trim(),
        note: directPayNote.trim(),
      });
      if (session.url) {
        window.location.assign(session.url);
      }
    } catch (err) {
      setDirectPayError((err as Error).message || 'Ödəniş sessiyası yaradılmadı.');
    } finally {
      setDirectPayLoading(false);
    }
  };

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setInqError('');
    const parsed = tourInquirySchema.safeParse({
      fullName: inqName,
      phone: inqPhone,
      tourSlug: tour.slug,
      travelDate: selectedDate,
      guests,
      message: inqNote,
      honeypot: '',
    });
    if (!parsed.success) {
      setInqError(parsed.error.issues[0]?.message || t.tourDetail.inquiryDefaultError);
      return;
    }
    await submitInquiry({
      formType: 'tour_inquiry',
      fullName: parsed.data.fullName,
      phone: parsed.data.phone,
      tourSlug: tour.slug,
      travelDate: parsed.data.travelDate,
      guests: parsed.data.guests,
      subject: `${t.tourDetail.inquirySubjectPrefix} ${title}`,
      message: parsed.data.message,
    });
    setInqSent(true);
    setInqName('');
    setInqPhone('');
    setInqNote('');
  };

  return (
    <div className="bg-white pb-20 lg:pb-0">
      <SeoUpdater
        title={title}
        description={summary}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'TouristTrip',
          name: title,
          description: summary,
          touristType: 'Leisure',
          offers: {
            '@type': 'Offer',
            price: tour.price,
            priceCurrency: 'AZN',
          },
        }}
      />

      {/* Top Header Strip */}
      <section className="bg-[#fcf8ff] border-b border-[#17152d]/8 pt-8 pb-8">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <Breadcrumbs
            items={[
              { label: t.nav.home, path: '/' },
              { label: t.nav.tours, path: '/turlar' },
              { label: title },
            ]}
          />

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-2.5 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                {tour.badge && (
                  <span className="px-3 py-1 rounded-xl bg-[#119ec0] text-white">
                    {getLocalized(tour.badge, locale)}
                  </span>
                )}
                {tour.visaSupport && (
                  <span className="px-3 py-1 rounded-xl bg-[#119ec0]/12 text-[#119ec0]">
                    {t.tourDetail.visaIncludedBadge}
                  </span>
                )}
                <span className="text-[#8a88a0] tabular-nums">
                  {t.common.codeLabel} {tour.code}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-[38px] lg:leading-[46px] font-bold text-[#17152d]">
                {title}
              </h1>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-[#8a88a0]">
                <span className="inline-flex items-center gap-1 font-semibold text-[#17152d] tabular-nums">
                  <Star className="w-4 h-4 fill-[#119ec0] text-[#119ec0]" aria-hidden="true" />
                  {tour.rating.toFixed(1)}
                  <span className="font-normal text-[#8a88a0]">
                    ({tour.reviewsCount} {t.common.reviews})
                  </span>
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1.5 text-[#17152d] font-medium">
                  <MapPin className="w-4 h-4 text-[#119ec0]" aria-hidden="true" />
                  {destination}
                </span>
                <span aria-hidden="true">·</span>
                <span>{t.tourDetail.guaranteedGroup}</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={handleShare}
                className="px-4 py-2.5 rounded-xl bg-white border border-[#17152d]/12 text-sm font-semibold text-[#17152d] hover:border-[#119ec0] hover:text-[#119ec0] inline-flex items-center gap-2 cursor-pointer"
              >
                <Share2 className="w-4 h-4" aria-hidden="true" />
                {t.common.share}
              </button>
              {featureFlags.wishlistEnabled && (
                <button
                  type="button"
                  data-testid="tour-detail-wishlist-btn"
                  onClick={() => toggleSavedTour(tour.id)}
                  className={`px-4 py-2.5 rounded-xl border text-sm font-semibold inline-flex items-center gap-2 cursor-pointer ${
                    isSaved
                      ? 'bg-[#119ec0] border-[#119ec0] text-white'
                      : 'bg-white border-[#17152d]/12 text-[#17152d] hover:border-[#119ec0] hover:text-[#119ec0]'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isSaved ? 'fill-white' : ''}`} aria-hidden="true" />
                  {isSaved ? t.common.saved : t.common.save}
                </button>
              )}
            </div>
          </div>

          {/* Photo Gallery Mosaic */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-2">
            <button
              type="button"
              onClick={() => setLightboxImg(gallery[0])}
              className="md:col-span-7 aspect-[16/10] md:aspect-auto md:h-[400px] rounded-2xl overflow-hidden bg-[#17152d] cursor-pointer group"
            >
              <SafeImage
                src={gallery[0]}
                alt={title}
                loading="eager"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </button>
            <div className="md:col-span-5 grid grid-cols-2 gap-3">
              {[1, 2, 3, 4].map((idx) => {
                const imgSrc = gallery[idx % gallery.length];
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setLightboxImg(imgSrc)}
                    className="relative h-[140px] md:h-[194px] rounded-2xl overflow-hidden bg-[#17152d] cursor-pointer group"
                  >
                    <SafeImage
                      src={imgSrc}
                      alt={`${title} ${t.tourDetail.photoAlt} ${idx + 1}`}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    {idx === 4 && (
                      <span className="absolute inset-0 bg-[#17152d]/60 flex items-center justify-center text-white text-sm font-bold">
                        +{Math.max(8, gallery.length * 3)} {t.tourDetail.morePhotosSuffix}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Main Content + Sticky Right Booking Panel */}
      <section className="py-10 md:py-14">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left 8 Columns */}
          <div className="lg:col-span-8 space-y-10">
            {/* Key Facts Row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              {[
                {
                  icon: Clock,
                  label: t.tourDetail.durationFact,
                  val: `${tour.durationDays} ${t.common.days} / ${tour.durationNights} ${t.common.nights}`,
                },
                {
                  icon: Users,
                  label: t.tourDetail.groupSizeFact,
                  val: `${t.tourDetail.maxGuestsPrefix} ${tour.groupSizeMax} ${t.common.perPerson}`,
                },
                {
                  icon: Plane,
                  label: t.tourDetail.transportFact,
                  val: getLocalized(tour.flightInfo, locale),
                },
                {
                  icon: Building2,
                  label: t.tourDetail.accommodationFact,
                  val: `${tour.hotelStars}★ ${t.tourDetail.centralHotelSuffix}`,
                },
              ].map((fact) => {
                const Icon = fact.icon;
                return (
                  <div
                    key={fact.label}
                    className="rounded-2xl bg-[#fcf8ff] border border-[#17152d]/8 p-4 space-y-1.5"
                  >
                    <Icon className="w-5 h-5 text-[#119ec0]" aria-hidden="true" />
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8a88a0]">
                      {fact.label}
                    </p>
                    <p className="text-sm font-bold text-[#17152d] leading-snug">{fact.val}</p>
                  </div>
                );
              })}
            </div>

            {/* Overview + 3 Feature Cards */}
            <div className="space-y-5">
              <h2 className="text-2xl font-bold text-[#17152d]">{t.tourDetail.overviewTitle}</h2>
              <p className="text-[15px] text-[#17152d]/80 leading-relaxed">{description}</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                {t.tourDetail.overviewFeatures.map((feat, idx) => {
                  const Icon = [ShieldCheck, Car, Ticket][idx] ?? ShieldCheck;
                  return (
                    <div key={feat.title} className="card-elevated rounded-2xl p-5 space-y-2">
                      <span className="w-10 h-10 rounded-xl bg-[#119ec0]/12 text-[#119ec0] flex items-center justify-center">
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </span>
                      <h3 className="text-sm font-bold text-[#17152d]">{feat.title}</h3>
                      <p className="text-xs text-[#8a88a0] leading-relaxed">{feat.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Day-by-Day Itinerary */}
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-[#17152d]">
                {t.tourDetail.itineraryTitle}
              </h2>
              <div className="space-y-3">
                {tour.itinerary.map((day, index) => (
                  <AccordionItem
                    key={day.day}
                    badge={`${t.tourDetail.dayPrefix} ${day.day}`}
                    title={getLocalized(day.title, locale)}
                    defaultOpen={index === 0}
                  >
                    <p className="mb-3">{getLocalized(day.description, locale)}</p>
                    <div className="flex flex-wrap gap-3 text-xs text-[#8a88a0]">
                      {day.meals && (
                        <span>
                          <strong className="text-[#17152d]">{t.tourDetail.mealsLabel}</strong>{' '}
                          {translateKnownLabel(day.meals, locale)}
                        </span>
                      )}
                      {day.hotel && (
                        <span>
                          <strong className="text-[#17152d]">{t.tourDetail.hotelLabel}</strong>{' '}
                          {day.hotel}
                        </span>
                      )}
                    </div>
                  </AccordionItem>
                ))}
              </div>
            </div>

            {/* Includes & Excludes */}
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-[#17152d]">
                {t.tourDetail.includesExcludesTitle}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="rounded-2xl bg-[#119ec0]/8 border border-[#119ec0]/20 p-6 space-y-3">
                  <h3 className="text-base font-bold text-[#17152d]">
                    {t.tourDetail.includedTitle}
                  </h3>
                  <ul className="space-y-2.5 text-sm text-[#17152d]">
                    {tour.includes.map((inc, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-[#119ec0] shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{getLocalized(inc, locale)}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl bg-[#17152d]/[0.04] border border-[#17152d]/12 p-6 space-y-3">
                  <h3 className="text-base font-bold text-[#17152d]">
                    {t.tourDetail.excludedTitle}
                  </h3>
                  <ul className="space-y-2.5 text-sm text-[#17152d]/80">
                    {tour.excludes.map((exc, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <X className="w-4 h-4 text-[#8a88a0] shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{getLocalized(exc, locale)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Route Map Card */}
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-[#17152d]">{t.tourDetail.routeMapTitle}</h2>
              <div className="rounded-2xl bg-[#17152d] text-white p-6 md:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 border border-white/10">
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#119ec0]">
                    {t.tourDetail.mainStopsKicker}
                  </p>
                  <h3 className="text-xl font-bold">
                    {translateKnownLabel(tour.coordinates.label, locale)}
                  </h3>
                  <p className="text-xs text-white/70 tabular-nums">
                    {t.tourDetail.coordinatesLabel} {tour.coordinates.lat.toFixed(4)}° N,{' '}
                    {tour.coordinates.lng.toFixed(4)}° E
                  </p>
                </div>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${tour.coordinates.lat},${tour.coordinates.lng}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-5 py-3 rounded-xl bg-[#119ec0] hover:bg-[#0e85a3] text-white text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                >
                  {t.common.openInMap}
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          {/* Right 4 Columns: Sticky Booking Panel */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-5">
            <div className="card-elevated rounded-2xl p-6 space-y-5">
              <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#17152d]/8">
                <div>
                  {tour.originalPrice && tour.originalPrice > tour.price && (
                    <span className="text-xs text-[#8a88a0] line-through tabular-nums">
                      {formatAzn(tour.originalPrice)}
                    </span>
                  )}
                  <p className="text-2xl font-extrabold text-[#17152d] tabular-nums">
                    {formatAzn(tour.price, t.common.perPerson)}
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-xl bg-[#119ec0]/12 text-[#119ec0] text-[11px] font-bold">
                  {t.tourDetail.earlyBookingBadge}
                </span>
              </div>

              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="booking-date"
                    className="block text-xs font-semibold text-[#17152d] mb-1.5"
                  >
                    {t.tourDetail.travelDateLabel}
                  </label>
                  <BrandSelect
                    id="booking-date"
                    variant="field"
                    tabular
                    icon={<Calendar className="w-4 h-4" aria-hidden="true" />}
                    value={selectedDate}
                    onChange={setSelectedDate}
                    options={tour.departureDates.map((d) => ({ value: d, label: d }))}
                  />
                </div>

                <div>
                  <span className="block text-xs font-semibold text-[#17152d] mb-1.5">
                    {t.tourDetail.guestsLabel}
                  </span>
                  <div className="input-brand px-3 py-2 flex items-center justify-between">
                    <button
                      type="button"
                      aria-label={t.tourDetail.decreaseGuestsAria}
                      onClick={() => setGuests((g) => Math.max(1, g - 1))}
                      className="w-9 h-9 rounded-xl bg-[#fcf8ff] hover:bg-[#119ec0]/15 text-[#17152d] flex items-center justify-center cursor-pointer"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span
                      data-testid="booking-guest-count"
                      className="text-sm font-bold text-[#17152d] tabular-nums"
                    >
                      {guests} {t.common.perPerson}
                    </span>
                    <button
                      type="button"
                      aria-label={t.tourDetail.increaseGuestsAria}
                      onClick={() => setGuests((g) => Math.min(20, g + 1))}
                      className="w-9 h-9 rounded-xl bg-[#fcf8ff] hover:bg-[#119ec0]/15 text-[#17152d] flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="rounded-xl bg-[#fcf8ff] border border-[#17152d]/8 px-4 py-3 flex items-center justify-between">
                  <span className="text-xs font-medium text-[#8a88a0]">
                    {t.tourDetail.totalAmountLabel}
                  </span>
                  <span
                    data-testid="booking-total-price"
                    className="text-xl font-extrabold text-[#119ec0] tabular-nums"
                  >
                    {formatAzn(totalPrice)}
                  </span>
                </div>
              </div>

              {(featureFlags.cartEnabled || featureFlags.cardPaymentEnabled) && (
                <div className="flex items-center justify-between text-xs px-3 py-2 rounded-xl bg-[#fcf8ff] border border-[#17152d]/8">
                  <span className="text-[#8a88a0]">{t.commerce.spotsLeftLabel}</span>
                  <span className="font-bold text-[#17152d] tabular-nums">
                    {maxSpots > 0 ? `${maxSpots} ${t.common.perPerson}` : t.commerce.soldOutLabel}
                  </span>
                </div>
              )}

              <div className="space-y-2.5">
                {featureFlags.cartEnabled && (
                  <button
                    type="button"
                    disabled={addingCart || maxSpots <= 0}
                    data-testid="tour-detail-add-cart-btn"
                    onClick={() => handleAddToCart(true)}
                    className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#119ec0] hover:bg-[#0e85a3] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cyan-glow transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                    {maxSpots <= 0
                      ? t.commerce.soldOutLabel
                      : addingCart
                        ? t.common.loading
                        : t.commerce.cartAddBtn}
                  </button>
                )}

                {featureFlags.cardPaymentEnabled && stripeStatus.configured && !featureFlags.cartEnabled && (
                  <button
                    type="button"
                    disabled={maxSpots <= 0}
                    data-testid="tour-detail-direct-pay-btn"
                    onClick={() => {
                      setDirectPayError('');
                      setDirectPayOpen(true);
                    }}
                    className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#119ec0] hover:bg-[#0e85a3] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cyan-glow transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <CreditCard className="w-4 h-4" aria-hidden="true" />
                    {maxSpots <= 0 ? t.commerce.soldOutLabel : t.commerce.payByCardBtn}
                  </button>
                )}

                {(!featureFlags.cartEnabled || !featureFlags.cardPaymentEnabled || !stripeStatus.configured) && (
                  <button
                    type="button"
                    data-testid="tour-detail-whatsapp-btn"
                    onClick={handleDirectOrder}
                    className={`w-full min-h-[48px] px-5 py-3 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                      featureFlags.cartEnabled
                        ? 'bg-[#fcf8ff] border border-[#17152d]/15 text-[#17152d] hover:border-[#119ec0] hover:text-[#119ec0]'
                        : 'bg-[#119ec0] hover:bg-[#0e85a3] text-white cyan-glow'
                    }`}
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    {featureFlags.cartEnabled || featureFlags.cardPaymentEnabled
                      ? t.commerce.whatsappFallbackBtn
                      : t.tourDetail.whatsappInstantBtn}
                  </button>
                )}

                {featureFlags.cartEnabled && cartSummary.itemCount > 0 && (
                  <button
                    type="button"
                    onClick={openCartDrawer}
                    className="w-full py-2 text-xs font-semibold text-[#119ec0] hover:underline cursor-pointer"
                  >
                    {t.commerce.cartNav} ({cartSummary.itemCount}) →
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setShowInquiryBox((v) => !v);
                    setInqSent(false);
                  }}
                  className="w-full min-h-[46px] px-5 py-3 rounded-xl bg-[#17152d] hover:bg-[#1f1c3b] text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  {t.tourDetail.reservationInquiryBtn}
                </button>
              </div>

              {showInquiryBox && (
                <form
                  onSubmit={handleInquirySubmit}
                  className="pt-4 border-t border-[#17152d]/10 space-y-3"
                  noValidate
                >
                  {inqSent ? (
                    <p className="text-xs font-semibold text-[#119ec0]">
                      {t.tourDetail.inquirySuccessMsg}
                    </p>
                  ) : (
                    <>
                      <input
                        type="text"
                        value={inqName}
                        onChange={(e) => setInqName(e.target.value)}
                        placeholder={t.tourDetail.fullNamePlaceholder}
                        className="input-brand w-full px-3.5 py-2 text-sm"
                      />
                      <input
                        type="tel"
                        value={inqPhone}
                        onChange={(e) => setInqPhone(e.target.value)}
                        placeholder={t.tourDetail.phonePlaceholder}
                        className="input-brand w-full px-3.5 py-2 text-sm tabular-nums"
                      />
                      <textarea
                        rows={2}
                        value={inqNote}
                        onChange={(e) => setInqNote(e.target.value)}
                        placeholder={t.tourDetail.notePlaceholder}
                        className="input-brand w-full px-3.5 py-2 text-sm resize-none"
                      />
                      {inqError && <p className="text-xs text-[#119ec0]">{inqError}</p>}
                      <button
                        type="submit"
                        className="w-full py-2.5 rounded-xl bg-[#119ec0] text-white text-xs font-semibold cursor-pointer"
                      >
                        {t.tourDetail.confirmInquiryBtn}
                      </button>
                    </>
                  )}
                </form>
              )}

              {/* Tour Manager Card */}
              <div className="pt-4 border-t border-[#17152d]/8 flex items-center gap-3">
                <span className="w-11 h-11 rounded-full bg-[#17152d] text-white text-sm font-bold flex items-center justify-center shrink-0">
                  NƏ
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#17152d]">Nərmin Əliyeva</p>
                  <p className="text-xs text-[#8a88a0]">{t.tourDetail.consultantRole}</p>
                  <a
                    href={`tel:${settings.mobilePhone.replace(/\s/g, '')}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#119ec0] tabular-nums mt-0.5"
                  >
                    <Phone className="w-3 h-3" aria-hidden="true" />
                    {settings.mobilePhone}
                  </a>
                </div>
              </div>

              <div className="rounded-xl bg-[#119ec0]/8 px-3.5 py-2.5 flex items-center gap-2 text-xs text-[#17152d]">
                <ShieldCheck className="w-4 h-4 text-[#119ec0] shrink-0" aria-hidden="true" />
                <span>{t.tourDetail.refundGuarantee}</span>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* Related Tours */}
      <section className="py-14 bg-[#fcf8ff] border-t border-[#17152d]/8">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <h2 className="text-2xl font-bold text-[#17152d]">{t.tourDetail.relatedToursTitle}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {relatedTours.map((item) => (
              <TourCard key={item.id} tour={item} />
            ))}
          </div>
        </div>
      </section>

      {/* Mobile Sticky Booking Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-30 lg:hidden bg-white border-t border-[#17152d]/12 px-4 py-3 flex items-center justify-between gap-3 overlay-shadow">
        <div className="min-w-0">
          <p className="text-[11px] text-[#8a88a0] truncate">
            {t.tourDetail.mobileTotalLabel} ({guests} {t.common.perPerson})
          </p>
          <p className="text-base sm:text-lg font-extrabold text-[#17152d] tabular-nums">
            {formatAzn(totalPrice)}
          </p>
        </div>
        {featureFlags.cartEnabled ? (
          <button
            type="button"
            disabled={addingCart || maxSpots <= 0}
            onClick={() => handleAddToCart(true)}
            className="px-4 sm:px-5 py-2.5 sm:py-3 rounded-xl bg-[#119ec0] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 sm:gap-2 leading-tight text-center sm:whitespace-nowrap shrink-0 max-w-[58%] cursor-pointer disabled:opacity-50"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{maxSpots <= 0 ? t.commerce.soldOutLabel : t.commerce.cartAddBtn}</span>
          </button>
        ) : featureFlags.cardPaymentEnabled && stripeStatus.configured ? (
          <button
            type="button"
            disabled={maxSpots <= 0}
            onClick={() => {
              setDirectPayError('');
              setDirectPayOpen(true);
            }}
            className="px-4 sm:px-5 py-2.5 sm:py-3 rounded-xl bg-[#119ec0] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 sm:gap-2 leading-tight text-center sm:whitespace-nowrap shrink-0 max-w-[58%] cursor-pointer disabled:opacity-50"
          >
            <CreditCard className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.commerce.payByCardBtn}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={handleDirectOrder}
            className="px-4 sm:px-5 py-2.5 sm:py-3 rounded-xl bg-[#119ec0] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 sm:gap-2 leading-tight text-center sm:whitespace-nowrap shrink-0 max-w-[58%] cursor-pointer"
          >
            <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.tourDetail.whatsappShortBtn}</span>
          </button>
        )}
      </div>

      {/* Direct Card Checkout Modal (when Cart is OFF & Stripe Card Checkout is ON) */}
      {directPayOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="direct-pay-title"
        >
          <div
            className="fixed inset-0 bg-[#17152d]/70 backdrop-blur-sm"
            onClick={() => setDirectPayOpen(false)}
            aria-hidden="true"
          />
          <form
            onSubmit={handleDirectCardCheckoutSubmit}
            noValidate
            className="relative z-10 w-full max-w-md mx-auto bg-white rounded-2xl overlay-shadow overflow-hidden"
          >
            <div className="bg-[#17152d] text-white px-5 py-4 flex items-center justify-between gap-3">
              <div>
                <h2 id="direct-pay-title" className="text-base font-bold">
                  {t.commerce.payByCardBtn}
                </h2>
                <p className="text-xs text-white/70 truncate">
                  {title} · {guests} {t.common.perPerson} · {formatAzn(totalPrice)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDirectPayOpen(false)}
                aria-label={t.common.close}
                className="w-9 h-9 rounded-xl bg-[#1f1c3b] text-white/80 hover:text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3">
              <input
                type="text"
                required
                value={directPayName}
                onChange={(e) => setDirectPayName(e.target.value)}
                placeholder={t.commerce.checkoutNameLabel}
                className="input-brand w-full px-3.5 py-2.5 text-sm"
              />
              <input
                type="email"
                required
                value={directPayEmail}
                onChange={(e) => setDirectPayEmail(e.target.value)}
                placeholder={t.commerce.checkoutEmailLabel}
                className="input-brand w-full px-3.5 py-2.5 text-sm"
              />
              <input
                type="tel"
                required
                value={directPayPhone}
                onChange={(e) => setDirectPayPhone(e.target.value)}
                placeholder={t.commerce.checkoutPhoneLabel}
                className="input-brand w-full px-3.5 py-2.5 text-sm tabular-nums"
              />
              <textarea
                rows={2}
                value={directPayNote}
                onChange={(e) => setDirectPayNote(e.target.value)}
                placeholder={t.commerce.checkoutNoteLabel}
                className="input-brand w-full px-3.5 py-2.5 text-sm resize-none"
              />
              {directPayError && (
                <p className="text-xs font-semibold text-[#17152d] bg-[#119ec0]/10 border border-[#119ec0]/30 rounded-xl px-3 py-2">
                  {directPayError}
                </p>
              )}
              <button
                type="submit"
                disabled={directPayLoading}
                className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#119ec0] hover:bg-[#0e85a3] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cyan-glow transition-colors cursor-pointer disabled:opacity-60"
              >
                <CreditCard className="w-4 h-4" aria-hidden="true" />
                {directPayLoading ? t.commerce.processingPayBtn : t.commerce.payByCardBtn}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Lightbox Modal */}
      {lightboxImg && (
        <div
          className="fixed inset-0 z-50 bg-[#17152d]/90 flex items-center justify-center p-4"
          onClick={() => setLightboxImg(null)}
        >
          <button
            type="button"
            aria-label={t.tourDetail.closeGalleryAria}
            onClick={() => setLightboxImg(null)}
            className="absolute top-5 right-5 w-11 h-11 rounded-xl bg-white/15 text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <SafeImage
            src={lightboxImg}
            alt={title}
            className="max-h-[85vh] max-w-full rounded-2xl object-contain"
          />
        </div>
      )}
    </div>
  );
};
