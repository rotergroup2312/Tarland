import React, { useState } from 'react';
import {
  Briefcase,
  Compass,
  Globe,
  Heart,
  Home,
  Info,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Newspaper,
  Phone,
  Shield,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { useTarland } from '../../context/TarlandContext';
import type { Locale } from '../../types/tarland';
import { BrandLogo } from '../ui/BrandLogo';
import { LanguageDropdown, LocaleFlag } from '../ui/LanguageDropdown';
import { SocialLinksBar } from '../ui/SocialLinksBar';
import { getActiveSocialLinks } from '../../utils/siteBranding';
import { translateKnownLabel } from '../../data/seedTranslations';

const LOCALES: Locale[] = ['az', 'en', 'ru', 'tr'];

export const Header: React.FC = () => {
  const {
    locale,
    setLocale,
    t,
    routePath,
    navigate,
    openOrderModal,
    tours,
    settings,
    featureFlags,
    savedTourIds,
    cartSummary,
    openCartDrawer,
    customerUser,
    openCustomerAuthModal,
  } = useTarland();
  const [mobileOpen, setMobileOpen] = useState(false);
  const anyCommerceEnabled =
    featureFlags.wishlistEnabled || featureFlags.cartEnabled || featureFlags.cardPaymentEnabled;

  const activeToursCount = tours.filter((item) => !item.isDeleted && item.status === 'published').length;

  const navItems = [
    { path: '/', label: t.nav.home, icon: Home },
    { path: '/haqqimizda', label: t.nav.about, icon: Info },
    { path: '/xidmetler', label: t.nav.services, icon: Briefcase },
    { path: '/turlar', label: t.nav.tours, icon: Compass, count: activeToursCount },
    { path: '/bloq', label: t.nav.blog, icon: Newspaper },
    { path: '/elaqe', label: t.nav.contact, icon: Phone },
  ];

  const isActive = (path: string) => {
    if (path === '/') return routePath === '/';
    return routePath === path || routePath.startsWith(`${path}/`);
  };

  const handleQuickOrder = () => {
    setMobileOpen(false);
    openOrderModal({
      itemType: 'custom',
      itemId: 'general-order',
      itemTitle: t.nav.quickOrderTitle,
      itemUrl: window.location.href,
      unitPrice: 0,
      defaultGuests: 2,
    });
  };

  const showHeaderSocial =
    settings.showSocialInHeader !== false && getActiveSocialLinks(settings).length > 0;

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#17152d]/94 backdrop-blur-md border-b border-white/10 overlay-shadow">
        {showHeaderSocial && (
          <div className="hidden lg:block bg-[#110f24] border-b border-white/8">
            <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-4 text-[11px] text-white/75">
              <div className="flex items-center gap-4 tabular-nums">
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="w-3 h-3 text-[#119ec0]" aria-hidden="true" />
                  {settings.mobilePhone}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="w-3 h-3 text-[#119ec0]" aria-hidden="true" />
                  {settings.email}
                </span>
              </div>
              <SocialLinksBar settings={settings} variant="topbar" />
            </div>
          </div>
        )}
        <div className="max-w-[1280px] mx-auto px-3 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-2 sm:gap-4 min-w-0">
          {/* Zone 1: Official Brand Logo */}
          <button
            type="button"
            onClick={() => navigate('/')}
            aria-label={t.nav.homeAria}
            className="flex items-center whitespace-nowrap shrink-0 min-w-0 max-w-[136px] sm:max-w-none cursor-pointer transition-transform duration-200 hover:scale-[1.02]"
          >
            <BrandLogo slot="navbar" surface="dark" size="md" />
          </button>

          {/* Zone 2: Primary Desktop Navigation */}
          <nav
            aria-label={t.nav.mainMenuAria}
            className="hidden lg:flex items-center gap-6 text-[14px] font-medium"
          >
            {navItems.map((item) => {
              const active = isActive(item.path);
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => navigate(item.path)}
                  className={`whitespace-nowrap shrink-0 py-1.5 transition-colors cursor-pointer relative ${
                    active ? 'text-[#119ec0] font-semibold' : 'text-white/85 hover:text-white'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute left-0 right-0 -bottom-1 h-0.5 rounded-full bg-[#119ec0]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Language Switcher + Primary WhatsApp CTA + Admin Icon */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            <LanguageDropdown
              locale={locale}
              onChange={setLocale}
              ariaLabel={t.nav.selectLanguage}
            />

            <button
              type="button"
              onClick={handleQuickOrder}
              className="px-4 py-2.5 rounded-xl bg-[#119ec0] hover:bg-[#0e85a3] text-white text-[13px] font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              {t.nav.whatsappOrder}
            </button>

            {featureFlags.wishlistEnabled && (
              <button
                type="button"
                onClick={() => navigate('/favorilerim')}
                aria-label={t.commerce.favoritesNav}
                title={t.commerce.favoritesNav}
                data-testid="header-wishlist-btn"
                className="relative w-10 h-10 rounded-xl bg-[#1f1c3b] border border-white/12 text-white/85 hover:text-[#119ec0] hover:border-[#119ec0]/50 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
              >
                <Heart className="w-4 h-4" aria-hidden="true" />
                {savedTourIds.length > 0 && (
                  <span
                    data-testid="header-wishlist-badge"
                    className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#119ec0] text-white text-[10px] font-bold flex items-center justify-center tabular-nums"
                  >
                    {savedTourIds.length}
                  </span>
                )}
              </button>
            )}

            {featureFlags.cartEnabled && (
              <button
                type="button"
                onClick={openCartDrawer}
                aria-label={t.commerce.cartNav}
                title={t.commerce.cartNav}
                data-testid="header-cart-btn"
                className="relative w-10 h-10 rounded-xl bg-[#1f1c3b] border border-white/12 text-white/85 hover:text-[#119ec0] hover:border-[#119ec0]/50 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                {cartSummary.itemCount > 0 && (
                  <span
                    data-testid="header-cart-badge"
                    className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#119ec0] text-white text-[10px] font-bold flex items-center justify-center tabular-nums"
                  >
                    {cartSummary.itemCount}
                  </span>
                )}
              </button>
            )}

            {anyCommerceEnabled && (
              <button
                type="button"
                onClick={openCustomerAuthModal}
                aria-label={t.commerce.accountNav}
                title={customerUser ? customerUser.fullName : t.commerce.accountNav}
                data-testid="header-customer-auth-btn"
                className="relative w-10 h-10 rounded-xl bg-[#1f1c3b] border border-white/12 text-white/85 hover:text-[#119ec0] hover:border-[#119ec0]/50 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
              >
                <User className="w-4 h-4" aria-hidden="true" />
                {customerUser && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#119ec0]" />
                )}
              </button>
            )}

            <button
              type="button"
              onClick={() => navigate('/admin')}
              aria-label={t.nav.adminPanel}
              title={t.nav.adminPanel}
              className="w-10 h-10 rounded-xl bg-[#1f1c3b] border border-white/12 text-white/85 hover:text-[#119ec0] hover:border-[#119ec0]/50 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
            >
              <Shield className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Mobile Menu Trigger */}
          <div className="flex lg:hidden items-center gap-1.5 sm:gap-2 shrink-0">
            {featureFlags.wishlistEnabled && (
              <button
                type="button"
                onClick={() => navigate('/favorilerim')}
                aria-label={t.commerce.favoritesNav}
                className="relative w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-[#1f1c3b] border border-white/12 text-white flex items-center justify-center cursor-pointer"
              >
                <Heart className="w-4 h-4" aria-hidden="true" />
                {savedTourIds.length > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#119ec0] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {savedTourIds.length}
                  </span>
                )}
              </button>
            )}
            {featureFlags.cartEnabled && (
              <button
                type="button"
                onClick={openCartDrawer}
                aria-label={t.commerce.cartNav}
                className="relative w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-[#1f1c3b] border border-white/12 text-white flex items-center justify-center cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                {cartSummary.itemCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#119ec0] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {cartSummary.itemCount}
                  </span>
                )}
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate('/admin')}
              aria-label={t.nav.adminPanel}
              className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-[#1f1c3b] border border-white/12 text-white flex items-center justify-center cursor-pointer"
            >
              <Shield className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label={t.nav.openMenu}
              className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-[#119ec0] text-white flex items-center justify-center cursor-pointer"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-In Left Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#17152d]/65 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-[310px] max-w-[88vw] bg-[#17152d] text-white h-full flex flex-col border-r border-white/12 overlay-shadow z-10">
            <div className="px-5 h-[72px] flex items-center justify-between border-b border-white/10">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  navigate('/');
                }}
                aria-label={t.nav.homeAria}
                className="cursor-pointer"
              >
                <BrandLogo slot="navbar" surface="dark" size="sm" />
              </button>
              <button
                type="button"
                aria-label={t.nav.closeMenu}
                onClick={() => setMobileOpen(false)}
                className="w-11 h-11 rounded-xl bg-[#1f1c3b] text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="p-4 space-y-1.5 flex-1 overflow-y-auto" aria-label={t.nav.mobileMenuAria}>
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.path);
                return (
                  <button
                    key={item.path}
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      navigate(item.path);
                    }}
                    className={`w-full min-h-[44px] px-4 py-3 rounded-xl flex items-center justify-between text-sm font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#119ec0]/15 text-[#119ec0] font-semibold'
                        : 'text-white/85 hover:bg-[#1f1c3b]'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                      {item.label}
                    </span>
                    {typeof item.count === 'number' && (
                      <span className="px-2 py-0.5 rounded-full bg-[#119ec0] text-white text-[11px] font-bold tabular-nums">
                        {item.count}
                      </span>
                    )}
                  </button>
                );
              })}

              {featureFlags.wishlistEnabled && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    navigate('/favorilerim');
                  }}
                  className="w-full min-h-[44px] px-4 py-3 rounded-xl flex items-center justify-between text-sm font-medium text-white/85 hover:bg-[#1f1c3b] cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <Heart className="w-4 h-4 text-[#119ec0] shrink-0" aria-hidden="true" />
                    {t.commerce.favoritesNav}
                  </span>
                  {savedTourIds.length > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-[#119ec0] text-white text-[11px] font-bold tabular-nums">
                      {savedTourIds.length}
                    </span>
                  )}
                </button>
              )}

              {anyCommerceEnabled && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    openCustomerAuthModal();
                  }}
                  className="w-full min-h-[44px] px-4 py-3 rounded-xl flex items-center justify-between text-sm font-medium text-white/85 hover:bg-[#1f1c3b] cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <User className="w-4 h-4 text-[#119ec0] shrink-0" aria-hidden="true" />
                    {customerUser ? customerUser.fullName : t.commerce.accountNav}
                  </span>
                </button>
              )}

              <div className="pt-5 mt-4 border-t border-white/10">
                <p className="text-xs font-medium text-white/60 mb-2.5 flex items-center gap-1.5 px-1">
                  <Globe className="w-3.5 h-3.5 text-[#119ec0]" aria-hidden="true" />
                  {t.nav.selectLanguage}
                </p>
                <div className="grid grid-cols-4 gap-2">
                  {LOCALES.map((loc) => (
                    <button
                      key={loc}
                      type="button"
                      onClick={() => setLocale(loc)}
                      className={`min-h-[40px] px-1.5 rounded-xl text-xs font-bold uppercase inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                        locale === loc
                          ? 'bg-[#119ec0] text-white'
                          : 'bg-[#1f1c3b] text-white/75 border border-white/10'
                      }`}
                    >
                      <LocaleFlag locale={loc} className="w-4 h-3 rounded-[2px] overflow-hidden shrink-0" />
                      <span>{loc}</span>
                    </button>
                  ))}
                </div>
              </div>
            </nav>

            <div className="p-4 border-t border-white/10 bg-[#1f1c3b]/70 space-y-3">
              <button
                type="button"
                onClick={handleQuickOrder}
                className="w-full min-h-[46px] px-4 py-3 rounded-xl bg-[#119ec0] hover:bg-[#0e85a3] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                {t.nav.whatsappOrder}
              </button>
              <div className="text-xs text-white/75 space-y-1 px-1">
                <p className="flex items-center gap-2 tabular-nums">
                  <Phone className="w-3.5 h-3.5 text-[#119ec0]" aria-hidden="true" />
                  {settings.mobilePhone}
                </p>
                <p className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-[#119ec0]" aria-hidden="true" />
                  {translateKnownLabel(settings.address, locale)}
                </p>
              </div>
              {settings.showSocialInHeader !== false && (
                <SocialLinksBar settings={settings} variant="mobile-drawer" />
              )}
            </div>
          </aside>
        </div>
      )}
    </>
  );
};
