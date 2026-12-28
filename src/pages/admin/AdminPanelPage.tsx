import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  Briefcase,
  CheckCircle2,
  CloudUpload,
  Download,
  Edit3,
  ExternalLink,
  FileText,
  FolderTree,
  Globe,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  Layers,
  LogOut,
  Mail,
  Map as MapIcon,
  Menu,
  MessageCircle,
  Package,
  Plus,
  Search,
  Settings as SettingsIcon,
  Shield,
  Sparkles,
  ToggleRight,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useTarland } from '../../context/TarlandContext';
import type {
  BlogPost,
  Category,
  FaqItem,
  InquiryStatus,
  Locale,
  OrderStatus,
  PageBlocks,
  PublishStatus,
  ServiceItem,
  SiteSettings,
  StaffRole,
  TeamMember,
  Testimonial,
  Tour,
  TourPackage,
} from '../../types/tarland';
import {
  canAccessAdminSection,
  createSafeId,
  formatAzn,
  ORDER_STATUS_LABELS,
  ordersToCsv,
  slugifyAz,
  subscribersToCsv,
} from '../../utils/tarlandLogic';
import { SeoUpdater } from '../../components/ui/DesignSystem';
import { BrandLogo } from '../../components/ui/BrandLogo';
import { BrandSelect } from '../../components/ui/BrandSelect';
import { SafeImage } from '../../components/ui/SafeImage';
import { PostEditorModal, TourEditorModal } from './AdminEditors';
import { AdminLogosEditor, AdminSocialLinksEditor } from './AdminBrandingControls';
import { AdminFeaturesSection } from './AdminFeaturesSection';

type AdminSection =
  | 'dashboard'
  | 'tours'
  | 'packages'
  | 'categories'
  | 'posts'
  | 'services'
  | 'pages'
  | 'orders'
  | 'inquiries'
  | 'media'
  | 'users'
  | 'features'
  | 'branding'
  | 'seo'
  | 'settings';

const NAV_ITEMS: Array<{ id: AdminSection; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'dashboard', label: 'İdarə Paneli', icon: LayoutDashboard },
  { id: 'tours', label: 'Turlar', icon: MapIcon },
  { id: 'packages', label: 'Tur paketləri', icon: Package },
  { id: 'categories', label: 'Kateqoriyalar', icon: FolderTree },
  { id: 'posts', label: 'Bloq yazıları', icon: FileText },
  { id: 'services', label: 'Xidmətlər', icon: Briefcase },
  { id: 'pages', label: 'Səhifələr & Bloklar', icon: Layers },
  { id: 'orders', label: 'Sifarişlər & Ödənişlər', icon: MessageCircle },
  { id: 'inquiries', label: 'Sorğular & Mesajlar', icon: Inbox },
  { id: 'media', label: 'Media kitabxanası', icon: ImageIcon },
  { id: 'users', label: 'İstifadəçilər', icon: Users },
  { id: 'features', label: 'Özellikler', icon: ToggleRight },
  { id: 'branding', label: 'Loqo & Favicon', icon: Sparkles },
  { id: 'seo', label: 'SEO İdarəetməsi', icon: Globe },
  { id: 'settings', label: 'Parametrlər', icon: SettingsIcon },
];

const PUBLISH_LABELS: Record<PublishStatus, string> = {
  published: 'Dərc olunub',
  draft: 'Qaralama',
  scheduled: 'Planlaşdırılıb',
};

const INQUIRY_STATUS_LABELS: Record<InquiryStatus, string> = {
  yeni: 'Yeni',
  cavablandirildi: 'Cavablandırıldı',
  arxiv: 'Arxiv',
};

const ROLE_LABELS: Record<StaffRole, string> = {
  super_admin: 'Super Admin',
  editor: 'Redaktor',
  manager: 'Menecer',
};

function orderStatusBadgeClass(status: OrderStatus): string {
  switch (status) {
    case 'yeni':
      return 'bg-[#119ec0] text-white';
    case 'elaqe_saxlanildi':
      return 'bg-[#119ec0]/15 text-[#119ec0] border border-[#119ec0]/30';
    case 'tesdiqlendi':
      return 'bg-[#17152d] text-white';
    case 'legv_edildi':
    default:
      return 'bg-[#17152d]/8 text-[#8a88a0] border border-[#17152d]/12';
  }
}

