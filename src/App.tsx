import React, { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { TarlandProvider, useTarland } from './context/TarlandContext';
import { BrandLogo } from './components/ui/BrandLogo';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import {
  FloatingWhatsAppButton,
  WhatsAppOrderModal,
} from './components/modals/WhatsAppOrderModal';
import { CartDrawer } from './components/modals/CartDrawer';
import { CustomerAuthModal } from './components/modals/CustomerAuthModal';
import {
  CookieNotice,
  ErrorBoundary,
  SeoUpdater,
  ToastStack,
} from './components/ui/DesignSystem';
import { TravelLoadingScreen } from './components/ui/TravelLoadingScreen';
import { HomePage, type HeroSearchFilters } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ServicesPage } from './pages/ServicesPage';
import { ToursCatalogPage } from './pages/ToursCatalogPage';
import { TourDetailPage } from './pages/TourDetailPage';
import { BlogPage } from './pages/BlogPage';
import { CategoryArchivePage } from './pages/CategoryArchivePage';
import { ContactPage } from './pages/ContactPage';
import { FavoritesPage } from './pages/FavoritesPage';
import { PaymentResultPage } from './pages/PaymentResultPage';
import { AdminPanelPage } from './pages/admin/AdminPanelPage';
import { InstallWizardPage } from './pages/InstallWizardPage';

const NotFoundView: React.FC = () => {
  const { navigate, t } = useTarland();
  return (
    <section className="min-h-[65vh] bg-[#fcf8ff] flex items-center justify-center px-4 py-20">
      <SeoUpdater
        title={`${t.common.notFoundTitle} (404)`}
        description={t.common.notFoundDesc}
      />
      <div className="max-w-lg text-center space-y-5">
        <div className="flex justify-center">
          <BrandLogo slot="light" surface="light" size="lg" />
        </div>
        <p className="text-6xl font-extrabold text-[#17152d] tabular-nums">404</p>
        <h1 className="text-2xl font-bold text-[#17152d]">{t.common.notFoundTitle}</h1>
        <p className="text-sm text-[#8a88a0]">{t.common.notFoundDesc}</p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="px-5 py-3 rounded-xl bg-[#119ec0] hover:bg-[#0e85a3] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            {t.common.goHome}
          </button>
          <button
            type="button"
            onClick={() => navigate('/turlar')}
            className="px-5 py-3 rounded-xl bg-white border border-[#17152d]/15 text-[#17152d] text-sm font-semibold cursor-pointer"
          >
            {t.common.viewAllTours}
          </button>
        </div>
      </div>
    </section>
  );
};

const AppShell: React.FC = () => {
  const { routePath, navigate } = useTarland();
  const [heroSearch, setHeroSearch] = useState<HeroSearchFilters | null>(null);

  const isAdminRoute =
    routePath === '/admin' ||
    routePath.startsWith('/admin/') ||
    routePath === '/login' ||
    routePath === '/giris';
  const isInstallRoute = routePath === '/install' || routePath.startsWith('/install/');
  const isStandaloneShell = isAdminRoute || isInstallRoute;

  const isDisabledRegisterRoute =
    routePath === '/register' ||
    routePath === '/kayit' ||
    routePath === '/kayit-ol' ||
    routePath === '/uye-ol' ||
    routePath === '/signup' ||
    routePath === '/qeydiyyat';

  const handleApplyHeroSearch = (filters: HeroSearchFilters) => {
    setHeroSearch(filters);
    navigate('/turlar');
  };

  const renderPage = () => {
    if (isDisabledRegisterRoute) {
      return <NotFoundView />;
    }
    if (isInstallRoute) {
      return <InstallWizardPage />;
    }
    if (isAdminRoute) {
      return <AdminPanelPage />;
    }
    if (routePath === '/' || routePath === '') {
      return <HomePage onApplySearch={handleApplyHeroSearch} />;
    }
    if (routePath === '/haqqimizda') {
      return <AboutPage />;
    }
    if (routePath === '/xidmetler') {
      return <ServicesPage />;
    }
    if (routePath.startsWith('/xidmetler/')) {
      const slug = decodeURIComponent(routePath.slice('/xidmetler/'.length));
      return <ServicesPage slug={slug} />;
    }
    if (routePath === '/turlar') {
      return (
        <ToursCatalogPage
          initialTab="tours"
          initialSearch={heroSearch}
          onClearInitialSearch={() => setHeroSearch(null)}
        />
      );
    }
    if (routePath === '/turlar/paketler') {
      return (
        <ToursCatalogPage
          initialTab="packages"
          initialSearch={heroSearch}
          onClearInitialSearch={() => setHeroSearch(null)}
        />
      );
    }
    if (routePath.startsWith('/turlar/')) {
      const slug = decodeURIComponent(routePath.slice('/turlar/'.length));
      return <TourDetailPage slug={slug} />;
    }
    if (routePath === '/bloq') {
      return <BlogPage />;
    }
    if (routePath.startsWith('/bloq/')) {
      const slug = decodeURIComponent(routePath.slice('/bloq/'.length));
      return <BlogPage slug={slug} />;
    }
    if (routePath.startsWith('/kateqoriya/')) {
      const slug = decodeURIComponent(routePath.slice('/kateqoriya/'.length));
      return <CategoryArchivePage slug={slug} />;
    }
    if (routePath === '/elaqe') {
      return <ContactPage />;
    }
    if (routePath === '/favoriler' || routePath === '/favorilerim') {
      return <FavoritesPage />;
    }
    if (routePath === '/odeme/ugurlu') {
      return <PaymentResultPage outcome="success" />;
    }
    if (routePath === '/odeme/legv-edildi') {
      return <PaymentResultPage outcome="cancelled" />;
    }
    if (routePath === '/odeme/xeta') {
      return <PaymentResultPage outcome="error" />;
    }
    return <NotFoundView />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#17152d]">
      {!isInstallRoute && <TravelLoadingScreen />}
      {!isStandaloneShell && <Header />}
      <main className="flex-1">{renderPage()}</main>
      {!isStandaloneShell && <Footer />}
      {!isStandaloneShell && <FloatingWhatsAppButton />}
      <WhatsAppOrderModal />
      <CartDrawer />
      <CustomerAuthModal />
      <ToastStack />
      {!isStandaloneShell && <CookieNotice />}
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <TarlandProvider>
        <AppShell />
      </TarlandProvider>
    </ErrorBoundary>
  );
}
