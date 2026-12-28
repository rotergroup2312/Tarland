import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Building2,
  Car,
  CheckCircle2,
  Compass,
  MessageCircle,
  Plane,
  ShieldCheck,
  Stamp,
} from 'lucide-react';
import { useTarland } from '../context/TarlandContext';
import { IMAGES } from '../data/seedData';
import type { ServiceItem } from '../types/tarland';
import { getLocalized } from '../utils/tarlandLogic';
import {
  AccordionItem,
  Breadcrumbs,
  SectionHeader,
  SeoUpdater,
} from '../components/ui/DesignSystem';
import { SafeImage } from '../components/ui/SafeImage';

const SERVICE_ICONS: Record<ServiceItem['icon'], React.ComponentType<{ className?: string }>> = {
  plane: Plane,
  building: Building2,
  passport: Stamp,
  car: Car,
  shield: ShieldCheck,
  compass: Compass,
  briefcase: Briefcase,
};

export const ServicesPage: React.FC<{ slug?: string }> = ({ slug }) => {
  const { locale, t, services, faqs, navigate, openOrderModal } = useTarland();
  const activeServices = services.filter((s) => !s.isDeleted && s.status === 'published');

  if (slug) {
    const service = activeServices.find((s) => s.slug === slug);
    if (!service) {
      return (
        <div className="max-w-[1280px] mx-auto px-4 py-20 text-center space-y-4">
          <h1 className="text-2xl font-bold text-[#17152d]">{t.services.notFoundTitle}</h1>
          <button
            type="button"
            onClick={() => navigate('/xidmetler')}
            className="px-5 py-2.5 rounded-xl bg-[#119ec0] text-white text-sm font-semibold cursor-pointer"
          >
            {t.services.backToServices}
          </button>
        </div>
      );
    }

    const title = getLocalized(service.title, locale);
    const description = getLocalized(service.description, locale);
    const related = activeServices.filter((s) => s.id !== service.id).slice(0, 3);

    return (
      <div>
        <SeoUpdater title={title} description={getLocalized(service.summary, locale)} />

        <section className="relative overflow-hidden bg-[#17152d] text-white py-14">
          <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
            <SafeImage
              src={service.coverImage || IMAGES.dubai}
              alt=""
              loading="eager"
              className="w-full h-full object-cover opacity-35"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#17152d]/84 via-[#17152d]/75 to-[#17152d]" />
          </div>
          <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <Breadcrumbs
              items={[
                { label: t.nav.home, path: '/' },
                { label: t.nav.services, path: '/xidmetler' },
                { label: title },
              ]}
              dark
            />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-4">
                <h1 className="text-3xl md:text-4xl font-bold">{title}</h1>
                <p className="text-[15px] text-white/80 leading-relaxed">{description}</p>
                <p className="text-sm font-semibold text-[#119ec0]">
                  {getLocalized(service.pricingNote, locale)}
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() =>
                      openOrderModal({
                        itemType: 'service',
                        itemId: service.id,
                        itemTitle: title,
                        itemUrl: window.location.href,
                        unitPrice: 0,
                        defaultGuests: 1,
                      })
                    }
                    className="px-6 py-3 rounded-xl bg-[#119ec0] hover:bg-[#0e85a3] text-white text-sm font-semibold inline-flex items-center gap-2 cyan-glow cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    {t.common.orderViaWhatsapp}
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/xidmetler')}
                    className="px-5 py-3 rounded-xl border border-white/20 text-white hover:border-[#119ec0] text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                    {t.common.backToList}
                  </button>
                </div>
              </div>
              <div className="lg:col-span-5 rounded-2xl overflow-hidden aspect-[4/3] border border-white/12">
                <SafeImage src={service.coverImage} alt={title} className="w-full h-full object-cover" />
              </div>
            </div>
          </div>
        </section>

        <section className="py-14 bg-white">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-7 space-y-5">
              <h2 className="text-2xl font-bold text-[#17152d]">{t.services.whatsIncluded}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {service.included.map((inc, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl bg-[#fcf8ff] border border-[#17152d]/8 p-4 flex items-start gap-3"
                  >
                    <CheckCircle2 className="w-5 h-5 text-[#119ec0] shrink-0 mt-0.5" aria-hidden="true" />
                    <span className="text-sm font-medium text-[#17152d]">
                      {getLocalized(inc, locale)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="card-elevated rounded-2xl p-6 space-y-4">
                <h3 className="text-lg font-bold text-[#17152d]">{t.services.otherServices}</h3>
                <div className="space-y-3">
                  {related.map((rel) => (
                    <button
                      key={rel.id}
                      type="button"
                      onClick={() => navigate(`/xidmetler/${rel.slug}`)}
                      className="w-full text-left p-3.5 rounded-xl border border-[#17152d]/8 hover:border-[#119ec0] hover:bg-[#fcf8ff] transition-colors flex items-center justify-between gap-3 cursor-pointer"
                    >
                      <span className="text-sm font-semibold text-[#17152d]">
                        {getLocalized(rel.title, locale)}
                      </span>
                      <ArrowRight className="w-4 h-4 text-[#119ec0] shrink-0" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  const processSteps = t.services.processSteps;

  return (
    <div>
      <SeoUpdater title={t.services.seoTitle} description={t.services.seoDesc} />

      <section className="relative overflow-hidden bg-[#17152d] text-white py-14 md:py-16">
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <SafeImage
            src={IMAGES.dubai}
            alt=""
            loading="eager"
            className="w-full h-full object-cover opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#17152d]/82 via-[#17152d]/72 to-[#17152d]" />
        </div>
        <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <Breadcrumbs items={[{ label: t.nav.home, path: '/' }, { label: t.nav.services }]} dark />
          <h1 className="text-3xl sm:text-4xl font-bold">{t.services.heroTitle}</h1>
          <p className="text-[15px] text-white/75 max-w-2xl">
            {t.services.heroDesc}
          </p>
        </div>
      </section>

      <section className="py-14 md:py-20 bg-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeServices.map((srv) => {
              const Icon = SERVICE_ICONS[srv.icon] || Compass;
              const title = getLocalized(srv.title, locale);
              return (
                <article key={srv.id} className="card-elevated rounded-2xl p-6 flex flex-col">
                  <div className="w-12 h-12 rounded-2xl bg-[#119ec0]/12 text-[#119ec0] flex items-center justify-center mb-4">
                    <Icon className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <h2 className="text-lg font-bold text-[#17152d] mb-2">{title}</h2>
                  <p className="text-sm text-[#8a88a0] leading-relaxed flex-1 mb-4">
                    {getLocalized(srv.summary, locale)}
                  </p>
                  <p className="text-xs font-semibold text-[#17152d] mb-5">
                    {getLocalized(srv.pricingNote, locale)}
                  </p>
                  <div className="grid grid-cols-2 gap-2.5 pt-4 border-t border-[#17152d]/8">
                    <button
                      type="button"
                      onClick={() => navigate(`/xidmetler/${srv.slug}`)}
                      className="px-3.5 py-2.5 rounded-xl bg-[#119ec0]/8 hover:bg-[#119ec0]/15 text-[#119ec0] text-xs font-semibold cursor-pointer"
                    >
                      {t.common.viewDetails}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        openOrderModal({
                          itemType: 'service',
                          itemId: srv.id,
                          itemTitle: title,
                          itemUrl: `${window.location.origin}/xidmetler/${srv.slug}`,
                          unitPrice: 0,
                          defaultGuests: 1,
                        })
                      }
                      className="px-3.5 py-2.5 rounded-xl bg-[#119ec0] hover:bg-[#0e85a3] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      {t.common.orderNow}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Process 4 steps */}
      <section className="py-14 md:py-20 bg-[#fcf8ff] border-y border-[#17152d]/6">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader kicker={t.services.processKicker} title={t.services.processTitle} />
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {processSteps.map((step) => (
              <div key={step.num} className="bg-white rounded-2xl p-6 border border-[#17152d]/8 space-y-2.5">
                <span className="text-2xl font-extrabold text-[#119ec0] tabular-nums">{step.num}</span>
                <h3 className="text-base font-bold text-[#17152d]">{step.title}</h3>
                <p className="text-sm text-[#8a88a0] leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-14 md:py-20 bg-white">
        <div className="max-w-[900px] mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader kicker={t.services.faqKicker} title={t.services.faqTitle} align="center" />
          <div className="mt-8 space-y-3">
            {faqs.map((faq, idx) => (
              <AccordionItem
                key={faq.id}
                title={getLocalized(faq.question, locale)}
                defaultOpen={idx === 0}
              >
                {getLocalized(faq.answer, locale)}
              </AccordionItem>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
