import React, { useState } from 'react';
import { LogOut, Mail, Phone, ShieldCheck, User, X } from 'lucide-react';
import { useTarland } from '../../context/TarlandContext';
import { customerLoginSchema } from '../../utils/commerceLogic';

export const CustomerAuthModal: React.FC = () => {
  const {
    customerAuthModalOpen,
    closeCustomerAuthModal,
    customerUser,
    loginCustomer,
    logoutCustomer,
    t,
  } = useTarland();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!customerAuthModalOpen) return null;

  const cDict = t.commerce;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const parsed = customerLoginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'E-poçt və ya şifrə yanlışdır.');
      return;
    }

    setSubmitting(true);
    try {
      await loginCustomer(parsed.data.email, parsed.data.password);
      setPassword('');
    } catch (err) {
      setError((err as Error).message || 'Giriş alınmadı.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="customer-auth-title"
    >
      <div
        className="fixed inset-0 bg-[#17152d]/70 backdrop-blur-sm"
        onClick={closeCustomerAuthModal}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-md mx-auto bg-white rounded-2xl overlay-shadow overflow-hidden flex flex-col max-h-[90vh]">
        <div className="bg-[#17152d] text-white px-6 py-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-[#119ec0]/20 text-[#119ec0] flex items-center justify-center shrink-0">
              <User className="w-5 h-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 id="customer-auth-title" className="text-base font-bold leading-snug truncate">
                {customerUser ? customerUser.fullName : cDict.authTitleLogin}
              </h2>
              <p className="text-xs text-white/65 truncate">
                {customerUser ? customerUser.email : cDict.wishlistSyncBanner}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeCustomerAuthModal}
            aria-label={t.common.close}
            className="w-9 h-9 rounded-xl bg-[#1f1c3b] text-white/80 hover:text-white flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5">
          {customerUser ? (
            <div className="space-y-4">
              <div className="rounded-2xl bg-[#fcf8ff] border border-[#17152d]/10 p-4 space-y-2 text-sm">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#119ec0]">
                  {cDict.authSignedInAs}
                </p>
                <p className="font-bold text-[#17152d]">{customerUser.fullName}</p>
                <p className="text-xs text-[#8a88a0] flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-[#119ec0]" aria-hidden="true" />
                  {customerUser.email}
                </p>
                {customerUser.phone && (
                  <p className="text-xs text-[#8a88a0] flex items-center gap-1.5 tabular-nums">
                    <Phone className="w-3.5 h-3.5 text-[#119ec0]" aria-hidden="true" />
                    {customerUser.phone}
                  </p>
                )}
              </div>

              <button
                type="button"
                data-testid="customer-logout-btn"
                onClick={() => {
                  logoutCustomer();
                  closeCustomerAuthModal();
                }}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#17152d] hover:bg-[#1f1c3b] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                {cDict.authLogoutBtn}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate data-testid="customer-login-form">
              <div>
                <label htmlFor="cust-email" className="block text-xs font-semibold text-[#17152d] mb-1">
                  {cDict.authEmailLabel}
                </label>
                <input
                  id="cust-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="input-brand w-full px-3.5 py-2.5 text-sm text-[#17152d]"
                />
              </div>

              <div>
                <label htmlFor="cust-password" className="block text-xs font-semibold text-[#17152d] mb-1">
                  {cDict.authPasswordLabel}
                </label>
                <input
                  id="cust-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="input-brand w-full px-3.5 py-2.5 text-sm text-[#17152d]"
                />
              </div>

              {error && (
                <p className="text-xs font-semibold text-[#17152d] bg-[#119ec0]/10 border border-[#119ec0]/30 rounded-xl px-3 py-2">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                data-testid="customer-auth-submit"
                className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#119ec0] hover:bg-[#0e85a3] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cyan-glow transition-colors cursor-pointer disabled:opacity-60"
              >
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                {submitting ? t.common.loading : cDict.authSubmitLogin}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
