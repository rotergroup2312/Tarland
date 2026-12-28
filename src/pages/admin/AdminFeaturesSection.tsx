import React, { useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  Eye,
  Heart,
  History,
  MessageCircle,
  Plane,
  Settings as SettingsIcon,
  ShoppingBag,
  ToggleRight,
} from 'lucide-react';
import { useTarland } from '../../context/TarlandContext';
import type { FeatureFlagKey } from '../../types/tarland';
import { formatAzn } from '../../utils/tarlandLogic';

const FLAG_META: Array<{
  key: FeatureFlagKey;
  title: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    key: 'cartEnabled',
    title: 'Səbət (Sepet)',
    desc: 'Çoxlu tur əlavə etmə, sərnişin/yer sayı tənzimləməsi, server stok və qiymət yoxlaması.',
    icon: ShoppingBag,
  },
  {
    key: 'cardPaymentEnabled',
    title: 'Kartla Onlayn Ödəniş (Stripe Checkout)',
    desc: 'Bağlı olduqda müştərilərə avtomatik olaraq "WhatsApp ilə Sifariş Ver" düyməsi göstərilir.',
    icon: CreditCard,
  },
  {
    key: 'wishlistEnabled',
    title: 'Favorilər (Wishlist)',
    desc: 'Tur kartlarında ürək ikonu, /favorilerim səhifəsi və müştəri girişində DB sinxronizasiyası.',
    icon: Heart,
  },
  {
    key: 'loadingScreenEnabled',
    title: 'Səyahət Yükləmə Ekranı',
    desc: 'Səhifə və məlumat yükləmələri zamanı göstərilən tematik səyahət gözləmə ekranı.',
    icon: Plane,
  },
];

