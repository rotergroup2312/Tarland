import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Building2,
  Car,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Heart,
  MapPin,
  MessageCircle,
  Plane,
  ShieldCheck,
  ShoppingBag,
  Star,
  UserCheck,
  Utensils,
  X,
} from 'lucide-react';
import type { Locale, Tour, TourPackage } from '../../types/tarland';
import { useTarland, useTarlandOptional } from '../../context/TarlandContext';
import { UI_TRANSLATIONS } from '../../i18n/translations';
import { formatAzn, getLocalized } from '../../utils/tarlandLogic';
import { translateKnownLabel } from '../../data/seedTranslations';
import { SafeImage } from './SafeImage';

export const SectionHeader: React.FC<{
  kicker?: string;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  dark?: boolean;
  align?: 'left' | 'center';
}> = ({ kicker, title, subtitle, action, dark = false, align = 'left' }) => {
  return (
    <div
      className={`flex flex-col gap-4 ${
        align === 'center'
          ? 'items-center text-center max-w-2xl mx-auto'
          : 'md:flex-row md:items-end md:justify-between'
      }`}
    >
      <div className={align === 'center' ? 'space-y-2.5' : 'space-y-2 max-w-2xl'}>
        {kicker && (
          <p className="text-[12px] font-semibold tracking-[0.12em] uppercase text-[#119ec0]">
            {kicker}
          </p>
        )}
        <h2
          className={`text-2xl md:text-[32px] md:leading-[40px] font-bold tracking-tight [text-wrap:balance] ${
            dark ? 'text-white' : 'text-[#17152d]'
          }`}
        >
          {title}
        </h2>
        {subtitle && (
          <p className={`text-[15px] leading-relaxed ${dark ? 'text-white/75' : 'text-[#8a88a0]'}`}>
            {subtitle}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
};

export interface Crumb {
  label: string;
  path?: string;
}

export const Breadcrumbs: React.FC<{ items: Crumb[]; dark?: boolean }> = ({
  items,
  dark = false,
}) => {
  const { navigate } = useTarland();
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs font-medium">
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <React.Fragment key={`${item.label}-${idx}`}>
            {idx > 0 && (
              <ChevronRight
                className={`w-3.5 h-3.5 ${dark ? 'text-white/40' : 'text-[#8a88a0]'}`}
                aria-hidden="true"
              />
            )}
            {item.path && !isLast ? (
              <button
                type="button"
                onClick={() => navigate(item.path!)}
                className={`transition-colors cursor-pointer ${
                  dark ? 'text-white/70 hover:text-[#119ec0]' : 'text-[#8a88a0] hover:text-[#119ec0]'
                }`}
              >
                {item.label}
              </button>
            ) : (
              <span className={dark ? 'text-white' : 'text-[#17152d]'}>{item.label}</span>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};

export const TourCard: React.FC<{ tour: Tour }> = ({ tour }) => {
  const {
    locale,
    t,
    categories,
    navigate,
    openOrderModal,
    featureFlags,
    savedTourIds,
    toggleSavedTour,
    addToCart,
    pushToast,
  } = useTarland();
  const category = categories.find((c) => c.id === tour.categoryId);
  const title = getLocalized(tour.title, locale);
  const destination = getLocalized(tour.destination, locale);
  const badgeText = tour.badge ? getLocalized(tour.badge, locale) : '';
  const flightText = getLocalized(tour.flightInfo, locale);
  const isWishlisted = savedTourIds.includes(tour.id);
  const hasCapacity = typeof tour.availableSpots === 'number' ? tour.availableSpots > 0 : true;

  const handleQuickAddCart = async () => {
    try {
      await addToCart({
        tourId: tour.id,
        travelDate: tour.departureDates[0] || '2026-06-15',
        guests: 1,
        quantity: 1,
      });
    } catch (err) {
      pushToast('Xəta', (err as Error).message, 'dark');
    }
  };

  return (
    <article className="card-elevated rounded-2xl overflow-hidden flex flex-col group transition-transform duration-200 hover:-translate-y-1 min-w-0">
      <div
        className="relative aspect-[4/3] overflow-hidden cursor-pointer bg-[#17152d]"
        onClick={() => navigate(`/turlar/${tour.slug}`)}
      >
        <SafeImage
          src={tour.coverImage}
          alt={title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="photo-scrim absolute inset-0" />

        {badgeText && (
          <div className="absolute top-3.5 left-3.5 max-w-[calc(100%-5rem)] px-3 py-1.5 rounded-xl bg-[#119ec0] text-white text-[11px] font-semibold tracking-wide shadow-sm truncate">
            {badgeText}
          </div>
        )}

        {featureFlags.wishlistEnabled && (
          <button
            type="button"
            data-testid={`tour-wishlist-btn-${tour.id}`}
            aria-label={isWishlisted ? t.commerce.wishlistRemoveAria : t.commerce.wishlistAddAria}
            aria-pressed={isWishlisted}
            onClick={(e) => {
              e.stopPropagation();
              toggleSavedTour(tour.id);
            }}
            className={`absolute top-3.5 right-3.5 w-9 h-9 rounded-xl flex items-center justify-center backdrop-blur-sm border transition-colors cursor-pointer ${
              isWishlisted
                ? 'bg-[#119ec0] border-[#119ec0] text-white'
                : 'bg-[#17152d]/70 border-white/20 text-white hover:bg-[#119ec0] hover:border-[#119ec0]'
            }`}
          >
            <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-white' : ''}`} aria-hidden="true" />
          </button>
        )}

        <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2 text-white text-xs">
          <span className="inline-flex items-center gap-1.5 font-medium truncate">
            <MapPin className="w-3.5 h-3.5 text-[#119ec0] shrink-0" aria-hidden="true" />
            <span className="truncate">{destination}</span>
          </span>
          <span className="inline-flex items-center gap-1 font-semibold tabular-nums shrink-0 bg-[#17152d]/80 backdrop-blur-sm px-2.5 py-1 rounded-full border border-white/15">
            <Star className="w-3.5 h-3.5 fill-[#119ec0] text-[#119ec0]" aria-hidden="true" />
            {tour.rating.toFixed(1)}
            <span className="text-white/70 font-normal">({tour.reviewsCount})</span>
          </span>
        </div>
      </div>

      <div className="p-5 flex flex-col flex-1 min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#119ec0] mb-1.5">
          {category ? getLocalized(category.name, locale) : destination}
        </p>

        <h3 className="text-[18px] leading-[25px] font-bold text-[#17152d] mb-3 line-clamp-2 group-hover:text-[#119ec0] transition-colors">
          <button
            type="button"
            onClick={() => navigate(`/turlar/${tour.slug}`)}
            className="text-left cursor-pointer"
          >
            {title}
          </button>
        </h3>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13px] text-[#8a88a0] mb-4">
          <span className="inline-flex items-center gap-1 tabular-nums">
            <Clock className="w-3.5 h-3.5 text-[#119ec0]" aria-hidden="true" />
            {tour.durationDays} {t.common.days} / {tour.durationNights} {t.common.nights}
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1">
            <Building2 className="w-3.5 h-3.5 text-[#119ec0]" aria-hidden="true" />
            {tour.hotelStars}★ {t.common.hotel}
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1 truncate max-w-full">
            <Plane className="w-3.5 h-3.5 text-[#119ec0] shrink-0" aria-hidden="true" />
            <span className="truncate">{flightText}</span>
          </span>
        </div>

        <div className="mt-auto pt-4 border-t border-[#17152d]/8">
          <div className="flex items-baseline justify-between gap-2 mb-4">
            <div className="min-w-0">
              {tour.originalPrice && tour.originalPrice > tour.price && (
                <span className="block text-xs text-[#8a88a0] line-through tabular-nums">
                  {formatAzn(tour.originalPrice)}
                </span>
              )}
              <span className="text-[19px] font-bold text-[#17152d] tabular-nums">
                {formatAzn(tour.price, t.common.perPerson)}
              </span>
            </div>
            <span className="text-[11px] font-medium text-[#8a88a0] tabular-nums shrink-0">
              {tour.code}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => navigate(`/turlar/${tour.slug}`)}
              className="flex-1 min-w-[108px] px-3 py-2.5 rounded-xl text-[13px] font-semibold text-[#119ec0] bg-[#119ec0]/8 hover:bg-[#119ec0]/15 transition-colors inline-flex items-center justify-center text-center leading-tight sm:whitespace-nowrap cursor-pointer"
            >
              {t.common.viewDetails}
            </button>
            {featureFlags.cartEnabled && featureFlags.cardPaymentEnabled ? (
              <button
                type="button"
                disabled={!hasCapacity}
                data-testid={`tour-add-cart-${tour.id}`}
                onClick={handleQuickAddCart}
                className="flex-1 min-w-[136px] px-3 py-2.5 rounded-xl text-[13px] font-semibold text-white bg-[#119ec0] hover:bg-[#0e85a3] transition-colors inline-flex items-center justify-center text-center gap-1.5 leading-tight sm:whitespace-nowrap cursor-pointer disabled:opacity-50"
              >
                <ShoppingBag className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{hasCapacity ? t.commerce.cartAddBtn : t.commerce.soldOutLabel}</span>
              </button>
            ) : (
              <div className="flex flex-1 min-w-[144px] items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    openOrderModal({
                      itemType: 'tour',
                      itemId: tour.id,
                      itemTitle: title,
                      itemUrl: `${window.location.origin}/turlar/${tour.slug}`,
                      unitPrice: tour.price,
                      defaultDate: tour.departureDates[0] || '',
                      defaultGuests: 2,
                    })
                  }
                  className="flex-1 min-w-0 px-3 py-2.5 rounded-xl text-[13px] font-semibold text-white bg-[#119ec0] hover:bg-[#0e85a3] transition-colors inline-flex items-center justify-center text-center gap-1.5 leading-tight sm:whitespace-nowrap cursor-pointer"
                >
                  <MessageCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{t.common.orderNow}</span>
                </button>
                {featureFlags.cartEnabled && (
                  <button
                    type="button"
                    disabled={!hasCapacity}
                    aria-label={t.commerce.cartAddBtn}
                    title={t.commerce.cartAddBtn}
                    data-testid={`tour-add-cart-${tour.id}`}
                    onClick={handleQuickAddCart}
                    className="w-10 h-10 rounded-xl border border-[#17152d]/15 text-[#17152d] hover:border-[#119ec0] hover:text-[#119ec0] flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-40"
                  >
                    <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};

export const PackageCard: React.FC<{ pkg: TourPackage }> = ({ pkg }) => {
  const { locale, t, openOrderModal, navigate } = useTarland();
  const title = getLocalized(pkg.title, locale);
  const destination = getLocalized(pkg.destination, locale);
  const summary = getLocalized(pkg.summary, locale);
  const badge = pkg.badge ? getLocalized(pkg.badge, locale) : '';

  return (
    <article className="card-elevated rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 group min-w-0">
      <div className="lg:col-span-5 relative min-h-[240px] bg-[#17152d] overflow-hidden">
        <SafeImage
          src={pkg.coverImage}
          alt={title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="photo-scrim absolute inset-0" />
        {badge && (
          <div className="absolute top-4 left-4 max-w-[calc(100%-2rem)] px-3 py-1.5 rounded-xl bg-[#119ec0] text-white text-xs font-semibold truncate">
            {badge}
          </div>
        )}
        <div className="absolute bottom-4 left-4 right-4 text-white">
          <p className="text-xs text-white/80 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#119ec0] shrink-0" aria-hidden="true" />
            <span className="truncate">{destination}</span>
          </p>
          <p className="text-sm font-semibold mt-1">{pkg.hotelName}</p>
        </div>
      </div>

      <div className="lg:col-span-7 p-5 sm:p-6 flex flex-col min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span className="text-xs font-semibold uppercase tracking-[0.1em] text-[#119ec0]">
            {pkg.durationDays} {t.common.days} / {pkg.durationNights} {t.common.nights} · {pkg.hotelStars}★
          </span>
          <span className="text-xs text-[#8a88a0] tabular-nums">{pkg.code}</span>
        </div>

        <h3 className="text-xl font-bold text-[#17152d] mb-2.5">{title}</h3>
        <p className="text-sm text-[#8a88a0] leading-relaxed mb-5">{summary}</p>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mb-6 text-xs text-[#17152d]">
          {pkg.perks.flight && (
            <div className="flex items-center gap-2 min-w-0 bg-[#fcf8ff] border border-[#17152d]/8 rounded-xl px-3 py-2">
              <Plane className="w-4 h-4 text-[#119ec0] shrink-0" aria-hidden="true" />
              <span className="truncate">{t.common.flight}</span>
            </div>
          )}
          {pkg.perks.hotel && (
            <div className="flex items-center gap-2 min-w-0 bg-[#fcf8ff] border border-[#17152d]/8 rounded-xl px-3 py-2">
              <Building2 className="w-4 h-4 text-[#119ec0] shrink-0" aria-hidden="true" />
              <span className="truncate">{pkg.hotelStars}★ {t.common.hotel}</span>
            </div>
          )}
          {pkg.perks.transfer && (
            <div className="flex items-center gap-2 min-w-0 bg-[#fcf8ff] border border-[#17152d]/8 rounded-xl px-3 py-2">
              <Car className="w-4 h-4 text-[#119ec0] shrink-0" aria-hidden="true" />
              <span className="truncate">{t.common.vipTransfer}</span>
            </div>
          )}
          <div className="flex items-center gap-2 min-w-0 bg-[#fcf8ff] border border-[#17152d]/8 rounded-xl px-3 py-2">
            <Utensils className="w-4 h-4 text-[#119ec0] shrink-0" aria-hidden="true" />
            <span className="truncate">{translateKnownLabel(pkg.perks.meals, locale)}</span>
          </div>
          {pkg.perks.guide && (
            <div className="flex items-center gap-2 min-w-0 bg-[#fcf8ff] border border-[#17152d]/8 rounded-xl px-3 py-2">
              <UserCheck className="w-4 h-4 text-[#119ec0] shrink-0" aria-hidden="true" />
              <span className="truncate">{t.common.guide}</span>
            </div>
          )}
          {pkg.perks.insurance && (
            <div className="flex items-center gap-2 min-w-0 bg-[#fcf8ff] border border-[#17152d]/8 rounded-xl px-3 py-2">
              <ShieldCheck className="w-4 h-4 text-[#119ec0] shrink-0" aria-hidden="true" />
              <span className="truncate">{t.common.fullInsurance}</span>
            </div>
          )}
        </div>

        <div className="mt-auto pt-4 border-t border-[#17152d]/8 flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-4">
          <div className="min-w-0">
            {pkg.originalPrice && pkg.originalPrice > pkg.price && (
              <span className="block text-xs text-[#8a88a0] line-through tabular-nums">
                {formatAzn(pkg.originalPrice)}
              </span>
            )}
            <span className="text-2xl font-bold text-[#17152d] tabular-nums">
              {formatAzn(pkg.price, t.common.perPerson)}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => navigate('/elaqe')}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl text-sm font-semibold text-[#17152d] border border-[#17152d]/15 hover:border-[#119ec0] hover:text-[#119ec0] transition-colors inline-flex items-center justify-center text-center leading-tight sm:whitespace-nowrap cursor-pointer"
            >
              {t.common.sendInquiry}
            </button>
            <button
              type="button"
              onClick={() =>
                openOrderModal({
                  itemType: 'package',
                  itemId: pkg.id,
                  itemTitle: title,
                  itemUrl: `${window.location.origin}/turlar/paketler`,
                  unitPrice: pkg.price,
                  defaultGuests: 2,
                })
              }
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#119ec0] hover:bg-[#0e85a3] cyan-glow transition-colors inline-flex items-center justify-center text-center gap-2 leading-tight sm:whitespace-nowrap cursor-pointer"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.common.orderViaWhatsapp}</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};

export const Pagination: React.FC<{
  currentPage: number;
  totalPages: number;
  onChange: (page: number) => void;
}> = ({ currentPage, totalPages, onChange }) => {
  const { t } = useTarland();
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, idx) => idx + 1);

  return (
    <nav aria-label={t.common.paginationAria} className="flex items-center justify-center gap-2 pt-8">
      <button
        type="button"
        disabled={currentPage === 1}
        onClick={() => onChange(Math.max(1, currentPage - 1))}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium border border-[#17152d]/12 text-[#17152d] hover:border-[#119ec0] hover:text-[#119ec0] disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
      >
        <ChevronLeft className="w-4 h-4" aria-hidden="true" />
        {t.common.previous}
      </button>

      {pages.map((p) => (
        <button
          key={p}
          type="button"
          onClick={() => onChange(p)}
          aria-current={p === currentPage ? 'page' : undefined}
          className={`w-10 h-10 rounded-xl text-sm font-semibold tabular-nums transition-colors cursor-pointer ${
            p === currentPage
              ? 'bg-[#119ec0] text-white'
              : 'border border-[#17152d]/12 text-[#17152d] hover:bg-[#119ec0]/8 hover:text-[#119ec0]'
          }`}
        >
          {p}
        </button>
      ))}

      <button
        type="button"
        disabled={currentPage === totalPages}
        onClick={() => onChange(Math.min(totalPages, currentPage + 1))}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium border border-[#17152d]/12 text-[#17152d] hover:border-[#119ec0] hover:text-[#119ec0] disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
      >
        {t.common.next}
        <ChevronRight className="w-4 h-4" aria-hidden="true" />
      </button>
    </nav>
  );
};

export const AccordionItem: React.FC<{
  title: string;
  badge?: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}> = ({ title, badge, children, defaultOpen = false }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border border-[#17152d]/10 rounded-2xl bg-white overflow-hidden">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-[#fcf8ff] transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-3 min-w-0">
          {badge && (
            <span className="px-2.5 py-1 rounded-xl bg-[#119ec0] text-white text-xs font-bold tabular-nums shrink-0">
              {badge}
            </span>
          )}
          <span className="font-semibold text-[15px] text-[#17152d]">{title}</span>
        </div>
        <ChevronDown
          className={`w-5 h-5 text-[#119ec0] shrink-0 transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>
      {open && (
        <div className="px-5 pb-5 pt-1 text-sm text-[#17152d]/80 leading-relaxed border-t border-[#17152d]/6">
          {children}
        </div>
      )}
    </div>
  );
};

export const ToastStack: React.FC = () => {
  const { toasts, dismissToast, t } = useTarland();
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed top-20 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100%-2.5rem)]"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`rounded-2xl p-4 overlay-shadow border flex items-start gap-3 ${
            toast.variant === 'primary'
              ? 'bg-[#17152d] text-white border-[#119ec0]/40'
              : 'bg-white text-[#17152d] border-[#17152d]/15'
          }`}
        >
          <span className="w-7 h-7 rounded-xl bg-[#119ec0]/15 text-[#119ec0] flex items-center justify-center shrink-0">
            <Check className="w-4 h-4" aria-hidden="true" />
          </span>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold">{toast.title}</p>
            {toast.description && (
              <p
                className={`text-xs mt-0.5 ${
                  toast.variant === 'primary' ? 'text-white/75' : 'text-[#8a88a0]'
                }`}
              >
                {toast.description}
              </p>
            )}
          </div>
          <button
            type="button"
            aria-label={t.common.dismissNotice}
            onClick={() => dismissToast(toast.id)}
            className="text-current opacity-60 hover:opacity-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};

export const CookieNotice: React.FC = () => {
  const { t } = useTarland();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const accepted = window.sessionStorage.getItem('tarland_cookie_ok');
      if (!accepted) {
        const timer = window.setTimeout(() => setVisible(true), 1200);
        return () => window.clearTimeout(timer);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  if (!visible) return null;

  return (
    <div className="fixed bottom-4 left-4 right-20 md:right-auto md:max-w-sm z-30 rounded-xl bg-[#17152d]/95 backdrop-blur-md text-white px-3.5 py-2.5 border border-white/12 overlay-shadow flex items-center gap-3">
      <p className="text-[11px] text-white/80 leading-snug flex-1">{t.common.cookieText}</p>
      <button
        type="button"
        onClick={() => {
          setVisible(false);
          try {
            window.sessionStorage.setItem('tarland_cookie_ok', '1');
          } catch {
            // ignore
          }
        }}
        className="px-3 py-1.5 rounded-lg bg-[#119ec0] hover:bg-[#0e85a3] text-white text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
      >
        {t.common.cookieAccept}
      </button>
    </div>
  );
};

export const SeoUpdater: React.FC<{
  title: string;
  description: string;
  jsonLd?: Record<string, unknown>;
}> = ({ title, description, jsonLd }) => {
  const ctx = useTarlandOptional();
  const siteName = ctx?.settings?.siteName?.trim() || 'Tarland Travel';

  useEffect(() => {
    document.title = `${title} | ${siteName}`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', description);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', `${title} | ${siteName}`);

    const scriptId = 'tarland-dynamic-jsonld';
    const existingScript = document.getElementById(scriptId);
    if (existingScript) existingScript.remove();
    if (jsonLd) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(jsonLd);
      document.head.appendChild(script);
    }
  }, [title, description, jsonLd, siteName]);

  return null;
};

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message || 'Unexpected error' };
  }

  render() {
    if (this.state.hasError) {
      const seg =
        typeof window !== 'undefined'
          ? window.location.pathname.split('/').filter(Boolean)[0]
          : 'az';
      const activeLocale: Locale =
        seg === 'en' || seg === 'ru' || seg === 'tr' ? seg : 'az';
      const dict = UI_TRANSLATIONS[activeLocale].common;
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#fcf8ff] p-6">
          <div className="card-elevated rounded-2xl p-8 max-w-md text-center space-y-4">
            <h1 className="text-xl font-bold text-[#17152d]">{dict.errorTitle}</h1>
            <p className="text-sm text-[#8a88a0]">{dict.errorDesc}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-xl bg-[#119ec0] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              {dict.reloadPage}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
