import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  SEED_CATEGORIES,
  SEED_COMMENTS,
  SEED_FAQS,
  SEED_INQUIRIES,
  SEED_MEDIA,
  SEED_ORDERS,
  SEED_PACKAGES,
  SEED_PAGE_BLOCKS,
  SEED_POSTS,
  SEED_SERVICES,
  SEED_SETTINGS,
  SEED_TEAM,
  SEED_TESTIMONIALS,
  SEED_TOURS,
} from '../data/seedData';
import type {
  BlogComment,
  BlogPost,
  CartSummary,
  Category,
  CheckoutOrder,
  CustomerUser,
  FaqItem,
  FeatureFlagAuditLog,
  FeatureFlags,
  InquiryItem,
  InquiryStatus,
  Locale,
  MediaAsset,
  NewsletterSub,
  OrderStatus,
  PageBlocks,
  RawCartItemInput,
  ServiceItem,
  SiteSettings,
  StaffProfile,
  StaffRole,
  StripeStatusInfo,
  TeamMember,
  Testimonial,
  Tour,
  TourPackage,
  WhatsAppOrder,
} from '../types/tarland';
import { UI_TRANSLATIONS, type UiDictionary } from '../i18n/translations';
import { localizeSeedTree } from '../data/seedTranslations';
import { buildWhatsAppOrderUrl, calculateTotalPrice, createSafeId, getLocalized } from '../utils/tarlandLogic';
import {
  buildCartWhatsAppUrl,
  computeCartPricing,
  DEFAULT_FEATURE_FLAGS,
  mergeGuestWishlistIds,
  normalizeFeatureFlags,
} from '../utils/commerceLogic';
import { normalizeBrandLogos } from '../utils/siteBranding';

export interface OrderModalTarget {
  itemType: 'tour' | 'package' | 'service' | 'custom';
  itemId: string;
  itemTitle: string;
  itemUrl: string;
  unitPrice: number;
  defaultDate?: string;
  defaultGuests?: number;
}

export interface ToastNotice {
  id: string;
  title: string;
  description?: string;
  variant: 'primary' | 'dark';
}

export interface AuthUserInfo {
  uid: string;
  email: string;
  fullName: string;
  role: StaffRole;
}

export interface AuthSystemStatus {
  needsSetup: boolean;
  envAdminConfigured: boolean;
  installed?: boolean;
  dbMode: 'mysql' | 'memory';
  mysqlConnected: boolean;
}

interface TarlandContextValue {
  locale: Locale;
  setLocale: (loc: Locale) => void;
  t: UiDictionary;
  routePath: string;
  navigate: (path: string) => void;
  // Catalog & CMS data
  categories: Category[];
  tours: Tour[];
  packages: TourPackage[];
  services: ServiceItem[];
  posts: BlogPost[];
  testimonials: Testimonial[];
  faqs: FaqItem[];
  team: TeamMember[];
  media: MediaAsset[];
  pageBlocks: PageBlocks;
  settings: SiteSettings;
  orders: WhatsAppOrder[];
  inquiries: InquiryItem[];
  subscribers: NewsletterSub[];
  comments: BlogComment[];
  staffProfiles: StaffProfile[];
  customerAccounts: CustomerUser[];
  // Auth & RBAC (MySQL Backend)
  authUser: AuthUserInfo | null;
  authStatus: AuthSystemStatus;
  isDemoAdmin: boolean;
  activeRole: StaffRole | null;
  setupFirstAdmin: (fullName: string, email: string, password: string) => Promise<void>;
  loginAdmin: (email: string, password: string) => Promise<void>;
  enterDemoAdmin: () => void;
  logoutAdmin: () => Promise<void>;
  syncMysqlSeed: () => Promise<void>;
  // Public actions
  openOrderModal: (target: OrderModalTarget) => void;
  closeOrderModal: () => void;
  orderModalTarget: OrderModalTarget | null;
  submitWhatsAppOrder: (payload: {
    target: OrderModalTarget;
    customerName: string;
    customerPhone: string;
    travelDate: string;
    guests: number;
    note?: string;
  }) => Promise<WhatsAppOrder>;
  submitInquiry: (payload: Omit<InquiryItem, 'id' | 'status' | 'createdAt'>) => Promise<InquiryItem>;
  subscribeNewsletter: (
    email: string
  ) => Promise<{ subscriber: NewsletterSub; alreadySubscribed: boolean }>;
  submitBlogComment: (postId: string, authorName: string, body: string) => Promise<void>;
  savedTourIds: string[];
  toggleSavedTour: (tourId: string) => Promise<void> | void;
  // Feature flags & admin logs
  featureFlags: FeatureFlags;
  featureFlagAuditLogs: FeatureFlagAuditLog[];
  stripeStatus: StripeStatusInfo;
  checkoutOrders: CheckoutOrder[];
  updateFeatureFlags: (patch: Partial<FeatureFlags>) => Promise<void>;
  refreshFeatureFlags: () => Promise<void>;
  // Optional customer auth
  customerUser: CustomerUser | null;
  customerToken: string | null;
  customerAuthModalOpen: boolean;
  openCustomerAuthModal: () => void;
  closeCustomerAuthModal: () => void;
  loginCustomer: (email: string, password: string) => Promise<void>;
  registerCustomer: (payload: {
    fullName: string;
    email: string;
    phone?: string;
    password: string;
  }) => Promise<void>;
  logoutCustomer: () => Promise<void>;
  getGuestSessionId: () => string;
  clearGuestCart: () => void;
  // Shopping cart & Stripe checkout
  cartSummary: CartSummary;
  cartDrawerOpen: boolean;
  openCartDrawer: () => void;
  closeCartDrawer: () => void;
  addToCart: (input: RawCartItemInput) => Promise<void>;
  updateCartItem: (
    itemId: string,
    patch: { guests?: number; quantity?: number; travelDate?: string }
  ) => Promise<void>;
  removeCartItem: (itemId: string) => Promise<void>;
  startStripeCheckout: (payload: {
    mode: 'cart' | 'direct';
    directItem?: RawCartItemInput;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    note?: string;
  }) => Promise<{ orderId: string; sessionId: string; url: string }>;
  submitCartWhatsAppFallback: (payload: {
    customerName: string;
    customerPhone: string;
    note?: string;
  }) => Promise<{ url: string }>;
  // Admin CMS mutations
  saveTour: (tour: Tour) => Promise<void>;
  softDeleteTour: (tourId: string) => Promise<void>;
  savePackage: (pkg: TourPackage) => Promise<void>;
  softDeletePackage: (pkgId: string) => Promise<void>;
  saveCategory: (cat: Category) => Promise<void>;
  savePost: (post: BlogPost) => Promise<void>;
  softDeletePost: (postId: string) => Promise<void>;
  saveService: (srv: ServiceItem) => Promise<void>;
  saveSettings: (next: SiteSettings) => Promise<void>;
  savePageBlocks: (next: PageBlocks) => Promise<void>;
  updateOrderStatus: (orderId: string, status: OrderStatus, adminNotes?: string) => Promise<void>;
  updateInquiryStatus: (inquiryId: string, status: InquiryStatus, adminNotes?: string) => Promise<void>;
  addMediaAsset: (asset: MediaAsset) => Promise<void>;
  saveFaq: (faq: FaqItem) => Promise<void>;
  saveTestimonial: (item: Testimonial) => Promise<void>;
  saveTeamMember: (member: TeamMember) => Promise<void>;
  createStaffMember: (payload: {
    fullName: string;
    email: string;
    password: string;
    role: StaffRole;
  }) => Promise<void>;
  createCustomerAccountAdmin: (payload: {
    fullName: string;
    email: string;
    phone?: string;
    password: string;
  }) => Promise<void>;
  // Toasts
  toasts: ToastNotice[];
  pushToast: (title: string, description?: string, variant?: 'primary' | 'dark') => void;
  dismissToast: (id: string) => void;
  // Travel loading screen & async waiting state
  isInitialLoading: boolean;
  isLoadingScreenVisible: boolean;
  beginUiWait: () => void;
  endUiWait: () => void;
  triggerLoadingPreview: (durationMs?: number) => void;
}

