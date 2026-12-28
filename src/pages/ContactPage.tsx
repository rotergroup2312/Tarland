import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  Sparkles,
} from 'lucide-react';
import { useTarland } from '../context/TarlandContext';
import { IMAGES } from '../data/seedData';
import { translateKnownLabel } from '../data/seedTranslations';
import {
  contactFormSchema,
  customTourSchema,
  getLocalized,
  tourInquirySchema,
} from '../utils/tarlandLogic';
import {
  AccordionItem,
  Breadcrumbs,
  SectionHeader,
  SeoUpdater,
} from '../components/ui/DesignSystem';
import { BrandSelect } from '../components/ui/BrandSelect';
import { SocialLinksBar } from '../components/ui/SocialLinksBar';
import { SafeImage } from '../components/ui/SafeImage';

export const ContactPage: React.FC = () => {
  const { locale, t, settings, tours, faqs, submitInquiry, openOrderModal } = useTarland();
  const [formTab, setFormTab] = useState<'contact' | 'tour_inquiry' | 'custom_tour'>('contact');
  const [submittedType, setSubmittedType] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [honeypot, setHoneypot] = useState('');

  // Contact form fields
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [subjectIdx, setSubjectIdx] = useState('0');
  const [message, setMessage] = useState('');
  const [privacyAccepted, setPrivacyAccepted] = useState(true);

  // Tour inquiry extra fields
  const [selectedTourSlug, setSelectedTourSlug] = useState(tours[0]?.slug || '');
  const [travelDate, setTravelDate] = useState('2026-06-15');
  const [guests, setGuests] = useState(2);

  // Custom tour extra fields
  const [destination, setDestination] = useState('');
  const [budgetIdx, setBudgetIdx] = useState('1');
  const [durationIdx, setDurationIdx] = useState('1');

  const resolvedSubject =
    t.contact.subjectOptions[Number(subjectIdx)] || t.contact.subjectOptions[0];
  const resolvedBudget =
    t.contact.budgetOptions[Number(budgetIdx)] || t.contact.budgetOptions[1];
  const resolvedDuration =
    t.contact.durationOptions[Number(durationIdx)] || t.contact.durationOptions[1];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setSubmittedType(null);

    if (formTab === 'contact') {
      const parsed = contactFormSchema.safeParse({
        fullName,
        phone,
        email,
        subject: resolvedSubject,
        message,
        privacyAccepted,
        honeypot,
      });
      if (!parsed.success) {
        const errs: Record<string, string> = {};
        parsed.error.issues.forEach((i) => {
          errs[String(i.path[0] || 'form')] = i.message;
        });
        setErrors(errs);
        return;
      }
      await submitInquiry({
        formType: 'contact',
        fullName: parsed.data.fullName,
        phone: parsed.data.phone,
        email: parsed.data.email || undefined,
        subject: parsed.data.subject,
        message: parsed.data.message,
      });
      setSubmittedType('contact');
      setFullName('');
      setPhone('');
      setEmail('');
      setMessage('');
      return;
    }

    if (formTab === 'tour_inquiry') {
      const parsed = tourInquirySchema.safeParse({
        fullName,
        phone,
        tourSlug: selectedTourSlug,
        travelDate,
        guests,
        message,
        honeypot,
      });
      if (!parsed.success) {
        const errs: Record<string, string> = {};
        parsed.error.issues.forEach((i) => {
          errs[String(i.path[0] || 'form')] = i.message;
        });
        setErrors(errs);
        return;
      }
      const chosenTour = tours.find((x) => x.slug === parsed.data.tourSlug);
      await submitInquiry({
        formType: 'tour_inquiry',
        fullName: parsed.data.fullName,
        phone: parsed.data.phone,
        tourSlug: parsed.data.tourSlug,
        travelDate: parsed.data.travelDate,
        guests: parsed.data.guests,
        subject: chosenTour
          ? `${t.contact.tourInquiryPrefix} ${getLocalized(chosenTour.title, locale)}`
          : t.contact.tabTourInquiry,
        message: parsed.data.message,
      });
      setSubmittedType('tour_inquiry');
      setFullName('');
      setPhone('');
      setMessage('');
      return;
    }

    // custom_tour
    const parsed = customTourSchema.safeParse({
      fullName,
      phone,
      destination,
      budget: resolvedBudget,
      duration: resolvedDuration,
      guests,
      message,
      honeypot,
    });
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      parsed.error.issues.forEach((i) => {
        errs[String(i.path[0] || 'form')] = i.message;
      });
      setErrors(errs);
      return;
    }
    await submitInquiry({
      formType: 'custom_tour',
      fullName: parsed.data.fullName,
      phone: parsed.data.phone,
      destination: parsed.data.destination,
      budget: parsed.data.budget,
      duration: parsed.data.duration,
      guests: parsed.data.guests,
      subject: `${t.contact.customTourPrefix} ${parsed.data.destination}`,
      message: parsed.data.message,
    });
    setSubmittedType('custom_tour');
    setFullName('');
    setPhone('');
    setDestination('');
    setMessage('');
  };

  return (
    <div>
      <SeoUpdater title={t.contact.seoTitle} description={t.contact.seoDesc} />

      {/* Dark Hero */}
      <section className="relative overflow-hidden bg-[#17152d] text-white pt-14 pb-24">
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <SafeImage
            src={IMAGES.office}
            alt=""
            loading="eager"
            className="w-full h-full object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#17152d]/82 via-[#17152d]/72 to-[#17152d]" />
        </div>
        <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <Breadcrumbs items={[{ label: t.nav.home, path: '/' }, { label: t.nav.contact }]} dark />
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#119ec0]">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            {t.contact.heroBadge}
          </p>
          <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-tight">
            {t.contact.heroTitlePre}
            <span className="text-[#119ec0]">{t.contact.heroTitleAccent}</span>
            {t.contact.heroTitlePost}
          </h1>
          <p className="text-[15px] text-white/80 max-w-2xl">
            {t.contact.heroDesc}
          </p>
        </div>
      </section>

      {/* Three Overlapping Info Cards */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 -mt-12 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="card-elevated rounded-2xl p-6 space-y-2.5">
            <span className="w-11 h-11 rounded-xl bg-[#119ec0]/12 text-[#119ec0] flex items-center justify-center">
              <MapPin className="w-5 h-5" aria-hidden="true" />
            </span>
            <h2 className="text-lg font-bold text-[#17152d]">{t.contact.headOfficeTitle}</h2>
            <p className="text-sm text-[#17152d]/85">
              {translateKnownLabel(settings.address, locale)}
            </p>
            <p className="text-xs text-[#8a88a0] flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#119ec0]" aria-hidden="true" />
              {t.contact.officeHoursLabel} {translateKnownLabel(settings.workingHours, locale)}
            </p>
          </div>

          <div className="card-elevated rounded-2xl p-6 space-y-2.5">
            <span className="w-11 h-11 rounded-xl bg-[#119ec0]/12 text-[#119ec0] flex items-center justify-center">
              <Phone className="w-5 h-5" aria-hidden="true" />
            </span>
            <h2 className="text-lg font-bold text-[#17152d]">{t.contact.phoneWhatsappTitle}</h2>
            <p className="text-sm text-[#17152d]/85 tabular-nums">
              {t.contact.cityPhoneLabel} {settings.phone}
            </p>
            <p className="text-sm font-bold text-[#119ec0] tabular-nums">
              WhatsApp: {settings.mobilePhone}
            </p>
          </div>

          <div className="card-elevated rounded-2xl p-6 space-y-2.5">
            <span className="w-11 h-11 rounded-xl bg-[#119ec0]/12 text-[#119ec0] flex items-center justify-center">
              <Mail className="w-5 h-5" aria-hidden="true" />
            </span>
            <h2 className="text-lg font-bold text-[#17152d]">{t.contact.emailSocialTitle}</h2>
            <p className="text-sm text-[#17152d]/85">{settings.email}</p>
            <p className="text-xs text-[#8a88a0]">{settings.corporateEmail}</p>
            {settings.showSocialInContact !== false && (
              <SocialLinksBar settings={settings} variant="contact" />
            )}
          </div>
        </div>
      </div>

      {/* Forms + Map/Office Section */}
      <section className="py-12 md:py-16 bg-[#fcf8ff]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Multi-Form Card */}
          <div className="lg:col-span-7 card-elevated rounded-2xl p-6 md:p-8 space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-[#17152d]">{t.contact.sendMessageTitle}</h2>
              <p className="text-sm text-[#8a88a0] mt-1">
                {t.contact.sendMessageDesc}
              </p>
            </div>

            {/* Form Switcher Tabs */}
            <div className="flex flex-wrap gap-2 p-1.5 bg-[#fcf8ff] rounded-xl border border-[#17152d]/8">
              {[
                { id: 'contact', label: t.contact.tabContact },
                { id: 'tour_inquiry', label: t.contact.tabTourInquiry },
                { id: 'custom_tour', label: t.contact.tabCustomTour },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setFormTab(tab.id as typeof formTab);
                    setErrors({});
                    setSubmittedType(null);
                  }}
                  className={`flex-1 min-w-[110px] px-3.5 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors text-center leading-tight sm:whitespace-nowrap cursor-pointer ${
                    formTab === tab.id
                      ? 'bg-[#17152d] text-white'
                      : 'text-[#17152d] hover:text-[#119ec0]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {submittedType && (
              <div className="rounded-2xl bg-[#119ec0]/10 border border-[#119ec0]/30 p-4 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#119ec0] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="text-sm font-bold text-[#17152d]">
                    {t.contact.submittedTitle}
                  </p>
                  <p className="text-xs text-[#17152d]/80 mt-0.5">
                    {t.contact.submittedDesc}
                  </p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {/* Honeypot */}
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                className="hidden"
                aria-hidden="true"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="c-name" className="block text-xs font-semibold text-[#17152d] mb-1.5">
                    {t.contact.fullNameLabel}
                  </label>
                  <input
                    id="c-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={t.contact.fullNamePlaceholder}
                    className="input-brand w-full px-3.5 py-2.5 text-sm"
                  />
                  {errors.fullName && <p className="text-xs text-[#119ec0] mt-1">{errors.fullName}</p>}
                </div>

                <div>
                  <label htmlFor="c-phone" className="block text-xs font-semibold text-[#17152d] mb-1.5">
                    {t.contact.phoneLabel}
                  </label>
                  <input
                    id="c-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+994 50 000 00 00"
                    className="input-brand w-full px-3.5 py-2.5 text-sm tabular-nums"
                  />
                  {errors.phone && <p className="text-xs text-[#119ec0] mt-1">{errors.phone}</p>}
                </div>
              </div>

              {formTab === 'contact' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="c-email" className="block text-xs font-semibold text-[#17152d] mb-1.5">
                      {t.contact.emailLabel}
                    </label>
                    <input
                      id="c-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="input-brand w-full px-3.5 py-2.5 text-sm"
                    />
                    {errors.email && <p className="text-xs text-[#119ec0] mt-1">{errors.email}</p>}
                  </div>

                  <div>
                    <label htmlFor="c-subject" className="block text-xs font-semibold text-[#17152d] mb-1.5">
                      {t.contact.subjectLabel}
                    </label>
                    <BrandSelect
                      id="c-subject"
                      testId="contact-subject-select"
                      variant="field"
                      value={subjectIdx}
                      onChange={setSubjectIdx}
                      options={t.contact.subjectOptions.map((label, idx) => ({
                        value: String(idx),
                        label,
                      }))}
                    />
                  </div>
                </div>
              )}

              {formTab === 'tour_inquiry' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-3">
                    <label htmlFor="ti-tour" className="block text-xs font-semibold text-[#17152d] mb-1.5">
                      {t.contact.tourSelectLabel}
                    </label>
                    <BrandSelect
                      id="ti-tour"
                      variant="field"
                      value={selectedTourSlug}
                      onChange={setSelectedTourSlug}
                      options={tours
                        .filter((x) => !x.isDeleted)
                        .map((item) => ({
                          value: item.slug,
                          label: getLocalized(item.title, locale),
                        }))}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="ti-date" className="block text-xs font-semibold text-[#17152d] mb-1.5">
                      {t.contact.preferredDateLabel}
                    </label>
                    <input
                      id="ti-date"
                      type="date"
                      value={travelDate}
                      onChange={(e) => setTravelDate(e.target.value)}
                      className="input-brand w-full px-3.5 py-2.5 text-sm tabular-nums"
                    />
                  </div>
                  <div>
                    <label htmlFor="ti-guests" className="block text-xs font-semibold text-[#17152d] mb-1.5">
                      {t.contact.guestsLabel}
                    </label>
                    <input
                      id="ti-guests"
                      type="number"
                      min={1}
                      max={50}
                      value={guests}
                      onChange={(e) => setGuests(Number(e.target.value))}
                      className="input-brand w-full px-3.5 py-2.5 text-sm tabular-nums"
                    />
                  </div>
                </div>
              )}

              {formTab === 'custom_tour' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="ct-dest" className="block text-xs font-semibold text-[#17152d] mb-1.5">
                      {t.contact.destinationLabel}
                    </label>
                    <input
                      id="ct-dest"
                      type="text"
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                      placeholder={t.contact.destinationPlaceholder}
                      className="input-brand w-full px-3.5 py-2.5 text-sm"
                    />
                    {errors.destination && (
                      <p className="text-xs text-[#119ec0] mt-1">{errors.destination}</p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="ct-budget" className="block text-xs font-semibold text-[#17152d] mb-1.5">
                      {t.contact.budgetLabel}
                    </label>
                    <BrandSelect
                      id="ct-budget"
                      variant="field"
                      tabular
                      value={budgetIdx}
                      onChange={setBudgetIdx}
                      options={t.contact.budgetOptions.map((label, idx) => ({
                        value: String(idx),
                        label,
                      }))}
                    />
                  </div>
                  <div>
                    <label htmlFor="ct-duration" className="block text-xs font-semibold text-[#17152d] mb-1.5">
                      {t.contact.durationLabel}
                    </label>
                    <BrandSelect
                      id="ct-duration"
                      variant="field"
                      value={durationIdx}
                      onChange={setDurationIdx}
                      options={t.contact.durationOptions.map((label, idx) => ({
                        value: String(idx),
                        label,
                      }))}
                    />
                  </div>
                  <div>
                    <label htmlFor="ct-guests" className="block text-xs font-semibold text-[#17152d] mb-1.5">
                      {t.contact.guestsLabel}
                    </label>
                    <input
                      id="ct-guests"
                      type="number"
                      min={1}
                      max={50}
                      value={guests}
                      onChange={(e) => setGuests(Number(e.target.value))}
                      className="input-brand w-full px-3.5 py-2.5 text-sm tabular-nums"
                    />
                  </div>
                </div>
              )}

              <div>
                <label htmlFor="c-msg" className="block text-xs font-semibold text-[#17152d] mb-1.5">
                  {formTab === 'custom_tour'
                    ? t.contact.specialRequestsLabel
                    : t.contact.messageLabel}
                </label>
                <textarea
                  id="c-msg"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={t.contact.messagePlaceholder}
                  className="input-brand w-full px-3.5 py-2.5 text-sm resize-none"
                />
                {errors.message && <p className="text-xs text-[#119ec0] mt-1">{errors.message}</p>}
              </div>

              {formTab === 'contact' && (
                <label className="flex items-start gap-2.5 text-xs text-[#8a88a0] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={privacyAccepted}
                    onChange={(e) => setPrivacyAccepted(e.target.checked)}
                    className="w-4 h-4 mt-0.5 rounded accent-[#119ec0]"
                  />
                  <span>{t.contact.privacyText}</span>
                </label>
              )}
              {errors.privacyAccepted && (
                <p className="text-xs text-[#119ec0]">{errors.privacyAccepted}</p>
              )}

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  type="submit"
                  className="flex-1 min-h-[48px] px-5 py-3 rounded-xl bg-[#119ec0] hover:bg-[#0e85a3] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cyan-glow cursor-pointer"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  {t.contact.sendMessageBtn}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    openOrderModal({
                      itemType: 'custom',
                      itemId: 'contact-wa',
                      itemTitle: t.contact.waDirectTitle,
                      itemUrl: window.location.href,
                      unitPrice: 0,
                      defaultGuests: 2,
                    })
                  }
                  className="min-h-[48px] px-5 py-3 rounded-xl bg-[#17152d] hover:bg-[#1f1c3b] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4 text-[#119ec0]" aria-hidden="true" />
                  {t.contact.writeWhatsappNowBtn}
                </button>
              </div>
            </form>
          </div>

          {/* Right: Styled Map Card + Baku Office Photo */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-2xl bg-[#17152d] text-white p-6 space-y-4 border border-white/10">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#119ec0]">
                    {t.contact.officeLocationKicker}
                  </p>
                  <h3 className="text-xl font-bold mt-1">{t.contact.headOfficeName}</h3>
                </div>
                <span className="w-10 h-10 rounded-xl bg-[#119ec0] text-white flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" aria-hidden="true" />
                </span>
              </div>

              <div className="rounded-xl bg-[#1f1c3b] border border-white/10 p-4 space-y-2 text-xs text-white/80">
                <p className="font-semibold text-white">
                  {translateKnownLabel(settings.address, locale)}
                </p>
                <p>{t.contact.nearbyMetro}</p>
                <p>{t.contact.parkingNote}</p>
              </div>

              <a
                href="https://www.google.com/maps/search/?api=1&query=Nizami+Street+142+Baku+Azerbaijan"
                target="_blank"
                rel="noreferrer"
                className="w-full py-3 rounded-xl bg-[#119ec0] hover:bg-[#0e85a3] text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
              >
                {t.common.openInMap}
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>

            <div className="card-elevated rounded-2xl overflow-hidden">
              <SafeImage
                src={IMAGES.office}
                alt={t.contact.headOfficeName}
                className="w-full h-56 object-cover"
              />
              <div className="p-5">
                <h3 className="text-base font-bold text-[#17152d]">{t.contact.guestLoungeTitle}</h3>
                <p className="text-xs text-[#8a88a0] mt-1">
                  {t.contact.guestLoungeDesc}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ + Dark Support Strip */}
      <section className="py-14 bg-white">
        <div className="max-w-[960px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <SectionHeader kicker={t.contact.faqKicker} title={t.contact.faqTitle} align="center" />
          <div className="space-y-3">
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

          <div className="rounded-2xl bg-[#17152d] text-white p-7 flex flex-col sm:flex-row items-center justify-between gap-5">
            <div>
              <h3 className="text-xl font-bold">{t.contact.moreQuestionsTitle}</h3>
              <p className="text-sm text-white/75 mt-1">
                {t.contact.moreQuestionsDesc}
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <a
                href={`tel:${settings.mobilePhone.replace(/\s/g, '')}`}
                className="px-5 py-3 rounded-xl border border-white/20 text-white text-sm font-semibold inline-flex items-center gap-2 hover:border-[#119ec0]"
              >
                <Phone className="w-4 h-4 text-[#119ec0]" aria-hidden="true" />
                {t.contact.callBtn}
              </a>
              <button
                type="button"
                onClick={() =>
                  openOrderModal({
                    itemType: 'custom',
                    itemId: 'faq-wa',
                    itemTitle: t.contact.faqOrderTitle,
                    itemUrl: window.location.href,
                    unitPrice: 0,
                    defaultGuests: 1,
                  })
                }
                className="px-5 py-3 rounded-xl bg-[#119ec0] hover:bg-[#0e85a3] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                {t.contact.whatsappWriteBtn}
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
