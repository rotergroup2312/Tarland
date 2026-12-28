import React from 'react';
import {
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { useTarland } from '../../context/TarlandContext';
import { getLocalized } from '../../utils/tarlandLogic';
import { BrandLogo } from '../ui/BrandLogo';
import { NewsletterForm } from './NewsletterForm';
import { SocialLinksBar } from '../ui/SocialLinksBar';
import { translateKnownLabel } from '../../data/seedTranslations';

export const Footer: React.FC = () => {
  const { locale, t, settings, categories, navigate } = useTarland();

  return (
    <footer className="bg-[#17152d] text-white border-t border-white/10">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Column 1: Brand & Social */}
          <div className="lg:col-span-4 space-y-4">
            <button
              type="button"
              onClick={() => navigate('/')}
              aria-label={t.nav.homeAria}
              className="inline-flex items-center cursor-pointer transition-transform duration-200 hover:scale-[1.02]"
            >
              <BrandLogo slot="footer" surface="dark" size="lg" />
            </button>
            <p className="text-sm text-white/75 leading-relaxed max-w-sm">
              {getLocalized(settings.tagline, locale)}
            </p>
            <p className="text-xs text-white/55 leading-relaxed max-w-sm">
              {getLocalized(settings.footerText, locale)}
            </p>
            {settings.showSocialInFooter !== false && (
              <SocialLinksBar settings={settings} variant="footer" />
            )}
          </div>

          {/* Column 2: Quick Links */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              {t.footer.quickLinks}
            </h3>
            <ul className="space-y-2.5 text-sm text-white/75">
              {[
                { label: t.nav.home, path: '/' },
                { label: t.nav.about, path: '/haqqimizda' },
                { label: t.nav.tours, path: '/turlar' },
                { label: t.common.packagesTab, path: '/turlar/paketler' },
                { label: t.nav.services, path: '/xidmetler' },
                { label: t.nav.blog, path: '/bloq' },
                { label: t.nav.contact, path: '/elaqe' },
              ].map((link) => (
                <li key={link.path}>
                  <button
                    type="button"
                    onClick={() => navigate(link.path)}
                    className="hover:text-[#119ec0] transition-colors cursor-pointer"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Categories */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              {t.footer.categories}
            </h3>
            <ul className="space-y-2.5 text-sm text-white/75">
              {categories
                .filter((c) => !c.isDeleted && c.status === 'published')
                .map((cat) => (
                  <li key={cat.id}>
                    <button
                      type="button"
                      onClick={() => navigate(`/kateqoriya/${cat.slug}`)}
                      className="hover:text-[#119ec0] transition-colors cursor-pointer text-left"
                    >
                      {getLocalized(cat.name, locale)}
                    </button>
                  </li>
                ))}
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/xidmetler/viza-desteyi')}
                  className="hover:text-[#119ec0] transition-colors cursor-pointer"
                >
                  {t.footer.visaSupport}
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact & Newsletter */}
          <div className="lg:col-span-4 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              {t.footer.contactTitle}
            </h3>
            <div className="space-y-2.5 text-sm text-white/80">
              <p className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#119ec0] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{translateKnownLabel(settings.address, locale)}</span>
              </p>
              <p className="flex items-center gap-2.5 tabular-nums">
                <Phone className="w-4 h-4 text-[#119ec0] shrink-0" aria-hidden="true" />
                <span>{t.footer.telLabel} {settings.phone}</span>
              </p>
              <p className="flex items-center gap-2.5 tabular-nums">
                <MessageCircle className="w-4 h-4 text-[#119ec0] shrink-0" aria-hidden="true" />
                <span>WhatsApp: {settings.mobilePhone}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#119ec0] shrink-0" aria-hidden="true" />
                <span>{settings.email}</span>
              </p>
            </div>

            <div className="pt-1">
              <NewsletterForm />
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/60">
          <p>{t.footer.rights}</p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => navigate('/elaqe')}
              className="hover:text-[#119ec0] transition-colors cursor-pointer"
            >
              {t.footer.privacy}
            </button>
            <span aria-hidden="true">|</span>
            <button
              type="button"
              onClick={() => navigate('/elaqe')}
              className="hover:text-[#119ec0] transition-colors cursor-pointer"
            >
              {t.footer.terms}
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
