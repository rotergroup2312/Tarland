import React, { useEffect, useState } from 'react';
import {
  CreditCard,
  ExternalLink,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { useTarland } from '../../context/TarlandContext';
import { formatAzn, getLocalized } from '../../utils/tarlandLogic';
import { SafeImage } from '../ui/SafeImage';

export const CartDrawer: React.FC = () => {
  const {
    locale,
    t,
    featureFlags,
    stripeStatus,
    cartSummary,
    cartDrawerOpen,
    closeCartDrawer,
    updateCartItem,
    removeCartItem,
    customerUser,
    startStripeCheckout,
    submitCartWhatsAppFallback,
    navigate,
  } = useTarland();

  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [submittingStripe, setSubmittingStripe] = useState(false);
  const [submittingWa, setSubmittingWa] = useState(false);
  const [stripeUnavailable, setStripeUnavailable] = useState(false);
  const [whatsappFallbackUrl, setWhatsappFallbackUrl] = useState<string | null>(null);

  useEffect(() => {
    if (customerUser) {
      setCustomerName((prev) => prev || customerUser.fullName);
      setCustomerEmail((prev) => prev || customerUser.email);
      setCustomerPhone((prev) => prev || customerUser.phone || '');
    }
  }, [customerUser]);

  useEffect(() => {
    if (!cartDrawerOpen) {
      setError('');
      setWhatsappFallbackUrl(null);
      setStripeUnavailable(false);
    }
  }, [cartDrawerOpen]);

  if (!cartDrawerOpen || !featureFlags.cartEnabled) return null;

  const cDict = t.commerce;

  const handlePayByCard = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setStripeUnavailable(false);
    setWhatsappFallbackUrl(null);

    if (customerName.trim().length < 2 || !customerEmail.includes('@') || customerPhone.trim().length < 7) {
      setError('Ad, e-poçt və əlaqə telefonunu düzgün doldurun.');
      return;
    }

    setSubmittingStripe(true);
    try {
      const session = await startStripeCheckout({
        mode: 'cart',
        customerName: customerName.trim(),
        customerEmail: customerEmail.trim(),
        customerPhone: customerPhone.trim(),
        note: note.trim(),
      });
      if (session.url) {
        window.location.assign(session.url);
      }
    } catch (err) {
      const typedErr = err as Error & { code?: string };
      if (typedErr.code === 'STRIPE_NOT_CONFIGURED') {
        setStripeUnavailable(true);
      }
      setError(typedErr.message || cDict.stripeMissingNotice);
    } finally {
      setSubmittingStripe(false);
    }
  };

  const handleWhatsAppFallback = async () => {
    setError('');
    if (customerName.trim().length < 2 || customerPhone.trim().length < 7) {
      setError('WhatsApp sifarişi üçün ad və telefon nömrəsi daxil edin.');
      return;
    }
    setSubmittingWa(true);
    try {
      const { url } = await submitCartWhatsAppFallback({
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        note: note.trim(),
      });
      setWhatsappFallbackUrl(url);
    } finally {
      setSubmittingWa(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
      data-testid="cart-drawer"
    >
      <div
        className="fixed inset-0 bg-[#17152d]/65 backdrop-blur-sm"
        onClick={closeCartDrawer}
        aria-hidden="true"
      />

      <aside className="relative z-10 w-full max-w-md bg-white h-full flex flex-col overlay-shadow">
        {/* Header */}
        <div className="bg-[#17152d] text-white px-5 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-[#119ec0]/20 text-[#119ec0] flex items-center justify-center shrink-0">
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            </span>
            <div>
              <h2 id="cart-drawer-title" className="text-base font-bold leading-snug">
                {cDict.cartDrawerTitle}
              </h2>
              <p className="text-[11px] text-white/65 tabular-nums">
                {cartSummary.itemCount} {cDict.cartItemsUnit} · {cartSummary.totalGuests} {cDict.cartGuestsUnit}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeCartDrawer}
            aria-label={t.common.close}
            className="w-9 h-9 rounded-xl bg-[#1f1c3b] text-white/80 hover:text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Cart Items + Checkout Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {cartSummary.items.length === 0 ? (
            <div className="text-center py-12 space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-[#fcf8ff] border border-[#17152d]/10 text-[#119ec0] flex items-center justify-center mx-auto">
                <ShoppingBag className="w-7 h-7" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-[#17152d]">{cDict.cartEmptyTitle}</h3>
                <p className="text-xs text-[#8a88a0] max-w-xs mx-auto">{cDict.cartEmptyDesc}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  closeCartDrawer();
                  navigate('/turlar');
                }}
                className="px-5 py-2.5 rounded-xl bg-[#119ec0] hover:bg-[#0e85a3] text-white text-xs font-semibold cursor-pointer"
              >
                {cDict.wishlistExploreBtn}
              </button>
            </div>
          ) : (
            <>
              <div className="space-y-3" data-testid="cart-items-list">
                {cartSummary.items.map((item) => {
                  const title = getLocalized(item.title, locale);
                  const dest = getLocalized(item.destination, locale);
                  return (
                    <div
                      key={item.id}
                      data-testid={`cart-item-${item.tourId}`}
                      className="rounded-2xl bg-[#fcf8ff] border border-[#17152d]/10 p-3.5 space-y-3"
                    >
                      <div className="flex items-start gap-3">
                        <SafeImage
                          src={item.coverImage}
                          alt={title}
                          className="w-16 h-16 rounded-xl object-cover shrink-0 bg-[#17152d]"
                        />
                        <div className="min-w-0 flex-1">
                          <button
                            type="button"
                            onClick={() => {
                              closeCartDrawer();
                              navigate(`/turlar/${item.slug}`);
                            }}
                            className="text-sm font-bold text-[#17152d] hover:text-[#119ec0] text-left line-clamp-1 cursor-pointer"
                          >
                            {title}
                          </button>
                          <p className="text-xs text-[#8a88a0]">
                            {dest} · {cDict.cartDateLabel} {item.travelDate || '-'}
                          </p>
                          <p className="text-xs font-semibold text-[#119ec0] tabular-nums mt-0.5">
                            {formatAzn(item.unitPrice)} × {item.guests * item.quantity} ={' '}
                            <span className="text-[#17152d] font-bold">
                              {formatAzn(item.lineTotal)}
                            </span>
                          </p>
                        </div>
                        <button
                          type="button"
                          aria-label={cDict.cartRemoveAria}
                          onClick={() => removeCartItem(item.id)}
                          className="w-8 h-8 rounded-lg bg-white border border-[#17152d]/10 text-[#8a88a0] hover:text-[#17152d] flex items-center justify-center shrink-0 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-[#17152d]/8">
                        <span className="text-[11px] font-medium text-[#8a88a0] tabular-nums">
                          {cDict.spotsLeftLabel} {item.maxSpots}
                        </span>
                        <div className="inline-flex items-center gap-2 bg-white border border-[#17152d]/12 rounded-xl px-2 py-1">
                          <button
                            type="button"
                            aria-label={cDict.cartDecreaseAria}
                            disabled={item.guests <= 1}
                            onClick={() =>
                              updateCartItem(item.id, {
                                guests: Math.max(1, item.guests - 1),
                              })
                            }
                            className="w-7 h-7 rounded-lg bg-[#fcf8ff] hover:bg-[#119ec0]/15 text-[#17152d] flex items-center justify-center disabled:opacity-40 cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-xs font-bold text-[#17152d] tabular-nums min-w-[60px] text-center">
                            {item.guests} {cDict.cartGuestsUnit}
                          </span>
                          <button
                            type="button"
                            aria-label={cDict.cartIncreaseAria}
                            disabled={item.guests * item.quantity >= item.maxSpots}
                            onClick={() =>
                              updateCartItem(item.id, {
                                guests: Math.min(item.maxSpots, item.guests + 1),
                              })
                            }
                            className="w-7 h-7 rounded-lg bg-[#fcf8ff] hover:bg-[#119ec0]/15 text-[#17152d] flex items-center justify-center disabled:opacity-40 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Customer Contact & Payment / Fallback Form */}
              <form onSubmit={handlePayByCard} className="space-y-3 pt-2 border-t border-[#17152d]/10" noValidate>
                <div>
                  <label htmlFor="cart-cust-name" className="block text-xs font-semibold text-[#17152d] mb-1">
                    {cDict.checkoutNameLabel}
                  </label>
                  <input
                    id="cart-cust-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder={t.orderModal.fullNamePlaceholder}
                    className="input-brand w-full px-3 py-2 text-sm text-[#17152d]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="cart-cust-email" className="block text-xs font-semibold text-[#17152d] mb-1">
                      {cDict.checkoutEmailLabel}
                    </label>
                    <input
                      id="cart-cust-email"
                      type="email"
                      required={featureFlags.cardPaymentEnabled}
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="input-brand w-full px-3 py-2 text-sm text-[#17152d]"
                    />
                  </div>
                  <div>
                    <label htmlFor="cart-cust-phone" className="block text-xs font-semibold text-[#17152d] mb-1">
                      {cDict.checkoutPhoneLabel}
                    </label>
                    <input
                      id="cart-cust-phone"
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="+994 50 000 00 00"
                      className="input-brand w-full px-3 py-2 text-sm text-[#17152d] tabular-nums"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="cart-cust-note" className="block text-xs font-semibold text-[#17152d] mb-1">
                    {cDict.checkoutNoteLabel}
                  </label>
                  <textarea
                    id="cart-cust-note"
                    rows={2}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    className="input-brand w-full px-3 py-2 text-xs text-[#17152d] resize-none"
                  />
                </div>

                {error && (
                  <p className="text-xs font-semibold text-[#17152d] bg-[#119ec0]/10 border border-[#119ec0]/30 rounded-xl px-3 py-2">
                    {error}
                  </p>
                )}

                {(stripeUnavailable || (featureFlags.cardPaymentEnabled && !stripeStatus.configured)) && (
                  <p className="text-xs text-[#8a88a0] bg-[#fcf8ff] border border-[#17152d]/10 rounded-xl px-3 py-2">
                    {cDict.stripeMissingNotice}
                  </p>
                )}

                {whatsappFallbackUrl && (
                  <a
                    href={whatsappFallbackUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="cart-whatsapp-external-link"
                    className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#119ec0] text-white text-xs font-bold inline-flex items-center justify-center gap-2 cyan-glow"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    {t.orderModal.openWhatsappBtn}
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                )}

                <div className="pt-2 space-y-2">
                  <div className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-[#fcf8ff] border border-[#17152d]/10">
                    <span className="text-xs font-semibold text-[#8a88a0]">
                      {cDict.cartSubtotalLabel}
                    </span>
                    <span
                      data-testid="cart-subtotal"
                      className="text-lg font-extrabold text-[#17152d] tabular-nums"
                    >
                      {formatAzn(cartSummary.subtotal)}
                    </span>
                  </div>

                  {featureFlags.cardPaymentEnabled && stripeStatus.configured && (
                    <button
                      type="submit"
                      disabled={submittingStripe}
                      data-testid="cart-pay-by-card-btn"
                      className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#119ec0] hover:bg-[#0e85a3] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cyan-glow transition-colors cursor-pointer disabled:opacity-60"
                    >
                      <CreditCard className="w-4 h-4" aria-hidden="true" />
                      {submittingStripe ? cDict.processingPayBtn : cDict.payByCardBtn}
                    </button>
                  )}

                  {(!featureFlags.cardPaymentEnabled || !stripeStatus.configured || stripeUnavailable) && !whatsappFallbackUrl && (
                    <button
                      type="button"
                      disabled={submittingWa}
                      onClick={handleWhatsAppFallback}
                      data-testid="cart-whatsapp-fallback-btn"
                      className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#119ec0] hover:bg-[#0e85a3] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cyan-glow transition-colors cursor-pointer disabled:opacity-60"
                    >
                      <MessageCircle className="w-4 h-4" aria-hidden="true" />
                      {submittingWa ? t.orderModal.submittingBtn : cDict.whatsappFallbackBtn}
                    </button>
                  )}
                </div>
              </form>
            </>
          )}
        </div>
      </aside>
    </div>
  );
};
