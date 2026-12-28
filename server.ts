import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Request, type Response } from 'express';
import { z } from 'zod';
import {
  ADMIN_SESSION_COOKIE,
  CUSTOMER_SESSION_COOKIE,
  CUSTOMER_TOKEN_TTL_MS,
  TOKEN_TTL_MS,
  checkLoginLockout,
  clearAuthCookie,
  clearFailedLogins,
  extractCustomerToken,
  extractStaffToken,
  hashPassword,
  issueCsrfToken,
  optionalCustomerAuth,
  recordFailedLogin,
  requireAuth,
  requireCookieOriginOrCsrf,
  requireCsrf,
  requireCustomerAuth,
  requireRole,
  revokeSessionToken,
  setAuthCookie,
  signCustomerToken,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
  type AuthenticatedRequest,
} from './server/auth.ts';
import {
  checkSystemRequirements,
  completeInstallation,
  disableInstaller,
  getInstallLockInfo,
  isInstalled,
  setupDatabaseTables,
  testDatabaseConnection,
  verifyInstallerDisableToken,
} from './server/installer.ts';
import {
  addCartItemServer,
  authenticateCustomerAccount,
  createPendingCheckoutOrder,
  getCheckoutOrderById,
  getCustomerWishlistTourIds,
  getValidatedCartSummary,
  listCheckoutOrdersAdmin,
  listCustomerAccountsAdmin,
  markCheckoutOrderOutcomeIdempotent,
  mergeCustomerWishlistTours,
  mergeGuestCartIntoCustomerServer,
  registerCustomerAccount,
  removeCartItemServer,
  toggleCustomerWishlistTour,
  updateCartItemServer,
  attachStripeSessionToOrder,
} from './server/commerce.ts';
import {
  countAdminUsers,
  findStaffByEmail,
  getAdminBootstrap,
  getDbStatus,
  getPublicBootstrap,
  initDatabase,
  insertComment,
  insertInquiry,
  insertMediaDb,
  insertOrder,
  insertSubscriber,
  softDeletePackageDb,
  softDeletePostDb,
  softDeleteTourDb,
  syncAllSeedToMysql,
  updateInquiryStatusDb,
  updateOrderStatusDb,
  upsertCategory,
  upsertFaqDb,
  upsertPackage,
  upsertPageBlocksDb,
  upsertPost,
  upsertService,
  upsertSettingsDb,
  upsertStaffUser,
  upsertTeamMemberDb,
  upsertTestimonialDb,
  upsertTour,
} from './server/db.ts';
import {
  getFeatureFlags,
  listFeatureFlagAuditLogs,
  requireFeatureFlag,
  updateFeatureFlagsWithAudit,
} from './server/featureFlags.ts';
import {
  constructVerifiedStripeWebhookEvent,
  createStripeHostedCheckoutSession,
  getStripeStatus,
  retrieveStripeSessionIfPaid,
} from './server/stripeService.ts';
import {
  cartItemInputSchema,
  checkoutRequestSchema,
  customerLoginSchema,
  featureFlagsPatchSchema,
} from './src/utils/commerceLogic.ts';
import {
  createSafeId,
  newsletterSchema,
  whatsappOrderSchema,
} from './src/utils/tarlandLogic.ts';
import type { InquiryStatus, OrderStatus, StaffRole } from './src/types/tarland.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

// Lightweight in-memory rate limiter for auth & public POST endpoints
const rateBuckets = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const bucket = rateBuckets.get(key);
  if (!bucket || now > bucket.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (bucket.count >= maxRequests) return false;
  bucket.count += 1;
  return true;
}

function getClientIp(req: Request): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string') return fwd.split(',')[0].trim();
  return req.socket.remoteAddress || 'unknown';
}

function isSafeHttpOrRelativeUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (trimmed.startsWith('/')) return !trimmed.startsWith('//');
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

const loginSchema = z.object({
  email: z.string().trim().email('Düzgün e-poçt ünvanı daxil edin').max(191),
  password: z.string().min(6, 'Şifrə ən azı 6 simvol olmalıdır').max(128),
});

const publicOrderBodySchema = whatsappOrderSchema.extend({
  itemType: z.enum(['tour', 'package', 'service', 'custom']),
  itemId: z.string().trim().min(1).max(80),
  itemTitle: z.string().trim().min(1).max(255),
  itemUrl: z.string().trim().max(500).refine(isSafeHttpOrRelativeUrl, 'Etibarsız URL'),
  unitPrice: z.coerce.number().min(0).max(1_000_000),
  totalPrice: z.coerce.number().min(0).max(10_000_000),
  whatsappUrl: z.string().trim().refine((u) => u.startsWith('https://wa.me/'), 'Etibarsız WhatsApp keçidi'),
});

const publicInquiryBodySchema = z.object({
  formType: z.enum(['contact', 'tour_inquiry', 'custom_tour']),
  fullName: z.string().trim().min(2).max(160),
  phone: z.string().trim().min(7).max(60),
  email: z.string().trim().email().max(191).optional().or(z.literal('')),
  subject: z.string().trim().max(255).optional(),
  message: z.string().trim().max(2000).optional(),
  destination: z.string().trim().max(200).optional(),
  budget: z.string().trim().max(100).optional(),
  duration: z.string().trim().max(100).optional(),
  guests: z.coerce.number().int().min(1).max(100).optional(),
  travelDate: z.string().trim().max(40).optional(),
  tourSlug: z.string().trim().max(191).optional(),
  honeypot: z.string().max(0).optional().default(''),
});

const publicCommentSchema = z.object({
  postId: z.string().trim().min(1).max(64),
  authorName: z.string().trim().min(2).max(120),
  body: z.string().trim().min(4).max(1500),
});

const localizedTextSchema = z
  .object({
    az: z.string(),
  })
  .passthrough();

const adminCategorySchema = z
  .object({
    slug: z.string().trim().min(1).max(160),
    name: localizedTextSchema,
    description: localizedTextSchema,
    status: z.enum(['published', 'draft', 'scheduled']).optional(),
  })
  .passthrough();

const adminPostSchema = z
  .object({
    slug: z.string().trim().min(1).max(191),
    title: localizedTextSchema,
    status: z.enum(['published', 'draft', 'scheduled']).optional(),
  })
  .passthrough();

