import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Database,
  Eye,
  EyeOff,
  Globe,
  Layers,
  Lock,
  RefreshCw,
  Server,
  ShieldCheck,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { useTarland } from '../context/TarlandContext';
import { BrandLogo } from '../components/ui/BrandLogo';
import { SeoUpdater } from '../components/ui/DesignSystem';

interface RequirementCheckItem {
  id: string;
  label: string;
  required: string;
  current: string;
  passed: boolean;
  hint?: string;
}

const STEPS = [
  { id: 1, title: 'Gereksinimler', icon: Server },
  { id: 2, title: 'Veritabanı', icon: Database },
  { id: 3, title: 'Tablolar', icon: Layers },
  { id: 4, title: 'Yönetici', icon: UserCheck },
  { id: 5, title: 'Site Ayarları', icon: Globe },
  { id: 6, title: 'Tamamla', icon: ShieldCheck },
] as const;

function evaluateClientPasswordStrength(password: string) {
  const rules = {
    minLength: password.length >= 8,
    hasUpper: /[A-Z]/.test(password),
    hasLower: /[a-z]/.test(password),
    hasNumber: /\d/.test(password),
    hasSpecial: /[^A-Za-z0-9]/.test(password),
  };
  const score = Object.values(rules).filter(Boolean).length;
  const labels = ['Çok Zayıf', 'Çok Zayıf', 'Zayıf', 'Orta', 'Güçlü', 'Çok Güçlü'];
  return {
    valid: Object.values(rules).every(Boolean),
    score,
    label: labels[score] || 'Çok Zayıf',
    rules,
  };
}