export const AdminFeaturesSection: React.FC<{
  onOpenSettingsTab: () => void;
}> = ({ onOpenSettingsTab }) => {
  const {
    featureFlags,
    featureFlagAuditLogs,
    stripeStatus,
    checkoutOrders,
    settings,
    updateFeatureFlags,
    triggerLoadingPreview,
    pushToast,
  } = useTarland();

  const [savingKey, setSavingKey] = useState<FeatureFlagKey | null>(null);

  const handleToggle = async (key: FeatureFlagKey) => {
    setSavingKey(key);
    try {
      await updateFeatureFlags({ [key]: !featureFlags[key] });
    } catch (err) {
      pushToast('Xəta', (err as Error).message || 'Parametr yenilənmədi.', 'dark');
    } finally {
      setSavingKey(null);
    }
  };

  return (
    <div className="space-y-6" data-testid="admin-features-section">
      {/* Feature Switches Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {FLAG_META.map((item) => {
          const Icon = item.icon;
          const enabled = featureFlags[item.key];
          const busy = savingKey === item.key;

          return (
            <div
              key={item.key}
              className="rounded-2xl bg-white border border-[#17152d]/10 p-5 card-shadow flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#119ec0]/12 text-[#119ec0] flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={enabled}
                    aria-label={item.title}
                    disabled={busy}
                    data-testid={`flag-switch-${item.key}`}
                    onClick={() => handleToggle(item.key)}
                    className={`relative inline-flex h-7 w-13 shrink-0 items-center rounded-full transition-colors cursor-pointer disabled:opacity-60 ${
                      enabled ? 'bg-[#119ec0]' : 'bg-[#17152d]/20'
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform ${
                        enabled ? 'translate-x-7' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                <div>
                  <h2 className="text-base font-bold text-[#17152d]">{item.title}</h2>
                  <p className="text-xs text-[#8a88a0] leading-relaxed mt-1">{item.desc}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-[#17152d]/8 flex items-center justify-between gap-2 text-xs">
                {item.key === 'loadingScreenEnabled' ? (
                  <button
                    type="button"
                    disabled={!enabled}
                    onClick={() => triggerLoadingPreview(1800)}
                    data-testid="preview-loading-screen-btn"
                    className="px-2.5 py-1 rounded-lg border border-[#17152d]/12 hover:border-[#119ec0] text-[11px] font-semibold text-[#17152d] inline-flex items-center gap-1 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    <Eye className="w-3 h-3 text-[#119ec0]" aria-hidden="true" />
                    Önizlə
                  </button>
                ) : (
                  <span className="text-[#8a88a0]">Cari vəziyyət</span>
                )}
                <span
                  data-testid={`flag-status-${item.key}`}
                  className={`px-2.5 py-0.5 rounded-lg font-bold ${
                    enabled
                      ? 'bg-[#119ec0]/15 text-[#119ec0]'
                      : 'bg-[#17152d]/8 text-[#17152d]'
                  }`}
                >
                  {enabled ? 'AKTİV (Açıq)' : 'DEAKTİV (Bağlı)'}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Stripe Configuration & WhatsApp Fallback Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-white border border-[#17152d]/10 p-6 card-shadow space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-[#17152d] flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-[#119ec0]" aria-hidden="true" />
              Stripe Ödəniş İnteqrasiyası (.env)
            </h3>
            <span
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                stripeStatus.configured
                  ? 'bg-[#119ec0]/15 text-[#119ec0]'
                  : 'bg-[#17152d]/8 text-[#8a88a0]'
              }`}
            >
              {stripeStatus.mode === 'live'
                ? 'Canlı Mod'
                : stripeStatus.mode === 'test'
                  ? 'Test Modu'
                  : 'Açar təyin edilməyib'}
            </span>
          </div>
          <p className="text-xs text-[#8a88a0] leading-relaxed">
            Kart məlumatları heç vaxt serverdə saxlanmır. Ödənişlər yalnız server{' '}
            <code className="text-[#17152d] font-semibold">.env</code> içindəki{' '}
            <code className="text-[#17152d] font-semibold">STRIPE_SECRET_KEY</code> və{' '}
            <code className="text-[#17152d] font-semibold">STRIPE_WEBHOOK_SECRET</code> ilə Stripe
            Hosted Checkout üzərindən təsdiqlənir.
          </p>
          <div className="text-xs flex items-center gap-2 text-[#17152d]">
            <CheckCircle2 className="w-4 h-4 text-[#119ec0] shrink-0" aria-hidden="true" />
            <span>
              Webhook: {stripeStatus.webhookConfigured ? 'Doğrulama aktivdir' : 'STRIPE_WEBHOOK_SECRET gözlənilir'}
            </span>
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-[#17152d]/10 p-6 card-shadow space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-bold text-[#17152d] flex items-center gap-2">
              <MessageCircle className="w-4 h-4 text-[#119ec0]" aria-hidden="true" />
              WhatsApp Yedək Akışı
            </h3>
            <button
              type="button"
              onClick={onOpenSettingsTab}
              className="px-3 py-1.5 rounded-lg border border-[#17152d]/12 hover:border-[#119ec0] text-xs font-semibold text-[#17152d] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <SettingsIcon className="w-3.5 h-3.5 text-[#119ec0]" />
              Şablonu redaktə et
            </button>
          </div>
          <p className="text-xs text-[#8a88a0]">
            Aktiv WhatsApp nömrəsi:{' '}
            <strong className="text-[#17152d] tabular-nums">{settings.whatsappNumber}</strong>
          </p>
          <pre className="rounded-xl bg-[#fcf8ff] border border-[#17152d]/10 p-3 text-[11px] font-mono text-[#17152d]/80 overflow-x-auto whitespace-pre-wrap">
            {settings.whatsappTemplate}
          </pre>
        </div>
      </div>

      {/* Audit Log History */}
      <div className="rounded-2xl bg-white border border-[#17152d]/10 p-6 card-shadow space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-[#17152d] flex items-center gap-2">
              <History className="w-4 h-4 text-[#119ec0]" aria-hidden="true" />
              Funksiya Dəyişiklik Jurnalı (Audit Log)
            </h3>
            <p className="text-xs text-[#8a88a0]">
              Yalnız Super Admin tərəfindən edilən aktivləşdirmə və deaktivasiya əməliyyatları qeydə alınır.
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-lg bg-[#fcf8ff] border border-[#17152d]/10 text-xs font-bold tabular-nums">
            {featureFlagAuditLogs.length} qeyd
          </span>
        </div>

        {featureFlagAuditLogs.length === 0 ? (
          <p className="text-xs text-[#8a88a0] py-4 text-center">
            Hələ heç bir funksiya dəyişikliyi qeydə alınmayıb.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs" data-testid="feature-audit-table">
              <thead>
                <tr className="border-b border-[#17152d]/10 text-[11px] uppercase tracking-wider text-[#8a88a0]">
                  <th className="py-2.5 px-2">Funksiya</th>
                  <th className="py-2.5 px-2">Dəyişiklik</th>
                  <th className="py-2.5 px-2">Admin</th>
                  <th className="py-2.5 px-2">Rol</th>
                  <th className="py-2.5 px-2 text-right">Tarix</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#17152d]/8">
                {featureFlagAuditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-[#fcf8ff]">
                    <td className="py-2.5 px-2 font-bold text-[#17152d]">{log.flagKey}</td>
                    <td className="py-2.5 px-2 tabular-nums">
                      <span className="text-[#8a88a0]">{log.oldValue ? 'Açıq' : 'Bağlı'}</span>
                      {' → '}
                      <span className="font-bold text-[#119ec0]">
                        {log.newValue ? 'Açıq' : 'Bağlı'}
                      </span>
                    </td>
                    <td className="py-2.5 px-2 text-[#17152d]">{log.changedByEmail}</td>
                    <td className="py-2.5 px-2 text-[#8a88a0]">{log.changedByRole}</td>
                    <td className="py-2.5 px-2 text-right text-[#8a88a0] tabular-nums">
                      {log.createdAt.replace('T', ' ').slice(0, 19)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Recent Card Checkout Orders Preview */}
      {checkoutOrders.length > 0 && (
        <div className="rounded-2xl bg-white border border-[#17152d]/10 p-6 card-shadow space-y-3">
          <h3 className="text-base font-bold text-[#17152d] flex items-center gap-2">
            <ToggleRight className="w-4 h-4 text-[#119ec0]" aria-hidden="true" />
            Son Kart Ödənişi Sifarişləri ({checkoutOrders.length})
          </h3>
          <div className="space-y-2.5">
            {checkoutOrders.slice(0, 5).map((ord) => (
              <div
                key={ord.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#fcf8ff] border border-[#17152d]/8 px-4 py-3 text-xs"
              >
                <div>
                  <p className="font-bold text-[#17152d]">
                    {ord.customerName} ({ord.customerEmail})
                  </p>
                  <p className="text-[#8a88a0] tabular-nums">
                    {ord.id} · {ord.items.length} tur
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="px-2.5 py-0.5 rounded-lg bg-[#119ec0]/15 text-[#119ec0] font-bold uppercase">
                    {ord.status}
                  </span>
                  <span className="font-extrabold text-[#17152d] tabular-nums">
                    {formatAzn(ord.subtotal)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