const adminServiceSchema = z
  .object({
    slug: z.string().trim().min(1).max(191),
    title: localizedTextSchema,
    status: z.enum(['published', 'draft', 'scheduled']).optional(),
  })
  .passthrough();

const adminSettingsSchema = z
  .object({
    siteName: z.string().trim().min(1).max(160),
    whatsappNumber: z.string().trim().min(6).max(32),
    email: z.string().trim().email().max(191),
  })
  .passthrough();

const adminPageBlocksSchema = z
  .object({
    homeHeroBadge: localizedTextSchema,
    homeHeroTitle: localizedTextSchema,
    homeHeroSubtitle: localizedTextSchema,
    aboutStoryTitle: localizedTextSchema,
    aboutStoryBody: localizedTextSchema,
    aboutMission: localizedTextSchema,
    aboutVision: localizedTextSchema,
  })
  .passthrough();

const adminFaqSchema = z
  .object({
    category: z.string().trim().min(1).max(80),
    question: localizedTextSchema,
    answer: localizedTextSchema,
  })
  .passthrough();

const adminTestimonialSchema = z
  .object({
    name: z.string().trim().min(1).max(120),
    tour: localizedTextSchema,
    quote: localizedTextSchema,
    rating: z.coerce.number().min(1).max(5),
  })
  .passthrough();

const adminTeamMemberSchema = z
  .object({
    name: z.string().trim().min(1).max(120),
    role: localizedTextSchema,
    bio: localizedTextSchema,
  })
  .passthrough();

const adminCreateCustomerSchema = z.object({
  fullName: z.string().trim().min(2, 'Ad və soyad ən azı 2 simvol olmalıdır').max(120),
  email: z.string().trim().email('Düzgün e-poçt ünvanı daxil edin').max(191),
  phone: z.string().trim().max(40).optional(),
  password: z.string().min(8, 'Şifrə ən azı 8 simvol olmalıdır').max(128),
});

function extractGuestSessionId(req: Request): string | null {
  const raw = req.headers['x-guest-session'];
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  return /^[a-zA-Z0-9_-]{8,80}$/.test(trimmed) ? trimmed : null;
}

function resolveRequestOrigin(req: Request): string {
  const protoHeader = req.headers['x-forwarded-proto'];
  const proto = typeof protoHeader === 'string' ? protoHeader.split(',')[0].trim() : req.protocol || 'https';
  const host = req.get('host');
  if (host) return `${proto}://${host}`;
  return process.env.APP_URL?.trim() || `http://localhost:${PORT}`;
}

