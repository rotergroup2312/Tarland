import React from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  Globe,
  HeartHandshake,
  MessageCircle,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useTarland } from '../context/TarlandContext';
import { IMAGES, SEED_PARTNERS } from '../data/seedData';
import { translateKnownLabel } from '../data/seedTranslations';
import { getLocalized } from '../utils/tarlandLogic';
import { Breadcrumbs, SectionHeader, SeoUpdater } from '../components/ui/DesignSystem';
import { SafeImage } from '../components/ui/SafeImage';

export const AboutPage: React.FC = () => {
  const { locale, t, pageBlocks, team, navigate, openOrderModal } = useTarland();

  const stats = t.about.stats;
  const valueIcons = [ShieldCheck, HeartHandshake, Globe, Compass];
  const values = t.about.values.map((val, idx) => ({
    ...val,
    icon: valueIcons[idx] ?? ShieldCheck,
  }));
  const timeline = t.about.timeline;

  return (
    <div>
      <SeoUpdater title={t.about.seoTitle} description={t.about.seoDesc} />

      {/* Dark Hero */}
      <section className="relative overflow-hidden bg-[#17152d] text-white py-14 md:py-20">
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <SafeImage
            src={IMAGES.cappadocia}
            alt=""
            loading="eager"
            className="w-full h-full object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#17152d]/82 via-[#17152d]/74 to-[#17152d]" />
        </div>
        <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: t.nav.home, path: '/' }, { label: t.nav.about }]} dark />

          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center space-y-5">
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#119ec0]">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                {t.about.heroKicker}
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-[44px] lg:leading-[52px] font-bold tracking-tight [text-wrap:balance]">
                {t.about.heroTitle}
              </h1>
              <p className="text-[15px] text-white/75 leading-relaxed max-w-xl">
                {getLocalized(pageBlocks.aboutStoryBody, locale)}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    openOrderModal({
                      itemType: 'custom',
                      itemId: 'about-consult',
                      itemTitle: t.about.directConsultOrderTitle,
                      itemUrl: window.location.href,
                      unitPrice: 0,
                      defaultGuests: 2,
                    })
                  }
                  className="px-5 py-3 rounded-xl bg-[#119ec0] hover:bg-[#0e85a3] text-white text-sm font-semibold inline-flex items-center gap-2 cyan-glow cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  {t.about.directConsultBtn}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/turlar')}
                  className="px-5 py-3 rounded-xl border border-white/20 text-white hover:border-[#119ec0] hover:text-[#119ec0] text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  {t.about.exploreToursBtn}
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 relative rounded-2xl overflow-hidden min-h-[280px] border border-white/12">
              <SafeImage
                src={IMAGES.office}
                alt={t.contact.headOfficeName}
                className="w-full h-full object-cover"
              />
              <div className="photo-scrim absolute inset-0" />
              <div className="absolute bottom-5 left-5 right-5 bg-[#17152d]/90 backdrop-blur-md border border-white/15 rounded-xl p-4 flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-[#119ec0]/20 text-[#119ec0] flex items-center justify-center shrink-0">
                  <Award className="w-5 h-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-bold text-white">{t.about.iataTitle}</p>
                  <p className="text-xs text-white/70">{t.about.iataSub}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Strip */}
      <section className="bg-[#fcf8ff] border-b border-[#17152d]/8 py-10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((s) => (
            <div key={s.label} className="bg-white rounded-2xl p-6 border border-[#17152d]/8">
              <p className="text-3xl md:text-4xl font-bold text-[#119ec0] tabular-nums">{s.value}</p>
              <p className="text-sm font-medium text-[#17152d] mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Story, Mission, Vision & NPS */}
      <section className="py-14 md:py-20 bg-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-6 space-y-6">
            <SectionHeader
              kicker={t.about.storyKicker}
              title={getLocalized(pageBlocks.aboutStoryTitle, locale)}
            />
            <p className="text-[15px] text-[#17152d]/80 leading-relaxed">
              {getLocalized(pageBlocks.aboutStoryBody, locale)}
            </p>
            <blockquote className="rounded-2xl bg-[#fcf8ff] border border-[#17152d]/10 p-6 space-y-2">
              <p className="text-[15px] font-semibold text-[#17152d] leading-relaxed">
                {t.about.founderQuote}
              </p>
              <footer className="text-xs text-[#8a88a0]">
                {t.about.founderAttribution}
              </footer>
            </blockquote>

            {/* NPS Progress Bar */}
            <div className="rounded-2xl border border-[#17152d]/10 p-5 space-y-2.5">
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-[#17152d]">
                  {t.about.npsLabel}
                </span>
                <span className="font-bold text-[#119ec0] tabular-nums">98.4%</span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-[#17152d]/10 overflow-hidden">
                <div className="h-full rounded-full bg-[#119ec0]" style={{ width: '98.4%' }} />
              </div>
              <p className="text-xs text-[#8a88a0]">
                {t.about.npsNote}
              </p>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <div className="card-elevated rounded-2xl p-6 space-y-2">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#119ec0]">
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                {t.about.missionKicker}
              </span>
              <h3 className="text-xl font-bold text-[#17152d]">{t.about.missionTitle}</h3>
              <p className="text-sm text-[#8a88a0] leading-relaxed">
                {getLocalized(pageBlocks.aboutMission, locale)}
              </p>
            </div>

            <div className="card-elevated rounded-2xl p-6 space-y-2 bg-[#17152d] text-white border-[#17152d]">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#119ec0]">
                <Compass className="w-4 h-4" aria-hidden="true" />
                {t.about.visionKicker}
              </span>
              <h3 className="text-xl font-bold text-white">{t.about.visionTitle}</h3>
              <p className="text-sm text-white/75 leading-relaxed">
                {getLocalized(pageBlocks.aboutVision, locale)}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-14 md:py-20 bg-[#fcf8ff] border-y border-[#17152d]/6">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            kicker={t.about.valuesKicker}
            title={t.about.valuesTitle}
          />
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((val) => {
              const Icon = val.icon;
              return (
                <div key={val.title} className="card-elevated rounded-2xl p-6 space-y-3">
                  <div className="w-11 h-11 rounded-xl bg-[#119ec0]/12 text-[#119ec0] flex items-center justify-center">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-base font-bold text-[#17152d]">{val.title}</h3>
                  <p className="text-sm text-[#8a88a0] leading-relaxed">{val.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="py-14 md:py-20 bg-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            kicker={t.about.timelineKicker}
            title={t.about.timelineTitle}
          />
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {timeline.map((step) => (
              <div
                key={step.year}
                className={`rounded-2xl p-6 border ${
                  step.dark
                    ? 'bg-[#17152d] text-white border-[#17152d]'
                    : 'bg-white text-[#17152d] border-[#17152d]/10'
                }`}
              >
                <span className="text-2xl font-extrabold text-[#119ec0] tabular-nums">
                  {step.year}
                </span>
                <h3 className="text-lg font-bold mt-2 mb-2">{step.title}</h3>
                <p className={`text-sm leading-relaxed ${step.dark ? 'text-white/75' : 'text-[#8a88a0]'}`}>
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="py-14 md:py-20 bg-[#f6f1ff] border-y border-[#17152d]/6">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            kicker={t.about.teamKicker}
            title={t.about.teamTitle}
            subtitle={t.about.teamSubtitle}
          />
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {team.map((member) => (
              <article key={member.id} className="card-elevated rounded-2xl p-6 text-center space-y-4">
                <div className="w-20 h-20 rounded-2xl bg-[#17152d] text-white text-2xl font-bold flex items-center justify-center mx-auto border-2 border-[#119ec0]/40">
                  {member.initials}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#17152d]">{member.fullName}</h3>
                  <p className="text-xs font-semibold text-[#119ec0] mt-1">
                    {getLocalized(member.role, locale)}
                  </p>
                </div>
                <div className="pt-3 border-t border-[#17152d]/8 text-xs text-[#8a88a0] flex items-center justify-between">
                  <span>{member.languages}</span>
                  <span className="tabular-nums font-semibold text-[#17152d]">
                    {member.experienceYears}{t.about.yearsSuffix}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Partners Strip */}
      <section className="py-12 bg-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8a88a0] text-center mb-6">
            {t.about.partnersTitle}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {SEED_PARTNERS.map((partner) => (
              <div
                key={partner}
                className="rounded-xl border border-[#17152d]/10 bg-[#fcf8ff] px-4 py-3.5 text-center text-xs font-bold text-[#17152d]"
              >
                {translateKnownLabel(partner, locale)}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Closing Dark CTA */}
      <section className="bg-[#17152d] text-white py-14">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <h2 className="text-2xl md:text-3xl font-bold">
              {t.about.bottomCtaTitle}
            </h2>
            <p className="text-sm text-white/75">
              {t.about.bottomCtaDesc}
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              openOrderModal({
                itemType: 'custom',
                itemId: 'about-bottom-cta',
                itemTitle: t.about.bottomCtaOrderTitle,
                itemUrl: window.location.href,
                unitPrice: 0,
                defaultGuests: 2,
              })
            }
            className="px-6 py-3.5 rounded-xl bg-[#119ec0] hover:bg-[#0e85a3] text-white text-sm font-semibold inline-flex items-center gap-2 cyan-glow whitespace-nowrap cursor-pointer"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            {t.about.bottomCtaBtn}
          </button>
        </div>
      </section>
    </div>
  );
};
