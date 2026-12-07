import React, { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { useStore } from '../context/StoreContext';
import {
  BRAND_LOGO_URL,
  formatMoneyDigits,
  formatTZS,
  KISUKARI_FALLBACK_IMAGE,
  parseMoneyDigits,
  PRESSURE_FALLBACK_IMAGE,
} from '../data/defaults';
import { Order, Product, ProductCategory } from '../types/mtunzaafya';
import type { ClientSummary } from './admin/AdminClientsTab';
import { LanguageToggle } from './LanguageToggle';
import { PWAInstallButton } from './PWAInstallButton';
import { SafeImage } from './SafeImage';

const AdminTestimonialsTab = lazy(() =>
  import('./admin/AdminTestimonialsTab').then((m) => ({
    default: m.AdminTestimonialsTab,
  }))
);
const AdminClientsTab = lazy(() =>
  import('./admin/AdminClientsTab').then((m) => ({
    default: m.AdminClientsTab,
  }))
);
const AdminOrdersTab = lazy(() =>
  import('./admin/AdminOrdersTab').then((m) => ({
    default: m.AdminOrdersTab,
  }))
);
const AdminPaymentTab = lazy(() =>
  import('./admin/AdminPaymentTab').then((m) => ({
    default: m.AdminPaymentTab,
  }))
);
const AdminProfileTab = lazy(() =>
  import('./admin/AdminProfileTab').then((m) => ({
    default: m.AdminProfileTab,
  }))
);
const AdminAdLinkTab = lazy(() =>
  import('./admin/AdminAdLinkTab').then((m) => ({
    default: m.AdminAdLinkTab,
  }))
);

type AdminTab =
  | 'products'
  | 'testimonials'
  | 'clients'
  | 'orders'
  | 'payment'
  | 'profile'
  | 'adlink';

interface AdminDashboardProps {
  onExitAdmin: () => void;
}

function TabLoader() {
  return (
    <div className="py-12 flex items-center justify-center">
      <div className="w-7 h-7 rounded-full border-2 border-light-outline-variant border-t-light-primary animate-spin" />
    </div>
  );
}

export function AdminDashboard({ onExitAdmin }: AdminDashboardProps) {
  const {
    language,
    t,
    products,
    orders,
    adminProfile,
    centerContent,
    healthReadings,
    getTestimonialsForCategory,
    upsertProduct,
    deleteProduct,
    uploadMediaFile,
    refreshAdminData,
  } = useStore();

  const isEn = language === 'en';
  const [activeTab, setActiveTab] = useState<AdminTab>('products');
  const [focusedTestiCategory, setFocusedTestiCategory] =
    useState<ProductCategory | null>(null);

  // Product modal state
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [prodName, setProdName] = useState('');
  const [prodCategory, setProdCategory] = useState<ProductCategory>('Kisukari');
  const [prodPriceText, setProdPriceText] = useState('65,000');
  const [prodDuration, setProdDuration] = useState('Siku 30');
  const [prodBadge, setProdBadge] = useState('');
  const [prodDesc, setProdDesc] = useState('');
  const [prodImagePreview, setProdImagePreview] = useState(
    KISUKARI_FALLBACK_IMAGE
  );
  const [uploadedImg, setUploadedImg] = useState('');
  const [isUploadingProdImg, setIsUploadingProdImg] = useState(false);
  const [isSavingProd, setIsSavingProd] = useState(false);
  const [prodError, setProdError] = useState('');

  // Receipt preview modal
  const [previewReceiptOrder, setPreviewReceiptOrder] = useState<Order | null>(
    null
  );

  // Social media ad link copy state & dashboard error feedback
  const [copiedAdLink, setCopiedAdLink] = useState(false);
  const [actionError, setActionError] = useState('');
  const [deletingProductId, setDeletingProductId] = useState<string | null>(
    null
  );

  useEffect(() => {
    void refreshAdminData();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [refreshAdminData]);

  const adShareUrl = useMemo(() => {
    if (typeof window === 'undefined') return '/?kituo=1';
    return `${window.location.origin}/?kituo=1`;
  }, []);

  const {
    pendingOrdersCount,
    approvedOrdersCount,
    approvedRevenue,
    pendingRevenue,
    totalSalesAll,
  } = useMemo(() => {
    let pendingCount = 0;
    let approvedCount = 0;
    let approvedRev = 0;
    let pendingRev = 0;
    for (const o of orders) {
      if (o.status === 'Imeidhinishwa') {
        approvedCount += 1;
        approvedRev += o.total;
      } else {
        pendingCount += 1;
        pendingRev += o.total;
      }
    }
    return {
      pendingOrdersCount: pendingCount,
      approvedOrdersCount: approvedCount,
      approvedRevenue: approvedRev,
      pendingRevenue: pendingRev,
      totalSalesAll: approvedRev + pendingRev,
    };
  }, [orders]);

  const clientsList = useMemo<ClientSummary[]>(() => {
    const map = new Map<string, ClientSummary>();
    for (const o of orders) {
      const normalizedPhone = o.phone.replace(/\s+/g, '');
      const key = normalizedPhone || o.name.toLowerCase();
      const existing = map.get(key) || {
        key,
        name: o.name,
        phone: o.phone,
        location: o.location,
        totalOrders: 0,
        approvedOrders: 0,
        pendingOrders: 0,
        totalSpent: 0,
        approvedSpent: 0,
        pendingSpent: 0,
      };
      existing.totalOrders += 1;
      existing.totalSpent += o.total;
      if (o.status === 'Imeidhinishwa') {
        existing.approvedOrders += 1;
        existing.approvedSpent += o.total;
      } else {
        existing.pendingOrders += 1;
        existing.pendingSpent += o.total;
      }
      map.set(key, existing);
    }
    return Array.from(map.values());
  }, [orders]);

  const paidClientsCount = useMemo(
    () => clientsList.filter((c) => c.approvedOrders > 0).length,
    [clientsList]
  );

  const pendingClientsCount = useMemo(
    () => clientsList.filter((c) => c.pendingOrders > 0).length,
    [clientsList]
  );

  const openAddProductModal = () => {
    setEditingId(null);
    setProdName('');
    setProdCategory('Kisukari');
    setProdPriceText('65,000');
    setProdDuration(isEn ? '30 Days' : 'Siku 30');
    setProdBadge(isEn ? 'New' : 'Mpya');
    setProdDesc('');
    setUploadedImg('');
    setProdError('');
    setProdImagePreview(KISUKARI_FALLBACK_IMAGE);
    setProductModalOpen(true);
  };

  const openEditProductModal = (product: Product) => {
    setEditingId(product.id);
    setProdName(product.name);
    setProdCategory(product.category);
    setProdPriceText(formatMoneyDigits(product.price));
    setProdDuration(product.duration);
    setProdBadge(product.badge || '');
    setProdDesc(product.description);
    setUploadedImg('');
    setProdError('');
    setProdImagePreview(product.image);
    setProductModalOpen(true);
  };

  const handleProductImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setProdError('');
    setIsUploadingProdImg(true);
    try {
      const url = await uploadMediaFile(file, 'package');
      setUploadedImg(url);
      setProdImagePreview(url);
    } catch (err) {
      setProdError(
        err instanceof Error
          ? err.message
          : isEn
            ? 'Failed to upload image.'
            : 'Imeshindwa kupakia picha.'
      );
    } finally {
      setIsUploadingProdImg(false);
      e.target.value = '';
    }
  };

  const parsedProdPrice = parseMoneyDigits(prodPriceText);

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const fallback =
      prodCategory === 'Kisukari'
        ? KISUKARI_FALLBACK_IMAGE
        : PRESSURE_FALLBACK_IMAGE;

    setProdError('');
    setIsSavingProd(true);
    try {
      if (editingId) {
        const existing = products.find((p) => p.id === editingId);
        if (existing) {
          await upsertProduct({
            ...existing,
            name: prodName.trim(),
            category: prodCategory,
            price: parsedProdPrice,
            duration: prodDuration.trim(),
            badge: prodBadge.trim() || undefined,
            description: prodDesc.trim(),
            image: uploadedImg || existing.image,
          });
        }
      } else {
        await upsertProduct({
          id: 'pkg-' + Date.now(),
          name: prodName.trim(),
          category: prodCategory,
          price: parsedProdPrice,
          duration: prodDuration.trim(),
          badge: prodBadge.trim() || (isEn ? 'New' : 'Mpya'),
          description: prodDesc.trim(),
          image: uploadedImg || fallback,
          testimonials: [],
        });
      }

      setProductModalOpen(false);
      setUploadedImg('');
    } catch (err) {
      setProdError(
        err instanceof Error
          ? err.message
          : isEn
            ? 'Failed to save care program.'
            : 'Imeshindwa kuhifadhi huduma.'
      );
    } finally {
      setIsSavingProd(false);
    }
  };

  const handleCopyAdLink = async () => {
    try {
      await navigator.clipboard.writeText(adShareUrl);
    } catch {
      // clipboard blocked
    }
    setCopiedAdLink(true);
    window.setTimeout(() => setCopiedAdLink(false), 2500);
  };

  const getApprovalWhatsAppHref = (o: Order) => {
    const cleanPhone = o.phone.replace(/[^0-9]/g, '').replace(/^0/, '255');
    const msg = encodeURIComponent(
      isEn
        ? `Hello ${o.name}, payment of ${formatTZS(o.total)} for your care request #${o.ticket} (${o.items}) at ${centerContent.centerName} Online Health Center has been approved! Your package is being prepared via ${o.transport}.`
        : `Habari ${o.name}, malipo ya ${formatTZS(o.total)} kwa huduma yako #${o.ticket} (${o.items}) katika Kituo cha Afya Mtandaoni ${centerContent.centerName} yamethibitishwa (Approved)! Mzigo wako unaandaliwa kwa usafiri wa ${o.transport}.`
    );
    return `https://wa.me/${cleanPhone}?text=${msg}`;
  };

  const handleExportCsv = async () => {
    setActionError('');
    try {
      const { downloadHealthTrendsCsv } = await import(
        '../utils/exportHealthReport'
      );
      downloadHealthTrendsCsv({
        orders,
        products,
        healthReadings,
        centerContent,
        language,
      });
    } catch {
      setActionError(
        isEn
          ? 'Could not export CSV report. Please try again.'
          : 'Imeshindwa kupakua ripoti ya CSV. Jaribu tena.'
      );
    }
  };

  const handleExportPdf = async () => {
    setActionError('');
    try {
      const { downloadHealthTrendsPdf } = await import(
        '../utils/exportHealthReport'
      );
      await downloadHealthTrendsPdf({
        orders,
        products,
        healthReadings,
        centerContent,
        language,
      });
    } catch {
      setActionError(
        isEn
          ? 'Could not generate PDF report. Check your connection and try again.'
          : 'Imeshindwa kutengeneza ripoti ya PDF. Hakikisha mtandao na jaribu tena.'
      );
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    if (deletingProductId) return;
    setActionError('');
    setDeletingProductId(productId);
    try {
      await deleteProduct(productId);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : isEn
            ? 'Failed to delete care program.'
            : 'Imeshindwa kufuta huduma.'
      );
    } finally {
      setDeletingProductId(null);
    }
  };

  const navItems: {
    id: AdminTab;
    label: string;
    icon: string;
    badge?: number;
  }[] = [
    { id: 'products', label: t.adminNavProducts, icon: 'medical_services' },
    {
      id: 'testimonials',
      label: t.adminNavTestimonials,
      icon: 'perm_media',
    },
    {
      id: 'clients',
      label: t.adminNavClients,
      icon: 'groups',
      badge: paidClientsCount,
    },
    {
      id: 'orders',
      label: t.adminNavOrders,
      icon: 'receipt_long',
      badge: pendingOrdersCount > 0 ? pendingOrdersCount : undefined,
    },
    { id: 'payment', label: t.adminNavPayment, icon: 'payments' },
    { id: 'profile', label: t.adminNavProfile, icon: 'manage_accounts' },
    { id: 'adlink', label: t.adminNavAdLink, icon: 'share' },
  ];

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-surface text-light-on-surface">
      {/* Left Sidebar */}
      <aside className="w-full lg:w-72 shrink-0 bg-light-surface-container-lowest border-b lg:border-b-0 lg:border-r border-light-outline-variant lg:min-h-screen flex flex-col justify-between p-4 sm:p-5 gap-4">
        <div className="flex flex-col gap-4 lg:gap-5">
          <div className="flex items-center justify-between gap-3 pb-3 lg:pb-4 border-b border-light-outline-variant">
            <div className="flex items-center gap-3 min-w-0">
              <SafeImage
                src={BRAND_LOGO_URL}
                alt={centerContent.centerName}
                eager
                className="w-11 h-11 rounded-md object-contain bg-white p-0.5 border border-light-outline-variant shrink-0"
              />
              <div className="flex flex-col min-w-0">
                <span className="font-headline text-title-md text-light-primary truncate">
                  {centerContent.centerName}
                </span>
                <span className="font-label text-label-sm text-light-on-surface-variant truncate">
                  {adminProfile.fullName}
                </span>
              </div>
            </div>

            <div className="lg:hidden flex items-center gap-1.5">
              <button
                type="button"
                onClick={onExitAdmin}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-label text-label-sm hover:bg-light-surface-variant whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  local_hospital
                </span>
                <span>{t.backToStore}</span>
              </button>
            </div>
          </div>

          <nav
            className="flex lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0"
            aria-label={isEn ? 'Admin Navigation' : 'Menyu ya Admin'}
          >
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-md font-label text-label-sm text-left whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-state-change ${
                    active
                      ? 'bg-light-surface-variant text-light-primary'
                      : 'text-light-on-surface-variant hover:bg-light-surface-container-low'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span
                      className="material-symbols-outlined text-title-md"
                      aria-hidden="true"
                    >
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span className="px-2 py-0.5 rounded-full bg-light-primary text-light-on-primary font-mono text-label-sm tabular-nums">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:flex pt-4 border-t border-light-outline-variant flex-col gap-2.5">
          <PWAInstallButton />

          <button
            type="button"
            onClick={handleCopyAdLink}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-light-surface-variant text-light-primary font-label text-label-sm hover:bg-light-secondary-container hover:text-light-on-secondary-container cursor-pointer transition-colors"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              {copiedAdLink ? 'check' : 'content_copy'}
            </span>
            <span>
              {copiedAdLink
                ? isEn
                  ? 'Ad Link Copied!'
                  : 'Link Imenakiliwa!'
                : isEn
                  ? 'Copy Center Ad Link'
                  : 'Nakili Link ya Kituo'}
            </span>
          </button>

          <button
            type="button"
            onClick={onExitAdmin}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-label text-label-sm hover:bg-light-surface-variant cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              local_hospital
            </span>
            <span>{t.backToStore}</span>
          </button>
        </div>
      </aside>

      {/* Main Admin Workspace */}
      <main className="flex-1 p-4 sm:p-8 flex flex-col gap-6 sm:gap-7 min-w-0">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-headline text-headline-md sm:text-headline-lg text-light-on-surface">
              {t.adminHeaderTitle}
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {t.adminHeaderDesc}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <LanguageToggle />
            <div className="lg:hidden">
              <PWAInstallButton compact />
            </div>
            <button
              type="button"
              onClick={() => void handleExportCsv()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-sm hover:bg-light-surface-variant whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                download
              </span>
              <span>{isEn ? 'Export CSV' : 'Pakua CSV'}</span>
            </button>
            <button
              type="button"
              onClick={() => void handleExportPdf()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-sm hover:bg-light-surface-variant whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                picture_as_pdf
              </span>
              <span>{isEn ? 'Export PDF' : 'Pakua PDF'}</span>
            </button>
            <button
              type="button"
              onClick={openAddProductModal}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm sm:text-label-lg transition-colors duration-state-change hover:bg-light-primary-container whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                add
              </span>
              <span>{t.addPackageBtn}</span>
            </button>
          </div>
        </header>

        {actionError && (
          <div className="p-3 rounded-lg bg-light-error-container text-light-on-error-container flex items-center justify-between gap-3">
            <span className="font-label text-label-sm">{actionError}</span>
            <button
              type="button"
              onClick={() => setActionError('')}
              aria-label={t.closeBtn}
              className="font-label text-label-sm underline cursor-pointer shrink-0"
            >
              {t.closeBtn}
            </button>
          </div>
        )}

        {/* Metrics Row */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                {isEn ? 'Verified Payments' : 'Malipo Yaliyoidhinishwa'}
              </span>
              <span className="font-label text-label-sm text-light-secondary">
                {isEn ? 'Approved' : 'Imethibitishwa'}
              </span>
            </div>
            <p className="font-mono text-headline-md text-light-on-surface tabular-nums">
              {formatTZS(approvedRevenue)}
            </p>
          </article>

          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                {isEn ? 'Paying Clients' : 'Wateja Waliolipia'}
              </span>
              <span className="font-label text-label-sm text-light-primary">
                {isEn ? 'Confirmed' : 'Wamethibitishwa'}
              </span>
            </div>
            <p className="font-mono text-headline-md text-light-primary tabular-nums">
              {paidClientsCount}{' '}
              <span className="text-body-md text-light-on-surface-variant">
                / {clientsList.length} {isEn ? 'clients' : 'wateja'}
              </span>
            </p>
          </article>

          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                {isEn ? 'Awaiting Verification' : 'Wanaosubiri Malipo'}
              </span>
              <span className="font-label text-label-sm text-warning">
                {isEn ? 'Pending' : 'Inasubiri'}
              </span>
            </div>
            <p className="font-mono text-headline-md text-light-on-surface tabular-nums">
              {pendingOrdersCount}{' '}
              <span className="text-body-md text-light-on-surface-variant">
                ({formatTZS(pendingRevenue)})
              </span>
            </p>
          </article>

          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                {isEn ? 'Center Programs' : 'Huduma za Kituo'}
              </span>
              <span className="font-label text-label-sm text-light-secondary">
                {isEn ? 'Active' : 'Inapatikana'}
              </span>
            </div>
            <p className="font-mono text-headline-md text-light-on-surface tabular-nums">
              {products.length}
            </p>
          </article>
        </section>

        {/* TAB 1: Care Programs & Prices */}
        {activeTab === 'products' && (
          <section className="flex flex-col gap-4">
            <div className="w-full overflow-x-auto bg-light-surface-container-lowest border border-light-outline-variant rounded-lg">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                    <th scope="col" className="px-4 py-3">
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        {isEn
                          ? 'Photo & Program Name'
                          : 'Picha & Jina la Huduma'}
                      </span>
                    </th>
                    <th scope="col" className="px-4 py-3">
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        {isEn ? 'Unit' : 'Kitengo'}
                      </span>
                    </th>
                    <th scope="col" className="px-4 py-3">
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        {isEn ? 'Duration' : 'Muda'}
                      </span>
                    </th>
                    <th scope="col" className="px-4 py-3">
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        {isEn ? 'Fee / Price (Money)' : 'Gharama / Pesa (TZS)'}
                      </span>
                    </th>
                    <th scope="col" className="px-4 py-3">
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        {isEn ? 'Testimonials' : 'Shuhuda'}
                      </span>
                    </th>
                    <th scope="col" className="px-4 py-3 text-right">
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        {isEn ? 'Actions' : 'Hatua'}
                      </span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {products.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-4 py-8 text-center font-body text-body-md text-light-on-surface-variant"
                      >
                        {isEn
                          ? 'No care programs found. Click "Add Care Program" to create one.'
                          : 'Hakuna huduma zilizowekwa bado. Bofya "Ongeza Huduma / Package" kuongeza mpya.'}
                      </td>
                    </tr>
                  ) : (
                    products.map((p) => {
                      const catTestiCount = getTestimonialsForCategory(
                        p.category
                      ).length;
                      return (
                        <tr
                          key={p.id}
                          className="hover:bg-light-surface-container-low"
                        >
                          <td className="px-4 py-3.5">
                            <div className="flex items-center gap-3">
                              <SafeImage
                                src={p.image}
                                alt={p.name}
                                className="w-12 h-12 rounded object-cover border border-light-outline-variant shrink-0"
                              />
                              <span className="font-title text-title-md text-light-on-surface">
                                {p.name}
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-3.5">
                            <span className="font-label text-label-sm text-light-on-surface-variant whitespace-nowrap">
                              {p.category}
                            </span>
                          </td>
                          <td className="px-4 py-3.5">
                            <span className="font-body text-body-md text-light-on-surface-variant whitespace-nowrap">
                              {p.duration}
                            </span>
                          </td>
                          <td className="px-4 py-3.5">
                            <span className="font-mono text-mono-md text-light-primary tabular-nums whitespace-nowrap">
                              {formatTZS(p.price)}
                            </span>
                          </td>
                          <td className="px-4 py-3.5">
                            <button
                              type="button"
                              onClick={() => {
                                setFocusedTestiCategory(p.category);
                                setActiveTab('testimonials');
                              }}
                              className="font-label text-label-sm text-light-primary underline whitespace-nowrap cursor-pointer"
                            >
                              {catTestiCount}{' '}
                              {isEn
                                ? `(${p.category} • Manage)`
                                : `(${p.category} • Hariri)`}
                            </button>
                          </td>
                          <td className="px-4 py-3.5 text-right">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => openEditProductModal(p)}
                                className="px-3 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-primary font-label text-label-sm hover:bg-light-surface-variant cursor-pointer"
                              >
                                {isEn
                                  ? 'Edit Photo, Money & Info'
                                  : 'Hariri Picha, Pesa & Maelezo'}
                              </button>
                              <button
                                type="button"
                                disabled={deletingProductId === p.id}
                                onClick={() => void handleDeleteProduct(p.id)}
                                className="px-3 py-1 rounded-full bg-light-error-container text-light-on-error-container font-label text-label-sm hover:opacity-90 cursor-pointer disabled:opacity-50"
                              >
                                {deletingProductId === p.id
                                  ? '...'
                                  : t.deleteBtn}
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Lazy-Loaded Secondary Admin Tabs */}
        {activeTab !== 'products' && (
          <Suspense fallback={<TabLoader />}>
            {activeTab === 'testimonials' && (
              <AdminTestimonialsTab
                focusedTestiCategory={focusedTestiCategory}
                onFocusCategory={setFocusedTestiCategory}
              />
            )}

            {activeTab === 'clients' && (
              <AdminClientsTab
                clientsList={clientsList}
                paidClientsCount={paidClientsCount}
                pendingClientsCount={pendingClientsCount}
                approvedOrdersCount={approvedOrdersCount}
                pendingOrdersCount={pendingOrdersCount}
                approvedRevenue={approvedRevenue}
                pendingRevenue={pendingRevenue}
                totalSalesAll={totalSalesAll}
                onExportCsv={() => void handleExportCsv()}
                onExportPdf={() => void handleExportPdf()}
                onPreviewReceipt={setPreviewReceiptOrder}
                getWhatsAppHref={getApprovalWhatsAppHref}
              />
            )}

            {activeTab === 'orders' && (
              <AdminOrdersTab
                approvedOrdersCount={approvedOrdersCount}
                pendingOrdersCount={pendingOrdersCount}
                onPreviewReceipt={setPreviewReceiptOrder}
                getWhatsAppHref={getApprovalWhatsAppHref}
              />
            )}

            {activeTab === 'payment' && <AdminPaymentTab />}

            {activeTab === 'profile' && <AdminProfileTab />}

            {activeTab === 'adlink' && (
              <AdminAdLinkTab
                adShareUrl={adShareUrl}
                copiedAdLink={copiedAdLink}
                onCopyAdLink={() => void handleCopyAdLink()}
              />
            )}
          </Suspense>
        )}
      </main>

      {/* Add / Edit Care Program Modal */}
      {productModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-light-on-surface/40 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={
            editingId
              ? isEn
                ? 'Edit Care Program & Fee'
                : 'Hariri Huduma, Pesa na Picha'
              : isEn
                ? 'Add New Care Program'
                : 'Ongeza Huduma / Package Mpya'
          }
        >
          <div
            className="absolute inset-0"
            onClick={() => setProductModalOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-lg bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 flex flex-col gap-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-light-outline-variant">
              <h2 className="font-headline text-title-lg text-light-on-surface">
                {editingId
                  ? isEn
                    ? 'Edit Care Program & Fee'
                    : 'Hariri Huduma, Gharama & Picha'
                  : isEn
                    ? 'Add New Care Program'
                    : 'Ongeza Huduma / Package Mpya'}
              </h2>
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                aria-label={t.closeBtn}
                className="w-8 h-8 rounded-full bg-light-surface-container-low flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-high cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <form
              onSubmit={handleProductSubmit}
              className="flex flex-col gap-4"
            >
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-lg text-light-on-surface">
                  {isEn ? 'Care Program Name' : 'Jina la Huduma / Package'}
                </span>
                <input
                  type="text"
                  required
                  value={prodName}
                  onChange={(e) => setProdName(e.target.value)}
                  placeholder="Mfano: Package ya Msingi — Kisukari"
                  className="w-full px-3.5 py-2.5 rounded border border-light-outline bg-light-surface-container-lowest font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-lg text-light-on-surface">
                    {isEn ? 'Health Unit' : 'Kitengo cha Afya'}
                  </span>
                  <select
                    value={prodCategory}
                    onChange={(e) =>
                      setProdCategory(e.target.value as ProductCategory)
                    }
                    className="w-full px-3.5 py-2.5 rounded border border-light-outline bg-light-surface-container-lowest font-body text-body-md"
                  >
                    <option value="Kisukari">Kisukari</option>
                    <option value="Pressure">Pressure</option>
                  </select>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-lg text-light-on-surface">
                    {isEn ? 'Fee Amount (Money)' : 'Kiasi cha Fedha / Bei (Hela)'}
                  </span>
                  <div className="flex items-center rounded border border-light-outline bg-light-surface-container-lowest focus-within:border-light-primary focus-within:ring-1 focus-within:ring-light-primary overflow-hidden">
                    <span className="px-3 py-2.5 bg-light-surface-container-low border-r border-light-outline-variant font-label text-label-sm text-light-primary select-none">
                      TZS
                    </span>
                    <input
                      type="text"
                      inputMode="numeric"
                      required
                      value={prodPriceText}
                      onChange={(e) =>
                        setProdPriceText(formatMoneyDigits(e.target.value))
                      }
                      placeholder="65,000"
                      className="w-full px-3 py-2.5 bg-transparent font-mono text-mono-md text-light-on-surface tabular-nums focus:outline-none"
                    />
                    <span className="px-3 py-2.5 bg-light-surface-container-low border-l border-light-outline-variant font-mono text-label-sm text-light-on-surface-variant select-none">
                      /=
                    </span>
                  </div>
                  <span className="font-mono text-label-sm text-light-primary tabular-nums">
                    {isEn ? 'Money:' : 'Hela:'} {formatTZS(parsedProdPrice)}
                  </span>
                </label>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-lg text-light-on-surface">
                    {isEn ? 'Care Duration' : 'Muda wa Matumizi'}
                  </span>
                  <input
                    type="text"
                    required
                    value={prodDuration}
                    onChange={(e) => setProdDuration(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded border border-light-outline bg-light-surface-container-lowest font-body text-body-md"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-lg text-light-on-surface">
                    {isEn ? 'Label (Optional)' : 'Lebo (Hiari)'}
                  </span>
                  <input
                    type="text"
                    value={prodBadge}
                    onChange={(e) => setProdBadge(e.target.value)}
                    placeholder={isEn ? 'e.g. Popular' : 'Mfano: Inayopendwa'}
                    className="w-full px-3.5 py-2.5 rounded border border-light-outline bg-light-surface-container-lowest font-body text-body-md"
                  />
                </label>
              </div>

              <div className="flex items-center gap-4 p-3 rounded-lg bg-light-surface-container-low border border-light-outline-variant">
                <SafeImage
                  src={prodImagePreview}
                  alt={isEn ? 'Program preview' : 'Picha ya huduma'}
                  className="w-20 h-20 rounded-md object-cover border border-light-outline-variant shrink-0"
                />
                <label className="flex flex-col gap-1.5 flex-1">
                  <span className="font-label text-label-lg text-light-on-surface">
                    {isEn
                      ? 'Upload New Program Photo'
                      : 'Pakia Picha Mpya ya Huduma'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleProductImageUpload}
                    className="w-full text-body-md text-light-on-surface-variant file:mr-3 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:bg-light-surface-variant file:text-light-primary file:font-label file:text-label-sm file:cursor-pointer"
                  />
                  {isUploadingProdImg && (
                    <span className="font-label text-label-sm text-light-primary">
                      {t.uploadingFile}
                    </span>
                  )}
                </label>
              </div>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-lg text-light-on-surface">
                  {isEn ? 'Program Description' : 'Maelezo ya Huduma'}
                </span>
                <textarea
                  rows={2}
                  required
                  value={prodDesc}
                  onChange={(e) => setProdDesc(e.target.value)}
                  placeholder={
                    isEn
                      ? 'Enter a short description of the care program...'
                      : 'Andika maelezo mafupi ya huduma...'
                  }
                  className="w-full px-3.5 py-2.5 rounded border border-light-outline bg-light-surface-container-lowest font-body text-body-md"
                />
              </label>

              {prodError && (
                <p className="p-2.5 rounded bg-light-error-container text-light-on-error-container font-label text-label-sm">
                  {prodError}
                </p>
              )}

              <button
                type="submit"
                disabled={isUploadingProdImg || isSavingProd}
                className="w-full py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container cursor-pointer disabled:opacity-60"
              >
                {isSavingProd
                  ? isEn
                    ? 'Saving...'
                    : 'Inahifadhi...'
                  : isEn
                    ? 'Save Care Program'
                    : 'Hifadhi Huduma'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Payment Screenshot Preview Modal */}
      {previewReceiptOrder && previewReceiptOrder.screenshot && (
        <div
          className="fixed inset-0 z-50 bg-light-on-surface/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Screenshot — ${previewReceiptOrder.ticket}`}
        >
          <div
            className="absolute inset-0"
            onClick={() => setPreviewReceiptOrder(null)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between pb-2 border-b border-light-outline-variant">
              <div>
                <h3 className="font-headline text-title-md text-light-on-surface">
                  {isEn ? 'Payment Screenshot' : 'Screenshot ya Malipo'} —{' '}
                  {previewReceiptOrder.ticket}
                </h3>
                <p className="font-body text-label-sm text-light-on-surface-variant">
                  {previewReceiptOrder.name} •{' '}
                  {formatTZS(previewReceiptOrder.total)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewReceiptOrder(null)}
                aria-label={t.closeBtn}
                className="w-8 h-8 rounded-full bg-light-surface-container-low flex items-center justify-center cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <img
              src={previewReceiptOrder.screenshot}
              alt={`${previewReceiptOrder.ticket}`}
              className="w-full max-h-96 object-contain rounded border border-light-outline-variant bg-light-surface-container-low"
            />
          </div>
        </div>
      )}
    </div>
  );
}
