import React, { useEffect, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  ExternalLink,
  MessageCircle,
  Minus,
  Plus,
  Users,
  X,
} from 'lucide-react';
import { useTarland } from '../../context/TarlandContext';
import type { WhatsAppOrder } from '../../types/tarland';
import {
  calculateTotalPrice,
  formatAzn,
  whatsappOrderSchema,
} from '../../utils/tarlandLogic';

export const FloatingWhatsAppButton: React.FC = () => {
  const { openOrderModal, routePath, t } = useTarland();
  if (routePath.startsWith('/admin')) return null;

  return (
    <button
      type="button"
      aria-label={t.orderModal.floatingAria}
      onClick={() =>
        openOrderModal({
          itemType: 'custom',
          itemId: 'floating-wa',
          itemTitle: t.orderModal.floatingTitle,
          itemUrl: window.location.href,
          unitPrice: 0,
          defaultGuests: 2,
        })
      }
      className="fixed bottom-5 right-5 md:bottom-8 md:right-8 z-40 w-14 h-14 rounded-full bg-[#119ec0] hover:bg-[#0e85a3] text-white flex items-center justify-center cyan-glow cyan-glow-hover transition-transform duration-200 hover:scale-105 cursor-pointer"
    >
      <MessageCircle className="w-6 h-6" aria-hidden="true" />
    </button>
  );
};