const TarlandContext = createContext<TarlandContextValue | null>(null);

const GUEST_WISHLIST_KEY = 'mytravel_guest_wishlist';
const GUEST_CART_KEY = 'mytravel_guest_cart';
const GUEST_SESSION_KEY = 'mytravel_guest_session_id';
const CUSTOMER_TOKEN_SESSION_KEY = 'mytravel_customer_token';
const LOADING_FLAG_HINT_KEY = 'mytravel_loading_screen_enabled';

function readLoadingFlagHint(): boolean {
  if (typeof window === 'undefined') return DEFAULT_FEATURE_FLAGS.loadingScreenEnabled;
  try {
    const raw = window.localStorage.getItem(LOADING_FLAG_HINT_KEY);
    if (raw === 'false') return false;
    if (raw === 'true') return true;
  } catch {
    // ignore storage errors
  }
  return DEFAULT_FEATURE_FLAGS.loadingScreenEnabled;
}

function writeLoadingFlagHint(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOADING_FLAG_HINT_KEY, enabled ? 'true' : 'false');
  } catch {
    // ignore storage errors
  }
}

function readStorageJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorageJson(key: string, value: unknown): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage errors
  }
}

function getOrCreateGuestSessionId(): string {
  if (typeof window === 'undefined') return 'gst-ssr-default';
  try {
    const existing = window.localStorage.getItem(GUEST_SESSION_KEY);
    if (existing && /^[a-zA-Z0-9_-]{8,80}$/.test(existing)) return existing;
    const generated = createSafeId('gst');
    window.localStorage.setItem(GUEST_SESSION_KEY, generated);
    return generated;
  } catch {
    return createSafeId('gst');
  }
}

function parseLocaleAndPath(rawPathname: string): { locale: Locale; cleanPath: string } {
  const normalized = rawPathname.replace(/\/+$/, '') || '/';
  const match = normalized.match(/^\/(az|en|ru|tr)(\/.*)?$/);
  if (match) {
    return {
      locale: match[1] as Locale,
      cleanPath: match[2] || '/',
    };
  }
  return { locale: 'az', cleanPath: normalized };
}