export const InstallWizardPage: React.FC = () => {
  const { navigate } = useTarland();

  const [step, setStep] = useState<number>(1);
  const [checkingLock, setCheckingLock] = useState(true);
  const [csrfToken, setCsrfToken] = useState('');

  // Step 1: System requirements
  const [reqLoading, setReqLoading] = useState(false);
  const [requirements, setRequirements] = useState<RequirementCheckItem[]>([]);
  const [allReqsPassed, setAllReqsPassed] = useState(false);
  const [runtimeLabel, setRuntimeLabel] = useState('');

  // Step 2: Database config
  const [dbHost, setDbHost] = useState('127.0.0.1');
  const [dbPort, setDbPort] = useState('3306');
  const [dbName, setDbName] = useState('mytravel_db');
  const [dbUser, setDbUser] = useState('');
  const [dbPassword, setDbPassword] = useState('');
  const [dbSsl, setDbSsl] = useState(false);
  const [dbTesting, setDbTesting] = useState(false);
  const [dbTestResult, setDbTestResult] = useState<{ ok: boolean; message: string } | null>(null);

  // Step 3: Schema & Seed
  const [schemaRunning, setSchemaRunning] = useState(false);
  const [schemaResult, setSchemaResult] = useState<{ ok: boolean; message: string; tablesCreated?: number } | null>(null);

  // Step 4: Admin Account
  const [adminUsername, setAdminUsername] = useState('admin');
  const [adminFullName, setAdminFullName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminConfirmPassword, setAdminConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Step 5: Site Settings
  const [siteName, setSiteName] = useState('Tarland Travel');
  const [siteUrl, setSiteUrl] = useState(() =>
    typeof window !== 'undefined' ? window.location.origin : 'https://mytravel.az'
  );
  const [siteEmail, setSiteEmail] = useState('info@mytravel.az');
  const [whatsappNumber, setWhatsappNumber] = useState('+994502001190');

  // Step 6: Finish & Disable
  const [completing, setCompleting] = useState(false);
  const [completedInfo, setCompletedInfo] = useState<{
    adminEmail?: string;
    message: string;
    disableToken?: string;
  } | null>(null);
  const [disabling, setDisabling] = useState(false);
  const [disabledDone, setDisabledDone] = useState(false);
  const [stepError, setStepError] = useState('');

  const passwordStrength = useMemo(
    () => evaluateClientPasswordStrength(adminPassword),
    [adminPassword]
  );

  const ensureCsrf = useCallback(
    async (forceRefresh = false): Promise<string> => {
      if (csrfToken && !forceRefresh) return csrfToken;
      const res = await fetch('/api/auth/csrf', { credentials: 'include' });
      if (!res.ok) throw new Error('Güvenlik anahtarı (CSRF) alınamadı.');
      const data = await res.json();
      const token = String(data.csrfToken || '');
      setCsrfToken(token);
      return token;
    },
    [csrfToken]
  );

  const loadRequirements = useCallback(async () => {
    setReqLoading(true);
    setStepError('');
    try {
      const res = await fetch('/api/install/requirements', { credentials: 'include' });
      const data = await res.json().catch(() => ({}));
      if (res.status === 403 && data.installed) {
        navigate('/admin');
        return;
      }
      if (!res.ok) {
        setStepError(data.error || 'Sistem gereksinimleri kontrol edilemedi.');
        return;
      }
      setRequirements(Array.isArray(data.checks) ? data.checks : []);
      setAllReqsPassed(Boolean(data.allPassed));
      setRuntimeLabel(String(data.runtime || ''));
    } catch {
      setStepError('Sunucuya bağlanılamadı. Lütfen tekrar deneyin.');
    } finally {
      setReqLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    let active = true;
    async function bootInstaller() {
      try {
        const statusRes = await fetch('/api/install/status', { credentials: 'include' });
        const statusData = await statusRes.json().catch(() => ({}));
        if (!active) return;
        if (statusData.installed) {
          navigate(statusData.redirectTo || '/admin');
          return;
        }
        await ensureCsrf();
        await loadRequirements();
      } catch {
        // Error state handled inside loadRequirements
      } finally {
        if (active) setCheckingLock(false);
      }
    }
    bootInstaller();
    return () => {
      active = false;
    };
  }, [ensureCsrf, loadRequirements, navigate]);

  const handleTestDb = async () => {
    setStepError('');
    setDbTestResult(null);
    setDbTesting(true);
    try {
      const token = await ensureCsrf();
      const res = await fetch('/api/install/test-db', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': token,
        },
        body: JSON.stringify({
          host: dbHost.trim(),
          port: Number(dbPort) || 3306,
          database: dbName.trim(),
          user: dbUser.trim(),
          password: dbPassword,
          ssl: dbSsl,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 403 && data.installed) {
        navigate('/admin');
        return;
      }
      setDbTestResult({
        ok: Boolean(res.ok && data.ok),
        message: data.message || data.error || 'Veritabanı bağlantısı test edilemedi.',
      });
    } catch {
      setDbTestResult({
        ok: false,
        message: 'Bağlantı testi sırasında ağ hatası oluştu.',
      });
    } finally {
      setDbTesting(false);
    }
  };

  const handleCreateSchema = async () => {
    setStepError('');
    setSchemaResult(null);
    setSchemaRunning(true);
    try {
      const token = await ensureCsrf();
      const res = await fetch('/api/install/setup-schema', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': token,
        },
        body: JSON.stringify({
          host: dbHost.trim(),
          port: Number(dbPort) || 3306,
          database: dbName.trim(),
          user: dbUser.trim(),
          password: dbPassword,
          ssl: dbSsl,
        }),
      });
      const data = await res.json().catch(() => ({}));
      setSchemaResult({
        ok: Boolean(res.ok && data.ok),
        message: data.message || data.error || 'Tablo oluşturma başarısız oldu.',
        tablesCreated: data.tablesCreated,
      });
    } catch {
      setSchemaResult({
        ok: false,
        message: 'Tablolar oluşturulurken ağ hatası oluştu.',
      });
    } finally {
      setSchemaRunning(false);
    }
  };

  const handleCompleteInstall = async () => {
    setStepError('');
    setCompleting(true);
    try {
      const token = await ensureCsrf();
      const res = await fetch('/api/install/complete', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': token,
        },
        body: JSON.stringify({
          db: {
            host: dbHost.trim(),
            port: Number(dbPort) || 3306,
            database: dbName.trim(),
            user: dbUser.trim(),
            password: dbPassword,
            ssl: dbSsl,
          },
          admin: {
            username: adminUsername.trim(),
            fullName: (adminFullName || adminUsername).trim(),
            email: adminEmail.trim(),
            password: adminPassword,
            confirmPassword: adminConfirmPassword,
          },
          site: {
            siteName: siteName.trim(),
            siteUrl: siteUrl.trim(),
            siteEmail: siteEmail.trim(),
            whatsappNumber: whatsappNumber.trim(),
          },
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        setStepError(data.message || data.error || 'Kurulum tamamlanamadı.');
        return;
      }
      if (data.csrfToken) {
        setCsrfToken(String(data.csrfToken));
      }
      setCompletedInfo({
        adminEmail: data.adminEmail,
        disableToken: data.disableToken,
        message: data.message || 'Kurulum başarıyla tamamlandı.',
      });
    } catch {
      setStepError('Kurulum kaydedilirken sunucu ile iletişim kurulamadı.');
    } finally {
      setCompleting(false);
    }
  };

  const handleDisableInstaller = async () => {
    setDisabling(true);
    setStepError('');
    try {
      // Always fetch a fresh CSRF token signed with the newly persisted SESSION_SECRET
      const token = await ensureCsrf(true);
      const res = await fetch('/api/install/disable', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': token,
        },
        body: JSON.stringify({
          disableToken: completedInfo?.disableToken || '',
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        setDisabledDone(true);
      } else {
        setStepError(data.message || data.error || 'Devre dışı bırakma işlemi tamamlanamadı.');
      }
    } catch {
      setStepError('İşlem sırasında ağ hatası oluştu.');
    } finally {
      setDisabling(false);
    }
  };

  const validateAndNext = () => {
    setStepError('');
    if (step === 1) {
      if (!allReqsPassed) {
        setStepError('Devam etmek için kırmızı görünen sistem gereksinimlerini gidermelisiniz.');
        return;
      }
      setStep(2);
      return;
    }
    if (step === 2) {
      if (!dbTestResult?.ok) {
        setStepError('Lütfen önce "Bağlantıyı Test Et" butonuyla veritabanı bağlantısını doğrulayın.');
        return;
      }
      setStep(3);
      return;
    }
    if (step === 3) {
      if (!schemaResult?.ok) {
        setStepError('Lütfen önce veritabanı tablolarını oluşturun.');
        return;
      }
      setStep(4);
      return;
    }
    if (step === 4) {
      if (adminUsername.trim().length < 3) {
        setStepError('Kullanıcı adı en az 3 karakter olmalıdır.');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adminEmail.trim())) {
        setStepError('Geçerli bir yönetici e-posta adresi giriniz.');
        return;
      }
      if (!passwordStrength.valid) {
        setStepError('Şifre tüm güvenlik kurallarını (en az 8 karakter, büyük/küçük harf, rakam ve özel karakter) sağlamalıdır.');
        return;
      }
      if (adminPassword !== adminConfirmPassword) {
        setStepError('Şifre ve şifre tekrarı birbiriyle eşleşmiyor.');
        return;
      }
      setStep(5);
      return;
    }
    if (step === 5) {
      if (siteName.trim().length < 2) {
        setStepError('Site adı en az 2 karakter olmalıdır.');
        return;
      }
      if (!/^https?:\/\/.+/.test(siteUrl.trim())) {
        setStepError('Site URL adresi http:// veya https:// ile başlamalıdır.');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(siteEmail.trim())) {
        setStepError('Geçerli bir site iletişim e-postası giriniz.');
        return;
      }
      setStep(6);
    }
  };

  if (checkingLock) {
    return (
      <div className="mobile-center-shell min-h-screen bg-[#17152d] text-white p-4">
        <div className="flex items-center gap-3 text-sm text-white/80">
          <RefreshCw className="w-5 h-5 animate-spin text-[#119ec0]" />
          Kurulum durumu kontrol ediliyor...
        </div>
      </div>
    );
  }

  const progressPercent = Math.round(((step - 1) / (STEPS.length - 1)) * 100);

  return (
    <div className="mobile-center-shell min-h-screen bg-[#17152d] text-white px-4 py-6 sm:p-8">
      <SeoUpdater
        title="Web Kurulum Sihirbazı — Tarland Travel"
        description="Tarland Travel platformu adım adım veritabanı, yönetici ve site ayarları kurulum sihirbazı."
      />

      <div className="w-full max-w-2xl mx-auto space-y-5">
        {/* Brand Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
          <div className="flex items-center gap-3 min-w-0">
            <BrandLogo slot="admin" surface="dark" size="md" />
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-bold text-white leading-tight">
                Kurulum Sihirbazı
              </h1>
              <p className="text-xs text-white/65 truncate">
                Adım {step} / {STEPS.length} · {STEPS[step - 1]?.title}
              </p>
            </div>
          </div>
          {runtimeLabel && (
            <span className="inline-flex items-center gap-1.5 self-start sm:self-auto px-3 py-1.5 rounded-xl bg-[#1f1c3b] border border-white/10 text-[11px] font-semibold text-[#119ec0] tabular-nums">
              <Server className="w-3.5 h-3.5 shrink-0" />
              {runtimeLabel}
            </span>
          )}
        </div>

        {/* Progress Bar + Stepper */}
        <div className="rounded-2xl bg-[#1f1c3b] border border-white/10 p-4 sm:p-5 space-y-4">
          <div className="h-2 w-full rounded-full bg-[#17152d] overflow-hidden">
            <div
              className="h-full bg-[#119ec0] transition-all duration-300 rounded-full"
              style={{ width: `${completedInfo ? 100 : Math.max(8, progressPercent)}%` }}
            />
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {STEPS.map((s) => {
              const Icon = s.icon;
              const isDone = step > s.id || Boolean(completedInfo);
              const isCurrent = step === s.id && !completedInfo;
              return (
                <div
                  key={s.id}
                  className={`rounded-xl px-2 py-2 flex flex-col items-center text-center gap-1 border transition-colors ${
                    isCurrent
                      ? 'bg-[#119ec0]/15 border-[#119ec0]/50 text-white'
                      : isDone
                        ? 'bg-emerald-500/10 border-emerald-400/30 text-emerald-300'
                        : 'bg-[#17152d]/60 border-white/8 text-white/45'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="text-[11px] font-semibold leading-tight">{s.title}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Main Card */}
        <div
          className="rounded-2xl bg-[#1f1c3b] border border-white/10 p-5 sm:p-7 overlay-shadow space-y-5"
          data-testid="install-wizard-card"
        >
          {/* STEP 1: REQUIREMENTS */}
          {step === 1 && (
            <div className="space-y-4" data-testid="install-step-1">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-bold text-white">1. Sistem Gereksinimleri Kontrolü</h2>
                  <p className="text-xs text-white/65 mt-0.5">
                    Çalışma zamanı, MySQL sürücüsü, güvenlik eklentileri ve klasör yazma izinleri kontrol edilir.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={loadRequirements}
                  disabled={reqLoading}
                  className="self-start sm:self-auto px-3 py-2 rounded-xl bg-[#17152d] border border-white/15 hover:border-[#119ec0]/50 text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${reqLoading ? 'animate-spin' : ''}`} />
                  Yenile
                </button>
              </div>

              <div className="space-y-2.5">
                {requirements.map((item) => (
                  <div
                    key={item.id}
                    className={`rounded-xl border px-4 py-3 flex items-start justify-between gap-3 ${
                      item.passed
                        ? 'bg-emerald-500/8 border-emerald-400/25'
                        : 'bg-rose-500/10 border-rose-400/35'
                    }`}
                  >
                    <div className="min-w-0 space-y-0.5">
                      <p className="text-sm font-semibold text-white">{item.label}</p>
                      <p className="text-xs text-white/65">
                        Gerekli: <span className="text-white/85">{item.required}</span> · Mevcut:{' '}
                        <span className={item.passed ? 'text-emerald-300 font-semibold' : 'text-rose-300 font-semibold'}>
                          {item.current}
                        </span>
                      </p>
                      {item.hint && <p className="text-xs text-rose-200 pt-0.5">{item.hint}</p>}
                    </div>
                    {item.passed ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" aria-label="Uygun" />
                    ) : (
                      <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" aria-label="Eksik" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 2: DATABASE CONFIG */}
          {step === 2 && (
            <div className="space-y-4" data-testid="install-step-2">
              <div>
                <h2 className="text-lg font-bold text-white">2. Veritabanı Bağlantı Bilgileri</h2>
                <p className="text-xs text-white/65 mt-0.5">
                  MySQL bağlantı bilgilerinizi girin. Veritabanı mevcut değilse otomatik oluşturulması denenir.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="sm:col-span-2">
                  <label htmlFor="inst-db-host" className="block text-xs font-semibold text-white/80 mb-1">
                    Sunucu (Host)
                  </label>
                  <input
                    id="inst-db-host"
                    type="text"
                    value={dbHost}
                    onChange={(e) => {
                      setDbHost(e.target.value);
                      setDbTestResult(null);
                    }}
                    placeholder="127.0.0.1 veya localhost"
                    className="w-full rounded-xl bg-[#17152d] border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-[#119ec0]"
                  />
                </div>
                <div>
                  <label htmlFor="inst-db-port" className="block text-xs font-semibold text-white/80 mb-1">
                    Port
                  </label>
                  <input
                    id="inst-db-port"
                    type="number"
                    value={dbPort}
                    onChange={(e) => {
                      setDbPort(e.target.value);
                      setDbTestResult(null);
                    }}
                    className="w-full rounded-xl bg-[#17152d] border border-white/15 px-3.5 py-2.5 text-sm text-white tabular-nums focus:outline-none focus:border-[#119ec0]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="inst-db-name" className="block text-xs font-semibold text-white/80 mb-1">
                  Veritabanı Adı
                </label>
                <input
                  id="inst-db-name"
                  type="text"
                  value={dbName}
                  onChange={(e) => {
                    setDbName(e.target.value);
                    setDbTestResult(null);
                  }}
                  placeholder="mytravel_db"
                  className="w-full rounded-xl bg-[#17152d] border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-[#119ec0]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="inst-db-user" className="block text-xs font-semibold text-white/80 mb-1">
                    Veritabanı Kullanıcısı
                  </label>
                  <input
                    id="inst-db-user"
                    type="text"
                    value={dbUser}
                    onChange={(e) => {
                      setDbUser(e.target.value);
                      setDbTestResult(null);
                    }}
                    placeholder="root veya hosting_user"
                    className="w-full rounded-xl bg-[#17152d] border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-[#119ec0]"
                  />
                </div>
                <div>
                  <label htmlFor="inst-db-pass" className="block text-xs font-semibold text-white/80 mb-1">
                    Veritabanı Şifresi
                  </label>
                  <input
                    id="inst-db-pass"
                    type="password"
                    value={dbPassword}
                    onChange={(e) => {
                      setDbPassword(e.target.value);
                      setDbTestResult(null);
                    }}
                    placeholder="••••••••"
                    className="w-full rounded-xl bg-[#17152d] border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-[#119ec0]"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2.5 text-xs text-white/80 cursor-pointer">
                <input
                  type="checkbox"
                  checked={dbSsl}
                  onChange={(e) => setDbSsl(e.target.checked)}
                  className="w-4 h-4 accent-[#119ec0] rounded"
                />
                SSL/TLS şifreli veritabanı bağlantısı kullan
              </label>

              <button
                type="button"
                onClick={handleTestDb}
                disabled={dbTesting}
                data-testid="install-test-db-btn"
                className="w-full py-2.5 px-4 rounded-xl bg-[#17152d] hover:bg-[#242142] border border-[#119ec0]/50 text-[#119ec0] font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
              >
                <Database className="w-4 h-4" />
                {dbTesting ? 'Bağlantı Test Ediliyor...' : 'Bağlantıyı Test Et'}
              </button>

              {dbTestResult && (
                <div
                  data-testid="install-db-result"
                  className={`rounded-xl px-4 py-3 text-xs font-medium flex items-start gap-2.5 border ${
                    dbTestResult.ok
                      ? 'bg-emerald-500/12 border-emerald-400/35 text-emerald-200'
                      : 'bg-rose-500/12 border-rose-400/35 text-rose-200'
                  }`}
                >
                  {dbTestResult.ok ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  )}
                  <span>{dbTestResult.message}</span>
                </div>
              )}
            </div>
          )}

          {/* STEP 3: SCHEMA & SEED */}
          {step === 3 && (
            <div className="space-y-4" data-testid="install-step-3">
              <div>
                <h2 className="text-lg font-bold text-white">3. Tablolar ve Varsayılan Veriler</h2>
                <p className="text-xs text-white/65 mt-0.5">
                  Tüm tablolar <strong className="text-white">utf8mb4</strong> karakter seti,{' '}
                  <strong className="text-white">InnoDB</strong> motoru, foreign key ve index tanımlarıyla
                  güvenli (idempotent) şekilde oluşturulur.
                </p>
              </div>

              <div className="rounded-xl bg-[#17152d] border border-white/10 p-4 text-xs text-white/75 space-y-1.5">
                <p>• Hedef Veritabanı: <strong className="text-white">{dbHost}:{dbPort} / {dbName}</strong></p>
                <p>• Mevcut tablolar korunur, eksik tablo/sütunlar eklenir (yarım kalan kurulum güvenle tekrar edilebilir).</p>
                <p>• Varsayılan kategoriler, örnek turlar, servisler, sayfa blokları ve özellik bayrakları yüklenir.</p>
              </div>

              <button
                type="button"
                onClick={handleCreateSchema}
                disabled={schemaRunning}
                data-testid="install-setup-schema-btn"
                className="w-full py-3 px-4 rounded-xl bg-[#119ec0] hover:bg-[#0e85a3] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 cyan-glow transition-colors cursor-pointer disabled:opacity-60"
              >
                <Layers className="w-4 h-4" />
                {schemaRunning ? 'Tablolar Oluşturuluyor...' : 'Tabloları Otomatik Oluştur'}
              </button>

              {schemaResult && (
                <div
                  className={`rounded-xl px-4 py-3 text-xs font-medium flex items-start gap-2.5 border ${
                    schemaResult.ok
                      ? 'bg-emerald-500/12 border-emerald-400/35 text-emerald-200'
                      : 'bg-rose-500/12 border-rose-400/35 text-rose-200'
                  }`}
                >
                  {schemaResult.ok ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  )}
                  <span>{schemaResult.message}</span>
                </div>
              )}
            </div>
          )}

          {/* STEP 4: ADMIN ACCOUNT */}
          {step === 4 && (
            <div className="space-y-4" data-testid="install-step-4">
              <div>
                <h2 className="text-lg font-bold text-white">4. Yönetici (Super Admin) Hesabı</h2>
                <p className="text-xs text-white/65 mt-0.5">
                  Siteye dışarıdan kayıt kapalıdır. Yönetici hesabınız güvenli scrypt + salt algoritmasıyla şifrelenerek saklanır.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="inst-admin-user" className="block text-xs font-semibold text-white/80 mb-1">
                    Kullanıcı Adı
                  </label>
                  <input
                    id="inst-admin-user"
                    type="text"
                    value={adminUsername}
                    onChange={(e) => setAdminUsername(e.target.value)}
                    placeholder="admin"
                    className="w-full rounded-xl bg-[#17152d] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#119ec0]"
                  />
                </div>
                <div>
                  <label htmlFor="inst-admin-fullname" className="block text-xs font-semibold text-white/80 mb-1">
                    Ad Soyad
                  </label>
                  <input
                    id="inst-admin-fullname"
                    type="text"
                    value={adminFullName}
                    onChange={(e) => setAdminFullName(e.target.value)}
                    placeholder="Örn: Ahmet Yılmaz"
                    className="w-full rounded-xl bg-[#17152d] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#119ec0]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="inst-admin-email" className="block text-xs font-semibold text-white/80 mb-1">
                  Yönetici E-posta Adresi
                </label>
                <input
                  id="inst-admin-email"
                  type="email"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  placeholder="admin@mytravel.az"
                  className="w-full rounded-xl bg-[#17152d] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#119ec0]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="inst-admin-pass" className="block text-xs font-semibold text-white/80 mb-1">
                    Güçlü Şifre
                  </label>
                  <div className="relative">
                    <input
                      id="inst-admin-pass"
                      type={showPassword ? 'text' : 'password'}
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-xl bg-[#17152d] border border-white/15 pl-3.5 pr-10 py-2.5 text-sm text-white focus:outline-none focus:border-[#119ec0]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label="Şifreyi göster/gizle"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/55 hover:text-white cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label htmlFor="inst-admin-pass-confirm" className="block text-xs font-semibold text-white/80 mb-1">
                    Şifre Tekrarı
                  </label>
                  <input
                    id="inst-admin-pass-confirm"
                    type={showPassword ? 'text' : 'password'}
                    value={adminConfirmPassword}
                    onChange={(e) => setAdminConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl bg-[#17152d] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#119ec0]"
                  />
                </div>
              </div>

              {/* Password Strength Meter */}
              <div className="rounded-xl bg-[#17152d] border border-white/10 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-white/70">Şifre Gücü:</span>
                  <span
                    className={`font-bold ${
                      passwordStrength.score >= 5
                        ? 'text-emerald-400'
                        : passwordStrength.score >= 3
                          ? 'text-amber-300'
                          : 'text-rose-400'
                    }`}
                  >
                    {passwordStrength.label}
                  </span>
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  {[1, 2, 3, 4, 5].map((idx) => (
                    <div
                      key={idx}
                      className={`h-1.5 rounded-full transition-colors ${
                        passwordStrength.score >= idx
                          ? passwordStrength.score >= 5
                            ? 'bg-emerald-400'
                            : passwordStrength.score >= 3
                              ? 'bg-amber-400'
                              : 'bg-rose-400'
                          : 'bg-white/10'
                      }`}
                    />
                  ))}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-[11px]">
                  {[
                    { ok: passwordStrength.rules.minLength, text: 'En az 8 karakter' },
                    { ok: passwordStrength.rules.hasUpper, text: 'Büyük harf (A-Z)' },
                    { ok: passwordStrength.rules.hasLower, text: 'Küçük harf (a-z)' },
                    { ok: passwordStrength.rules.hasNumber, text: 'Rakam (0-9)' },
                    { ok: passwordStrength.rules.hasSpecial, text: 'Özel karakter (!@#$)' },
                  ].map((rule) => (
                    <span
                      key={rule.text}
                      className={`inline-flex items-center gap-1 ${rule.ok ? 'text-emerald-300' : 'text-white/45'}`}
                    >
                      {rule.ok ? <CheckCircle2 className="w-3 h-3 shrink-0" /> : <XCircle className="w-3 h-3 shrink-0" />}
                      {rule.text}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: SITE SETTINGS */}
          {step === 5 && (
            <div className="space-y-4" data-testid="install-step-5">
              <div>
                <h2 className="text-lg font-bold text-white">5. Site Ayarları</h2>
                <p className="text-xs text-white/65 mt-0.5">
                  Platformun temel marka ve adres bilgilerini belirleyin. Site adresi otomatik algılandı.
                </p>
              </div>

              <div>
                <label htmlFor="inst-site-name" className="block text-xs font-semibold text-white/80 mb-1">
                  Site Adı
                </label>
                <input
                  id="inst-site-name"
                  type="text"
                  value={siteName}
                  onChange={(e) => setSiteName(e.target.value)}
                  className="w-full rounded-xl bg-[#17152d] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#119ec0]"
                />
              </div>

              <div>
                <label htmlFor="inst-site-url" className="block text-xs font-semibold text-white/80 mb-1">
                  Site URL (Otomatik Algılandı)
                </label>
                <input
                  id="inst-site-url"
                  type="url"
                  value={siteUrl}
                  onChange={(e) => setSiteUrl(e.target.value)}
                  className="w-full rounded-xl bg-[#17152d] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#119ec0]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="inst-site-email" className="block text-xs font-semibold text-white/80 mb-1">
                    İletişim E-postası
                  </label>
                  <input
                    id="inst-site-email"
                    type="email"
                    value={siteEmail}
                    onChange={(e) => setSiteEmail(e.target.value)}
                    className="w-full rounded-xl bg-[#17152d] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#119ec0]"
                  />
                </div>
                <div>
                  <label htmlFor="inst-site-wa" className="block text-xs font-semibold text-white/80 mb-1">
                    WhatsApp Numarası
                  </label>
                  <input
                    id="inst-site-wa"
                    type="tel"
                    value={whatsappNumber}
                    onChange={(e) => setWhatsappNumber(e.target.value)}
                    placeholder="+994502001190"
                    className="w-full rounded-xl bg-[#17152d] border border-white/15 px-3.5 py-2.5 text-sm text-white tabular-nums focus:outline-none focus:border-[#119ec0]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 6: FINISH & LOCK */}
          {step === 6 && (
            <div className="space-y-4" data-testid="install-step-6">
              {completedInfo ? (
                <div className="space-y-4 text-center py-2">
                  <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-400/35 text-emerald-400 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <div className="space-y-1">
                    <h2 className="text-xl font-bold text-white">Kurulum Tamamlandı!</h2>
                    <p className="text-sm text-white/75">{completedInfo.message}</p>
                  </div>

                  <div className="rounded-xl bg-[#17152d] border border-white/10 p-4 text-left text-xs text-white/80 space-y-1.5">
                    <p>• <strong className="text-white">.env</strong> yapılandırma dosyası (0600 izinli, web erişimine kapalı) oluşturuldu.</p>
                    <p>• <strong className="text-white">installed.lock</strong> kilit dosyası oluşturuldu; <code className="text-[#119ec0]">/install</code> tekrar çalışmaz.</p>
                    {completedInfo.adminEmail && (
                      <p>• Yönetici e-postası: <strong className="text-[#119ec0]">{completedInfo.adminEmail}</strong></p>
                    )}
                  </div>

                  <div className="rounded-xl bg-amber-500/12 border border-amber-400/35 p-4 text-left space-y-3">
                    <div className="flex items-start gap-2.5">
                      <AlertTriangle className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
                      <div className="text-xs text-amber-100 space-y-1">
                        <p className="font-bold text-amber-200">Güvenlik Uyarısı: Kurulum Sihirbazını Kapatın</p>
                        <p>
                          Üretim ortamında ek güvenlik için kurulum sihirbazını aşağıdan kalıcı olarak devre dışı bırakabilir veya kurulum dosyalarını sunucudan silebilirsiniz.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleDisableInstaller}
                      disabled={disabling || disabledDone}
                      className="w-full py-2.5 px-4 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-100 text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                    >
                      <Lock className="w-4 h-4" />
                      {disabledDone
                        ? 'Kurulum Sihirbazı Kalıcı Olarak Devre Dışı Bırakıldı'
                        : disabling
                          ? 'Kilitleniyor...'
                          : 'Kurulum Sihirbazını Devre Dışı Bırak'}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate('/admin')}
                    className="w-full py-3 px-5 rounded-xl bg-[#119ec0] hover:bg-[#0e85a3] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 cyan-glow cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    Yönetim Paneline Giriş Yap (/admin)
                  </button>
                </div>
              ) : (
                <>
                  <div>
                    <h2 className="text-lg font-bold text-white">6. Kurulumu Onayla ve Tamamla</h2>
                    <p className="text-xs text-white/65 mt-0.5">
                      Onayladığınızda yönetici hesabı ve site ayarları transaction ile kaydedilir,{' '}
                      <code className="text-[#119ec0]">.env</code> ve{' '}
                      <code className="text-[#119ec0]">installed.lock</code> oluşturulur.
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#17152d] border border-white/10 p-4 text-xs text-white/80 space-y-2">
                    <div className="flex justify-between gap-2 border-b border-white/8 pb-2">
                      <span className="text-white/55">Veritabanı</span>
                      <span className="font-semibold text-white text-right">
                        {dbHost}:{dbPort} / {dbName}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2 border-b border-white/8 pb-2">
                      <span className="text-white/55">Yönetici</span>
                      <span className="font-semibold text-white text-right">
                        {adminFullName || adminUsername} ({adminEmail})
                      </span>
                    </div>
                    <div className="flex justify-between gap-2 border-b border-white/8 pb-2">
                      <span className="text-white/55">Site Adı</span>
                      <span className="font-semibold text-white text-right">{siteName}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-white/55">Site URL</span>
                      <span className="font-semibold text-[#119ec0] text-right break-all">{siteUrl}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleCompleteInstall}
                    disabled={completing}
                    data-testid="install-complete-btn"
                    className="w-full py-3 px-4 rounded-xl bg-[#119ec0] hover:bg-[#0e85a3] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 cyan-glow transition-colors cursor-pointer disabled:opacity-60"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    {completing ? 'Kurulum Tamamlanıyor...' : 'Kurulumu Bitir ve Kilitle'}
                  </button>
                </>
              )}
            </div>
          )}

          {/* Error Notice */}
          {stepError && (
            <div
              data-testid="install-step-error"
              className="rounded-xl bg-rose-500/12 border border-rose-400/35 px-4 py-3 text-xs font-medium text-rose-200 flex items-start gap-2"
            >
              <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{stepError}</span>
            </div>
          )}

          {/* Navigation Footer */}
          {!completedInfo && (
            <div className="flex items-center justify-between gap-3 pt-2 border-t border-white/10">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={() => {
                    setStepError('');
                    setStep((s) => Math.max(1, s - 1));
                  }}
                  className="px-4 py-2.5 rounded-xl bg-[#17152d] border border-white/15 hover:border-white/30 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Geri
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => navigate('/')}
                  className="px-4 py-2.5 rounded-xl bg-[#17152d] border border-white/15 hover:border-white/30 text-white/80 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Ana Sayfa
                </button>
              )}

              {step < 6 && (
                <button
                  type="button"
                  onClick={validateAndNext}
                  data-testid="install-next-btn"
                  className="px-5 py-2.5 rounded-xl bg-[#119ec0] hover:bg-[#0e85a3] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cyan-glow cursor-pointer"
                >
                  İleri
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