async function startServer() {
  await initDatabase();

  const app = express();
  app.set('trust proxy', 1);

  // Stripe Webhook MUST receive raw Buffer body before global express.json()
  app.post(
    '/api/webhooks/stripe',
    express.raw({ type: 'application/json' }),
    async (req: Request, res: Response) => {
      const signature = req.headers['stripe-signature'];
      if (typeof signature !== 'string' || !Buffer.isBuffer(req.body)) {
        res.status(400).json({ error: 'Stripe imza başlığı və ya gövdə çatışmır.' });
        return;
      }

      try {
        const event = constructVerifiedStripeWebhookEvent(req.body, signature);

        if (event.type === 'checkout.session.completed') {
          const session = event.data.object as {
            id?: string;
            metadata?: { orderId?: string };
            client_reference_id?: string | null;
            payment_intent?: string | { id?: string } | null;
          };
          const orderId = session.metadata?.orderId || session.client_reference_id || '';
          const paymentIntentId =
            typeof session.payment_intent === 'string'
              ? session.payment_intent
              : session.payment_intent?.id || null;

          if (orderId) {
            await markCheckoutOrderOutcomeIdempotent({
              eventId: event.id,
              eventType: event.type,
              orderId,
              outcome: 'paid',
              stripeSessionId: session.id || null,
              stripePaymentIntentId: paymentIntentId,
            });
          }
        } else if (event.type === 'checkout.session.expired') {
          const session = event.data.object as {
            id?: string;
            metadata?: { orderId?: string };
            client_reference_id?: string | null;
          };
          const orderId = session.metadata?.orderId || session.client_reference_id || '';
          if (orderId) {
            await markCheckoutOrderOutcomeIdempotent({
              eventId: event.id,
              eventType: event.type,
              orderId,
              outcome: 'cancelled',
              stripeSessionId: session.id || null,
            });
          }
        } else if (event.type === 'payment_intent.payment_failed') {
          const intent = event.data.object as {
            id?: string;
            metadata?: { orderId?: string };
            last_payment_error?: { message?: string } | null;
          };
          const orderId = intent.metadata?.orderId || '';
          if (orderId) {
            await markCheckoutOrderOutcomeIdempotent({
              eventId: event.id,
              eventType: event.type,
              orderId,
              outcome: 'failed',
              stripePaymentIntentId: intent.id || null,
              failureMessage: intent.last_payment_error?.message || 'Kart ödənişi rədd edildi.',
            });
          }
        }

        res.json({ received: true });
      } catch (err) {
        console.error('[Stripe Webhook] Verification/processing failed:', (err as Error).message);
        res.status(400).json({ error: 'Webhook imzası doğrulana bilmədi.' });
      }
    }
  );

  app.use(express.json({ limit: '2mb' }));

  // Basic security headers & block direct web access to sensitive config/lock/log files
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    const lowerPath = req.path.toLowerCase();
    if (
      lowerPath === '/.env' ||
      lowerPath.startsWith('/.env.') ||
      lowerPath === '/installed.lock' ||
      lowerPath === '/config.php' ||
      lowerPath.startsWith('/logs/') ||
      lowerPath === '/logs'
    ) {
      res.status(404).json({ error: 'Sayfa bulunamadı.' });
      return;
    }
    next();
  });

  // Redirect /install (including localized prefixes) immediately when already locked by installed.lock
  app.get(['/install', '/en/install', '/tr/install', '/ru/install'], (_req, res, next) => {
    if (isInstalled()) {
      res.redirect(302, '/admin');
      return;
    }
    next();
  });

  // ==================== HEALTH & CSRF ====================
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, installed: isInstalled(), ...getDbStatus() });
  });

  app.get('/api/auth/csrf', (req: Request, res: Response) => {
    const csrfToken = issueCsrfToken(req, res);
    res.json({ csrfToken });
  });

  // ==================== WEB INSTALLATION WIZARD (/api/install/*) ====================
  app.get('/api/install/status', (_req: Request, res: Response) => {
    const installed = isInstalled();
    res.json({
      installed,
      lockInfo: installed ? getInstallLockInfo() : null,
      redirectTo: '/admin',
    });
  });

  app.get('/api/install/requirements', (_req: Request, res: Response) => {
    if (isInstalled()) {
      res.status(403).json({
        error: 'Kurulum zaten tamamlanmış ve kilitlenmiştir.',
        installed: true,
        redirectTo: '/admin',
      });
      return;
    }
    res.json(checkSystemRequirements());
  });

  app.post('/api/install/test-db', requireCsrf, async (req: Request, res: Response) => {
    if (isInstalled()) {
      res.status(403).json({ error: 'Kurulum zaten tamamlanmış ve kilitlenmiştir.', installed: true });
      return;
    }
    if (!checkRateLimit(`install-db:${getClientIp(req)}`, 15, 60_000)) {
      res.status(429).json({ error: 'Çok fazla bağlantı testi denemesi. Lütfen bir dakika bekleyin.' });
      return;
    }
    const result = await testDatabaseConnection(req.body);
    res.status(result.ok ? 200 : 400).json(result);
  });

  app.post('/api/install/setup-schema', requireCsrf, async (req: Request, res: Response) => {
    if (isInstalled()) {
      res.status(403).json({ error: 'Kurulum zaten tamamlanmış ve kilitlenmiştir.', installed: true });
      return;
    }
    if (!checkRateLimit(`install-schema:${getClientIp(req)}`, 10, 60_000)) {
      res.status(429).json({ error: 'Çok fazla istek. Lütfen bir dakika bekleyin.' });
      return;
    }
    const result = await setupDatabaseTables(req.body);
    res.status(result.ok ? 200 : 400).json(result);
  });

  app.post('/api/install/complete', requireCsrf, async (req: Request, res: Response) => {
    if (isInstalled()) {
      res.status(403).json({ error: 'Kurulum zaten tamamlanmış ve kilitlenmiştir.', installed: true });
      return;
    }
    if (!checkRateLimit(`install-complete:${getClientIp(req)}`, 10, 60_000)) {
      res.status(429).json({ error: 'Çok fazla kurulum denemesi. Lütfen bir dakika bekleyin.' });
      return;
    }
    const result = await completeInstallation(req.body);
    if (result.ok) {
      // Rotate CSRF token immediately using the newly generated SESSION_SECRET
      const nextCsrfToken = issueCsrfToken(req, res);
      res.status(201).json({ ...result, csrfToken: nextCsrfToken });
      return;
    }
    res.status(400).json(result);
  });

  app.post('/api/install/disable', requireCsrf, (req: Request, res: Response) => {
    if (!checkRateLimit(`install-disable:${getClientIp(req)}`, 10, 60_000)) {
      res.status(429).json({ error: 'Çok fazla istek. Lütfen bekleyin.' });
      return;
    }
    const staffToken = extractStaffToken(req);
    const staff = staffToken ? verifySessionToken(staffToken) : null;
    const isSuperAdmin = staff?.role === 'super_admin';
    const hasInstallToken = verifyInstallerDisableToken(
      typeof req.body?.disableToken === 'string' ? req.body.disableToken : undefined
    );
    if (!isSuperAdmin && !hasInstallToken) {
      res.status(403).json({
        error: 'Kurulum sihirbazını devre dışı bırakmak için yönetici yetkisi gereklidir.',
      });
      return;
    }
    const result = disableInstaller();
    res.status(result.ok ? 200 : 400).json(result);
  });

  // ==================== DISABLED REGISTRATION ROUTES (404) ====================
  app.all(['/api/register', '/api/auth/register', '/api/auth/setup', '/api/customer/register'], (_req, res) => {
    res.status(404).json({ error: 'Kayıt işlemi devre dışı bırakılmıştır.' });
  });

  // ==================== AUTH (Login-Only, CSRF, Brute-Force Lockout, HttpOnly Cookie) ====================
  app.get('/api/auth/status', async (_req, res) => {
    const envEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase() || '';
    const envPassword = process.env.ADMIN_PASSWORD || '';
    const envAdminConfigured = Boolean(envEmail && envPassword.length >= 6);
    const existingCount = await countAdminUsers();
    res.json({
      needsSetup: !envAdminConfigured && existingCount === 0,
      envAdminConfigured,
      installed: isInstalled(),
      ...getDbStatus(),
    });
  });

  app.post('/api/auth/login', requireCsrf, async (req: Request, res: Response) => {
    const clientIp = getClientIp(req);
    if (!checkRateLimit(`login:${clientIp}`, 25, 60_000)) {
      res.status(429).json({ error: 'Çok fazla giriş denemesi. Lütfen bir dakika sonra tekrar deneyin.' });
      return;
    }

    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'E-poçt və ya şifrə formatı yanlışdır.' });
      return;
    }

    const normalizedEmail = parsed.data.email.toLowerCase();
    const lockKey = `admin:${clientIp}:${normalizedEmail}`;
    const lockState = checkLoginLockout(lockKey);
    if (lockState.locked) {
      const mins = Math.max(1, Math.ceil(lockState.retryAfterSeconds / 60));
      res.status(429).json({
        error: `Çok fazla hatalı giriş denemesi. Hesap geçici olarak kilitlendi (${mins} dakika sonra tekrar deneyin).`,
        retryAfterSeconds: lockState.retryAfterSeconds,
      });
      return;
    }

    const envEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase() || '';
    const envPassword = process.env.ADMIN_PASSWORD || '';

    // 1. Server-configured env Super Admin always takes precedence
    if (envEmail && envPassword && normalizedEmail === envEmail && parsed.data.password === envPassword) {
      clearFailedLogins(lockKey);
      const user = {
        uid: 'env-super-admin',
        email: envEmail,
        fullName: process.env.ADMIN_NAME?.trim() || 'Super Admin',
        role: 'super_admin' as StaffRole,
        active: true,
        createdAt: new Date().toISOString(),
      };
      const token = signSessionToken({
        uid: user.uid,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
      });
      setAuthCookie(res, req, ADMIN_SESSION_COOKIE, token, TOKEN_TTL_MS);
      res.json({ token, user });
      return;
    }

    // 2. Check MySQL users table
    const staff = await findStaffByEmail(normalizedEmail);
    if (!staff || !staff.active || !verifyPassword(parsed.data.password, staff.passwordHash)) {
      const nextLock = recordFailedLogin(lockKey);
      if (nextLock.locked) {
        const mins = Math.max(1, Math.ceil(nextLock.retryAfterSeconds / 60));
        res.status(429).json({
          error: `5 hatalı deneme nedeniyle giriş geçici olarak kilitlendi (${mins} dakika sonra tekrar deneyin).`,
          retryAfterSeconds: nextLock.retryAfterSeconds,
        });
        return;
      }
      res.status(401).json({
        error: `E-poçt ünvanı və ya şifrə yanlışdır. (Kalan deneme: ${nextLock.remainingAttempts})`,
      });
      return;
    }

    clearFailedLogins(lockKey);
    const token = signSessionToken({
      uid: staff.uid,
      email: staff.email,
      fullName: staff.fullName,
      role: staff.role,
    });
    setAuthCookie(res, req, ADMIN_SESSION_COOKIE, token, TOKEN_TTL_MS);
    const { passwordHash: _omitted, ...safeUser } = staff;
    res.json({ token, user: safeUser });
  });

  app.post('/api/auth/logout', requireCsrf, (req: Request, res: Response) => {
    const token = extractStaffToken(req);
    revokeSessionToken(token);
    clearAuthCookie(res, req, ADMIN_SESSION_COOKIE);
    res.json({ ok: true });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    res.json({ user: req.staffUser });
  });

  // ==================== PUBLIC API ====================
  app.get('/api/features', async (_req, res) => {
    try {
      const flags = await getFeatureFlags();
      res.json({ flags, stripeStatus: getStripeStatus() });
    } catch (err) {
      console.error('[API] features error:', err);
      res.status(500).json({ error: 'Funksiya statusları yüklənmədi.' });
    }
  });

  app.get('/api/public/bootstrap', async (_req, res) => {
    try {
      const [data, featureFlags] = await Promise.all([getPublicBootstrap(), getFeatureFlags()]);
      res.json({ ...data, featureFlags, stripeStatus: getStripeStatus(), ...getDbStatus() });
    } catch (err) {
      console.error('[API] public/bootstrap error:', err);
      res.status(500).json({ error: 'Məlumatlar yüklənərkən xəta baş verdi.' });
    }
  });

  app.post('/api/public/orders', async (req: Request, res: Response) => {
    if (!checkRateLimit(`order:${getClientIp(req)}`, 20, 60_000)) {
      res.status(429).json({ error: 'Çox sayda sorğu göndərildi.' });
      return;
    }
    const parsed = publicOrderBodySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Sifariş məlumatları natamamdır.' });
      return;
    }
    const id = createSafeId('ord');
    const order = {
      id,
      itemType: parsed.data.itemType,
      itemId: parsed.data.itemId,
      itemTitle: parsed.data.itemTitle,
      itemUrl: parsed.data.itemUrl,
      unitPrice: parsed.data.unitPrice,
      totalPrice: parsed.data.totalPrice,
      travelDate: parsed.data.travelDate,
      guests: parsed.data.guests,
      customerName: parsed.data.customerName,
      customerPhone: parsed.data.customerPhone,
      note: parsed.data.note || '',
      status: 'yeni' as OrderStatus,
      adminNotes: '',
      whatsappUrl: parsed.data.whatsappUrl,
      createdAt: new Date().toISOString(),
    };
    await insertOrder(order);
    res.status(201).json({ order });
  });

  app.post('/api/public/inquiries', async (req: Request, res: Response) => {
    if (!checkRateLimit(`inq:${getClientIp(req)}`, 20, 60_000)) {
      res.status(429).json({ error: 'Çox sayda sorğu göndərildi.' });
      return;
    }
    const parsed = publicInquiryBodySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Sorğu məlumatları düzgün deyil.' });
      return;
    }
    const id = createSafeId('inq');
    const inquiry = {
      id,
      formType: parsed.data.formType,
      fullName: parsed.data.fullName,
      phone: parsed.data.phone,
      email: parsed.data.email || undefined,
      subject: parsed.data.subject,
      message: parsed.data.message,
      destination: parsed.data.destination,
      budget: parsed.data.budget,
      duration: parsed.data.duration,
      guests: parsed.data.guests,
      travelDate: parsed.data.travelDate,
      tourSlug: parsed.data.tourSlug,
      status: 'yeni' as InquiryStatus,
      createdAt: new Date().toISOString(),
    };
    await insertInquiry(inquiry);
    res.status(201).json({ inquiry });
  });

  app.post('/api/public/newsletter', async (req: Request, res: Response) => {
    if (!checkRateLimit(`sub:${getClientIp(req)}`, 20, 60_000)) {
      res.status(429).json({ error: 'Çox sayda sorğu göndərildi.' });
      return;
    }
    const parsed = newsletterSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Düzgün e-poçt daxil edin.' });
      return;
    }
    const locale = ['az', 'en', 'ru', 'tr'].includes(req.body?.locale) ? req.body.locale : 'az';
    const candidate = {
      id: createSafeId('sub'),
      email: parsed.data.email.toLowerCase(),
      locale,
      createdAt: new Date().toISOString(),
    };
    const result = await insertSubscriber(candidate);
    res.status(result.alreadySubscribed ? 200 : 201).json(result);
  });

  app.post('/api/public/comments', async (req: Request, res: Response) => {
    if (!checkRateLimit(`cmt:${getClientIp(req)}`, 15, 60_000)) {
      res.status(429).json({ error: 'Çox sayda şərh göndərildi.' });
      return;
    }
    const parsed = publicCommentSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Şərh məlumatları natamamdır.' });
      return;
    }
    const comment = {
      id: createSafeId('cmt'),
      postId: parsed.data.postId,
      authorName: parsed.data.authorName,
      body: parsed.data.body,
      status: 'pending' as const,
      createdAt: new Date().toISOString(),
    };
    await insertComment(comment);
    res.status(201).json({ comment });
  });

  // ==================== CUSTOMER AUTH (LOGIN-ONLY — REGISTRATION DISABLED) ====================
  app.post('/api/customer/login', requireCsrf, async (req: Request, res: Response) => {
    const clientIp = getClientIp(req);
    if (!checkRateLimit(`clgn:${clientIp}`, 25, 60_000)) {
      res.status(429).json({ error: 'Çox sayda giriş cəhdi. Bir dəqiqə sonra yenidən cəhd edin.' });
      return;
    }
    const parsed = customerLoginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'E-poçt və ya şifrə yanlışdır.' });
      return;
    }

    const lockKey = `customer:${clientIp}:${parsed.data.email.toLowerCase()}`;
    const lockState = checkLoginLockout(lockKey);
    if (lockState.locked) {
      const mins = Math.max(1, Math.ceil(lockState.retryAfterSeconds / 60));
      res.status(429).json({
        error: `Çok fazla hatalı giriş denemesi. Hesap geçici olarak kilitlendi (${mins} dakika sonra tekrar deneyin).`,
        retryAfterSeconds: lockState.retryAfterSeconds,
      });
      return;
    }

    const customer = await authenticateCustomerAccount(parsed.data.email, parsed.data.password);
    if (!customer) {
      const nextLock = recordFailedLogin(lockKey);
      if (nextLock.locked) {
        const mins = Math.max(1, Math.ceil(nextLock.retryAfterSeconds / 60));
        res.status(429).json({
          error: `5 hatalı deneme nedeniyle giriş geçici olarak kilitlendi (${mins} dakika sonra tekrar deneyin).`,
          retryAfterSeconds: nextLock.retryAfterSeconds,
        });
        return;
      }
      res.status(401).json({
        error: `E-poçt ünvanı və ya şifrə yanlışdır. (Kalan deneme: ${nextLock.remainingAttempts})`,
      });
      return;
    }

    clearFailedLogins(lockKey);
    const token = signCustomerToken({
      id: customer.id,
      email: customer.email,
      fullName: customer.fullName,
      phone: customer.phone,
    });
    setAuthCookie(res, req, CUSTOMER_SESSION_COOKIE, token, CUSTOMER_TOKEN_TTL_MS);
    res.json({ token, customer });
  });

  app.post('/api/customer/logout', requireCsrf, (req: Request, res: Response) => {
    const token = extractCustomerToken(req);
    revokeSessionToken(token);
    clearAuthCookie(res, req, CUSTOMER_SESSION_COOKIE);
    res.json({ ok: true });
  });

  app.get('/api/customer/me', requireCustomerAuth, (req: AuthenticatedRequest, res: Response) => {
    res.json({ customer: req.customerUser });
  });

  // ==================== FEATURE-GATED WISHLIST API ====================
  app.get(
    '/api/wishlist',
    requireFeatureFlag('wishlistEnabled'),
    requireCustomerAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      const tourIds = await getCustomerWishlistTourIds(req.customerUser!.id);
      res.json({ tourIds });
    }
  );

  app.post(
    '/api/wishlist/toggle',
    requireFeatureFlag('wishlistEnabled'),
    requireCustomerAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      const tourId = String(req.body?.tourId || '').trim();
      if (!tourId) {
        res.status(400).json({ error: 'Tur identifikatoru tələb olunur.' });
        return;
      }
      try {
        const result = await toggleCustomerWishlistTour(req.customerUser!.id, tourId);
        res.json(result);
      } catch (err) {
        res.status(400).json({ error: (err as Error).message });
      }
    }
  );

  app.post(
    '/api/wishlist/merge',
    requireFeatureFlag('wishlistEnabled'),
    requireCustomerAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      const rawIds = Array.isArray(req.body?.tourIds)
        ? req.body.tourIds.map((x: unknown) => String(x)).slice(0, 100)
        : [];
      const tourIds = await mergeCustomerWishlistTours(req.customerUser!.id, rawIds);
      res.json({ tourIds });
    }
  );

  // ==================== FEATURE-GATED CART API ====================
  app.get(
    '/api/cart',
    requireFeatureFlag('cartEnabled'),
    optionalCustomerAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      const guestSessionId = extractGuestSessionId(req);
      if (!req.customerUser && !guestSessionId) {
        res.json({
          cart: { items: [], itemCount: 0, totalGuests: 0, subtotal: 0, currency: 'AZN' },
        });
        return;
      }
      const cart = await getValidatedCartSummary({
        customerId: req.customerUser?.id || null,
        guestSessionId: req.customerUser ? null : guestSessionId,
      });
      res.json({ cart });
    }
  );

  app.post(
    '/api/cart/items',
    requireFeatureFlag('cartEnabled'),
    optionalCustomerAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      if (!checkRateLimit(`cart:${getClientIp(req)}`, 40, 60_000)) {
        res.status(429).json({ error: 'Çox sayda səbət əməliyyatı.' });
        return;
      }
      const guestSessionId = extractGuestSessionId(req);
      if (!req.customerUser && !guestSessionId) {
        res.status(400).json({ error: 'Səbət sessiyası identifikatoru tələb olunur.' });
        return;
      }
      const parsed = cartItemInputSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Səbət məlumatları düzgün deyil.' });
        return;
      }
      try {
        const cart = await addCartItemServer(
          {
            customerId: req.customerUser?.id || null,
            guestSessionId: req.customerUser ? null : guestSessionId,
          },
          parsed.data
        );
        res.status(201).json({ cart });
      } catch (err) {
        res.status(400).json({ error: (err as Error).message });
      }
    }
  );

  app.patch(
    '/api/cart/items/:itemId',
    requireFeatureFlag('cartEnabled'),
    optionalCustomerAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      const guestSessionId = extractGuestSessionId(req);
      if (!req.customerUser && !guestSessionId) {
        res.status(400).json({ error: 'Səbət sessiyası identifikatoru tələb olunur.' });
        return;
      }
      const patchSchema = z.object({
        guests: z.coerce.number().int().min(1).max(50).optional(),
        quantity: z.coerce.number().int().min(1).max(20).optional(),
        travelDate: z.string().trim().min(1).max(40).optional(),
      });
      const parsed = patchSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Yeniləmə məlumatları yanlışdır.' });
        return;
      }
      try {
        const cart = await updateCartItemServer(
          {
            customerId: req.customerUser?.id || null,
            guestSessionId: req.customerUser ? null : guestSessionId,
          },
          req.params.itemId,
          parsed.data
        );
        res.json({ cart });
      } catch (err) {
        res.status(400).json({ error: (err as Error).message });
      }
    }
  );

  app.delete(
    '/api/cart/items/:itemId',
    requireFeatureFlag('cartEnabled'),
    optionalCustomerAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      const guestSessionId = extractGuestSessionId(req);
      if (!req.customerUser && !guestSessionId) {
        res.status(400).json({ error: 'Səbət sessiyası identifikatoru tələb olunur.' });
        return;
      }
      const cart = await removeCartItemServer(
        {
          customerId: req.customerUser?.id || null,
          guestSessionId: req.customerUser ? null : guestSessionId,
        },
        req.params.itemId
      );
      res.json({ cart });
    }
  );

  app.post(
    '/api/cart/merge',
    requireFeatureFlag('cartEnabled'),
    requireCustomerAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      const guestSessionId = extractGuestSessionId(req);
      const guestItemsSchema = z.object({
        guestItems: z.array(cartItemInputSchema).max(25).optional().default([]),
      });
      const parsed = guestItemsSchema.safeParse(req.body || {});
      if (!parsed.success) {
        res.status(400).json({ error: 'Səbət birləşdirmə məlumatları düzgün deyil.' });
        return;
      }
      const cart = await mergeGuestCartIntoCustomerServer(
        req.customerUser!.id,
        guestSessionId,
        parsed.data.guestItems
      );
      res.json({ cart });
    }
  );

  // ==================== FEATURE-GATED STRIPE CHECKOUT API ====================
  app.post(
    '/api/checkout/stripe-session',
    requireFeatureFlag('cardPaymentEnabled'),
    optionalCustomerAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      if (!checkRateLimit(`chk:${getClientIp(req)}`, 15, 60_000)) {
        res.status(429).json({ error: 'Çox sayda ödəniş cəhdi. Bir dəqiqə gözləyin.' });
        return;
      }

      const parsed = checkoutRequestSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Ödəniş məlumatları natamamdır.' });
        return;
      }

      const flags = await getFeatureFlags();
      const guestSessionId = extractGuestSessionId(req);
      let rawItems: Array<{
        tourId: string;
        travelDate: string;
        guests: number;
        quantity?: number;
      }> = [];

      if (parsed.data.mode === 'direct') {
        if (!parsed.data.directItem) {
          res.status(400).json({ error: 'Birbaşa ödəniş üçün tur seçimi tələb olunur.' });
          return;
        }
        rawItems = [parsed.data.directItem];
      } else {
        if (!flags.cartEnabled) {
          res.status(403).json({
            error: 'Səbət funksiyası hazırda deaktiv edilib.',
            code: 'FEATURE_DISABLED',
            flag: 'cartEnabled',
          });
          return;
        }
        const serverCart = await getValidatedCartSummary({
          customerId: req.customerUser?.id || null,
          guestSessionId: req.customerUser ? null : guestSessionId,
        });
        if (serverCart.items.length > 0) {
          rawItems = serverCart.items.map((item) => ({
            tourId: item.tourId,
            travelDate: item.travelDate,
            guests: item.guests,
            quantity: item.quantity,
          }));
        } else if (parsed.data.guestItems && parsed.data.guestItems.length > 0) {
          rawItems = parsed.data.guestItems;
        }
      }

      try {
        const order = await createPendingCheckoutOrder({
          customerId: req.customerUser?.id || null,
          guestSessionId: req.customerUser ? null : guestSessionId,
          customerName: parsed.data.customerName,
          customerEmail: parsed.data.customerEmail,
          customerPhone: parsed.data.customerPhone,
          note: parsed.data.note,
          rawItems,
        });

        const stripeSession = await createStripeHostedCheckoutSession({
          order,
          origin: resolveRequestOrigin(req),
        });
        await attachStripeSessionToOrder(order.id, stripeSession.sessionId);

        res.status(201).json({
          orderId: order.id,
          sessionId: stripeSession.sessionId,
          url: stripeSession.url,
        });
      } catch (err) {
        const msg = (err as Error).message;
        if (msg === 'STRIPE_NOT_CONFIGURED') {
          res.status(503).json({
            error: 'Stripe API açarı serverdə konfiqurasiya edilməyib. Zəhmət olmasa WhatsApp sifarişindən istifadə edin.',
            code: 'STRIPE_NOT_CONFIGURED',
          });
          return;
        }
        console.error('[Checkout] Session creation failed:', msg);
        res.status(400).json({ error: msg || 'Ödəniş sessiyası yaradılmadı.' });
      }
    }
  );

  app.get(
    '/api/checkout/orders/:orderId',
    optionalCustomerAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      let order = await getCheckoutOrderById(req.params.orderId);
      if (!order) {
        res.status(404).json({ error: 'Sifariş tapılmadı.' });
        return;
      }

      const sessionId = typeof req.query.session_id === 'string' ? req.query.session_id.trim() : '';
      const guestSessionId = extractGuestSessionId(req);
      const staffToken = extractStaffToken(req);
      const staffUser = staffToken ? verifySessionToken(staffToken) : null;

      const isOrderOwner = Boolean(
        staffUser ||
          (order.customerId && req.customerUser?.id === order.customerId) ||
          (order.guestSessionId && guestSessionId && order.guestSessionId === guestSessionId) ||
          (order.stripeSessionId && sessionId && order.stripeSessionId === sessionId)
      );
      if (!isOrderOwner) {
        res.status(403).json({ error: 'Bu sifarişə baxmaq üçün icazəniz yoxdur.' });
        return;
      }

      if (order.status === 'pending_payment' && sessionId && order.stripeSessionId === sessionId) {
        const retrieved = await retrieveStripeSessionIfPaid(sessionId);
        if (retrieved?.paid) {
          const reconciled = await markCheckoutOrderOutcomeIdempotent({
            eventId: `session_sync_${sessionId}`,
            eventType: 'checkout.session.completed',
            orderId: order.id,
            outcome: 'paid',
            stripeSessionId: sessionId,
            stripePaymentIntentId: retrieved.paymentIntentId,
          });
          if (reconciled.order) order = reconciled.order;
        }
      }

      res.json({
        order: {
          id: order.id,
          status: order.status,
          currency: order.currency,
          subtotal: order.subtotal,
          customerName: order.customerName,
          items: order.items,
          createdAt: order.createdAt,
          updatedAt: order.updatedAt,
        },
      });
    }
  );

  // Enforce Origin/CSRF protection on cookie-authenticated commerce and admin mutations
  app.use(['/api/wishlist', '/api/cart', '/api/checkout/stripe-session', '/api/admin'], requireCookieOriginOrCsrf);

  // ==================== PROTECTED ADMIN API (Bearer Auth + Server-Side RBAC) ====================
  app.get(
    '/api/admin/bootstrap',
    requireAuth,
    requireRole('super_admin', 'editor', 'manager'),
    async (_req, res) => {
      const [data, featureFlags, featureFlagAuditLogs, checkoutOrders, customerAccounts] = await Promise.all([
        getAdminBootstrap(),
        getFeatureFlags(),
        listFeatureFlagAuditLogs(50),
        listCheckoutOrdersAdmin(),
        listCustomerAccountsAdmin(),
      ]);
      res.json({
        ...data,
        featureFlags,
        featureFlagAuditLogs,
        checkoutOrders,
        customerAccounts,
        stripeStatus: getStripeStatus(),
        ...getDbStatus(),
      });
    }
  );

  app.get(
    '/api/admin/features',
    requireAuth,
    requireRole('super_admin', 'editor', 'manager'),
    async (_req, res) => {
      const [flags, auditLogs] = await Promise.all([
        getFeatureFlags(),
        listFeatureFlagAuditLogs(50),
      ]);
      res.json({ flags, auditLogs, stripeStatus: getStripeStatus() });
    }
  );

  app.put(
    '/api/admin/features',
    requireAuth,
    requireRole('super_admin'),
    async (req: AuthenticatedRequest, res: Response) => {
      const parsed = featureFlagsPatchSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Funksiya bayraqları formatı yanlışdır.' });
        return;
      }
      const actor = req.staffUser!;
      const result = await updateFeatureFlagsWithAudit(parsed.data, {
        uid: actor.uid,
        email: actor.email,
        role: actor.role,
      });
      res.json({ ...result, stripeStatus: getStripeStatus() });
    }
  );

  app.get(
    '/api/admin/checkout-orders',
    requireAuth,
    requireRole('super_admin', 'editor', 'manager'),
    async (_req, res) => {
      const orders = await listCheckoutOrdersAdmin();
      res.json({ orders });
    }
  );

  app.post(
    '/api/admin/seed-mysql',
    requireAuth,
    requireRole('super_admin'),
    async (_req, res) => {
      await syncAllSeedToMysql();
      res.json({ ok: true, ...getDbStatus() });
    }
  );

  app.put(
    '/api/admin/tours/:id',
    requireAuth,
    requireRole('super_admin', 'editor'),
    async (req, res) => {
      const tour = req.body;
      if (!tour?.id || !tour?.title?.az) {
        res.status(400).json({ error: 'Tur məlumatları natamamdır.' });
        return;
      }
      await upsertTour({ ...tour, id: req.params.id });
      res.json({ ok: true });
    }
  );

  app.delete(
    '/api/admin/tours/:id',
    requireAuth,
    requireRole('super_admin', 'editor'),
    async (req, res) => {
      await softDeleteTourDb(req.params.id);
      res.json({ ok: true });
    }
  );

  app.put(
    '/api/admin/packages/:id',
    requireAuth,
    requireRole('super_admin', 'editor'),
    async (req, res) => {
      const pkg = req.body;
      if (!pkg?.id || !pkg?.title?.az) {
        res.status(400).json({ error: 'Paket məlumatları natamamdır.' });
        return;
      }
      await upsertPackage({ ...pkg, id: req.params.id });
      res.json({ ok: true });
    }
  );

  app.delete(
    '/api/admin/packages/:id',
    requireAuth,
    requireRole('super_admin', 'editor'),
    async (req, res) => {
      await softDeletePackageDb(req.params.id);
      res.json({ ok: true });
    }
  );

  app.put(
    '/api/admin/categories/:id',
    requireAuth,
    requireRole('super_admin', 'editor'),
    async (req, res) => {
      const parsed = adminCategorySchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Kateqoriya məlumatları düzgün deyil.' });
        return;
      }
      await upsertCategory({ ...(parsed.data as unknown as Parameters<typeof upsertCategory>[0]), id: req.params.id });
      res.json({ ok: true });
    }
  );

  app.put(
    '/api/admin/posts/:id',
    requireAuth,
    requireRole('super_admin', 'editor'),
    async (req, res) => {
      const parsed = adminPostSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Bloq yazısı məlumatları düzgün deyil.' });
        return;
      }
      await upsertPost({ ...(parsed.data as unknown as Parameters<typeof upsertPost>[0]), id: req.params.id });
      res.json({ ok: true });
    }
  );

  app.delete(
    '/api/admin/posts/:id',
    requireAuth,
    requireRole('super_admin', 'editor'),
    async (req, res) => {
      await softDeletePostDb(req.params.id);
      res.json({ ok: true });
    }
  );

  app.put(
    '/api/admin/services/:id',
    requireAuth,
    requireRole('super_admin', 'editor'),
    async (req, res) => {
      const parsed = adminServiceSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Xidmət məlumatları düzgün deyil.' });
        return;
      }
      await upsertService({ ...(parsed.data as unknown as Parameters<typeof upsertService>[0]), id: req.params.id });
      res.json({ ok: true });
    }
  );

  app.patch(
    '/api/admin/orders/:id',
    requireAuth,
    requireRole('super_admin', 'editor', 'manager'),
    async (req, res) => {
      const validStatuses: OrderStatus[] = ['yeni', 'elaqe_saxlanildi', 'tesdiqlendi', 'legv_edildi'];
      const status = req.body?.status as OrderStatus;
      if (!validStatuses.includes(status)) {
        res.status(400).json({ error: 'Yanlış sifariş statusu.' });
        return;
      }
      await updateOrderStatusDb(req.params.id, status, String(req.body?.adminNotes || '').slice(0, 1000));
      res.json({ ok: true });
    }
  );

  app.patch(
    '/api/admin/inquiries/:id',
    requireAuth,
    requireRole('super_admin', 'editor', 'manager'),
    async (req, res) => {
      const validStatuses: InquiryStatus[] = ['yeni', 'cavablandirildi', 'arxiv'];
      const status = req.body?.status as InquiryStatus;
      if (!validStatuses.includes(status)) {
        res.status(400).json({ error: 'Yanlış sorğu statusu.' });
        return;
      }
      await updateInquiryStatusDb(req.params.id, status, String(req.body?.adminNotes || '').slice(0, 1000));
      res.json({ ok: true });
    }
  );

  app.put(
    '/api/admin/settings',
    requireAuth,
    requireRole('super_admin'),
    async (req, res) => {
      const parsed = adminSettingsSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Sayt parametrləri düzgün deyil.' });
        return;
      }
      await upsertSettingsDb(parsed.data as unknown as Parameters<typeof upsertSettingsDb>[0]);
      res.json({ ok: true });
    }
  );

  app.put(
    '/api/admin/page-blocks',
    requireAuth,
    requireRole('super_admin', 'editor'),
    async (req, res) => {
      const parsed = adminPageBlocksSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Səhifə blokları düzgün deyil.' });
        return;
      }
      await upsertPageBlocksDb(parsed.data as unknown as Parameters<typeof upsertPageBlocksDb>[0]);
      res.json({ ok: true });
    }
  );

  app.post(
    '/api/admin/media',
    requireAuth,
    requireRole('super_admin', 'editor'),
    async (req, res) => {
      const url = String(req.body?.url || '').trim();
      if (!isSafeHttpOrRelativeUrl(url)) {
        res.status(400).json({ error: 'Yalnız təhlükəsiz http/https və ya nisbi URL qəbul olunur.' });
        return;
      }
      await insertMediaDb({ ...req.body, url });
      res.status(201).json({ ok: true });
    }
  );

  app.put(
    '/api/admin/faqs/:id',
    requireAuth,
    requireRole('super_admin', 'editor'),
    async (req, res) => {
      const parsed = adminFaqSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'FAQ məlumatları düzgün deyil.' });
        return;
      }
      await upsertFaqDb({ ...(parsed.data as unknown as Parameters<typeof upsertFaqDb>[0]), id: req.params.id });
      res.json({ ok: true });
    }
  );

  app.put(
    '/api/admin/testimonials/:id',
    requireAuth,
    requireRole('super_admin', 'editor'),
    async (req, res) => {
      const parsed = adminTestimonialSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Rəy məlumatları düzgün deyil.' });
        return;
      }
      await upsertTestimonialDb({ ...(parsed.data as unknown as Parameters<typeof upsertTestimonialDb>[0]), id: req.params.id });
      res.json({ ok: true });
    }
  );

  app.put(
    '/api/admin/team/:id',
    requireAuth,
    requireRole('super_admin', 'editor'),
    async (req, res) => {
      const parsed = adminTeamMemberSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Komanda üzvü məlumatları düzgün deyil.' });
        return;
      }
      await upsertTeamMemberDb({ ...(parsed.data as unknown as Parameters<typeof upsertTeamMemberDb>[0]), id: req.params.id });
      res.json({ ok: true });
    }
  );

  app.post(
    '/api/admin/staff',
    requireAuth,
    requireRole('super_admin'),
    async (req, res) => {
      const schema = z.object({
        fullName: z.string().trim().min(2).max(120),
        email: z.string().trim().email().max(191),
        password: z.string().min(8, 'Şifrə ən azı 8 simvol olmalıdır').max(128),
        role: z.enum(['super_admin', 'editor', 'manager']),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Heyət məlumatları düzgün deyil.' });
        return;
      }
      const profile = await upsertStaffUser({
        uid: createSafeId('staff'),
        fullName: parsed.data.fullName,
        email: parsed.data.email.toLowerCase(),
        passwordHash: hashPassword(parsed.data.password),
        role: parsed.data.role,
        active: true,
        createdAt: new Date().toISOString(),
      });
      res.status(201).json({ staff: profile });
    }
  );

  app.get(
    '/api/admin/customers',
    requireAuth,
    requireRole('super_admin', 'manager'),
    async (_req, res) => {
      const customers = await listCustomerAccountsAdmin();
      res.json({ customers });
    }
  );

  app.post(
    '/api/admin/customers',
    requireAuth,
    requireRole('super_admin', 'manager'),
    async (req, res) => {
      const parsed = adminCreateCustomerSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Müştəri məlumatları düzgün deyil.' });
        return;
      }
      try {
        const customer = await registerCustomerAccount(parsed.data);
        res.status(201).json({ customer });
      } catch (err) {
        res.status(400).json({ error: (err as Error).message });
      }
    }
  );

  // Disabled public registration routes always respond with HTTP 404
  app.get(
    [
      '/register',
      '/kayit',
      '/signup',
      '/uye-ol',
      '/qeydiyyat',
      '/en/register',
      '/tr/register',
      '/ru/register',
      '/en/signup',
      '/tr/kayit',
    ],
    (_req, res) => {
      res
        .status(404)
        .type('html')
        .send(
          '<!doctype html><html lang="az"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>404 — Səhifə tapılmadı | Tarland Travel</title><style>body{font-family:system-ui,-apple-system,sans-serif;background:#fcf8ff;color:#17152d;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;padding:24px}main{max-width:440px;text-align:center;background:#fff;border:1px solid rgba(23,21,45,.1);border-radius:20px;padding:32px;box-shadow:0 20px 50px rgba(23,21,45,.08)}h1{font-size:48px;margin:0 0 8px;color:#119ec0}p{color:#8a88a0;line-height:1.5}a{display:inline-block;margin-top:16px;padding:12px 20px;border-radius:12px;background:#119ec0;color:#fff;text-decoration:none;font-weight:600}</style></head><body><main><h1>404</h1><h2>Səhifə tapılmadı</h2><p>Qeydiyyat səhifəsi platformada aktiv deyil.</p><a href="/">Ana səhifəyə qayıt</a></main></body></html>'
        );
    }
  );

  // ==================== VITE DEV / PRODUCTION STATIC SERVING ====================
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir, { index: false }));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(503).send('Production build tapılmadı. Əvvəlcə npm run build icra edin.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Tarland Travel] Server port ${PORT} üzərində işləyir (${IS_PROD ? 'production' : 'development'}).`);
  });
}

startServer().catch((err) => {
  console.error('[Tarland Travel] Server başlanmadı:', err);
  process.exit(1);
});