export const TarlandProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialParsed = parseLocaleAndPath(
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );
  const [locale, setLocaleState] = useState<Locale>(initialParsed.locale);
  const [routePath, setRoutePath] = useState<string>(initialParsed.cleanPath);

  const [categories, setCategories] = useState<Category[]>(SEED_CATEGORIES);
  const [tours, setTours] = useState<Tour[]>(SEED_TOURS);
  const [packages, setPackages] = useState<TourPackage[]>(SEED_PACKAGES);
  const [services, setServices] = useState<ServiceItem[]>(SEED_SERVICES);
  const [posts, setPosts] = useState<BlogPost[]>(SEED_POSTS);
  const [testimonials, setTestimonials] = useState<Testimonial[]>(SEED_TESTIMONIALS);
  const [faqs, setFaqs] = useState<FaqItem[]>(SEED_FAQS);
  const [team, setTeam] = useState<TeamMember[]>(SEED_TEAM);
  const [media, setMedia] = useState<MediaAsset[]>(SEED_MEDIA);
  const [pageBlocks, setPageBlocks] = useState<PageBlocks>(SEED_PAGE_BLOCKS);
  const [settings, setSettings] = useState<SiteSettings>(SEED_SETTINGS);
  const [orders, setOrders] = useState<WhatsAppOrder[]>(SEED_ORDERS);
  const [inquiries, setInquiries] = useState<InquiryItem[]>(SEED_INQUIRIES);
  const [subscribers, setSubscribers] = useState<NewsletterSub[]>([
    { id: 'sub-1', email: 'leyla.m@example.az', locale: 'az', createdAt: '2026-04-15T09:00:00Z' },
  ]);
  const [comments, setComments] = useState<BlogComment[]>(SEED_COMMENTS);
  const [staffProfiles, setStaffProfiles] = useState<StaffProfile[]>([]);
  const [customerAccounts, setCustomerAccounts] = useState<CustomerUser[]>([]);

  // Server-issued Bearer token held strictly in memory (never localStorage/sessionStorage)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [authUser, setAuthUser] = useState<AuthUserInfo | null>(null);
  const [authStatus, setAuthStatus] = useState<AuthSystemStatus>({
    needsSetup: false,
    envAdminConfigured: false,
    dbMode: 'memory',
    mysqlConnected: false,
  });
  const [isDemoAdmin, setIsDemoAdmin] = useState(false);

  const [orderModalTarget, setOrderModalTarget] = useState<OrderModalTarget | null>(null);
  const [savedTourIds, setSavedTourIds] = useState<string[]>(() => {
    const stored = readStorageJson<string[]>(GUEST_WISHLIST_KEY, []);
    return Array.isArray(stored) ? stored.filter((x) => typeof x === 'string') : [];
  });
  const [featureFlags, setFeatureFlags] = useState<FeatureFlags>(() => ({
    ...DEFAULT_FEATURE_FLAGS,
    loadingScreenEnabled: readLoadingFlagHint(),
  }));
  const [featureFlagAuditLogs, setFeatureFlagAuditLogs] = useState<FeatureFlagAuditLog[]>([]);
  const [stripeStatus, setStripeStatus] = useState<StripeStatusInfo>({
    configured: false,
    mode: 'unconfigured',
    webhookConfigured: false,
  });
  const [checkoutOrders, setCheckoutOrders] = useState<CheckoutOrder[]>([]);
  const [customerToken, setCustomerToken] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      return window.sessionStorage.getItem(CUSTOMER_TOKEN_SESSION_KEY);
    } catch {
      return null;
    }
  });
  const [customerUser, setCustomerUser] = useState<CustomerUser | null>(null);
  const [customerAuthModalOpen, setCustomerAuthModalOpen] = useState(false);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [guestCartRaw, setGuestCartRaw] = useState<RawCartItemInput[]>(() => {
    const stored = readStorageJson<RawCartItemInput[]>(GUEST_CART_KEY, []);
    return Array.isArray(stored) ? stored : [];
  });
  const [serverCartSummary, setServerCartSummary] = useState<CartSummary>({
    items: [],
    itemCount: 0,
    totalGuests: 0,
    subtotal: 0,
    currency: 'AZN',
  });
  const [toasts, setToasts] = useState<ToastNotice[]>([]);
  const [isInitialLoading, setIsInitialLoading] = useState<boolean>(true);
  const [uiWaitCount, setUiWaitCount] = useState<number>(0);
  const [isLoadingPreview, setIsLoadingPreview] = useState<boolean>(false);

  const beginUiWait = useCallback(() => {
    setUiWaitCount((c) => c + 1);
  }, []);

  const endUiWait = useCallback(() => {
    setUiWaitCount((c) => Math.max(0, c - 1));
  }, []);

  const triggerLoadingPreview = useCallback((durationMs = 2000) => {
    setIsLoadingPreview(true);
    const safeMs = Math.max(400, Math.min(8000, durationMs));
    window.setTimeout(() => {
      setIsLoadingPreview(false);
    }, safeMs);
  }, []);

  const pushToast = useCallback(
    (title: string, description?: string, variant: 'primary' | 'dark' = 'primary') => {
      const id = createSafeId('toast');
      setToasts((prev) => [...prev, { id, title, description, variant }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 4500);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const navigate = useCallback(
    (path: string) => {
      const clean = path.startsWith('/') ? path : `/${path}`;
      const { cleanPath } = parseLocaleAndPath(clean);
      setRoutePath(cleanPath);
      const targetUrl = locale === 'az' ? cleanPath : `/${locale}${cleanPath === '/' ? '' : cleanPath}`;
      if (typeof window !== 'undefined' && window.location.pathname !== targetUrl) {
        window.history.pushState({}, '', targetUrl);
      }
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [locale]
  );

  const setLocale = useCallback(
    (nextLocale: Locale) => {
      setLocaleState(nextLocale);
      if (typeof document !== 'undefined') {
        document.documentElement.lang = nextLocale;
      }
      if (typeof window !== 'undefined') {
        const targetUrl =
          nextLocale === 'az' ? routePath : `/${nextLocale}${routePath === '/' ? '' : routePath}`;
        window.history.replaceState({}, '', targetUrl);
      }
    },
    [routePath]
  );

  useEffect(() => {
    const onPopState = () => {
      const parsed = parseLocaleAndPath(window.location.pathname);
      setLocaleState(parsed.locale);
      setRoutePath(parsed.cleanPath);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Keep browser favicon & apple-touch-icon synced with Admin CMS logo settings
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const { faviconUrl } = normalizeBrandLogos(settings);
    const lowerUrl = faviconUrl.toLowerCase();
    const detectedType = lowerUrl.startsWith('data:image/svg+xml') || lowerUrl.endsWith('.svg')
      ? 'image/svg+xml'
      : lowerUrl.startsWith('data:image/png') || lowerUrl.endsWith('.png')
        ? 'image/png'
        : lowerUrl.startsWith('data:image/webp') || lowerUrl.endsWith('.webp')
          ? 'image/webp'
          : lowerUrl.startsWith('data:image/x-icon') ||
              lowerUrl.startsWith('data:image/vnd.microsoft.icon') ||
              lowerUrl.endsWith('.ico')
            ? 'image/x-icon'
            : '';

    const updateLink = (rel: string, applyMime: boolean) => {
      let el = document.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null;
      if (!el) {
        el = document.createElement('link');
        el.rel = rel;
        document.head.appendChild(el);
      }
      if (applyMime) {
        if (detectedType) {
          el.type = detectedType;
        } else {
          el.removeAttribute('type');
        }
      }
      el.href = faviconUrl;
    };
    updateLink('icon', true);
    updateLink('shortcut icon', true);
    updateLink('apple-touch-icon', false);
  }, [settings]);

  // Hydrate public catalog & auth status from Express + MySQL API
  useEffect(() => {
    let active = true;
    const safetyTimer = window.setTimeout(() => {
      if (active) setIsInitialLoading(false);
    }, 10000);

    async function bootstrapPublic() {
      try {
        const fontsReady =
          typeof document !== 'undefined' && document.fonts?.ready
            ? Promise.race([
                document.fonts.ready.then(() => undefined).catch(() => undefined),
                new Promise<void>((resolve) => window.setTimeout(resolve, 1200)),
              ])
            : Promise.resolve();

        const [pubRes, statusRes] = await Promise.all([
          fetch('/api/public/bootstrap'),
          fetch('/api/auth/status'),
          fontsReady,
        ]);
        if (!active) return;

        if (pubRes.ok) {
          const data = await pubRes.json();
          if (Array.isArray(data.categories) && data.categories.length) setCategories(localizeSeedTree(data.categories));
          if (Array.isArray(data.tours) && data.tours.length) setTours(localizeSeedTree(data.tours));
          if (Array.isArray(data.packages) && data.packages.length) setPackages(localizeSeedTree(data.packages));
          if (Array.isArray(data.services) && data.services.length) setServices(localizeSeedTree(data.services));
          if (Array.isArray(data.posts) && data.posts.length) setPosts(localizeSeedTree(data.posts));
          if (Array.isArray(data.testimonials) && data.testimonials.length) setTestimonials(localizeSeedTree(data.testimonials));
          if (Array.isArray(data.faqs) && data.faqs.length) setFaqs(localizeSeedTree(data.faqs));
          if (Array.isArray(data.team) && data.team.length) setTeam(localizeSeedTree(data.team));
          if (data.pageBlocks) setPageBlocks(localizeSeedTree(data.pageBlocks));
          if (data.settings) setSettings(data.settings);
          if (Array.isArray(data.comments)) setComments(data.comments);
          if (data.featureFlags) {
            const normalizedFlags = normalizeFeatureFlags(data.featureFlags);
            setFeatureFlags(normalizedFlags);
            writeLoadingFlagHint(normalizedFlags.loadingScreenEnabled);
          }
          if (data.stripeStatus) setStripeStatus(data.stripeStatus);
        }

        if (statusRes.ok) {
          const st = (await statusRes.json()) as AuthSystemStatus;
          setAuthStatus(st);
        }
      } catch {
        // Seed data remains active smoothly if API is temporarily unreachable
      } finally {
        window.clearTimeout(safetyTimer);
        if (active) setIsInitialLoading(false);
      }
    }
    bootstrapPublic();
    return () => {
      active = false;
      window.clearTimeout(safetyTimer);
    };
  }, []);

  const fetchCsrfToken = useCallback(async (): Promise<string> => {
    const res = await fetch('/api/auth/csrf', { credentials: 'include' });
    if (!res.ok) {
      throw new Error('Güvenlik anahtarı (CSRF) alınamadı. Lütfen sayfayı yenileyin.');
    }
    const data = await res.json();
    return String(data.csrfToken || '');
  }, []);

  // Strict server-verified role: admin pages never unlock without authenticated login
  const activeRole: StaffRole | null = useMemo(() => {
    if (authUser && authToken) return authUser.role;
    return null;
  }, [authUser, authToken]);

  // Helper for authenticated admin requests
  const adminFetch = useCallback(
    async (url: string, options: RequestInit = {}) => {
      if (!authToken) return null;
      const res = await fetch(url, {
        ...options,
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
          Authorization: `Bearer ${authToken}`,
          ...(options.headers || {}),
        },
      });
      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error(errBody.error || `Server xətası (${res.status})`);
      }
      return res.json();
    },
    [authToken]
  );

  // Hydrate protected admin inbox & drafts when authenticated
  const hydrateAdminData = useCallback(
    async (token: string) => {
      beginUiWait();
      try {
        const res = await fetch('/api/admin/bootstrap', {
          credentials: 'include',
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) return;
        const data = await res.json();
        if (Array.isArray(data.tours)) setTours(data.tours);
        if (Array.isArray(data.packages)) setPackages(data.packages);
        if (Array.isArray(data.categories)) setCategories(data.categories);
        if (Array.isArray(data.posts)) setPosts(data.posts);
        if (Array.isArray(data.services)) setServices(data.services);
        if (Array.isArray(data.media)) setMedia(data.media);
        if (Array.isArray(data.orders)) setOrders(data.orders);
        if (Array.isArray(data.inquiries)) setInquiries(data.inquiries);
        if (Array.isArray(data.subscribers)) setSubscribers(data.subscribers);
        if (Array.isArray(data.staffProfiles)) setStaffProfiles(data.staffProfiles);
        if (Array.isArray(data.customerAccounts)) setCustomerAccounts(data.customerAccounts);
        if (data.featureFlags) {
          const normalizedFlags = normalizeFeatureFlags(data.featureFlags);
          setFeatureFlags(normalizedFlags);
          writeLoadingFlagHint(normalizedFlags.loadingScreenEnabled);
        }
        if (Array.isArray(data.featureFlagAuditLogs)) setFeatureFlagAuditLogs(data.featureFlagAuditLogs);
        if (Array.isArray(data.checkoutOrders)) setCheckoutOrders(data.checkoutOrders);
        if (data.stripeStatus) setStripeStatus(data.stripeStatus);
      } catch (err) {
        console.warn('Admin hydration error:', err);
      } finally {
        endUiWait();
      }
    },
    [beginUiWait, endUiWait]
  );

  // Admin accounts are created exclusively via the /install web installation wizard
  const setupFirstAdmin = useCallback(async () => {
    throw new Error('Yönetici hesabı yalnızca /install kurulum sihirbazı üzerinden oluşturulabilir.');
  }, []);

  const loginAdmin = useCallback(
    async (email: string, password: string) => {
      const csrfToken = await fetchCsrfToken();
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': csrfToken,
        },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'E-poçt ünvanı və ya şifrə yanlışdır.');
      }
      setAuthToken(data.token);
      setAuthUser(data.user);
      setIsDemoAdmin(false);
      await hydrateAdminData(data.token);
      pushToast('Giriş uğurludur', `Xoş gəldiniz, ${data.user.fullName}`);
    },
    [fetchCsrfToken, hydrateAdminData, pushToast]
  );

  // Demo bypass disabled to guarantee admin pages never open without authenticated login
  const enterDemoAdmin = useCallback(() => {
    setIsDemoAdmin(false);
    pushToast('Giriş tələb olunur', 'İdarə panelinə yalnız təsdiqlənmiş hesabla daxil olmaq mümkündür.', 'dark');
  }, [pushToast]);

  const logoutAdmin = useCallback(async () => {
    const tokenSnapshot = authToken;
    setAuthToken(null);
    setAuthUser(null);
    setIsDemoAdmin(false);
    try {
      const csrfToken = await fetchCsrfToken();
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': csrfToken,
          ...(tokenSnapshot ? { Authorization: `Bearer ${tokenSnapshot}` } : {}),
        },
      });
    } catch {
      // Local session state is already cleared
    }
    pushToast('Çıxış edildi', 'İdarə panelindən təhlükəsiz şəkildə çıxdınız.', 'dark');
  }, [authToken, fetchCsrfToken, pushToast]);

  const syncMysqlSeed = useCallback(async () => {
    if (!authToken) {
      pushToast(
        'MySQL sinxronizasiyası üçün hesabla giriş tələb olunur',
        'Demo rejimində dəyişikliklər yalnız lokal sessiyada saxlanılır.',
        'dark'
      );
      return;
    }
    try {
      const res = await adminFetch('/api/admin/seed-mysql', { method: 'POST' });
      if (res?.mysqlConnected) {
        pushToast('MySQL bazası sinxronlaşdırıldı', 'Bütün başlanğıc turlar və parametrlər MySQL cədvəllərinə yazıldı.');
      } else {
        pushToast(
          'MySQL bağlantısı gözlənilir',
          '.env faylında MYSQL_HOST və MYSQL_DATABASE təyin etdikdə məlumatlar avtomatik MySQL-ə yazılacaq.',
          'dark'
        );
      }
    } catch (err) {
      pushToast('Sinxronizasiya xətası', (err as Error).message, 'dark');
    }
  }, [authToken, adminFetch, pushToast]);

  const submitWhatsAppOrder = useCallback(
    async (payload: {
      target: OrderModalTarget;
      customerName: string;
      customerPhone: string;
      travelDate: string;
      guests: number;
      note?: string;
    }): Promise<WhatsAppOrder> => {
      const totalPrice = calculateTotalPrice(payload.target.unitPrice, payload.guests);
      const { url } = buildWhatsAppOrderUrl({
        whatsappNumber: settings.whatsappNumber,
        template: settings.whatsappTemplate,
        itemTitle: payload.target.itemTitle,
        itemUrl: payload.target.itemUrl,
        unitPrice: payload.target.unitPrice,
        totalPrice,
        travelDate: payload.travelDate,
        guests: payload.guests,
        customerName: payload.customerName,
        customerPhone: payload.customerPhone,
        note: payload.note,
      });

      const localFallback: WhatsAppOrder = {
        id: createSafeId('ord'),
        itemType: payload.target.itemType,
        itemId: payload.target.itemId,
        itemTitle: payload.target.itemTitle,
        itemUrl: payload.target.itemUrl,
        unitPrice: payload.target.unitPrice,
        totalPrice,
        travelDate: payload.travelDate,
        guests: payload.guests,
        customerName: payload.customerName.trim(),
        customerPhone: payload.customerPhone.trim(),
        note: payload.note?.trim() || '',
        status: 'yeni',
        adminNotes: '',
        whatsappUrl: url,
        createdAt: new Date().toISOString(),
      };

      let savedOrder = localFallback;
      try {
        const res = await fetch('/api/public/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            itemType: localFallback.itemType,
            itemId: localFallback.itemId,
            itemTitle: localFallback.itemTitle,
            itemUrl: localFallback.itemUrl,
            unitPrice: localFallback.unitPrice,
            totalPrice: localFallback.totalPrice,
            travelDate: localFallback.travelDate,
            guests: localFallback.guests,
            customerName: localFallback.customerName,
            customerPhone: localFallback.customerPhone,
            note: localFallback.note,
            whatsappUrl: localFallback.whatsappUrl,
            honeypot: '',
          }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.order) savedOrder = data.order;
        }
      } catch (err) {
        console.warn('Order saved locally:', err);
      }

      setOrders((prev) => [savedOrder, ...prev]);
      const toastDict = UI_TRANSLATIONS[locale].toasts;
      pushToast(toastDict.orderSavedTitle, toastDict.orderSavedDesc);
      return savedOrder;
    },
    [locale, settings.whatsappNumber, settings.whatsappTemplate, pushToast]
  );

  const submitInquiry = useCallback(
    async (payload: Omit<InquiryItem, 'id' | 'status' | 'createdAt'>): Promise<InquiryItem> => {
      let saved: InquiryItem = {
        ...payload,
        id: createSafeId('inq'),
        status: 'yeni',
        createdAt: new Date().toISOString(),
      };

      try {
        const res = await fetch('/api/public/inquiries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...payload, honeypot: '' }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.inquiry) saved = data.inquiry;
        }
      } catch (err) {
        console.warn('Inquiry saved locally:', err);
      }

      setInquiries((prev) => [saved, ...prev]);
      const toastDict = UI_TRANSLATIONS[locale].toasts;
      pushToast(toastDict.inquirySentTitle, toastDict.inquirySentDesc);
      return saved;
    },
    [locale, pushToast]
  );

  const subscribeNewsletter = useCallback(
    async (
      email: string
    ): Promise<{ subscriber: NewsletterSub; alreadySubscribed: boolean }> => {
      const cleanEmail = email.trim().toLowerCase();
      const existingLocal = subscribers.find((s) => s.email.toLowerCase() === cleanEmail);
      let sub: NewsletterSub = existingLocal || {
        id: createSafeId('sub'),
        email: cleanEmail,
        locale,
        createdAt: new Date().toISOString(),
      };
      let alreadySubscribed = Boolean(existingLocal);

      try {
        const res = await fetch('/api/public/newsletter', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: cleanEmail, locale, honeypot: '' }),
        });
        if (!res.ok) {
          const errBody = await res.json().catch(() => ({}));
          throw new Error(errBody.error || UI_TRANSLATIONS[locale].footer.newsletterErrorGeneric);
        }
        const data = await res.json();
        if (data.subscriber) sub = data.subscriber;
        alreadySubscribed = Boolean(data.alreadySubscribed);
      } catch (err) {
        if (err instanceof Error && !(err instanceof TypeError)) {
          throw err;
        }
        console.warn('Newsletter saved locally:', err);
      }

      setSubscribers((prev) => [sub, ...prev.filter((s) => s.email.toLowerCase() !== cleanEmail)]);
      const toastDict = UI_TRANSLATIONS[locale].toasts;
      pushToast(
        toastDict.newsletterTitle,
        alreadySubscribed ? UI_TRANSLATIONS[locale].footer.newsletterAlreadySubscribed : toastDict.newsletterDesc
      );
      return { subscriber: sub, alreadySubscribed };
    },
    [locale, pushToast, subscribers]
  );

  const submitBlogComment = useCallback(
    async (postId: string, authorName: string, body: string) => {
      const fallback: BlogComment = {
        id: createSafeId('cmt'),
        postId,
        authorName: authorName.trim(),
        body: body.trim(),
        status: 'pending',
        createdAt: new Date().toISOString(),
      };
      try {
        await fetch('/api/public/comments', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ postId, authorName: authorName.trim(), body: body.trim() }),
        });
      } catch (err) {
        console.warn('Comment saved locally:', err);
      }
      setComments((prev) => [fallback, ...prev]);
      const toastDict = UI_TRANSLATIONS[locale].toasts;
      pushToast(toastDict.commentSentTitle, toastDict.commentSentDesc);
    },
    [locale, pushToast]
  );

  const refreshFeatureFlags = useCallback(async () => {
    try {
      const res = await fetch('/api/features');
      if (res.ok) {
        const data = await res.json();
        if (data.flags) {
          const normalized = normalizeFeatureFlags(data.flags);
          setFeatureFlags(normalized);
          writeLoadingFlagHint(normalized.loadingScreenEnabled);
        }
        if (data.stripeStatus) setStripeStatus(data.stripeStatus);
      }
    } catch {
      // ignore transient network errors
    }
  }, []);

  const updateFeatureFlags = useCallback(
    async (patch: Partial<FeatureFlags>) => {
      if (authToken) {
        const res = await adminFetch('/api/admin/features', {
          method: 'PUT',
          body: JSON.stringify(patch),
        });
        if (res?.flags) {
          const normalized = normalizeFeatureFlags(res.flags);
          setFeatureFlags(normalized);
          writeLoadingFlagHint(normalized.loadingScreenEnabled);
        }
        if (Array.isArray(res?.auditLogs)) setFeatureFlagAuditLogs(res.auditLogs);
        if (res?.stripeStatus) setStripeStatus(res.stripeStatus);
      } else if (isDemoAdmin) {
        const nowIso = new Date().toISOString();
        setFeatureFlags((prev) => {
          const next = normalizeFeatureFlags({ ...prev, ...patch });
          writeLoadingFlagHint(next.loadingScreenEnabled);
          const entries: FeatureFlagAuditLog[] = (
            Object.keys(patch) as Array<keyof FeatureFlags>
          )
            .filter((k) => typeof patch[k] === 'boolean' && patch[k] !== prev[k])
            .map((k) => ({
              id: createSafeId('ffa'),
              flagKey: k,
              oldValue: prev[k],
              newValue: Boolean(patch[k]),
              changedByUid: 'demo-admin',
              changedByEmail: 'demo@mytravel.az',
              changedByRole: 'super_admin',
              createdAt: nowIso,
            }));
          if (entries.length) {
            setFeatureFlagAuditLogs((logs) => [...entries, ...logs].slice(0, 50));
          }
          return next;
        });
      }
      pushToast('Funksiya parametrləri yeniləndi', 'Dəyişiklik dərhal tətbiq olundu.');
    },
    [authToken, isDemoAdmin, adminFetch, pushToast]
  );

  // Sync guest cart & wishlist with server when feature flags or customer session change
  const hydrateCustomerAndCart = useCallback(
    async (token: string | null, flags: FeatureFlags) => {
      const guestSessionId = getOrCreateGuestSessionId();
      const headers: Record<string, string> = { 'X-Guest-Session': guestSessionId };
      if (token) headers.Authorization = `Bearer ${token}`;

      if (token) {
        try {
          const meRes = await fetch('/api/customer/me', {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (meRes.ok) {
            const meData = await meRes.json();
            if (meData.customer) setCustomerUser(meData.customer);
          } else {
            setCustomerToken(null);
            setCustomerUser(null);
            if (typeof window !== 'undefined') {
              window.sessionStorage.removeItem(CUSTOMER_TOKEN_SESSION_KEY);
            }
          }
        } catch {
          // ignore
        }
      }

      if (flags.wishlistEnabled && token) {
        try {
          const wRes = await fetch('/api/wishlist', { headers });
          if (wRes.ok) {
            const wData = await wRes.json();
            if (Array.isArray(wData.tourIds)) {
              setSavedTourIds(wData.tourIds);
            }
          }
        } catch {
          // ignore
        }
      }

      if (flags.cartEnabled) {
        try {
          const cRes = await fetch('/api/cart', { headers });
          if (cRes.ok) {
            const cData = await cRes.json();
            if (cData.cart) setServerCartSummary(cData.cart);
          }
        } catch {
          // ignore
        }
      }
    },
    []
  );

  useEffect(() => {
    hydrateCustomerAndCart(customerToken, featureFlags);
  }, [customerToken, featureFlags, hydrateCustomerAndCart]);

  const cartSummary: CartSummary = useMemo(() => {
    if (customerToken || serverCartSummary.items.length > 0) {
      return serverCartSummary;
    }
    return computeCartPricing(guestCartRaw, tours, settings.currency || 'AZN').summary;
  }, [customerToken, serverCartSummary, guestCartRaw, tours, settings.currency]);

  const mergeGuestStateOnCustomerSignIn = useCallback(
    async (token: string) => {
      const guestSessionId = getOrCreateGuestSessionId();
      const guestWishlist = readStorageJson<string[]>(GUEST_WISHLIST_KEY, []);
      const guestCart = readStorageJson<RawCartItemInput[]>(GUEST_CART_KEY, []);
      const headers = {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
        Authorization: `Bearer ${token}`,
        'X-Guest-Session': guestSessionId,
      };

      let mergedAny = false;
      if (featureFlags.wishlistEnabled && guestWishlist.length > 0) {
        const res = await fetch('/api/wishlist/merge', {
          method: 'POST',
          headers,
          body: JSON.stringify({ tourIds: guestWishlist }),
        }).catch(() => null);
        if (res?.ok) {
          const data = await res.json();
          if (Array.isArray(data.tourIds)) {
            setSavedTourIds(data.tourIds);
            writeStorageJson(GUEST_WISHLIST_KEY, []);
            mergedAny = true;
          }
        }
      }

      if (featureFlags.cartEnabled && (guestCart.length > 0 || serverCartSummary.items.length > 0)) {
        const res = await fetch('/api/cart/merge', {
          method: 'POST',
          headers,
          body: JSON.stringify({ guestItems: guestCart }),
        }).catch(() => null);
        if (res?.ok) {
          const data = await res.json();
          if (data.cart) {
            setServerCartSummary(data.cart);
            setGuestCartRaw([]);
            writeStorageJson(GUEST_CART_KEY, []);
            mergedAny = true;
          }
        }
      }

      await hydrateCustomerAndCart(token, featureFlags);
      if (mergedAny) {
        const cDict = UI_TRANSLATIONS[locale].commerce;
        pushToast(cDict.authMergedToastTitle, cDict.authMergedToastDesc);
      }
    },
    [featureFlags, serverCartSummary.items.length, hydrateCustomerAndCart, locale, pushToast]
  );

  const loginCustomer = useCallback(
    async (email: string, password: string) => {
      const csrfToken = await fetchCsrfToken();
      const res = await fetch('/api/customer/login', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': csrfToken,
        },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'E-poçt və ya şifrə yanlışdır.');
      }
      setCustomerToken(data.token);
      setCustomerUser(data.customer);
      if (typeof window !== 'undefined') {
        window.sessionStorage.setItem(CUSTOMER_TOKEN_SESSION_KEY, data.token);
      }
      await mergeGuestStateOnCustomerSignIn(data.token);
      setCustomerAuthModalOpen(false);
      pushToast(data.customer.fullName, UI_TRANSLATIONS[locale].commerce.authSignedInAs);
    },
    [fetchCsrfToken, mergeGuestStateOnCustomerSignIn, locale, pushToast]
  );

  // Registration is disabled across the platform (login-only)
  const registerCustomer = useCallback(async () => {
    throw new Error('Kayıt işlemi devre dışı bırakılmıştır.');
  }, []);

  const logoutCustomer = useCallback(async () => {
    const tokenSnapshot = customerToken;
    setCustomerToken(null);
    setCustomerUser(null);
    if (typeof window !== 'undefined') {
      window.sessionStorage.removeItem(CUSTOMER_TOKEN_SESSION_KEY);
    }
    const guestWishlist = readStorageJson<string[]>(GUEST_WISHLIST_KEY, []);
    setSavedTourIds(guestWishlist);
    setServerCartSummary({ items: [], itemCount: 0, totalGuests: 0, subtotal: 0, currency: settings.currency || 'AZN' });
    try {
      const csrfToken = await fetchCsrfToken();
      await fetch('/api/customer/logout', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': csrfToken,
          ...(tokenSnapshot ? { Authorization: `Bearer ${tokenSnapshot}` } : {}),
        },
      });
    } catch {
      // Local session state is already cleared
    }
    pushToast(UI_TRANSLATIONS[locale].commerce.authLogoutBtn, undefined, 'dark');
  }, [customerToken, fetchCsrfToken, locale, pushToast, settings.currency]);

  const clearGuestCart = useCallback(() => {
    setGuestCartRaw([]);
    writeStorageJson(GUEST_CART_KEY, []);
    setServerCartSummary({
      items: [],
      itemCount: 0,
      totalGuests: 0,
      subtotal: 0,
      currency: settings.currency || 'AZN',
    });
  }, [settings.currency]);

  const toggleSavedTour = useCallback(
    async (tourId: string) => {
      if (!featureFlags.wishlistEnabled) return;
      const cDict = UI_TRANSLATIONS[locale].commerce;

      if (customerToken) {
        const prev = savedTourIds;
        const exists = prev.includes(tourId);
        const optimistic = exists ? prev.filter((id) => id !== tourId) : [tourId, ...prev];
        setSavedTourIds(optimistic);
        try {
          const res = await fetch('/api/wishlist/toggle', {
            method: 'POST',
            credentials: 'include',
            headers: {
              'Content-Type': 'application/json',
              'X-Requested-With': 'XMLHttpRequest',
              Authorization: `Bearer ${customerToken}`,
            },
            body: JSON.stringify({ tourId }),
          });
          if (!res.ok) {
            setSavedTourIds(prev);
            return;
          }
          const data = await res.json();
          if (Array.isArray(data.tourIds)) setSavedTourIds(data.tourIds);
          pushToast(
            data.added ? cDict.wishlistAddedToast : cDict.wishlistRemovedToast,
            undefined,
            data.added ? 'primary' : 'dark'
          );
        } catch {
          setSavedTourIds(prev);
        }
        return;
      }

      setSavedTourIds((prev) => {
        const exists = prev.includes(tourId);
        const next = exists ? prev.filter((id) => id !== tourId) : mergeGuestWishlistIds([tourId], prev);
        writeStorageJson(GUEST_WISHLIST_KEY, next);
        pushToast(
          exists ? cDict.wishlistRemovedToast : cDict.wishlistAddedToast,
          undefined,
          exists ? 'dark' : 'primary'
        );
        return next;
      });
    },
    [featureFlags.wishlistEnabled, customerToken, savedTourIds, locale, pushToast]
  );

  const addToCart = useCallback(
    async (input: RawCartItemInput) => {
      if (!featureFlags.cartEnabled) {
        throw new Error('Səbət funksiyası hazırda deaktivdir.');
      }
      const guestSessionId = getOrCreateGuestSessionId();
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
        'X-Guest-Session': guestSessionId,
      };
      if (customerToken) headers.Authorization = `Bearer ${customerToken}`;

      const res = await fetch('/api/cart/items', {
        method: 'POST',
        credentials: 'include',
        headers,
        body: JSON.stringify(input),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Səbətə əlavə edilmədi.');
      }
      if (data.cart) {
        setServerCartSummary(data.cart);
        if (!customerToken) {
          const nextRaw: RawCartItemInput[] = data.cart.items.map((item: { id: string; tourId: string; travelDate: string; guests: number; quantity: number }) => ({
            id: item.id,
            tourId: item.tourId,
            travelDate: item.travelDate,
            guests: item.guests,
            quantity: item.quantity,
          }));
          setGuestCartRaw(nextRaw);
          writeStorageJson(GUEST_CART_KEY, nextRaw);
        }
      }
      const cDict = UI_TRANSLATIONS[locale].commerce;
      pushToast(cDict.cartAddedToastTitle, cDict.cartAddedToastDesc);
      setCartDrawerOpen(true);
    },
    [featureFlags.cartEnabled, customerToken, locale, pushToast]
  );

  const updateCartItem = useCallback(
    async (itemId: string, patch: { guests?: number; quantity?: number; travelDate?: string }) => {
      if (!featureFlags.cartEnabled) return;
      const guestSessionId = getOrCreateGuestSessionId();
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
        'X-Guest-Session': guestSessionId,
      };
      if (customerToken) headers.Authorization = `Bearer ${customerToken}`;

      const res = await fetch(`/api/cart/items/${encodeURIComponent(itemId)}`, {
        method: 'PATCH',
        credentials: 'include',
        headers,
        body: JSON.stringify(patch),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        pushToast('Xəta', data.error || 'Yeniləmə alınmadı.', 'dark');
        return;
      }
      if (data.cart) {
        setServerCartSummary(data.cart);
        if (!customerToken) {
          const nextRaw: RawCartItemInput[] = data.cart.items.map((item: { id: string; tourId: string; travelDate: string; guests: number; quantity: number }) => ({
            id: item.id,
            tourId: item.tourId,
            travelDate: item.travelDate,
            guests: item.guests,
            quantity: item.quantity,
          }));
          setGuestCartRaw(nextRaw);
          writeStorageJson(GUEST_CART_KEY, nextRaw);
        }
      }
    },
    [featureFlags.cartEnabled, customerToken, pushToast]
  );

  const removeCartItem = useCallback(
    async (itemId: string) => {
      if (!featureFlags.cartEnabled) return;
      const guestSessionId = getOrCreateGuestSessionId();
      const headers: Record<string, string> = {
        'X-Requested-With': 'XMLHttpRequest',
        'X-Guest-Session': guestSessionId,
      };
      if (customerToken) headers.Authorization = `Bearer ${customerToken}`;

      const res = await fetch(`/api/cart/items/${encodeURIComponent(itemId)}`, {
        method: 'DELETE',
        credentials: 'include',
        headers,
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.cart) {
        setServerCartSummary(data.cart);
        if (!customerToken) {
          const nextRaw: RawCartItemInput[] = data.cart.items.map((item: { id: string; tourId: string; travelDate: string; guests: number; quantity: number }) => ({
            id: item.id,
            tourId: item.tourId,
            travelDate: item.travelDate,
            guests: item.guests,
            quantity: item.quantity,
          }));
          setGuestCartRaw(nextRaw);
          writeStorageJson(GUEST_CART_KEY, nextRaw);
        }
      }
    },
    [featureFlags.cartEnabled, customerToken]
  );

  const startStripeCheckout = useCallback(
    async (payload: {
      mode: 'cart' | 'direct';
      directItem?: RawCartItemInput;
      customerName: string;
      customerEmail: string;
      customerPhone: string;
      note?: string;
    }) => {
      beginUiWait();
      try {
        const guestSessionId = getOrCreateGuestSessionId();
        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
          'X-Guest-Session': guestSessionId,
        };
        if (customerToken) headers.Authorization = `Bearer ${customerToken}`;

        const res = await fetch('/api/checkout/stripe-session', {
          method: 'POST',
          credentials: 'include',
          headers,
          body: JSON.stringify({
            ...payload,
            guestItems: payload.mode === 'cart' ? guestCartRaw : undefined,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          const err = new Error(data.error || 'Ödəniş sessiyası yaradılmadı.') as Error & {
            code?: string;
          };
          err.code = data.code;
          throw err;
        }
        return data as { orderId: string; sessionId: string; url: string };
      } finally {
        endUiWait();
      }
    },
    [customerToken, guestCartRaw, beginUiWait, endUiWait]
  );

  const submitCartWhatsAppFallback = useCallback(
    async (payload: { customerName: string; customerPhone: string; note?: string }) => {
      const items = cartSummary.items;
      const pageUrl = typeof window !== 'undefined' ? window.location.href : '/';
      const { url } = buildCartWhatsAppUrl({
        whatsappNumber: settings.whatsappNumber,
        template: settings.whatsappTemplate,
        items,
        customerName: payload.customerName,
        customerPhone: payload.customerPhone,
        note: payload.note,
        pageUrl,
        locale,
      });

      const first = items[0];
      if (first) {
        const totalGuests = items.reduce((s, i) => s + i.guests * i.quantity, 0);
        const titleSummary =
          items.length === 1
            ? getLocalized(first.title, locale)
            : `${getLocalized(first.title, locale)} + ${items.length - 1}`;
        const localFallback: WhatsAppOrder = {
          id: createSafeId('ord'),
          itemType: 'tour',
          itemId: first.tourId,
          itemTitle: titleSummary,
          itemUrl: pageUrl,
          unitPrice: first.unitPrice,
          totalPrice: cartSummary.subtotal,
          travelDate: first.travelDate,
          guests: totalGuests,
          customerName: payload.customerName.trim(),
          customerPhone: payload.customerPhone.trim(),
          note: payload.note?.trim() || '',
          status: 'yeni',
          adminNotes: '',
          whatsappUrl: url,
          createdAt: new Date().toISOString(),
        };
        try {
          const res = await fetch('/api/public/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              itemType: localFallback.itemType,
              itemId: localFallback.itemId,
              itemTitle: localFallback.itemTitle,
              itemUrl: localFallback.itemUrl,
              unitPrice: localFallback.unitPrice,
              totalPrice: localFallback.totalPrice,
              travelDate: localFallback.travelDate,
              guests: localFallback.guests,
              customerName: localFallback.customerName,
              customerPhone: localFallback.customerPhone,
              note: localFallback.note,
              whatsappUrl: localFallback.whatsappUrl,
              honeypot: '',
            }),
          });
          if (res.ok) {
            const data = await res.json();
            if (data.order) {
              setOrders((prev) => [data.order, ...prev]);
            }
          }
        } catch {
          setOrders((prev) => [localFallback, ...prev]);
        }
      }

      const toastDict = UI_TRANSLATIONS[locale].toasts;
      pushToast(toastDict.orderSavedTitle, toastDict.orderSavedDesc);
      return { url };
    },
    [cartSummary, settings.whatsappNumber, settings.whatsappTemplate, locale, pushToast]
  );

  // Admin CRUD helpers
  const saveTour = useCallback(
    async (tour: Tour) => {
      setTours((prev) => {
        const exists = prev.some((t) => t.id === tour.id);
        return exists ? prev.map((t) => (t.id === tour.id ? tour : t)) : [tour, ...prev];
      });
      await adminFetch(`/api/admin/tours/${encodeURIComponent(tour.id)}`, {
        method: 'PUT',
        body: JSON.stringify(tour),
      }).catch((err) => console.warn(err));
      pushToast('Tur yadda saxlanıldı', tour.title.az);
    },
    [adminFetch, pushToast]
  );

  const softDeleteTour = useCallback(
    async (tourId: string) => {
      setTours((prev) => prev.map((t) => (t.id === tourId ? { ...t, isDeleted: true } : t)));
      await adminFetch(`/api/admin/tours/${encodeURIComponent(tourId)}`, {
        method: 'DELETE',
      }).catch((err) => console.warn(err));
      pushToast('Tur arxivləndi', 'İstənilən vaxt bərpa edə bilərsiniz.', 'dark');
    },
    [adminFetch, pushToast]
  );

  const savePackage = useCallback(
    async (pkg: TourPackage) => {
      setPackages((prev) => {
        const exists = prev.some((p) => p.id === pkg.id);
        return exists ? prev.map((p) => (p.id === pkg.id ? pkg : p)) : [pkg, ...prev];
      });
      await adminFetch(`/api/admin/packages/${encodeURIComponent(pkg.id)}`, {
        method: 'PUT',
        body: JSON.stringify(pkg),
      }).catch((err) => console.warn(err));
      pushToast('Tur paketi yadda saxlanıldı', pkg.title.az);
    },
    [adminFetch, pushToast]
  );

  const softDeletePackage = useCallback(
    async (pkgId: string) => {
      setPackages((prev) => prev.map((p) => (p.id === pkgId ? { ...p, isDeleted: true } : p)));
      await adminFetch(`/api/admin/packages/${encodeURIComponent(pkgId)}`, {
        method: 'DELETE',
      }).catch((err) => console.warn(err));
      pushToast('Tur paketi arxivləndi', undefined, 'dark');
    },
    [adminFetch, pushToast]
  );

  const saveCategory = useCallback(
    async (cat: Category) => {
      setCategories((prev) => {
        const exists = prev.some((c) => c.id === cat.id);
        return exists ? prev.map((c) => (c.id === cat.id ? cat : c)) : [cat, ...prev];
      });
      await adminFetch(`/api/admin/categories/${encodeURIComponent(cat.id)}`, {
        method: 'PUT',
        body: JSON.stringify(cat),
      }).catch((err) => console.warn(err));
      pushToast('Kateqoriya yadda saxlanıldı', cat.name.az);
    },
    [adminFetch, pushToast]
  );

  const savePost = useCallback(
    async (post: BlogPost) => {
      setPosts((prev) => {
        const exists = prev.some((p) => p.id === post.id);
        return exists ? prev.map((p) => (p.id === post.id ? post : p)) : [post, ...prev];
      });
      await adminFetch(`/api/admin/posts/${encodeURIComponent(post.id)}`, {
        method: 'PUT',
        body: JSON.stringify(post),
      }).catch((err) => console.warn(err));
      pushToast('Bloq yazısı yadda saxlanıldı', post.title.az);
    },
    [adminFetch, pushToast]
  );

  const softDeletePost = useCallback(
    async (postId: string) => {
      setPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, isDeleted: true } : p)));
      await adminFetch(`/api/admin/posts/${encodeURIComponent(postId)}`, {
        method: 'DELETE',
      }).catch((err) => console.warn(err));
      pushToast('Məqalə arxivləndi', undefined, 'dark');
    },
    [adminFetch, pushToast]
  );

  const saveService = useCallback(
    async (srv: ServiceItem) => {
      setServices((prev) => {
        const exists = prev.some((s) => s.id === srv.id);
        return exists ? prev.map((s) => (s.id === srv.id ? srv : s)) : [srv, ...prev];
      });
      await adminFetch(`/api/admin/services/${encodeURIComponent(srv.id)}`, {
        method: 'PUT',
        body: JSON.stringify(srv),
      }).catch((err) => console.warn(err));
      pushToast('Xidmət yadda saxlanıldı', srv.title.az);
    },
    [adminFetch, pushToast]
  );

  const saveSettings = useCallback(
    async (next: SiteSettings) => {
      setSettings(next);
      await adminFetch('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify(next),
      }).catch((err) => console.warn(err));
      pushToast(
        'Sayt parametrləri yeniləndi',
        'Loqolar, sosial şəbəkələr, WhatsApp və əlaqə məlumatları dərhal tətbiq olundu.'
      );
    },
    [adminFetch, pushToast]
  );

  const savePageBlocks = useCallback(
    async (next: PageBlocks) => {
      setPageBlocks(next);
      await adminFetch('/api/admin/page-blocks', {
        method: 'PUT',
        body: JSON.stringify(next),
      }).catch((err) => console.warn(err));
      pushToast('Səhifə blokları yadda saxlanıldı', 'Ana səhifə və Haqqımızda mətnləri yeniləndi.');
    },
    [adminFetch, pushToast]
  );

  const updateOrderStatus = useCallback(
    async (orderId: string, status: OrderStatus, adminNotes?: string) => {
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId ? { ...o, status, adminNotes: adminNotes ?? o.adminNotes } : o
        )
      );
      await adminFetch(`/api/admin/orders/${encodeURIComponent(orderId)}`, {
        method: 'PATCH',
        body: JSON.stringify({ status, adminNotes: adminNotes ?? '' }),
      }).catch((err) => console.warn(err));
      pushToast('Sifariş statusu yeniləndi');
    },
    [adminFetch, pushToast]
  );

  const updateInquiryStatus = useCallback(
    async (inquiryId: string, status: InquiryStatus, adminNotes?: string) => {
      setInquiries((prev) =>
        prev.map((inq) =>
          inq.id === inquiryId ? { ...inq, status, adminNotes: adminNotes ?? inq.adminNotes } : inq
        )
      );
      await adminFetch(`/api/admin/inquiries/${encodeURIComponent(inquiryId)}`, {
        method: 'PATCH',
        body: JSON.stringify({ status, adminNotes: adminNotes ?? '' }),
      }).catch((err) => console.warn(err));
      pushToast('Sorğu statusu yeniləndi');
    },
    [adminFetch, pushToast]
  );

  const addMediaAsset = useCallback(
    async (asset: MediaAsset) => {
      setMedia((prev) => [asset, ...prev]);
      await adminFetch('/api/admin/media', {
        method: 'POST',
        body: JSON.stringify(asset),
      }).catch((err) => console.warn(err));
      pushToast('Media faylı əlavə edildi', asset.title);
    },
    [adminFetch, pushToast]
  );

  const saveFaq = useCallback(
    async (faq: FaqItem) => {
      setFaqs((prev) => {
        const exists = prev.some((f) => f.id === faq.id);
        return exists ? prev.map((f) => (f.id === faq.id ? faq : f)) : [faq, ...prev];
      });
      await adminFetch(`/api/admin/faqs/${encodeURIComponent(faq.id)}`, {
        method: 'PUT',
        body: JSON.stringify(faq),
      }).catch((err) => console.warn(err));
      pushToast('FAQ yeniləndi');
    },
    [adminFetch, pushToast]
  );

  const saveTestimonial = useCallback(
    async (item: Testimonial) => {
      setTestimonials((prev) => {
        const exists = prev.some((x) => x.id === item.id);
        return exists ? prev.map((x) => (x.id === item.id ? item : x)) : [item, ...prev];
      });
      await adminFetch(`/api/admin/testimonials/${encodeURIComponent(item.id)}`, {
        method: 'PUT',
        body: JSON.stringify(item),
      }).catch((err) => console.warn(err));
      pushToast('Müştəri rəyi yadda saxlanıldı');
    },
    [adminFetch, pushToast]
  );

  const saveTeamMember = useCallback(
    async (member: TeamMember) => {
      setTeam((prev) => {
        const exists = prev.some((m) => m.id === member.id);
        return exists ? prev.map((m) => (m.id === member.id ? member : m)) : [member, ...prev];
      });
      await adminFetch(`/api/admin/team/${encodeURIComponent(member.id)}`, {
        method: 'PUT',
        body: JSON.stringify(member),
      }).catch((err) => console.warn(err));
      pushToast('Komanda üzvü yadda saxlanıldı');
    },
    [adminFetch, pushToast]
  );

  const createStaffMember = useCallback(
    async (payload: { fullName: string; email: string; password: string; role: StaffRole }) => {
      if (authToken) {
        const res = await adminFetch('/api/admin/staff', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        if (res?.staff) {
          setStaffProfiles((prev) => [res.staff, ...prev]);
        }
      } else {
        setStaffProfiles((prev) => [
          {
            uid: createSafeId('staff'),
            fullName: payload.fullName.trim(),
            email: payload.email.trim().toLowerCase(),
            role: payload.role,
            active: true,
            createdAt: new Date().toISOString().slice(0, 10),
          },
          ...prev,
        ]);
      }
      pushToast('İstifadəçi əlavə edildi', payload.fullName);
    },
    [authToken, adminFetch, pushToast]
  );

  const createCustomerAccountAdmin = useCallback(
    async (payload: { fullName: string; email: string; phone?: string; password: string }) => {
      if (authToken) {
        const res = await adminFetch('/api/admin/customers', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        if (res?.customer) {
          setCustomerAccounts((prev) => [res.customer, ...prev]);
        }
      } else {
        setCustomerAccounts((prev) => [
          {
            id: createSafeId('cus'),
            fullName: payload.fullName.trim(),
            email: payload.email.trim().toLowerCase(),
            phone: payload.phone?.trim() || undefined,
            active: true,
            createdAt: new Date().toISOString(),
          },
          ...prev,
        ]);
      }
      pushToast('Müştəri hesabı yaradıldı', payload.fullName);
    },
    [authToken, adminFetch, pushToast]
  );

  const isLoadingScreenVisible =
    featureFlags.loadingScreenEnabled &&
    (isInitialLoading || uiWaitCount > 0 || isLoadingPreview);

  const value: TarlandContextValue = {
    locale,
    setLocale,
    t: UI_TRANSLATIONS[locale],
    routePath,
    navigate,
    categories,
    tours,
    packages,
    services,
    posts,
    testimonials,
    faqs,
    team,
    media,
    pageBlocks,
    settings,
    orders,
    inquiries,
    subscribers,
    comments,
    staffProfiles,
    customerAccounts,
    authUser,
    authStatus,
    isDemoAdmin,
    activeRole,
    setupFirstAdmin,
    loginAdmin,
    enterDemoAdmin,
    logoutAdmin,
    syncMysqlSeed,
    openOrderModal: setOrderModalTarget,
    closeOrderModal: () => setOrderModalTarget(null),
    orderModalTarget,
    submitWhatsAppOrder,
    submitInquiry,
    subscribeNewsletter,
    submitBlogComment,
    savedTourIds,
    toggleSavedTour,
    featureFlags,
    featureFlagAuditLogs,
    stripeStatus,
    checkoutOrders,
    updateFeatureFlags,
    refreshFeatureFlags,
    customerUser,
    customerToken,
    customerAuthModalOpen,
    openCustomerAuthModal: () => setCustomerAuthModalOpen(true),
    closeCustomerAuthModal: () => setCustomerAuthModalOpen(false),
    loginCustomer,
    registerCustomer,
    logoutCustomer,
    getGuestSessionId: getOrCreateGuestSessionId,
    clearGuestCart,
    cartSummary,
    cartDrawerOpen,
    openCartDrawer: () => setCartDrawerOpen(true),
    closeCartDrawer: () => setCartDrawerOpen(false),
    addToCart,
    updateCartItem,
    removeCartItem,
    startStripeCheckout,
    submitCartWhatsAppFallback,
    saveTour,
    softDeleteTour,
    savePackage,
    softDeletePackage,
    saveCategory,
    savePost,
    softDeletePost,
    saveService,
    saveSettings,
    savePageBlocks,
    updateOrderStatus,
    updateInquiryStatus,
    addMediaAsset,
    saveFaq,
    saveTestimonial,
    saveTeamMember,
    createStaffMember,
    createCustomerAccountAdmin,
    toasts,
    pushToast,
    dismissToast,
    isInitialLoading,
    isLoadingScreenVisible,
    beginUiWait,
    endUiWait,
    triggerLoadingPreview,
  };

  return <TarlandContext.Provider value={value}>{children}</TarlandContext.Provider>;
};

export function useTarland() {
  const ctx = useContext(TarlandContext);
  if (!ctx) throw new Error('useTarland must be used within TarlandProvider');
  return ctx;
}

export function useTarlandOptional() {
  return useContext(TarlandContext);
}
