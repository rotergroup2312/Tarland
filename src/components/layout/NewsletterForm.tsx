import React, { useState } from 'react';
import { CheckCircle2, Loader2, Mail, Send } from 'lucide-react';
import { useTarland } from '../../context/TarlandContext';
import { newsletterSchema } from '../../utils/tarlandLogic';

type SubscriptionStatus = 'idle' | 'subscribed' | 'already_subscribed';

export const NewsletterForm: React.FC = () => {
  const { t, subscribeNewsletter } = useTarland();
  const [email, setEmail] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<SubscriptionStatus>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setError('');
    setStatus('idle');

    const parsed = newsletterSchema.safeParse({ email, honeypot });
    if (!parsed.success) {
      setError(t.footer.newsletterInvalidEmail);
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await subscribeNewsletter(parsed.data.email);
      setEmail('');
      setStatus(result.alreadySubscribed ? 'already_subscribed' : 'subscribed');
    } catch (err) {
      setError(err instanceof Error ? err.message : t.footer.newsletterErrorGeneric);
    } finally {
      setIsSubmitting(false);
    }
  };

  const feedbackId = error
    ? 'footer-newsletter-error'
    : status !== 'idle'
      ? 'footer-newsletter-status'
      : undefined;

  return (
    <div
      className="rounded-2xl bg-[#1f1c3b]/75 border border-white/10 p-4 space-y-2.5"
      data-testid="footer-newsletter-card"
    >
      <div className="space-y-1">
        <p className="text-xs font-bold text-white flex items-center gap-1.5">
          <Mail className="w-3.5 h-3.5 text-[#119ec0] shrink-0" aria-hidden="true" />
          <span>{t.footer.newsletterHeading}</span>
        </p>
        <p className="text-xs text-white/65 leading-relaxed">{t.footer.newsletterSubtitle}</p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-2"
        noValidate
        data-testid="footer-newsletter-form"
      >
        <div className="sr-only" aria-hidden="true">
          <label htmlFor="footer-newsletter-hp">Website</label>
          <input
            id="footer-newsletter-hp"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <label htmlFor="footer-newsletter" className="sr-only">
            {t.common.emailPlaceholder}
          </label>
          <input
            id="footer-newsletter"
            type="email"
            inputMode="email"
            autoComplete="email"
            value={email}
            disabled={isSubmitting}
            aria-invalid={Boolean(error)}
            aria-describedby={feedbackId}
            onChange={(e) => {
              setEmail(e.target.value);
              if (error) setError('');
              if (status !== 'idle') setStatus('idle');
            }}
            placeholder={t.common.emailPlaceholder}
            data-testid="footer-newsletter-input"
            className={`flex-1 min-w-0 px-3.5 py-2.5 rounded-xl bg-[#17152d] border text-sm text-white placeholder:text-white/45 focus:outline-none transition-colors disabled:opacity-60 ${
              error
                ? 'border-rose-400/70 focus:border-rose-400'
                : 'border-white/15 focus:border-[#119ec0]'
            }`}
          />
          <button
            type="submit"
            disabled={isSubmitting}
            data-testid="footer-newsletter-submit"
            className="px-4 py-2.5 rounded-xl bg-[#119ec0] hover:bg-[#0e85a3] disabled:opacity-65 text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                <span>{t.footer.newsletterSubmitting}</span>
              </>
            ) : (
              <>
                <Send className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.common.subscribe}</span>
              </>
            )}
          </button>
        </div>

        {error && (
          <p
            id="footer-newsletter-error"
            role="alert"
            data-testid="footer-newsletter-error"
            className="text-xs font-medium text-rose-300"
          >
            {error}
          </p>
        )}

        {status !== 'idle' && (
          <p
            id="footer-newsletter-status"
            role="status"
            data-testid="footer-newsletter-success"
            className="text-xs font-medium text-[#119ec0] flex items-center gap-1.5"
          >
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>
              {status === 'already_subscribed'
                ? t.footer.newsletterAlreadySubscribed
                : t.footer.newsletterSuccess}
            </span>
          </p>
        )}
      </form>
    </div>
  );
};