export const WhatsAppOrderModal: React.FC = () => {
  const { orderModalTarget, closeOrderModal, submitWhatsAppOrder, t } = useTarland();
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [travelDate, setTravelDate] = useState('2026-06-15');
  const [guests, setGuests] = useState(2);
  const [note, setNote] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<WhatsAppOrder | null>(null);

  useEffect(() => {
    if (orderModalTarget) {
      setTravelDate(orderModalTarget.defaultDate || '2026-06-15');
      setGuests(orderModalTarget.defaultGuests || 2);
      setErrors({});
      setCreatedOrder(null);
    }
  }, [orderModalTarget]);

  if (!orderModalTarget) return null;

  const totalPrice = calculateTotalPrice(orderModalTarget.unitPrice, guests);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    const parsed = whatsappOrderSchema.safeParse({
      customerName,
      customerPhone,
      travelDate,
      guests,
      note,
      honeypot,
    });

    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      parsed.error.issues.forEach((issue) => {
        const key = String(issue.path[0] || 'form');
        fieldErrors[key] = issue.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setSubmitting(true);
    try {
      const order = await submitWhatsAppOrder({
        target: orderModalTarget,
        customerName: parsed.data.customerName,
        customerPhone: parsed.data.customerPhone,
        travelDate: parsed.data.travelDate,
        guests: parsed.data.guests,
        note: parsed.data.note,
      });
      setCreatedOrder(order);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wa-modal-title"
    >
      <div
        className="fixed inset-0 bg-[#17152d]/70 backdrop-blur-sm"
        onClick={closeOrderModal}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-lg mx-auto bg-white rounded-2xl overlay-shadow overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="bg-[#17152d] text-white px-6 py-5 flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#119ec0] mb-1">
              {t.orderModal.modalKicker}
            </p>
            <h2 id="wa-modal-title" className="text-lg font-bold leading-snug">
              {orderModalTarget.itemTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeOrderModal}
            aria-label={t.orderModal.closeAria}
            className="w-9 h-9 rounded-xl bg-[#1f1c3b] text-white/80 hover:text-white flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto">
          {createdOrder ? (
            <div className="text-center py-4 space-y-5">
              <div className="w-14 h-14 rounded-2xl bg-[#119ec0]/15 text-[#119ec0] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-xl font-bold text-[#17152d]">
                  {t.orderModal.successTitle}
                </h3>
                <p className="text-sm text-[#8a88a0]">
                  {t.orderModal.orderCodeLabel}{' '}
                  <strong className="text-[#17152d] tabular-nums">{createdOrder.id}</strong>.{' '}
                  {t.orderModal.successDescAfterCode}
                </p>
              </div>

              <div className="rounded-2xl bg-[#fcf8ff] border border-[#17152d]/8 p-4 text-left text-xs text-[#17152d] space-y-1.5">
                <p>
                  <span className="text-[#8a88a0]">{t.orderModal.customerLabel}</span>{' '}
                  <strong>{createdOrder.customerName}</strong> ({createdOrder.customerPhone})
                </p>
                <p>
                  <span className="text-[#8a88a0]">{t.orderModal.dateGuestsLabel}</span>{' '}
                  {createdOrder.travelDate} · {createdOrder.guests} {t.common.perPerson}
                </p>
                {createdOrder.totalPrice > 0 && (
                  <p className="tabular-nums">
                    <span className="text-[#8a88a0]">{t.orderModal.estimatedTotalLabel}</span>{' '}
                    <strong className="text-[#119ec0]">{formatAzn(createdOrder.totalPrice)}</strong>
                  </p>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <a
                  href={createdOrder.whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 min-h-[46px] px-5 py-3 rounded-xl bg-[#119ec0] hover:bg-[#0e85a3] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cyan-glow"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  {t.orderModal.openWhatsappBtn}
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={closeOrderModal}
                  className="min-h-[46px] px-5 py-3 rounded-xl border border-[#17152d]/15 text-[#17152d] text-sm font-semibold hover:bg-[#fcf8ff] cursor-pointer"
                >
                  {t.common.close}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {/* Price Summary Strip */}
              {orderModalTarget.unitPrice > 0 && (
                <div className="rounded-xl bg-[#fcf8ff] border border-[#17152d]/8 px-4 py-3 flex items-center justify-between">
                  <span className="text-xs text-[#8a88a0]">
                    {formatAzn(orderModalTarget.unitPrice, t.common.perPerson)} × {guests}
                  </span>
                  <span className="text-lg font-bold text-[#17152d] tabular-nums">
                    {formatAzn(totalPrice)}
                  </span>
                </div>
              )}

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
                  <label htmlFor="wa-name" className="block text-xs font-semibold text-[#17152d] mb-1.5">
                    {t.orderModal.fullNameLabel}
                  </label>
                  <input
                    id="wa-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder={t.orderModal.fullNamePlaceholder}
                    className="input-brand w-full px-3.5 py-2.5 text-sm text-[#17152d]"
                  />
                  {errors.customerName && (
                    <p className="text-xs text-[#119ec0] mt-1">{errors.customerName}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="wa-phone" className="block text-xs font-semibold text-[#17152d] mb-1.5">
                    {t.orderModal.phoneLabel}
                  </label>
                  <input
                    id="wa-phone"
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+994 50 000 00 00"
                    className="input-brand w-full px-3.5 py-2.5 text-sm text-[#17152d] tabular-nums"
                  />
                  {errors.customerPhone && (
                    <p className="text-xs text-[#119ec0] mt-1">{errors.customerPhone}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="wa-date" className="block text-xs font-semibold text-[#17152d] mb-1.5">
                    {t.orderModal.travelDateLabel}
                  </label>
                  <div className="relative">
                    <Calendar
                      className="w-4 h-4 text-[#119ec0] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="wa-date"
                      type="date"
                      value={travelDate}
                      onChange={(e) => setTravelDate(e.target.value)}
                      className="input-brand w-full pl-10 pr-3.5 py-2.5 text-sm text-[#17152d] tabular-nums"
                    />
                  </div>
                  {errors.travelDate && (
                    <p className="text-xs text-[#119ec0] mt-1">{errors.travelDate}</p>
                  )}
                </div>

                <div>
                  <span className="block text-xs font-semibold text-[#17152d] mb-1.5">
                    {t.orderModal.guestsLabel}
                  </span>
                  <div className="input-brand px-3 py-1.5 flex items-center justify-between">
                    <button
                      type="button"
                      aria-label={t.orderModal.decreaseAria}
                      onClick={() => setGuests((g) => Math.max(1, g - 1))}
                      className="w-8 h-8 rounded-lg bg-[#fcf8ff] hover:bg-[#119ec0]/15 text-[#17152d] flex items-center justify-center cursor-pointer"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="text-sm font-bold text-[#17152d] tabular-nums inline-flex items-center gap-1.5">
                      <Users className="w-4 h-4 text-[#119ec0]" aria-hidden="true" />
                      {guests} {t.common.perPerson}
                    </span>
                    <button
                      type="button"
                      aria-label={t.orderModal.increaseAria}
                      onClick={() => setGuests((g) => Math.min(50, g + 1))}
                      className="w-8 h-8 rounded-lg bg-[#fcf8ff] hover:bg-[#119ec0]/15 text-[#17152d] flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="wa-note" className="block text-xs font-semibold text-[#17152d] mb-1.5">
                  {t.orderModal.noteLabel}
                </label>
                <textarea
                  id="wa-note"
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={t.orderModal.notePlaceholder}
                  className="input-brand w-full px-3.5 py-2.5 text-sm text-[#17152d] resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#119ec0] hover:bg-[#0e85a3] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cyan-glow transition-colors cursor-pointer disabled:opacity-60"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                {submitting ? t.orderModal.submittingBtn : t.orderModal.continueWhatsappBtn}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
