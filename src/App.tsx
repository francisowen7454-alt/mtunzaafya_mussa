/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { lazy, Suspense, useCallback, useMemo, useState } from 'react';
import { OfflineIndicator } from './components/OfflineIndicator';
import { WelcomePage } from './components/WelcomePage';
import { StoreProvider, useStore } from './context/StoreContext';
import { Product, ProductCategory } from './types/mtunzaafya';

const loadAdminDashboard = () => import('./components/AdminDashboard');

const AdminDashboard = lazy(() =>
  loadAdminDashboard().then((m) => ({
    default: m.AdminDashboard,
  }))
);
const CartCheckoutDrawer = lazy(() =>
  import('./components/CartCheckoutDrawer').then((m) => ({
    default: m.CartCheckoutDrawer,
  }))
);
const CatalogSection = lazy(() =>
  import('./components/CatalogSection').then((m) => ({
    default: m.CatalogSection,
  }))
);
const Footer = lazy(() =>
  import('./components/Footer').then((m) => ({
    default: m.Footer,
  }))
);
const Header = lazy(() =>
  import('./components/Header').then((m) => ({
    default: m.Header,
  }))
);
const HeroSection = lazy(() =>
  import('./components/HeroSection').then((m) => ({
    default: m.HeroSection,
  }))
);
const TestimonialsModal = lazy(() =>
  import('./components/StorefrontModals').then((m) => ({
    default: m.TestimonialsModal,
  }))
);
const TrackerModal = lazy(() =>
  import('./components/StorefrontModals').then((m) => ({
    default: m.TrackerModal,
  }))
);

function detectPublicStoreLock(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  const path = window.location.pathname.toLowerCase();
  return (
    params.has('kituo') ||
    params.has('soko') ||
    params.get('mode') === 'center' ||
    params.get('mode') === 'store' ||
    path === '/kituo' ||
    path === '/soko' ||
    path === '/duka'
  );
}

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

function ViewFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-light-surface text-light-primary">
      <div className="w-8 h-8 rounded-full border-2 border-light-outline-variant border-t-light-primary animate-spin" />
    </div>
  );
}

function MtunzaAfyaShell() {
  const { addToCart } = useStore();
  const isPublicStoreOnly = useMemo(() => detectPublicStoreLock(), []);

  const [view, setView] = useState<'welcome' | 'storefront' | 'admin'>(() => {
    if (isPublicStoreOnly) return 'welcome';
    try {
      const saved = sessionStorage.getItem('mtunzaafya_active_view');
      if (saved === 'storefront' || saved === 'admin') return saved;
    } catch {
      // Ignore storage access errors
    }
    return 'welcome';
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [cartOpen, setCartOpen] = useState(false);
  const [trackerOpen, setTrackerOpen] = useState(false);
  const [trackerInitialTicket, setTrackerInitialTicket] = useState<
    string | undefined
  >(undefined);
  const [activeTestimonialsProduct, setActiveTestimonialsProduct] =
    useState<Product | null>(null);

  const prefetchAdmin = useCallback(() => {
    void loadAdminDashboard();
  }, []);

  const handleTriggerAdmin = () => {
    if (isPublicStoreOnly) return;
    prefetchAdmin();
    setView('admin');
    try {
      sessionStorage.setItem('mtunzaafya_active_view', 'admin');
    } catch {
      // Ignore storage access errors
    }
  };

  const handleEnterCenter = (focusCategory?: ProductCategory) => {
    setView('storefront');
    try {
      sessionStorage.setItem('mtunzaafya_active_view', 'storefront');
    } catch {
      // Ignore storage access errors
    }
    if (focusCategory) {
      window.setTimeout(() => {
        const el = document.getElementById(
          `cat-${focusCategory.toLowerCase()}`
        );
        el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 220);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleBuyNow = (productId: string) => {
    addToCart(productId);
    setCartOpen(true);
  };

  const handleOpenTrackerWithTicket = (ticket: string) => {
    setTrackerInitialTicket(ticket);
    setTrackerOpen(true);
  };

  if (!isPublicStoreOnly && view === 'admin') {
    return (
      <Suspense fallback={<ViewFallback />}>
        <AdminDashboard
          onExitAdmin={() => {
            setView('storefront');
            try {
              sessionStorage.setItem('mtunzaafya_active_view', 'storefront');
            } catch {
              // Ignore storage access errors
            }
          }}
        />
        <OfflineIndicator />
      </Suspense>
    );
  }

  return (
    <>
      <AnimatePresence mode="wait">
        {view === 'welcome' ? (
          <motion.div
            key="welcome-view"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: EASE_OUT }}
          >
            <WelcomePage
              onEnterStore={handleEnterCenter}
              onOpenTracker={() => {
                setTrackerInitialTicket(undefined);
                setTrackerOpen(true);
              }}
              onTriggerAdmin={handleTriggerAdmin}
              isPublicStoreOnly={isPublicStoreOnly}
            />
          </motion.div>
        ) : (
          <motion.div
            key="center-view"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: EASE_OUT }}
            className="min-h-screen flex flex-col bg-light-surface text-light-on-surface"
          >
            <Suspense fallback={<ViewFallback />}>
              <Header
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                onOpenCart={() => setCartOpen(true)}
                onOpenTracker={() => {
                  setTrackerInitialTicket(undefined);
                  setTrackerOpen(true);
                }}
                onTriggerAdmin={handleTriggerAdmin}
                isPublicStoreOnly={isPublicStoreOnly}
              />

              <main className="flex-1 flex flex-col">
                <HeroSection />
                <CatalogSection
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  onBuyNow={handleBuyNow}
                  onOpenTestimonials={(product) =>
                    setActiveTestimonialsProduct(product)
                  }
                />
              </main>

              <Footer />
            </Suspense>

            {cartOpen && (
              <Suspense fallback={null}>
                <CartCheckoutDrawer
                  open={cartOpen}
                  onClose={() => setCartOpen(false)}
                  onOpenTrackerWithTicket={handleOpenTrackerWithTicket}
                />
              </Suspense>
            )}

            {activeTestimonialsProduct && (
              <Suspense fallback={null}>
                <TestimonialsModal
                  product={activeTestimonialsProduct}
                  onClose={() => setActiveTestimonialsProduct(null)}
                />
              </Suspense>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {trackerOpen && (
        <Suspense fallback={null}>
          <TrackerModal
            open={trackerOpen}
            initialTicket={trackerInitialTicket}
            onClose={() => setTrackerOpen(false)}
          />
        </Suspense>
      )}

      <OfflineIndicator />
    </>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <StoreProvider>
        <MtunzaAfyaShell />
      </StoreProvider>
    </MotionConfig>
  );
}
