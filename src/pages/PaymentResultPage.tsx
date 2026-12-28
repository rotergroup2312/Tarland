import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  ShoppingBag,
  XCircle,
} from 'lucide-react';
import { useTarland } from '../context/TarlandContext';
import type { CheckoutOrder } from '../types/tarland';
import { formatAzn } from '../utils/tarlandLogic';
import { SeoUpdater } from '../components/ui/DesignSystem';

export const PaymentResultPage: React.FC<{
  outcome: 'success' | 'cancelled' | 'error';
}> = ({ outcome }) => {
  const {
    t,
    navigate,
    openCartDrawer,
    featureFlags,
    beginUiWait,
    endUiWait,
    customerToken,
    getGuestSessionId,
    clearGuestCart,
  } = useTarland();
  const [order, setOrder] = useState<CheckoutOrder | null>(null);
  const [loading, setLoading] = useState(false);

  const cDict = t.commerce;

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const orderId = params.get('order_id');
    const sessionId = params.get('session_id');
    if (!orderId) return;

    let active = true;
    setLoading(true);
    beginUiWait();
    const qs = sessionId ? `?session_id=${encodeURIComponent(sessionId)}` : '';
    const headers: Record<string, string> = {
      'X-Guest-Session': getGuestSessionId(),
    };
    if (customerToken) {
      headers.Authorization = `Bearer ${customerToken}`;
    }

    fetch(`/api/checkout/orders/${encodeURIComponent(orderId)}${qs}`, {
      credentials: 'include',
      headers,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.order) {
          setOrder(data.order);
          if (outcome === 'success' && data.order.status === 'paid') {
            clearGuestCart();
          }
        }
      })
      .catch(() => {})
      .finally(() => {
        endUiWait();
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [beginUiWait, endUiWait, customerToken, getGuestSessionId, clearGuestCart, outcome]);

  const title =
    outcome === 'success'
      ? cDict.resultSuccessTitle
      : outcome === 'cancelled'
        ? cDict.resultCancelTitle
        : cDict.resultErrorTitle;

  const desc =
    outcome === 'success'
      ? cDict.resultSuccessDesc
      : outcome === 'cancelled'
        ? cDict.resultCancelDesc
        : cDict.resultErrorDesc;

  const statusLabel = (status: CheckoutOrder['status']) => {
    switch (status) {
      case 'paid':
        return cDict.statusPaid;
      case 'cancelled':
        return cDict.statusCancelled;
      case 'failed':
        return cDict.statusFailed;
      case 'pending_payment':
      default:
        return cDict.statusPending;
    }
  };

  return (
    <section className="min-h-[70vh] bg-[#fcf8ff] py-16 px-4 flex items-center justify-center">
      <SeoUpdater title={title} description={desc} />

      <div
        data-testid={`payment-result-${outcome}`}
        className="w-full max-w-xl bg-white rounded-3xl border border-[#17152d]/10 overlay-shadow p-7 sm:p-9 space-y-6"
      >
        <div className="text-center space-y-3">
          <div
            className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto ${
              outcome === 'success'
                ? 'bg-[#119ec0]/15 text-[#119ec0]'
                : outcome === 'cancelled'
                  ? 'bg-[#17152d]/10 text-[#17152d]'
                  : 'bg-[#17152d] text-white'
            }`}
          >
            {outcome === 'success' ? (
              <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
            ) : outcome === 'cancelled' ? (
              <XCircle className="w-8 h-8" aria-hidden="true" />
            ) : (
              <AlertTriangle className="w-8 h-8" aria-hidden="true" />
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#17152d]">{title}</h1>
          <p className="text-sm text-[#8a88a0] max-w-md mx-auto leading-relaxed">{desc}</p>
        </div>

        {loading && (
          <p className="text-center text-xs text-[#8a88a0]">{t.common.loading}</p>
        )}

        {order && (
          <div className="rounded-2xl bg-[#fcf8ff] border border-[#17152d]/10 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#17152d]/10">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8a88a0]">
                  {cDict.orderIdLabel}
                </p>
                <p className="text-sm font-bold text-[#17152d] tabular-nums">{order.id}</p>
              </div>
              <div className="text-right">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8a88a0]">
                  {cDict.orderStatusLabel}
                </p>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#119ec0]/15 text-[#119ec0] text-xs font-bold">
                  <CreditCard className="w-3.5 h-3.5" aria-hidden="true" />
                  {statusLabel(order.status)}
                </span>
              </div>
            </div>

            {order.items.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[#17152d]">
                  {cDict.orderItemsTitle}
                </p>
                <ul className="space-y-2 text-xs">
                  {order.items.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-3 bg-white rounded-xl px-3.5 py-2.5 border border-[#17152d]/8"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-[#17152d] truncate">{item.tourTitle}</p>
                        <p className="text-[#8a88a0] tabular-nums">
                          {item.travelDate} · {item.guests * item.quantity} {cDict.cartGuestsUnit}
                        </p>
                      </div>
                      <span className="font-bold text-[#17152d] tabular-nums shrink-0">
                        {formatAzn(item.lineTotal)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex items-center justify-between pt-3 border-t border-[#17152d]/10">
              <span className="text-sm font-semibold text-[#8a88a0]">{cDict.orderTotalLabel}</span>
              <span className="text-xl font-extrabold text-[#119ec0] tabular-nums">
                {formatAzn(order.subtotal)}
              </span>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate('/turlar')}
            className="px-5 py-3 rounded-xl bg-[#17152d] hover:bg-[#1f1c3b] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            {cDict.backToToursBtn}
          </button>

          {outcome !== 'success' && featureFlags.cartEnabled && (
            <button
              type="button"
              onClick={() => {
                navigate('/turlar');
                openCartDrawer();
              }}
              className="px-5 py-3 rounded-xl bg-[#119ec0] hover:bg-[#0e85a3] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              {cDict.retryCartBtn}
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