export const AdminPanelPage: React.FC = () => {
  const {
    tours,
    packages,
    categories,
    posts,
    services,
    testimonials,
    faqs,
    team,
    media,
    pageBlocks,
    settings,
    orders,
    checkoutOrders,
    inquiries,
    subscribers,
    staffProfiles,
    customerAccounts,
    authUser,
    authStatus,
    isDemoAdmin,
    activeRole,
    loginAdmin,
    logoutAdmin,
    syncMysqlSeed,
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
    navigate,
    pushToast,
  } = useTarland();

  const [section, setSection] = useState<AdminSection>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Auth Gate Form State (Login-Only — Admin accounts created via /install)
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // Tours module state
  const [tourSearch, setTourSearch] = useState('');
  const [tourStatusFilter, setTourStatusFilter] = useState<string>('all');
  const [selectedTourIds, setSelectedTourIds] = useState<string[]>([]);
  const [tourPage, setTourPage] = useState(1);
  const [editingTour, setEditingTour] = useState<Tour | null | undefined>(undefined);

  // Posts module state
  const [postSearch, setPostSearch] = useState('');
  const [editingPost, setEditingPost] = useState<BlogPost | null | undefined>(undefined);

  // Packages quick form
  const [pkgTitle, setPkgTitle] = useState('');
  const [pkgDest, setPkgDest] = useState('');
  const [pkgPrice, setPkgPrice] = useState(1450);
  const [pkgHotel, setPkgHotel] = useState('5★ Resort & Spa');

  // Categories quick form
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');

  // Service inline edit
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [srvTitle, setSrvTitle] = useState('');
  const [srvSummary, setSrvSummary] = useState('');
  const [srvPriceNote, setSrvPriceNote] = useState('');

  // Pages & Blocks state (synced when MySQL bootstrap hydrates)
  const [pagesTab, setPagesTab] = useState<'blocks' | 'testimonials' | 'faqs' | 'team'>('blocks');
  const [blockLang, setBlockLang] = useState<Locale>('az');
  const [blocksDraft, setBlocksDraft] = useState<PageBlocks>(pageBlocks);
  useEffect(() => {
    setBlocksDraft(pageBlocks);
  }, [pageBlocks]);
  const [newFaqQ, setNewFaqQ] = useState('');
  const [newFaqA, setNewFaqA] = useState('');
  const [newTestName, setNewTestName] = useState('');
  const [newTestTour, setNewTestTour] = useState('');
  const [newTestQuote, setNewTestQuote] = useState('');
  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamRole, setNewTeamRole] = useState('');

  // Orders inbox state
  const [ordersTab, setOrdersTab] = useState<'whatsapp' | 'card'>('whatsapp');
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('all');
  const [orderNoteDrafts, setOrderNoteDrafts] = useState<Record<string, string>>({});

  // Inquiries inbox state
  const [inboxTab, setInboxTab] = useState<'inquiries' | 'newsletter'>('inquiries');
  const [inquiryFilter, setInquiryFilter] = useState<string>('all');

  // Media library state
  const [mediaTitle, setMediaTitle] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [mediaAlt, setMediaAlt] = useState('');

  // Staff & Customer Users state
  const [staffName, setStaffName] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffPassword, setStaffPassword] = useState('');
  const [staffRole, setStaffRole] = useState<StaffRole>('editor');
  const [custName, setCustName] = useState('');
  const [custEmail, setCustEmail] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [custPassword, setCustPassword] = useState('');

  // Settings form state (kept synced when MySQL bootstrap hydrates)
  const [settingsDraft, setSettingsDraft] = useState<SiteSettings>(settings);
  useEffect(() => {
    setSettingsDraft(settings);
  }, [settings]);

  const visibleTours = useMemo(() => {
    const q = tourSearch.trim().toLowerCase();
    return tours.filter((item) => {
      if (item.isDeleted) return false;
      if (tourStatusFilter !== 'all' && item.status !== tourStatusFilter) return false;
      if (q) {
        return (
          item.title.az.toLowerCase().includes(q) ||
          item.destination.az.toLowerCase().includes(q) ||
          item.code.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [tours, tourSearch, tourStatusFilter]);

  const toursPerPage = 6;
  const totalTourPages = Math.max(1, Math.ceil(visibleTours.length / toursPerPage));
  const pagedTours = visibleTours.slice((tourPage - 1) * toursPerPage, tourPage * toursPerPage);

  const visiblePosts = useMemo(() => {
    const q = postSearch.trim().toLowerCase();
    return posts.filter((p) => {
      if (p.isDeleted) return false;
      if (!q) return true;
      return (
        p.title.az.toLowerCase().includes(q) ||
        p.author.toLowerCase().includes(q) ||
        p.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    });
  }, [posts, postSearch]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (orderStatusFilter !== 'all' && o.status !== orderStatusFilter) return false;
      if (!q) return true;
      return (
        o.customerName.toLowerCase().includes(q) ||
        o.customerPhone.toLowerCase().includes(q) ||
        o.itemTitle.toLowerCase().includes(q)
      );
    });
  }, [orders, orderSearch, orderStatusFilter]);

  const filteredInquiries = useMemo(() => {
    return inquiries.filter((i) => inquiryFilter === 'all' || i.status === inquiryFilter);
  }, [inquiries, inquiryFilter]);

  const chartData = useMemo(
    () => [
      { ay: 'Yan', sifaris: 14, sorgu: 22 },
      { ay: 'Fev', sifaris: 19, sorgu: 28 },
      { ay: 'Mar', sifaris: 27, sorgu: 36 },
      { ay: 'Apr', sifaris: 32, sorgu: 41 },
      { ay: 'May', sifaris: 38 + orders.length, sorgu: 45 + inquiries.length },
      { ay: 'İyn', sifaris: 44 + orders.length, sorgu: 52 + inquiries.length },
    ],
    [orders.length, inquiries.length]
  );

  const handleExportOrdersCsv = () => {
    const csv = ordersToCsv(filteredOrders);
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `mytravel-whatsapp-sifarisler-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    pushToast('CSV faylı yükləndi', `${filteredOrders.length} sifariş ixrac edildi.`);
  };

  const handleExportSubscribersCsv = () => {
    const csv = subscribersToCsv(subscribers);
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `mytravel-abuneciler-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    pushToast('Abunəçi siyahısı yükləndi', `${subscribers.length} e-poçt ünvanı ixrac edildi.`);
  };

  const handleBulkTourAction = async (action: 'publish' | 'draft' | 'archive') => {
    if (selectedTourIds.length === 0) return;
    for (const id of selectedTourIds) {
      const target = tours.find((t) => t.id === id);
      if (!target) continue;
      if (action === 'archive') {
        await softDeleteTour(id);
      } else {
        await saveTour({ ...target, status: action === 'publish' ? 'published' : 'draft' });
      }
    }
    setSelectedTourIds([]);
  };

  // Auth Gate (Strict Login-Only — Admin accounts created solely via /install wizard)
  if (!activeRole) {
    const needsInstall = authStatus.needsSetup && !authStatus.installed;

    const handleAuthSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setAuthError('');
      setAuthLoading(true);
      try {
        await loginAdmin(loginEmail, loginPassword);
      } catch (err) {
        setAuthError((err as Error).message || 'Giriş zamanı xəta baş verdi.');
      } finally {
        setAuthLoading(false);
      }
    };

    return (
      <div className="mobile-center-shell min-h-screen bg-[#17152d] text-white p-4 sm:p-6">
        <SeoUpdater
          title="İdarə Panelinə Giriş — Tarland Travel CMS"
          description="Tarland Travel MySQL əsaslı turlar, sifarişlər və məzmun idarəetmə panelinə təhlükəsiz giriş."
        />
        <div className="w-full max-w-md mx-auto rounded-2xl bg-[#1f1c3b] border border-white/10 p-6 sm:p-8 overlay-shadow space-y-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <BrandLogo slot="admin" surface="dark" size="md" />
              <div className="min-w-0">
                <p className="font-bold text-sm leading-tight text-white">CMS Paneli</p>
                <p className="text-xs text-white/60 truncate">MySQL & Sifariş İdarəetməsi</p>
              </div>
            </div>
            <Shield className="w-5 h-5 text-[#119ec0] shrink-0" />
          </div>

          <div className="space-y-1.5">
            <h1 className="text-2xl font-bold">Admin Panelə Giriş</h1>
            <p className="text-sm text-white/70 leading-relaxed">
              Turlar, sifarişlər və məzmunu idarə etmək üçün e-poçt və şifrənizlə daxil olun.
            </p>
          </div>

          {needsInstall && (
            <div
              data-testid="admin-install-notice"
              className="rounded-xl bg-[#119ec0]/15 border border-[#119ec0]/35 p-4 space-y-3 text-xs text-white/90"
            >
              <p className="font-semibold text-white">
                Henüz kurulum tamamlanmamış veya yönetici hesabı oluşturulmamış.
              </p>
              <p className="text-white/75 leading-relaxed">
                İlk yönetici hesabı yalnızca kurulum sihirbazı üzerinden oluşturulur.
              </p>
              <button
                type="button"
                onClick={() => navigate('/install')}
                data-testid="goto-install-wizard-btn"
                className="w-full py-2.5 px-4 rounded-xl bg-[#119ec0] hover:bg-[#0e85a3] text-white font-semibold text-xs inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                Kurulum Sihirbazını Başlat (/install)
              </button>
            </div>
          )}

          <form onSubmit={handleAuthSubmit} className="space-y-3.5" data-testid="admin-auth-form">
            <div>
              <label htmlFor="admin-login-email" className="block text-xs font-semibold text-white/80 mb-1">
                E-poçt ünvanı
              </label>
              <input
                id="admin-login-email"
                type="email"
                required
                autoComplete="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="admin@mytravel.az"
                className="w-full rounded-xl bg-[#17152d] border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-[#119ec0]"
              />
            </div>

            <div>
              <label htmlFor="admin-login-password" className="block text-xs font-semibold text-white/80 mb-1">
                Şifrə
              </label>
              <input
                id="admin-login-password"
                type="password"
                required
                autoComplete="current-password"
                minLength={6}
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl bg-[#17152d] border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-[#119ec0]"
              />
            </div>

            {authError && (
              <p
                data-testid="admin-auth-error"
                className="text-xs font-semibold text-[#119ec0] bg-[#119ec0]/10 border border-[#119ec0]/30 rounded-xl px-3 py-2"
              >
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authLoading}
              data-testid="admin-login-submit"
              className="w-full py-3 px-4 rounded-xl bg-[#119ec0] hover:bg-[#0e85a3] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cyan-glow cursor-pointer disabled:opacity-60"
            >
              <Shield className="w-4 h-4" />
              {authLoading ? 'Yoxlanılır...' : 'Daxil ol'}
            </button>
          </form>

          <div className="rounded-xl bg-[#17152d] border border-white/8 p-4 text-xs text-white/65 space-y-1.5">
            <p className="font-semibold text-white/90">
              Verilənlər bazası: {authStatus.mysqlConnected ? 'MySQL (Canlı)' : 'Lokal Önizləmə (MySQL .env gözlənilir)'}
            </p>
            <p>• Super Admin — tam CMS, istifadəçilər, parametrlər və MySQL sinxronizasiyası</p>
            <p>• Redaktor — turlar, paketlər, bloq, kateqoriya və media idarəetməsi</p>
            <p>• Menecer — WhatsApp sifarişləri və müştəri sorğuları axını</p>
          </div>

          <button
            type="button"
            onClick={() => navigate('/')}
            className="w-full py-2 text-xs font-semibold text-white/70 hover:text-white inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Ana səhifəyə qayıt
          </button>
        </div>
      </div>
    );
  }

  const allowedNavItems = NAV_ITEMS.filter((item) => canAccessAdminSection(activeRole, item.id));
  const activeToursCount = tours.filter((t) => !t.isDeleted).length;
  const newOrdersCount = orders.filter((o) => o.status === 'yeni').length;
  const newInquiriesCount = inquiries.filter((i) => i.status === 'yeni').length;
  const totalOrderVolume = orders.reduce((acc, o) => acc + (o.totalPrice || 0), 0);

  return (
    <div className="min-h-screen bg-[#fcf8ff] text-[#17152d] flex">
      <SeoUpdater
        title="Tarland Travel — Admin CMS"
        description="Tarland Travel idarə paneli."
      />

      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#17152d]/60 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Dark Brand Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 h-dvh w-68 bg-[#17152d] text-white flex flex-col border-r border-white/8 transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="px-4 py-4 border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex flex-col items-start gap-1.5 text-left cursor-pointer"
            aria-label="Tarland Travel — Ana səhifə"
          >
            <BrandLogo slot="admin" surface="dark" size="sm" />
            <p className="text-[11px] font-medium text-white/60 pl-0.5">
              CMS · {isDemoAdmin ? 'Demo Önizləmə' : ROLE_LABELS[activeRole]}
            </p>
          </button>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Menyunu bağla"
            className="lg:hidden p-1.5 rounded-lg bg-[#1f1c3b] text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 min-h-0 overflow-y-auto px-3 py-4 space-y-1 admin-sidebar-scroll">
          {allowedNavItems.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            const badge =
              item.id === 'orders'
                ? newOrdersCount
                : item.id === 'inquiries'
                  ? newInquiriesCount
                  : 0;

            return (
              <button
                key={item.id}
                type="button"
                data-testid={`admin-nav-${item.id}`}
                onClick={() => {
                  setSection(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#119ec0] text-white'
                    : 'text-white/72 hover:bg-[#1f1c3b] hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {badge > 0 && (
                  <span
                    className={`px-2 py-0.5 rounded-md text-[11px] font-bold tabular-nums ${
                      active ? 'bg-white text-[#17152d]' : 'bg-[#119ec0] text-white'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2 shrink-0">
          <div className="px-3 py-2 rounded-xl bg-[#1f1c3b] text-xs">
            <p className="font-semibold text-white truncate">
              {authUser?.fullName || (isDemoAdmin ? 'Demo Administrator' : 'Heyət')}
            </p>
            <p className="text-white/55 truncate">
              {authUser?.email || 'lokal-onizleme@mytravel.az'}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="px-3 py-2 rounded-xl bg-[#1f1c3b] hover:bg-[#242142] text-xs font-semibold text-white/85 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Sayta bax
            </button>
            <button
              type="button"
              onClick={logoutAdmin}
              className="px-3 py-2 rounded-xl bg-white/8 hover:bg-white/15 text-xs font-semibold text-white flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Çıxış
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Workspace */}
      <div className="flex-1 min-w-0 flex flex-col lg:pl-68">
        {/* Top Utility Header */}
        <header className="sticky top-0 z-30 bg-white border-b border-[#17152d]/8 px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Menyu"
              className="lg:hidden p-2 rounded-xl border border-[#17152d]/12 text-[#17152d] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-lg font-bold text-[#17152d]">
                {NAV_ITEMS.find((i) => i.id === section)?.label}
              </h1>
              <p className="text-xs text-[#8a88a0] hidden sm:block">
                Tarland Travel MySQL CMS •{' '}
                {authStatus.mysqlConnected ? 'MySQL Bağlı' : 'Lokal Önizləmə'} • Valyuta: AZN (₼)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={syncMysqlSeed}
              className="px-3.5 py-2 rounded-xl border border-[#17152d]/12 hover:border-[#119ec0] text-xs font-semibold text-[#17152d] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <CloudUpload className="w-4 h-4 text-[#119ec0]" />
              <span className="hidden sm:inline">MySQL-ə sinxronlaşdır</span>
            </button>
            <button
              type="button"
              onClick={() => setEditingTour(null)}
              data-testid="admin-new-tour-btn"
              className="px-4 py-2 rounded-xl bg-[#119ec0] hover:bg-[#0e85a3] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Yeni Tur
            </button>
          </div>
        </header>

        <main className="p-4 sm:p-8 flex-1 space-y-6">
          {/* ==================== DASHBOARD ==================== */}
          {section === 'dashboard' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="rounded-2xl bg-white border border-[#17152d]/8 p-5 card-shadow">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-[#8a88a0]">Aktiv Turlar</span>
                    <div className="w-9 h-9 rounded-xl bg-[#119ec0]/10 text-[#119ec0] flex items-center justify-center">
                      <MapIcon className="w-4 h-4" />
                    </div>
                  </div>
                  <p className="text-2xl font-extrabold text-[#17152d] tabular-nums">
                    {activeToursCount}
                  </p>
                  <p className="text-xs text-[#8a88a0] mt-1">
                    {packages.filter((p) => !p.isDeleted).length} tur paketi əlavə olunub
                  </p>
                </div>

                <div className="rounded-2xl bg-white border border-[#17152d]/8 p-5 card-shadow">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-[#8a88a0]">WhatsApp Sifarişləri</span>
                    <div className="w-9 h-9 rounded-xl bg-[#119ec0]/10 text-[#119ec0] flex items-center justify-center">
                      <MessageCircle className="w-4 h-4" />
                    </div>
                  </div>
                  <p className="text-2xl font-extrabold text-[#17152d] tabular-nums">
                    {orders.length}
                  </p>
                  <p className="text-xs text-[#119ec0] font-semibold mt-1">
                    {newOrdersCount} yeni sifariş cavab gözləyir
                  </p>
                </div>

                <div className="rounded-2xl bg-white border border-[#17152d]/8 p-5 card-shadow">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-[#8a88a0]">Sifariş Həcmi</span>
                    <div className="w-9 h-9 rounded-xl bg-[#17152d]/8 text-[#17152d] flex items-center justify-center">
                      <BarChart3 className="w-4 h-4" />
                    </div>
                  </div>
                  <p className="text-2xl font-extrabold text-[#17152d] tabular-nums">
                    {formatAzn(totalOrderVolume)}
                  </p>
                  <p className="text-xs text-[#8a88a0] mt-1">Qeydə alınmış sifariş niyyəti</p>
                </div>

                <div className="rounded-2xl bg-white border border-[#17152d]/8 p-5 card-shadow">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-[#8a88a0]">Sorğular & Abunəçilər</span>
                    <div className="w-9 h-9 rounded-xl bg-[#119ec0]/10 text-[#119ec0] flex items-center justify-center">
                      <Mail className="w-4 h-4" />
                    </div>
                  </div>
                  <p className="text-2xl font-extrabold text-[#17152d] tabular-nums">
                    {inquiries.length + subscribers.length}
                  </p>
                  <p className="text-xs text-[#8a88a0] mt-1">
                    {inquiries.length} sorğu • {subscribers.length} abunəçi
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                <div className="xl:col-span-2 rounded-2xl bg-white border border-[#17152d]/8 p-6 card-shadow">
                  <div className="flex items-center justify-between mb-5">
                    <div>
                      <h2 className="text-base font-bold text-[#17152d]">
                        Aylıq Sifariş və Sorğu Dinamikası
                      </h2>
                      <p className="text-xs text-[#8a88a0]">
                        WhatsApp sifarişləri (#119ec0) və forma sorğuları (#17152d)
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSection('orders')}
                      className="text-xs font-semibold text-[#119ec0] hover:underline cursor-pointer"
                    >
                      Bütün sifarişlər →
                    </button>
                  </div>
                  <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData} barGap={6}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(23,21,45,0.08)" />
                        <XAxis dataKey="ay" tick={{ fill: '#8a88a0', fontSize: 12 }} />
                        <YAxis tick={{ fill: '#8a88a0', fontSize: 12 }} />
                        <Tooltip
                          contentStyle={{
                            borderRadius: '12px',
                            border: '1px solid rgba(23,21,45,0.1)',
                            backgroundColor: '#ffffff',
                            color: '#17152d',
                          }}
                        />
                        <Bar dataKey="sifaris" name="WhatsApp Sifarişi" fill="#119ec0" radius={[6, 6, 0, 0]} />
                        <Bar dataKey="sorgu" name="Veb Sorğu" fill="#17152d" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="rounded-2xl bg-white border border-[#17152d]/8 p-6 card-shadow space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold text-[#17152d]">Populyar Turlar</h2>
                    <button
                      type="button"
                      onClick={() => setSection('tours')}
                      className="text-xs font-semibold text-[#119ec0] hover:underline cursor-pointer"
                    >
                      Hamısı
                    </button>
                  </div>
                  <div className="space-y-3">
                    {tours
                      .filter((t) => !t.isDeleted)
                      .slice(0, 4)
                      .map((tour) => (
                        <div
                          key={tour.id}
                          className="flex items-center gap-3 p-2.5 rounded-xl bg-[#fcf8ff] border border-[#17152d]/6"
                        >
                          <SafeImage
                            src={tour.coverImage}
                            alt={tour.title.az}
                            className="w-12 h-12 rounded-lg object-cover shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold text-[#17152d] truncate">
                              {tour.title.az}
                            </p>
                            <p className="text-[11px] text-[#8a88a0]">
                              {tour.destination.az} • {tour.durationDays} gün
                            </p>
                          </div>
                          <span className="text-xs font-bold text-[#119ec0] tabular-nums shrink-0">
                            {formatAzn(tour.price)}
                          </span>
                        </div>
                      ))}
                  </div>
                </div>
              </div>

              {/* Latest Inquiries & Orders */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="rounded-2xl bg-white border border-[#17152d]/8 p-6 card-shadow space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold text-[#17152d]">Son WhatsApp Sifarişləri</h2>
                    <button
                      type="button"
                      onClick={() => setSection('orders')}
                      className="text-xs font-semibold text-[#119ec0] cursor-pointer"
                    >
                      İdarə et →
                    </button>
                  </div>
                  <div className="space-y-3">
                    {orders.slice(0, 4).map((o) => (
                      <div
                        key={o.id}
                        className="flex items-center justify-between gap-3 p-3 rounded-xl border border-[#17152d]/8"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#17152d] truncate">
                            {o.customerName} — {o.itemTitle}
                          </p>
                          <p className="text-xs text-[#8a88a0]">
                            {o.customerPhone} • {o.travelDate} • {o.guests} nəfər
                          </p>
                        </div>
                        <span
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold shrink-0 ${orderStatusBadgeClass(
                            o.status
                          )}`}
                        >
                          {ORDER_STATUS_LABELS[o.status]}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl bg-white border border-[#17152d]/8 p-6 card-shadow space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold text-[#17152d]">Son Müştəri Sorğuları</h2>
                    <button
                      type="button"
                      onClick={() => setSection('inquiries')}
                      className="text-xs font-semibold text-[#119ec0] cursor-pointer"
                    >
                      Gələnlər qutusu →
                    </button>
                  </div>
                  <div className="space-y-3">
                    {inquiries.slice(0, 4).map((inq) => (
                      <div
                        key={inq.id}
                        className="flex items-center justify-between gap-3 p-3 rounded-xl border border-[#17152d]/8"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#17152d] truncate">
                            {inq.fullName} ({inq.phone})
                          </p>
                          <p className="text-xs text-[#8a88a0] truncate">
                            {inq.subject || inq.destination || inq.message || 'Tur sorğusu'}
                          </p>
                        </div>
                        <span className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[#119ec0]/12 text-[#119ec0] shrink-0">
                          {INQUIRY_STATUS_LABELS[inq.status]}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================== TOURS CRUD ==================== */}
          {section === 'tours' && (
            <div className="rounded-2xl bg-white border border-[#17152d]/8 p-6 card-shadow space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[260px]">
                  <div className="relative flex-1 max-w-sm">
                    <Search className="w-4 h-4 text-[#8a88a0] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={tourSearch}
                      onChange={(e) => {
                        setTourSearch(e.target.value);
                        setTourPage(1);
                      }}
                      placeholder="Tur adı, ölkə və ya kod axtar..."
                      className="input-brand w-full pl-10 pr-3.5 py-2 text-sm"
                    />
                  </div>
                  <BrandSelect
                    variant="compact"
                    className="min-w-[150px]"
                    value={tourStatusFilter}
                    onChange={setTourStatusFilter}
                    options={[
                      { value: 'all', label: 'Bütün statuslar' },
                      { value: 'published', label: 'Dərc olunub' },
                      { value: 'draft', label: 'Qaralama' },
                      { value: 'scheduled', label: 'Planlaşdırılıb' },
                    ]}
                  />
                </div>

                <div className="flex items-center gap-2">
                  {selectedTourIds.length > 0 && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleBulkTourAction('publish')}
                        className="px-3 py-2 rounded-xl bg-[#119ec0]/12 text-[#119ec0] text-xs font-semibold cursor-pointer"
                      >
                        Dərc et ({selectedTourIds.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => handleBulkTourAction('archive')}
                        className="px-3 py-2 rounded-xl bg-[#17152d]/8 text-[#17152d] text-xs font-semibold cursor-pointer"
                      >
                        Arxivlə
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => setEditingTour(null)}
                    className="px-4 py-2 rounded-xl bg-[#119ec0] hover:bg-[#0e85a3] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Yeni Tur
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#17152d]/10 text-[11px] uppercase tracking-wider text-[#8a88a0]">
                      <th className="py-3 pr-3 w-8">
                        <input
                          type="checkbox"
                          checked={
                            pagedTours.length > 0 &&
                            pagedTours.every((t) => selectedTourIds.includes(t.id))
                          }
                          onChange={(e) =>
                            setSelectedTourIds(
                              e.target.checked ? pagedTours.map((t) => t.id) : []
                            )
                          }
                          aria-label="Hamısını seç"
                        />
                      </th>
                      <th className="py-3 px-2">Tur</th>
                      <th className="py-3 px-2">İstiqamət</th>
                      <th className="py-3 px-2">Qiymət</th>
                      <th className="py-3 px-2">Müddət</th>
                      <th className="py-3 px-2">Status</th>
                      <th className="py-3 pl-2 text-right">Əməliyyat</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#17152d]/8 text-sm">
                    {pagedTours.map((tour) => (
                      <tr key={tour.id} className="hover:bg-[#fcf8ff]">
                        <td className="py-3 pr-3">
                          <input
                            type="checkbox"
                            checked={selectedTourIds.includes(tour.id)}
                            onChange={(e) =>
                              setSelectedTourIds((prev) =>
                                e.target.checked
                                  ? [...prev, tour.id]
                                  : prev.filter((id) => id !== tour.id)
                              )
                            }
                            aria-label={tour.title.az}
                          />
                        </td>
                        <td className="py-3 px-2">
                          <div className="flex items-center gap-3">
                            <SafeImage
                              src={tour.coverImage}
                              alt={tour.title.az}
                              className="w-11 h-11 rounded-lg object-cover shrink-0"
                            />
                            <div>
                              <p className="font-bold text-[#17152d]">{tour.title.az}</p>
                              <p className="text-xs text-[#8a88a0]">{tour.code}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-2 text-xs font-medium text-[#17152d]">
                          {tour.destination.az}
                        </td>
                        <td className="py-3 px-2 font-bold text-[#119ec0] tabular-nums">
                          {formatAzn(tour.price)}
                        </td>
                        <td className="py-3 px-2 text-xs text-[#8a88a0]">
                          {tour.durationDays} gün / {tour.durationNights} gecə
                        </td>
                        <td className="py-3 px-2">
                          <span className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[#119ec0]/12 text-[#119ec0]">
                            {PUBLISH_LABELS[tour.status]}
                          </span>
                        </td>
                        <td className="py-3 pl-2 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setEditingTour(tour)}
                              className="p-2 rounded-lg bg-[#fcf8ff] hover:bg-[#119ec0]/15 text-[#17152d] cursor-pointer"
                              title="Redaktə et"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => softDeleteTour(tour.id)}
                              className="p-2 rounded-lg bg-[#fcf8ff] hover:bg-[#17152d]/10 text-[#8a88a0] hover:text-[#17152d] cursor-pointer"
                              title="Arxivlə"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {totalTourPages > 1 && (
                <div className="flex items-center justify-between pt-2">
                  <p className="text-xs text-[#8a88a0]">
                    Cəmi {visibleTours.length} tur • Səhifə {tourPage} / {totalTourPages}
                  </p>
                  <div className="flex gap-1.5">
                    {Array.from({ length: totalTourPages }, (_, i) => i + 1).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setTourPage(p)}
                        className={`w-8 h-8 rounded-lg text-xs font-bold cursor-pointer ${
                          tourPage === p
                            ? 'bg-[#119ec0] text-white'
                            : 'bg-[#fcf8ff] text-[#17152d] border border-[#17152d]/10'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ==================== PACKAGES CRUD ==================== */}
          {section === 'packages' && (
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              <div className="xl:col-span-2 rounded-2xl bg-white border border-[#17152d]/8 p-6 card-shadow space-y-4">
                <h2 className="text-base font-bold text-[#17152d]">Mövcud Tur Paketləri</h2>
                <div className="space-y-3">
                  {packages
                    .filter((p) => !p.isDeleted)
                    .map((pkg) => (
                      <div
                        key={pkg.id}
                        className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl border border-[#17152d]/10 bg-[#fcf8ff]"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <SafeImage
                            src={pkg.coverImage}
                            alt={pkg.title.az}
                            className="w-14 h-14 rounded-xl object-cover shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-bold text-sm text-[#17152d] truncate">
                              {pkg.title.az}
                            </p>
                            <p className="text-xs text-[#8a88a0]">
                              {pkg.destination.az} • {pkg.hotelName} • {pkg.durationDays} gün
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-extrabold text-[#119ec0] tabular-nums">
                            {formatAzn(pkg.price)}
                          </span>
                          <button
                            type="button"
                            onClick={() => softDeletePackage(pkg.id)}
                            className="p-2 rounded-lg bg-white border border-[#17152d]/10 text-[#8a88a0] hover:text-[#17152d] cursor-pointer"
                            title="Arxivlə"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              </div>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!pkgTitle.trim()) return;
                  const newPkg: TourPackage = {
                    id: createSafeId('pkg'),
                    slug: slugifyAz(pkgTitle) || createSafeId('pkg'),
                    code: `PKG-2026-${Math.floor(100 + Math.random() * 899)}`,
                    categoryId: categories[0]?.id || 'cat-avropa',
                    title: { az: pkgTitle.trim() },
                    destination: { az: pkgDest.trim() || 'Antalya, Türkiyə' },
                    summary: { az: 'Aviabilet, otel, transfer və sığorta daxil tam paket.' },
                    price: Number(pkgPrice) || 1250,
                    durationDays: 7,
                    durationNights: 6,
                    hotelStars: 5,
                    hotelName: pkgHotel.trim() || '5★ Resort',
                    coverImage: media[0]?.url || '',
                    badge: { az: 'All Inclusive' },
                    perks: {
                      flight: true,
                      hotel: true,
                      transfer: true,
                      meals: 'All Inclusive',
                      guide: true,
                      insurance: true,
                    },
                    includedTourIds: [],
                    featured: true,
                    status: 'published',
                    isDeleted: false,
                  };
                  await savePackage(newPkg);
                  setPkgTitle('');
                  setPkgDest('');
                }}
                className="rounded-2xl bg-white border border-[#17152d]/8 p-6 card-shadow space-y-4 h-fit"
              >
                <h2 className="text-base font-bold text-[#17152d]">Yeni Paket Əlavə Et</h2>
                <input
                  type="text"
                  required
                  value={pkgTitle}
                  onChange={(e) => setPkgTitle(e.target.value)}
                  placeholder="Paket adı (AZ) *"
                  className="input-brand w-full px-3.5 py-2.5 text-sm"
                />
                <input
                  type="text"
                  value={pkgDest}
                  onChange={(e) => setPkgDest(e.target.value)}
                  placeholder="İstiqamət (Məs: Bodrum, Türkiyə)"
                  className="input-brand w-full px-3.5 py-2.5 text-sm"
                />
                <input
                  type="text"
                  value={pkgHotel}
                  onChange={(e) => setPkgHotel(e.target.value)}
                  placeholder="Otel adı"
                  className="input-brand w-full px-3.5 py-2.5 text-sm"
                />
                <input
                  type="number"
                  value={pkgPrice}
                  onChange={(e) => setPkgPrice(Number(e.target.value))}
                  placeholder="Qiymət (AZN)"
                  className="input-brand w-full px-3.5 py-2.5 text-sm tabular-nums"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-[#119ec0] hover:bg-[#0e85a3] text-white text-sm font-semibold cursor-pointer"
                >
                  Paketi Yadda Saxla
                </button>
              </form>
            </div>
          )}

          {/* ==================== CATEGORIES ==================== */}
          {section === 'categories' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {categories.map((cat) => (
                  <div
                    key={cat.id}
                    className="rounded-2xl bg-white border border-[#17152d]/8 p-5 card-shadow flex items-start gap-3"
                  >
                    <SafeImage
                      src={cat.coverImage}
                      alt={cat.name.az}
                      className="w-14 h-14 rounded-xl object-cover shrink-0"
                    />
                    <div>
                      <p className="font-bold text-sm text-[#17152d]">{cat.name.az}</p>
                      <p className="text-xs text-[#119ec0]">/kateqoriya/{cat.slug}</p>
                      <p className="text-xs text-[#8a88a0] mt-1 line-clamp-2">
                        {cat.description.az}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!catName.trim()) return;
                  const slug = slugifyAz(catName);
                  const item: Category = {
                    id: createSafeId('cat'),
                    slug: slug || createSafeId('c'),
                    name: { az: catName.trim() },
                    description: { az: catDesc.trim() || 'Seçilmiş istiqamət kateqoriyası.' },
                    coverImage: media[0]?.url || '',
                    status: 'published',
                    isDeleted: false,
                  };
                  await saveCategory(item);
                  setCatName('');
                  setCatDesc('');
                }}
                className="rounded-2xl bg-white border border-[#17152d]/8 p-6 card-shadow space-y-3 h-fit"
              >
                <h2 className="text-base font-bold text-[#17152d]">Yeni Kateqoriya</h2>
                <input
                  type="text"
                  required
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  placeholder="Kateqoriya adı (AZ)"
                  className="input-brand w-full px-3.5 py-2.5 text-sm"
                />
                <textarea
                  rows={3}
                  value={catDesc}
                  onChange={(e) => setCatDesc(e.target.value)}
                  placeholder="Qısa təsvir"
                  className="input-brand w-full px-3.5 py-2 text-sm resize-none"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-[#119ec0] text-white text-sm font-semibold cursor-pointer"
                >
                  Əlavə et
                </button>
              </form>
            </div>
          )}

          {/* ==================== BLOG POSTS ==================== */}
          {section === 'posts' && (
            <div className="rounded-2xl bg-white border border-[#17152d]/8 p-6 card-shadow space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="relative flex-1 max-w-sm">
                  <Search className="w-4 h-4 text-[#8a88a0] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={postSearch}
                    onChange={(e) => setPostSearch(e.target.value)}
                    placeholder="Məqalə və ya müəllif axtar..."
                    className="input-brand w-full pl-10 pr-3.5 py-2 text-sm"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setEditingPost(null)}
                  className="px-4 py-2 rounded-xl bg-[#119ec0] hover:bg-[#0e85a3] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Yeni Məqalə
                </button>
              </div>

              <div className="space-y-3">
                {visiblePosts.map((post) => (
                  <div
                    key={post.id}
                    className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-[#fcf8ff] border border-[#17152d]/8"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <SafeImage
                        src={post.coverImage}
                        alt={post.title.az}
                        className="w-14 h-14 rounded-xl object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="font-bold text-sm text-[#17152d] truncate">{post.title.az}</p>
                        <p className="text-xs text-[#8a88a0]">
                          {post.author} • {post.publishedAt} • {post.readingTimeMin} dəq oxuma
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[#119ec0]/12 text-[#119ec0]">
                        {PUBLISH_LABELS[post.status]}
                      </span>
                      <button
                        type="button"
                        onClick={() => setEditingPost(post)}
                        className="p-2 rounded-lg bg-white border border-[#17152d]/10 text-[#17152d] cursor-pointer"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => softDeletePost(post.id)}
                        className="p-2 rounded-lg bg-white border border-[#17152d]/10 text-[#8a88a0] hover:text-[#17152d] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==================== SERVICES ==================== */}
          {section === 'services' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {services.map((srv) => {
                const isEditing = editingServiceId === srv.id;
                return (
                  <div
                    key={srv.id}
                    className="rounded-2xl bg-white border border-[#17152d]/8 p-5 card-shadow space-y-3"
                  >
                    {isEditing ? (
                      <div className="space-y-3">
                        <input
                          type="text"
                          value={srvTitle}
                          onChange={(e) => setSrvTitle(e.target.value)}
                          className="input-brand w-full px-3 py-2 text-sm font-bold"
                        />
                        <textarea
                          rows={2}
                          value={srvSummary}
                          onChange={(e) => setSrvSummary(e.target.value)}
                          className="input-brand w-full px-3 py-2 text-xs resize-none"
                        />
                        <input
                          type="text"
                          value={srvPriceNote}
                          onChange={(e) => setSrvPriceNote(e.target.value)}
                          className="input-brand w-full px-3 py-2 text-xs"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingServiceId(null)}
                            className="px-3 py-1.5 rounded-lg border border-[#17152d]/15 text-xs font-semibold cursor-pointer"
                          >
                            Ləğv et
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              const updated: ServiceItem = {
                                ...srv,
                                title: { ...srv.title, az: srvTitle },
                                summary: { ...srv.summary, az: srvSummary },
                                pricingNote: { ...srv.pricingNote, az: srvPriceNote },
                              };
                              await saveService(updated);
                              setEditingServiceId(null);
                            }}
                            className="px-3.5 py-1.5 rounded-lg bg-[#119ec0] text-white text-xs font-semibold cursor-pointer"
                          >
                            Yadda saxla
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-bold text-base text-[#17152d]">{srv.title.az}</h3>
                            <p className="text-xs text-[#119ec0] font-semibold mt-0.5">
                              {srv.pricingNote.az}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingServiceId(srv.id);
                              setSrvTitle(srv.title.az);
                              setSrvSummary(srv.summary.az);
                              setSrvPriceNote(srv.pricingNote.az);
                            }}
                            className="p-2 rounded-lg bg-[#fcf8ff] hover:bg-[#119ec0]/15 text-[#17152d] cursor-pointer"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="text-xs text-[#8a88a0] leading-relaxed">{srv.summary.az}</p>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* ==================== PAGES, TESTIMONIALS, FAQ, TEAM ==================== */}
          {section === 'pages' && (
            <div className="space-y-5">
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: 'blocks', label: 'Ana Səhifə & Haqqımızda Blokları' },
                    { id: 'testimonials', label: `Müştəri Rəyləri (${testimonials.length})` },
                    { id: 'faqs', label: `Tez-tez verilən suallar (${faqs.length})` },
                    { id: 'team', label: `Komanda (${team.length})` },
                  ] as const
                ).map((tItem) => (
                  <button
                    key={tItem.id}
                    type="button"
                    onClick={() => setPagesTab(tItem.id)}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                      pagesTab === tItem.id
                        ? 'bg-[#17152d] text-white'
                        : 'bg-white text-[#17152d] border border-[#17152d]/10'
                    }`}
                  >
                    {tItem.label}
                  </button>
                ))}
              </div>

              {pagesTab === 'blocks' && (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    await savePageBlocks(blocksDraft);
                  }}
                  className="rounded-2xl bg-white border border-[#17152d]/8 p-6 card-shadow space-y-5"
                >
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <h2 className="text-base font-bold text-[#17152d]">
                      Redaktə olunan səhifə blokları
                    </h2>
                    <div className="flex gap-1.5">
                      {(['az', 'en', 'ru', 'tr'] as Locale[]).map((l) => (
                        <button
                          key={l}
                          type="button"
                          onClick={() => setBlockLang(l)}
                          className={`px-3 py-1 rounded-lg text-xs font-bold uppercase cursor-pointer ${
                            blockLang === l
                              ? 'bg-[#119ec0] text-white'
                              : 'bg-[#fcf8ff] text-[#17152d] border border-[#17152d]/10'
                          }`}
                        >
                          {l}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold mb-1">
                        Hero nişanı ({blockLang.toUpperCase()})
                      </label>
                      <input
                        type="text"
                        value={blocksDraft.homeHeroBadge[blockLang] || ''}
                        onChange={(e) =>
                          setBlocksDraft({
                            ...blocksDraft,
                            homeHeroBadge: {
                              ...blocksDraft.homeHeroBadge,
                              [blockLang]: e.target.value,
                            },
                          })
                        }
                        className="input-brand w-full px-3.5 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">
                        Hero başlığı ({blockLang.toUpperCase()})
                      </label>
                      <input
                        type="text"
                        value={blocksDraft.homeHeroTitle[blockLang] || ''}
                        onChange={(e) =>
                          setBlocksDraft({
                            ...blocksDraft,
                            homeHeroTitle: {
                              ...blocksDraft.homeHeroTitle,
                              [blockLang]: e.target.value,
                            },
                          })
                        }
                        className="input-brand w-full px-3.5 py-2 text-sm"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-xs font-semibold mb-1">
                        Hero alt başlığı ({blockLang.toUpperCase()})
                      </label>
                      <textarea
                        rows={2}
                        value={blocksDraft.homeHeroSubtitle[blockLang] || ''}
                        onChange={(e) =>
                          setBlocksDraft({
                            ...blocksDraft,
                            homeHeroSubtitle: {
                              ...blocksDraft.homeHeroSubtitle,
                              [blockLang]: e.target.value,
                            },
                          })
                        }
                        className="input-brand w-full px-3.5 py-2 text-sm resize-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">
                        Missiyamız ({blockLang.toUpperCase()})
                      </label>
                      <textarea
                        rows={2}
                        value={blocksDraft.aboutMission[blockLang] || ''}
                        onChange={(e) =>
                          setBlocksDraft({
                            ...blocksDraft,
                            aboutMission: {
                              ...blocksDraft.aboutMission,
                              [blockLang]: e.target.value,
                            },
                          })
                        }
                        className="input-brand w-full px-3.5 py-2 text-sm resize-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">
                        Vizyonumuz ({blockLang.toUpperCase()})
                      </label>
                      <textarea
                        rows={2}
                        value={blocksDraft.aboutVision[blockLang] || ''}
                        onChange={(e) =>
                          setBlocksDraft({
                            ...blocksDraft,
                            aboutVision: {
                              ...blocksDraft.aboutVision,
                              [blockLang]: e.target.value,
                            },
                          })
                        }
                        className="input-brand w-full px-3.5 py-2 text-sm resize-none"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-[#119ec0] hover:bg-[#0e85a3] text-white text-sm font-semibold cursor-pointer"
                  >
                    Blokları Yadda Saxla
                  </button>
                </form>
              )}

              {pagesTab === 'testimonials' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2 space-y-3">
                    {testimonials.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-2xl bg-white border border-[#17152d]/8 p-5 card-shadow"
                      >
                        <div className="flex justify-between items-center mb-2">
                          <p className="font-bold text-sm text-[#17152d]">{item.customerName}</p>
                          <span className="text-xs font-semibold text-[#119ec0]">
                            {item.tourTitle}
                          </span>
                        </div>
                        <p className="text-xs text-[#8a88a0]">{item.quote.az}</p>
                      </div>
                    ))}
                  </div>
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (!newTestName.trim() || !newTestQuote.trim()) return;
                      const item: Testimonial = {
                        id: createSafeId('test'),
                        customerName: newTestName.trim(),
                        tourTitle: newTestTour.trim() || 'Avropa Turu',
                        rating: 5,
                        quote: { az: newTestQuote.trim() },
                        date: 'May 2026',
                      };
                      await saveTestimonial(item);
                      setNewTestName('');
                      setNewTestTour('');
                      setNewTestQuote('');
                    }}
                    className="rounded-2xl bg-white border border-[#17152d]/8 p-5 card-shadow space-y-3 h-fit"
                  >
                    <h3 className="font-bold text-sm">Yeni Rəy Əlavə Et</h3>
                    <input
                      type="text"
                      required
                      value={newTestName}
                      onChange={(e) => setNewTestName(e.target.value)}
                      placeholder="Müştəri adı"
                      className="input-brand w-full px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      value={newTestTour}
                      onChange={(e) => setNewTestTour(e.target.value)}
                      placeholder="Tur adı"
                      className="input-brand w-full px-3 py-2 text-sm"
                    />
                    <textarea
                      rows={3}
                      required
                      value={newTestQuote}
                      onChange={(e) => setNewTestQuote(e.target.value)}
                      placeholder="Rəy mətni (AZ)"
                      className="input-brand w-full px-3 py-2 text-sm resize-none"
                    />
                    <button
                      type="submit"
                      className="w-full py-2 rounded-xl bg-[#119ec0] text-white text-sm font-semibold cursor-pointer"
                    >
                      Rəyi əlavə et
                    </button>
                  </form>
                </div>
              )}

              {pagesTab === 'faqs' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2 space-y-3">
                    {faqs.map((faq) => (
                      <div
                        key={faq.id}
                        className="rounded-2xl bg-white border border-[#17152d]/8 p-5 card-shadow"
                      >
                        <p className="font-bold text-sm text-[#17152d]">{faq.question.az}</p>
                        <p className="text-xs text-[#8a88a0] mt-1">{faq.answer.az}</p>
                      </div>
                    ))}
                  </div>
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (!newFaqQ.trim() || !newFaqA.trim()) return;
                      const faq: FaqItem = {
                        id: createSafeId('faq'),
                        category: 'general',
                        question: { az: newFaqQ.trim() },
                        answer: { az: newFaqA.trim() },
                      };
                      await saveFaq(faq);
                      setNewFaqQ('');
                      setNewFaqA('');
                    }}
                    className="rounded-2xl bg-white border border-[#17152d]/8 p-5 card-shadow space-y-3 h-fit"
                  >
                    <h3 className="font-bold text-sm">Yeni Sual-Cavab</h3>
                    <input
                      type="text"
                      required
                      value={newFaqQ}
                      onChange={(e) => setNewFaqQ(e.target.value)}
                      placeholder="Sual (AZ)"
                      className="input-brand w-full px-3 py-2 text-sm"
                    />
                    <textarea
                      rows={3}
                      required
                      value={newFaqA}
                      onChange={(e) => setNewFaqA(e.target.value)}
                      placeholder="Cavab (AZ)"
                      className="input-brand w-full px-3 py-2 text-sm resize-none"
                    />
                    <button
                      type="submit"
                      className="w-full py-2 rounded-xl bg-[#119ec0] text-white text-sm font-semibold cursor-pointer"
                    >
                      FAQ Əlavə Et
                    </button>
                  </form>
                </div>
              )}

              {pagesTab === 'team' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {team.map((member) => (
                      <div
                        key={member.id}
                        className="rounded-2xl bg-white border border-[#17152d]/8 p-5 card-shadow flex items-center gap-3"
                      >
                        <div className="w-11 h-11 rounded-xl bg-[#17152d] text-white font-bold flex items-center justify-center shrink-0">
                          {member.initials}
                        </div>
                        <div>
                          <p className="font-bold text-sm text-[#17152d]">{member.fullName}</p>
                          <p className="text-xs text-[#119ec0] font-semibold">{member.role.az}</p>
                          <p className="text-[11px] text-[#8a88a0]">{member.languages}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (!newTeamName.trim() || !newTeamRole.trim()) return;
                      const initials = newTeamName
                        .trim()
                        .split(/\s+/)
                        .map((w) => w[0]?.toUpperCase())
                        .join('')
                        .slice(0, 2);
                      const member: TeamMember = {
                        id: createSafeId('team'),
                        fullName: newTeamName.trim(),
                        role: { az: newTeamRole.trim() },
                        languages: 'AZ, EN, RU',
                        experienceYears: 5,
                        initials: initials || 'TT',
                      };
                      await saveTeamMember(member);
                      setNewTeamName('');
                      setNewTeamRole('');
                    }}
                    className="rounded-2xl bg-white border border-[#17152d]/8 p-5 card-shadow space-y-3 h-fit"
                  >
                    <h3 className="font-bold text-sm">Komanda Üzvü Əlavə Et</h3>
                    <input
                      type="text"
                      required
                      value={newTeamName}
                      onChange={(e) => setNewTeamName(e.target.value)}
                      placeholder="Ad və Soyad"
                      className="input-brand w-full px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      required
                      value={newTeamRole}
                      onChange={(e) => setNewTeamRole(e.target.value)}
                      placeholder="Vəzifə (AZ)"
                      className="input-brand w-full px-3 py-2 text-sm"
                    />
                    <button
                      type="submit"
                      className="w-full py-2 rounded-xl bg-[#119ec0] text-white text-sm font-semibold cursor-pointer"
                    >
                      Əlavə et
                    </button>
                  </form>
                </div>
              )}
            </div>
          )}

          {/* ==================== WHATSAPP & CARD ORDERS INBOX ==================== */}
          {section === 'orders' && (
            <div className="rounded-2xl bg-white border border-[#17152d]/8 p-6 card-shadow space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setOrdersTab('whatsapp')}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                      ordersTab === 'whatsapp'
                        ? 'bg-[#17152d] text-white'
                        : 'bg-[#fcf8ff] text-[#17152d] border border-[#17152d]/10'
                    }`}
                  >
                    WhatsApp Sifarişləri ({orders.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setOrdersTab('card')}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                      ordersTab === 'card'
                        ? 'bg-[#17152d] text-white'
                        : 'bg-[#fcf8ff] text-[#17152d] border border-[#17152d]/10'
                    }`}
                  >
                    Kart Ödənişləri ({checkoutOrders.length})
                  </button>
                </div>

                {ordersTab === 'whatsapp' && (
                  <button
                    type="button"
                    onClick={handleExportOrdersCsv}
                    data-testid="export-orders-csv"
                    className="px-4 py-2 rounded-xl bg-[#17152d] hover:bg-[#1f1c3b] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-4 h-4 text-[#119ec0]" />
                    CSV İxrac et ({filteredOrders.length})
                  </button>
                )}
              </div>

              {ordersTab === 'whatsapp' ? (
                <>
                  <div className="flex flex-wrap items-center gap-2.5 flex-1">
                    <div className="relative flex-1 max-w-sm">
                      <Search className="w-4 h-4 text-[#8a88a0] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={orderSearch}
                        onChange={(e) => setOrderSearch(e.target.value)}
                        placeholder="Müştəri, telefon və ya tur axtar..."
                        className="input-brand w-full pl-10 pr-3.5 py-2 text-sm"
                      />
                    </div>
                    <BrandSelect
                      variant="compact"
                      className="min-w-[165px]"
                      value={orderStatusFilter}
                      onChange={setOrderStatusFilter}
                      options={[
                        { value: 'all', label: 'Bütün statuslar' },
                        { value: 'yeni', label: 'Yeni' },
                        { value: 'elaqe_saxlanildi', label: 'Əlaqə saxlanıldı' },
                        { value: 'tesdiqlendi', label: 'Təsdiqləndi' },
                        { value: 'legv_edildi', label: 'Ləğv edildi' },
                      ]}
                    />
                  </div>

                  <div className="space-y-3" data-testid="admin-orders-list">
                {filteredOrders.map((order) => (
                  <div
                    key={order.id}
                    className="rounded-xl border border-[#17152d]/10 bg-[#fcf8ff] p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-bold text-sm text-[#17152d]">{order.customerName}</p>
                          <span className="text-xs text-[#119ec0] font-semibold">
                            {order.customerPhone}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${orderStatusBadgeClass(
                              order.status
                            )}`}
                          >
                            {ORDER_STATUS_LABELS[order.status]}
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-[#17152d] mt-1">
                          {order.itemTitle} • {order.travelDate} • {order.guests} nəfər
                        </p>
                        {order.note && (
                          <p className="text-xs text-[#8a88a0] mt-1">Müştəri qeydi: {order.note}</p>
                        )}
                      </div>

                      <div className="text-right">
                        <p className="text-base font-extrabold text-[#17152d] tabular-nums">
                          {order.totalPrice > 0 ? formatAzn(order.totalPrice) : 'Sorğuya əsasən'}
                        </p>
                        <a
                          href={order.whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-semibold text-[#119ec0] hover:underline inline-flex items-center gap-1 mt-0.5"
                        >
                          WhatsApp-da aç <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-[#17152d]/8">
                      <BrandSelect
                        variant="compact"
                        className="min-w-[165px]"
                        value={order.status}
                        onChange={(val) =>
                          updateOrderStatus(
                            order.id,
                            val as OrderStatus,
                            orderNoteDrafts[order.id] ?? order.adminNotes
                          )
                        }
                        options={[
                          { value: 'yeni', label: 'Yeni' },
                          { value: 'elaqe_saxlanildi', label: 'Əlaqə saxlanıldı' },
                          { value: 'tesdiqlendi', label: 'Təsdiqləndi' },
                          { value: 'legv_edildi', label: 'Ləğv edildi' },
                        ]}
                      />

                      <input
                        type="text"
                        value={orderNoteDrafts[order.id] ?? order.adminNotes ?? ''}
                        onChange={(e) =>
                          setOrderNoteDrafts((prev) => ({ ...prev, [order.id]: e.target.value }))
                        }
                        placeholder="Menecer daxili qeydi..."
                        className="input-brand flex-1 min-w-[200px] px-3 py-1.5 text-xs"
                      />

                      <button
                        type="button"
                        onClick={() =>
                          updateOrderStatus(
                            order.id,
                            order.status,
                            orderNoteDrafts[order.id] ?? order.adminNotes
                          )
                        }
                        className="px-3 py-1.5 rounded-lg bg-[#119ec0] text-white text-xs font-semibold cursor-pointer"
                      >
                        Qeydi saxla
                      </button>
                    </div>
                  </div>
                ))}
                  </div>
                </>
              ) : (
                <div className="space-y-3" data-testid="admin-checkout-orders-list">
                  {checkoutOrders.length === 0 ? (
                    <p className="text-xs text-[#8a88a0] py-6 text-center">
                      Hələ onlayn kart sifarişi yoxdur.
                    </p>
                  ) : (
                    checkoutOrders.map((ord) => (
                      <div
                        key={ord.id}
                        className="rounded-xl border border-[#17152d]/10 bg-[#fcf8ff] p-4 space-y-2"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="font-bold text-sm text-[#17152d]">
                              {ord.customerName} · {ord.customerEmail}
                            </p>
                            <p className="text-xs text-[#8a88a0] tabular-nums">
                              {ord.id} · {ord.customerPhone} · {ord.createdAt.slice(0, 10)}
                            </p>
                          </div>
                          <div className="text-right">
                            <span className="px-2.5 py-1 rounded-lg text-[11px] font-bold uppercase bg-[#119ec0]/15 text-[#119ec0]">
                              {ord.status}
                            </span>
                            <p className="text-base font-extrabold text-[#17152d] tabular-nums mt-1">
                              {formatAzn(ord.subtotal)}
                            </p>
                          </div>
                        </div>
                        {ord.items.length > 0 && (
                          <div className="text-xs text-[#17152d]/80 space-y-1 pt-2 border-t border-[#17152d]/8">
                            {ord.items.map((item) => (
                              <p key={item.id} className="tabular-nums">
                                • {item.tourTitle} ({item.travelDate}) · {item.guests * item.quantity}{' '}
                                nəfər — {formatAzn(item.lineTotal)}
                              </p>
                            ))}
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          )}

          {/* ==================== INQUIRIES & NEWSLETTER ==================== */}
          {section === 'inquiries' && (
            <div className="rounded-2xl bg-white border border-[#17152d]/8 p-6 card-shadow space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setInboxTab('inquiries')}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                      inboxTab === 'inquiries'
                        ? 'bg-[#17152d] text-white'
                        : 'bg-[#fcf8ff] text-[#17152d] border border-[#17152d]/10'
                    }`}
                  >
                    Sorğular ({inquiries.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setInboxTab('newsletter')}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                      inboxTab === 'newsletter'
                        ? 'bg-[#17152d] text-white'
                        : 'bg-[#fcf8ff] text-[#17152d] border border-[#17152d]/10'
                    }`}
                  >
                    Abunəçilər ({subscribers.length})
                  </button>
                </div>

                {inboxTab === 'inquiries' ? (
                  <BrandSelect
                    variant="compact"
                    align="right"
                    className="min-w-[150px]"
                    value={inquiryFilter}
                    onChange={setInquiryFilter}
                    options={[
                      { value: 'all', label: 'Hamısı' },
                      { value: 'yeni', label: 'Yeni' },
                      { value: 'cavablandirildi', label: 'Cavablandırıldı' },
                      { value: 'arxiv', label: 'Arxiv' },
                    ]}
                  />
                ) : (
                  <button
                    type="button"
                    onClick={handleExportSubscribersCsv}
                    disabled={subscribers.length === 0}
                    data-testid="export-subscribers-csv"
                    className="px-3.5 py-2 rounded-xl border border-[#17152d]/12 hover:border-[#119ec0] text-xs font-semibold text-[#17152d] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <Download className="w-3.5 h-3.5 text-[#119ec0]" aria-hidden="true" />
                    E-poçtları ixrac et (CSV)
                  </button>
                )}
              </div>

              {inboxTab === 'inquiries' ? (
                <div className="space-y-3">
                  {filteredInquiries.map((inq) => (
                    <div
                      key={inq.id}
                      className="rounded-xl bg-[#fcf8ff] border border-[#17152d]/10 p-4 flex flex-wrap items-start justify-between gap-4"
                    >
                      <div className="space-y-1 flex-1 min-w-[240px]">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="px-2 py-0.5 rounded-md bg-[#119ec0]/15 text-[#119ec0] text-[11px] font-bold uppercase">
                            {inq.formType === 'custom_tour'
                              ? 'Fərdi tur'
                              : inq.formType === 'tour_inquiry'
                                ? 'Tur sorğusu'
                                : 'Ümumi əlaqə'}
                          </span>
                          <p className="font-bold text-sm text-[#17152d]">{inq.fullName}</p>
                          <span className="text-xs text-[#8a88a0]">{inq.phone}</span>
                          {inq.email && <span className="text-xs text-[#8a88a0]">{inq.email}</span>}
                        </div>
                        {inq.destination && (
                          <p className="text-xs font-semibold text-[#17152d]">
                            İstiqamət: {inq.destination} • Büdcə: {inq.budget || '-'} • Müddət:{' '}
                            {inq.duration || '-'}
                          </p>
                        )}
                        {inq.subject && (
                          <p className="text-xs font-semibold text-[#17152d]">{inq.subject}</p>
                        )}
                        {inq.message && <p className="text-xs text-[#8a88a0]">{inq.message}</p>}
                      </div>

                      <BrandSelect
                        variant="compact"
                        align="right"
                        className="min-w-[155px]"
                        value={inq.status}
                        onChange={(val) => updateInquiryStatus(inq.id, val as InquiryStatus)}
                        options={[
                          { value: 'yeni', label: 'Yeni' },
                          { value: 'cavablandirildi', label: 'Cavablandırıldı' },
                          { value: 'arxiv', label: 'Arxiv' },
                        ]}
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="divide-y divide-[#17152d]/8">
                  {subscribers.map((sub) => (
                    <div key={sub.id} className="py-3 flex items-center justify-between text-sm">
                      <span className="font-semibold text-[#17152d]">{sub.email}</span>
                      <span className="text-xs text-[#8a88a0] uppercase">
                        {sub.locale} • {sub.createdAt.slice(0, 10)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ==================== MEDIA LIBRARY ==================== */}
          {section === 'media' && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!mediaTitle.trim() || !mediaUrl.trim()) return;
                  await addMediaAsset({
                    id: createSafeId('med'),
                    title: mediaTitle.trim(),
                    url: mediaUrl.trim(),
                    alt: mediaAlt.trim() || mediaTitle.trim(),
                    category: 'Galereya',
                    createdAt: new Date().toISOString().slice(0, 10),
                  });
                  setMediaTitle('');
                  setMediaUrl('');
                  setMediaAlt('');
                }}
                className="rounded-2xl bg-white border border-[#17152d]/8 p-5 card-shadow grid grid-cols-1 md:grid-cols-4 gap-3"
              >
                <input
                  type="text"
                  required
                  value={mediaTitle}
                  onChange={(e) => setMediaTitle(e.target.value)}
                  placeholder="Şəkil başlığı"
                  className="input-brand px-3.5 py-2 text-sm"
                />
                <input
                  type="url"
                  required
                  value={mediaUrl}
                  onChange={(e) => setMediaUrl(e.target.value)}
                  placeholder="Şəkil URL (https://...)"
                  className="input-brand px-3.5 py-2 text-sm"
                />
                <input
                  type="text"
                  value={mediaAlt}
                  onChange={(e) => setMediaAlt(e.target.value)}
                  placeholder="Alt mətn (SEO)"
                  className="input-brand px-3.5 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#119ec0] text-white text-sm font-semibold cursor-pointer"
                >
                  Media Əlavə Et
                </button>
              </form>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {media.map((m) => (
                  <div
                    key={m.id}
                    className="rounded-2xl bg-white border border-[#17152d]/8 overflow-hidden card-shadow"
                  >
                    <SafeImage src={m.url} alt={m.alt} className="w-full h-36 object-cover" />
                    <div className="p-3">
                      <p className="font-bold text-xs text-[#17152d] truncate">{m.title}</p>
                      <p className="text-[11px] text-[#8a88a0] truncate mt-0.5">Alt: {m.alt}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==================== USERS & RBAC ==================== */}
          {section === 'users' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 rounded-2xl bg-white border border-[#17152d]/8 p-6 card-shadow space-y-3">
                  <h2 className="text-base font-bold text-[#17152d]">Heyət və Rollar (RBAC)</h2>
                  {staffProfiles.length === 0 ? (
                    <p className="text-xs text-[#8a88a0]">
                      Hələlik əlavə heyət üzvü yaradılmayıb.
                    </p>
                  ) : (
                    staffProfiles.map((staff) => (
                      <div
                        key={staff.uid}
                        className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-[#fcf8ff] border border-[#17152d]/10"
                      >
                        <div>
                          <p className="font-bold text-sm text-[#17152d]">{staff.fullName}</p>
                          <p className="text-xs text-[#8a88a0]">{staff.email}</p>
                        </div>
                        <span className="px-3 py-1 rounded-lg bg-[#17152d] text-white text-xs font-semibold">
                          {ROLE_LABELS[staff.role]}
                        </span>
                      </div>
                    ))
                  )}
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!staffName.trim() || !staffEmail.trim() || staffPassword.length < 8) return;
                    try {
                      await createStaffMember({
                        fullName: staffName.trim(),
                        email: staffEmail.trim().toLowerCase(),
                        password: staffPassword,
                        role: staffRole,
                      });
                      setStaffName('');
                      setStaffEmail('');
                      setStaffPassword('');
                    } catch (err) {
                      pushToast('İstifadəçi əlavə edilmədi', (err as Error).message, 'dark');
                    }
                  }}
                  className="rounded-2xl bg-white border border-[#17152d]/8 p-6 card-shadow space-y-3 h-fit"
                >
                  <h3 className="font-bold text-base">Yeni Heyət Üzvü (MySQL)</h3>
                  <input
                    type="text"
                    required
                    value={staffName}
                    onChange={(e) => setStaffName(e.target.value)}
                    placeholder="Ad və Soyad"
                    className="input-brand w-full px-3.5 py-2 text-sm"
                  />
                  <input
                    type="email"
                    required
                    value={staffEmail}
                    onChange={(e) => setStaffEmail(e.target.value)}
                    placeholder="E-poçt ünvanı"
                    className="input-brand w-full px-3.5 py-2 text-sm"
                  />
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={staffPassword}
                    onChange={(e) => setStaffPassword(e.target.value)}
                    placeholder="Şifrə (min. 8 simvol)"
                    className="input-brand w-full px-3.5 py-2 text-sm"
                  />
                  <BrandSelect
                    variant="field"
                    value={staffRole}
                    onChange={(val) => setStaffRole(val as StaffRole)}
                    options={[
                      { value: 'super_admin', label: 'Super Admin' },
                      { value: 'editor', label: 'Redaktor' },
                      { value: 'manager', label: 'Menecer' },
                    ]}
                  />
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-[#119ec0] text-white text-sm font-semibold cursor-pointer"
                  >
                    İstifadəçi Əlavə Et
                  </button>
                </form>
              </div>

              {/* Customer Accounts (Login-only provisioning from Admin Panel) */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 rounded-2xl bg-white border border-[#17152d]/8 p-6 card-shadow space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-base font-bold text-[#17152d]">
                      Müştəri Hesabları (Səbət &amp; Favori Sinxronizasiyası)
                    </h2>
                    <span className="text-xs text-[#8a88a0]">
                      Ümumi qeydiyyat bağlıdır · Yalnız admin əlavə edə bilər
                    </span>
                  </div>
                  {customerAccounts.length === 0 ? (
                    <p className="text-xs text-[#8a88a0]">
                      Hələlik yaradılmış müştəri hesabı yoxdur. Sağdakı formdan hesab yarada bilərsiniz.
                    </p>
                  ) : (
                    customerAccounts.map((cust) => (
                      <div
                        key={cust.id}
                        className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-[#fcf8ff] border border-[#17152d]/10"
                      >
                        <div>
                          <p className="font-bold text-sm text-[#17152d]">{cust.fullName}</p>
                          <p className="text-xs text-[#8a88a0]">
                            {cust.email}
                            {cust.phone ? ` · ${cust.phone}` : ''}
                          </p>
                        </div>
                        <span className="px-3 py-1 rounded-lg bg-[#119ec0]/12 text-[#119ec0] text-xs font-semibold">
                          Aktiv Müştəri
                        </span>
                      </div>
                    ))
                  )}
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!custName.trim() || !custEmail.trim() || custPassword.length < 8) return;
                    try {
                      await createCustomerAccountAdmin({
                        fullName: custName.trim(),
                        email: custEmail.trim().toLowerCase(),
                        phone: custPhone.trim() || undefined,
                        password: custPassword,
                      });
                      setCustName('');
                      setCustEmail('');
                      setCustPhone('');
                      setCustPassword('');
                    } catch (err) {
                      pushToast('Müştəri əlavə edilmədi', (err as Error).message, 'dark');
                    }
                  }}
                  data-testid="admin-create-customer-form"
                  className="rounded-2xl bg-white border border-[#17152d]/8 p-6 card-shadow space-y-3 h-fit"
                >
                  <h3 className="font-bold text-base">Yeni Müştəri Hesabı</h3>
                  <input
                    type="text"
                    required
                    value={custName}
                    onChange={(e) => setCustName(e.target.value)}
                    placeholder="Müştərinin Adı və Soyadı"
                    className="input-brand w-full px-3.5 py-2 text-sm"
                  />
                  <input
                    type="email"
                    required
                    value={custEmail}
                    onChange={(e) => setCustEmail(e.target.value)}
                    placeholder="E-poçt ünvanı"
                    className="input-brand w-full px-3.5 py-2 text-sm"
                  />
                  <input
                    type="tel"
                    value={custPhone}
                    onChange={(e) => setCustPhone(e.target.value)}
                    placeholder="Telefon (opsional)"
                    className="input-brand w-full px-3.5 py-2 text-sm tabular-nums"
                  />
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={custPassword}
                    onChange={(e) => setCustPassword(e.target.value)}
                    placeholder="Şifrə (min. 8 simvol)"
                    className="input-brand w-full px-3.5 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-[#119ec0] text-white text-sm font-semibold cursor-pointer"
                  >
                    Müştəri Hesabı Yarat
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* ==================== FEATURE FLAGS (SUPER ADMIN) ==================== */}
          {section === 'features' && (
            <AdminFeaturesSection onOpenSettingsTab={() => setSection('settings')} />
          )}

          {/* ==================== LOGO & FAVICON (SUPER ADMIN) ==================== */}
          {section === 'branding' && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await saveSettings(settingsDraft);
              }}
              data-testid="admin-branding-form"
              className="rounded-2xl bg-white border border-[#17152d]/8 p-6 card-shadow space-y-6 max-w-4xl"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-[#17152d]">Loqo &amp; Favicon İdarəetməsi</h2>
                  <p className="text-xs text-[#8a88a0] mt-0.5">
                    Navbar, Footer, Admin Panel, açıq fon loqolarını və brauzer favicon ikonunu yükləyin və ya URL ilə təyin edin.
                  </p>
                </div>
                <button
                  type="submit"
                  data-testid="save-branding-btn"
                  className="px-5 py-2.5 rounded-xl bg-[#119ec0] hover:bg-[#0e85a3] text-white text-xs font-semibold cursor-pointer shrink-0"
                >
                  Loqo &amp; Favicon-u Yadda Saxla
                </button>
              </div>

              <AdminLogosEditor
                draft={settingsDraft}
                media={media}
                onChange={setSettingsDraft}
                onNotifyError={(msg) => pushToast('Loqo yükləmə xətası', msg, 'dark')}
              />

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#17152d]/8">
                <button
                  type="button"
                  onClick={() => setSection('settings')}
                  className="text-xs font-semibold text-[#119ec0] hover:underline cursor-pointer"
                >
                  Digər ümumi parametrlərə keç →
                </button>
                <button
                  type="submit"
                  className="px-6 py-3 rounded-xl bg-[#119ec0] hover:bg-[#0e85a3] text-white text-sm font-semibold cursor-pointer"
                >
                  Dəyişiklikləri Yadda Saxla
                </button>
              </div>
            </form>
          )}

          {/* ==================== SEO OVERVIEW ==================== */}
          {section === 'seo' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="rounded-2xl bg-white border border-[#17152d]/8 p-5 card-shadow">
                  <div className="flex items-center gap-2 text-[#119ec0] font-bold text-xs mb-1">
                    <CheckCircle2 className="w-4 h-4" /> Aktivdir
                  </div>
                  <p className="font-bold text-sm">sitemap.xml & robots.txt</p>
                  <p className="text-xs text-[#8a88a0] mt-1">
                    Bütün AZ / EN / RU / TR marşrutları indekslənir.
                  </p>
                </div>
                <div className="rounded-2xl bg-white border border-[#17152d]/8 p-5 card-shadow">
                  <div className="flex items-center gap-2 text-[#119ec0] font-bold text-xs mb-1">
                    <CheckCircle2 className="w-4 h-4" /> JSON-LD Strukturu
                  </div>
                  <p className="font-bold text-sm">TouristTrip • Article • TravelAgency</p>
                  <p className="text-xs text-[#8a88a0] mt-1">
                    Hər tur və məqalə səhifəsində dinamik sxem çıxışı.
                  </p>
                </div>
                <div className="rounded-2xl bg-white border border-[#17152d]/8 p-5 card-shadow">
                  <div className="flex items-center gap-2 text-[#119ec0] font-bold text-xs mb-1">
                    <CheckCircle2 className="w-4 h-4" /> OpenGraph & Hreflang
                  </div>
                  <p className="font-bold text-sm">az-AZ (əsas) + en, ru, tr</p>
                  <p className="text-xs text-[#8a88a0] mt-1">Sosial şəbəkə kartları hazırdır.</p>
                </div>
              </div>

              <div className="rounded-2xl bg-white border border-[#17152d]/8 p-6 card-shadow space-y-3">
                <h2 className="text-base font-bold text-[#17152d]">Turlar üzrə SEO Statusu</h2>
                {tours
                  .filter((t) => !t.isDeleted)
                  .map((t) => (
                    <div
                      key={t.id}
                      className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-[#fcf8ff] border border-[#17152d]/8"
                    >
                      <div>
                        <p className="font-bold text-sm text-[#17152d]">
                          {t.seo?.title.az || t.title.az}
                        </p>
                        <p className="text-xs text-[#119ec0]">/turlar/{t.slug}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setEditingTour(t)}
                        className="px-3 py-1.5 rounded-lg border border-[#17152d]/12 text-xs font-semibold hover:border-[#119ec0] cursor-pointer"
                      >
                        SEO Redaktə et
                      </button>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* ==================== SETTINGS ==================== */}
          {section === 'settings' && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await saveSettings(settingsDraft);
              }}
              className="rounded-2xl bg-white border border-[#17152d]/8 p-6 card-shadow space-y-6 max-w-4xl"
            >
              <div>
                <h2 className="text-lg font-bold text-[#17152d]">Ümumi Sayt və WhatsApp Parametrləri</h2>
                <p className="text-xs text-[#8a88a0]">
                  WhatsApp nömrəsi, avtomatik sifariş mesajı şablonu və əlaqə məlumatları buradan idarə olunur.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Sayt adı</label>
                  <input
                    type="text"
                    value={settingsDraft.siteName}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, siteName: e.target.value })
                    }
                    className="input-brand w-full px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    WhatsApp Nömrəsi (beynəlxalq format)
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.whatsappNumber}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, whatsappNumber: e.target.value })
                    }
                    className="input-brand w-full px-3.5 py-2 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Ofis telefonu</label>
                  <input
                    type="text"
                    value={settingsDraft.phone}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, phone: e.target.value })}
                    className="input-brand w-full px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">E-poçt</label>
                  <input
                    type="email"
                    value={settingsDraft.email}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, email: e.target.value })}
                    className="input-brand w-full px-3.5 py-2 text-sm"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold mb-1">Bakı ofisi ünvanı</label>
                  <input
                    type="text"
                    value={settingsDraft.address}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, address: e.target.value })
                    }
                    className="input-brand w-full px-3.5 py-2 text-sm"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold mb-1">
                    WhatsApp Avtomatik Mesaj Şablonu (AZ)
                  </label>
                  <textarea
                    rows={5}
                    value={settingsDraft.whatsappTemplate}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, whatsappTemplate: e.target.value })
                    }
                    className="input-brand w-full px-3.5 py-2.5 text-xs font-mono"
                  />
                  <p className="text-[11px] text-[#8a88a0] mt-1">
                    Dəyişənlər: {'{itemTitle}'}, {'{itemUrl}'}, {'{price}'}, {'{travelDate}'},{' '}
                    {'{guests}'}, {'{customerName}'}, {'{customerPhone}'}, {'{note}'}
                  </p>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Google Analytics / GTM ID</label>
                  <input
                    type="text"
                    value={settingsDraft.analyticsId}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, analyticsId: e.target.value })
                    }
                    className="input-brand w-full px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Əsas Valyuta</label>
                  <input
                    type="text"
                    value={settingsDraft.currency}
                    disabled
                    className="input-brand w-full px-3.5 py-2 text-sm bg-[#fcf8ff] text-[#8a88a0]"
                  />
                </div>
              </div>

              {/* Configurable Brand Logos (Navbar, Footer, Admin, Light, Favicon) */}
              <AdminLogosEditor
                draft={settingsDraft}
                media={media}
                onChange={setSettingsDraft}
                onNotifyError={(msg) => pushToast('Loqo yükləmə xətası', msg, 'dark')}
              />

              {/* Configurable Social Media Networks */}
              <AdminSocialLinksEditor
                draft={settingsDraft}
                onChange={setSettingsDraft}
              />

              {/* Locked Brand Palette */}
              <div className="rounded-xl bg-[#fcf8ff] border border-[#17152d]/10 p-4 space-y-3">
                <p className="text-xs font-bold text-[#17152d]">
                  Kilidlənmiş Brend Rəng Palitrası
                </p>
                <div className="flex flex-wrap gap-3">
                  <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg border border-[#17152d]/10">
                    <span className="w-5 h-5 rounded-md bg-[#17152d]" />
                    <span className="text-xs font-mono font-semibold">#17152d</span>
                  </div>
                  <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg border border-[#17152d]/10">
                    <span className="w-5 h-5 rounded-md bg-[#119ec0]" />
                    <span className="text-xs font-mono font-semibold">#119ec0</span>
                  </div>
                  <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg border border-[#17152d]/10">
                    <span className="w-5 h-5 rounded-md bg-white border border-[#17152d]/20" />
                    <span className="text-xs font-mono font-semibold">#ffffff</span>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                data-testid="save-settings-btn"
                className="px-6 py-3 rounded-xl bg-[#119ec0] hover:bg-[#0e85a3] text-white text-sm font-semibold cursor-pointer"
              >
                Parametrləri Yadda Saxla
              </button>
            </form>
          )}
        </main>
      </div>

      {/* Tour & Post Modals */}
      {editingTour !== undefined && (
        <TourEditorModal
          tour={editingTour}
          categories={categories}
          media={media}
          onClose={() => setEditingTour(undefined)}
          onSave={saveTour}
        />
      )}

      {editingPost !== undefined && (
        <PostEditorModal
          post={editingPost}
          categories={categories}
          media={media}
          onClose={() => setEditingPost(undefined)}
          onSave={savePost}
        />
      )}
    </div>
  );
};
