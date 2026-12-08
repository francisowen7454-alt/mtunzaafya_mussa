import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  DEFAULT_ADMIN_PROFILE,
  DEFAULT_CATEGORY_TESTIMONIALS,
  DEFAULT_CENTER_CONTENT,
  DEFAULT_HEALTH_READINGS,
  DEFAULT_ORDERS,
  DEFAULT_PAYMENT,
  DEFAULT_PRODUCTS,
  resolveHealthyImageUrl,
} from '../data/defaults';
import { TRANSLATIONS } from '../data/i18n';
import {
  AdminProfile,
  CartItem,
  CategoryTestimonials,
  CenterContent,
  HealthReading,
  Language,
  Order,
  PaymentConfig,
  Product,
  ProductCategory,
  Testimonial,
} from '../types/mtunzaafya';
import { compressImageToBlob } from '../utils/compressImage';

interface StoreContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  t: (typeof TRANSLATIONS)['sw'];
  products: Product[];
  categoryTestimonials: CategoryTestimonials;
  orders: Order[];
  paymentConfig: PaymentConfig;
  adminProfile: AdminProfile;
  centerContent: CenterContent;
  healthReadings: HealthReading[];
  cart: CartItem[];
  lastTicket: string;
  isHydrated: boolean;
  getTestimonialsForCategory: (category: ProductCategory) => Testimonial[];
  upsertCategoryTestimonial: (
    category: ProductCategory,
    testimonial: Testimonial
  ) => Promise<void>;
  deleteCategoryTestimonial: (
    category: ProductCategory,
    testimonialId: string
  ) => Promise<void>;
  reorderCategoryTestimonials: (
    category: ProductCategory,
    orderedTestimonials: Testimonial[]
  ) => Promise<void>;
  addToCart: (productId: string) => void;
  updateCartQty: (productId: string, delta: number) => void;
  clearCart: () => void;
  placeOrder: (order: Order) => Promise<void>;
  approveOrder: (ticket: string) => Promise<Order | undefined>;
  upsertProduct: (product: Product) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;
  updatePaymentConfig: (config: PaymentConfig) => Promise<void>;
  updateAdminProfile: (profile: AdminProfile) => Promise<void>;
  updateCenterContent: (content: CenterContent) => Promise<void>;
  upsertHealthReading: (reading: HealthReading) => Promise<void>;
  deleteHealthReading: (readingId: string) => Promise<void>;
  uploadMediaFile: (file: File, prefix?: string) => Promise<string>;
  findOrderByTicket: (ticket: string) => Order | undefined;
  trackOrderOnline: (ticket: string) => Promise<Order | undefined>;
  refreshAdminData: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const STORAGE_KEYS = {
  language: 'mtunzaafya_language',
  products: 'mtunzaafya_products',
  categoryTestimonials: 'mtunzaafya_category_testimonials',
  myOrders: 'mtunzaafya_my_orders',
  payment: 'mtunzaafya_payment_config',
  adminProfile: 'mtunzaafya_admin_profile',
  centerContent: 'mtunzaafya_center_content',
  cart: 'mtunzaafya_cart',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      return JSON.parse(raw) as T;
    }
  } catch {
    // ignore storage errors
  }
  return fallback;
}

function writeStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

function sanitizePublicProfile(profile: AdminProfile): AdminProfile {
  return {
    fullName: profile.fullName,
    role: profile.role,
    location: profile.location,
    phone: profile.phone,
    email: profile.email,
  };
}

const CLEAN_PACKAGE_NAMES: Record<string, string> = {
  'kisukari-1': 'Kisukari',
  'kisukari-2': 'Kisukari',
  'kisukari-3': 'Kisukari',
  'pressure-1': 'Pressure',
  'pressure-2': 'Pressure',
  'pressure-3': 'Pressure',
};

function sanitizeProducts(list: Product[]): Product[] {
  return list.map((p) => ({
    ...p,
    name: CLEAN_PACKAGE_NAMES[p.id] || p.name,
    image: resolveHealthyImageUrl(p.image, p.category, p.id),
  }));
}

function sanitizeCart(list: CartItem[]): CartItem[] {
  return list.map((item) => ({
    ...item,
    name: CLEAN_PACKAGE_NAMES[item.id] || item.name,
    image: resolveHealthyImageUrl(item.image, item.category, item.id),
  }));
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = readStorage<string>(STORAGE_KEYS.language, 'sw');
    return saved === 'en' ? 'en' : 'sw';
  });
  const [products, setProducts] = useState<Product[]>(() =>
    sanitizeProducts(
      readStorage<Product[]>(STORAGE_KEYS.products, DEFAULT_PRODUCTS)
    )
  );
  const [categoryTestimonials, setCategoryTestimonials] =
    useState<CategoryTestimonials>(() =>
      readStorage<CategoryTestimonials>(
        STORAGE_KEYS.categoryTestimonials,
        DEFAULT_CATEGORY_TESTIMONIALS
      )
    );
  const [orders, setOrders] = useState<Order[]>(() =>
    readStorage<Order[]>(STORAGE_KEYS.myOrders, DEFAULT_ORDERS)
  );
  const [paymentConfig, setPaymentConfig] = useState<PaymentConfig>(() =>
    readStorage<PaymentConfig>(STORAGE_KEYS.payment, DEFAULT_PAYMENT)
  );
  const [adminProfile, setAdminProfile] = useState<AdminProfile>(() =>
    sanitizePublicProfile(
      readStorage<AdminProfile>(STORAGE_KEYS.adminProfile, DEFAULT_ADMIN_PROFILE)
    )
  );
  const [centerContent, setCenterContent] = useState<CenterContent>(() =>
    readStorage<CenterContent>(
      STORAGE_KEYS.centerContent,
      DEFAULT_CENTER_CONTENT
    )
  );
  const [healthReadings, setHealthReadings] = useState<HealthReading[]>(
    DEFAULT_HEALTH_READINGS
  );
  const [cart, setCart] = useState<CartItem[]>(() =>
    sanitizeCart(readStorage<CartItem[]>(STORAGE_KEYS.cart, []))
  );
  const [lastTicket, setLastTicket] = useState<string>('');
  const [isHydrated, setIsHydrated] = useState(false);

  const refreshAdminData = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/data', { cache: 'no-store' });
      if (!res.ok) return;
      const data = (await res.json()) as {
        orders?: Order[];
        healthReadings?: HealthReading[];
        adminProfile?: AdminProfile;
      };
      if (Array.isArray(data.orders)) setOrders(data.orders);
      if (Array.isArray(data.healthReadings)) {
        setHealthReadings(data.healthReadings);
      }
      if (data.adminProfile) {
        setAdminProfile(sanitizePublicProfile(data.adminProfile));
      }
    } catch {
      // Offline mode keeps existing cache
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/api/store', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        if (Array.isArray(data.products)) {
          const healedProducts = sanitizeProducts(data.products);
          setProducts(healedProducts);
          writeStorage(STORAGE_KEYS.products, healedProducts);
        }
        if (data.categoryTestimonials) {
          const normalized: CategoryTestimonials = {
            Kisukari: Array.isArray(data.categoryTestimonials.Kisukari)
              ? data.categoryTestimonials.Kisukari
              : DEFAULT_CATEGORY_TESTIMONIALS.Kisukari,
            Pressure: Array.isArray(data.categoryTestimonials.Pressure)
              ? data.categoryTestimonials.Pressure
              : DEFAULT_CATEGORY_TESTIMONIALS.Pressure,
          };
          setCategoryTestimonials(normalized);
          writeStorage(STORAGE_KEYS.categoryTestimonials, normalized);
        }
        if (data.paymentConfig) {
          setPaymentConfig(data.paymentConfig);
          writeStorage(STORAGE_KEYS.payment, data.paymentConfig);
        }
        if (data.adminProfile) {
          const safeProf = sanitizePublicProfile(data.adminProfile);
          setAdminProfile(safeProf);
          writeStorage(STORAGE_KEYS.adminProfile, safeProf);
        }
        if (data.centerContent) {
          const nextContent = {
            ...DEFAULT_CENTER_CONTENT,
            ...data.centerContent,
          };
          setCenterContent(nextContent);
          writeStorage(STORAGE_KEYS.centerContent, nextContent);
        }
      })
      .catch(() => {
        // Offline fallback uses localStorage cache
      })
      .finally(() => {
        if (active) setIsHydrated(true);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.language, language);
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language;
    }
  }, [language]);

  const toggleLanguage = useCallback(() => {
    setLanguage((prev) => (prev === 'sw' ? 'en' : 'sw'));
  }, []);

  useEffect(() => {
    const canonicalCart = sanitizeCart(cart);
    writeStorage(STORAGE_KEYS.cart, canonicalCart);
  }, [cart]);

  const uploadMediaFile = async (
    file: File,
    prefix = 'media'
  ): Promise<string> => {
    const MAX_BYTES = 60 * 1024 * 1024;
    if (file.size > MAX_BYTES) {
      throw new Error(
        language === 'en'
          ? 'File is larger than 60MB. Please pick a smaller file.'
          : 'Faili ni kubwa sana (zaidi ya 60MB). Tafadhali chagua faili dogo.'
      );
    }
    const blob = await compressImageToBlob(file);
    const mime = (blob.type || file.type || 'application/octet-stream')
      .split(';')[0]
      .trim();
    let res: Response;
    try {
      res = await fetch(
        `/api/upload-file?prefix=${encodeURIComponent(prefix)}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/octet-stream',
            'X-File-Mime': mime,
            'X-File-Name': encodeURIComponent(file.name || 'upload'),
          },
          body: blob,
        }
      );
    } catch {
      throw new Error(
        language === 'en'
          ? 'Cannot reach the server right now. Check your internet connection and try again.'
          : 'Imeshindwa kuwasiliana na seva. Hakikisha una mtandao (internet) na jaribu tena.'
      );
    }
    if (!res.ok) {
      let msg =
        language === 'en'
          ? 'Upload failed. Please verify the file format and try again.'
          : 'Imeshindwa kupakia faili. Hakikisha aina ya faili na jaribu tena.';
      if (res.status === 413) {
        msg =
          language === 'en'
            ? 'File exceeds 60MB upload limit.'
            : 'Faili limezidi ukubwa wa 60MB.';
      }
      throw new Error(msg);
    }
    const payload = (await res.json()) as { url?: string };
    if (!payload.url) {
      throw new Error(
        language === 'en'
          ? 'Server did not return file URL.'
          : 'Seva haikurudisha kiungo cha faili.'
      );
    }
    return payload.url;
  };

  const getTestimonialsForCategory = useCallback(
    (category: ProductCategory) => categoryTestimonials[category] || [],
    [categoryTestimonials]
  );

  const assertServerSave = useCallback(
    (res: Response) => {
      if (!res.ok) {
        throw new Error(
          language === 'en'
            ? 'Could not save changes to server. Please try again.'
            : 'Imeshindwa kuhifadhi mabadiliko kwenye seva. Jaribu tena.'
        );
      }
    },
    [language]
  );

  const putJson = useCallback(
    async (url: string, body: unknown) => {
      let res: Response;
      try {
        res = await fetch(url, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        });
      } catch {
        throw new Error(
          language === 'en'
            ? 'Cannot reach the server. Check your internet connection and try again.'
            : 'Imeshindwa kuwasiliana na seva. Hakikisha una mtandao na jaribu tena.'
        );
      }
      assertServerSave(res);
    },
    [assertServerSave, language]
  );

  const syncCategoryTestimonials = async (next: CategoryTestimonials) => {
    await putJson('/api/testimonials', { categoryTestimonials: next });
    writeStorage(STORAGE_KEYS.categoryTestimonials, next);
  };

  const upsertCategoryTestimonial = async (
    category: ProductCategory,
    testimonial: Testimonial
  ) => {
    const prev = categoryTestimonials;
    const current = prev[category] || [];
    const idx = current.findIndex((item) => item.id === testimonial.id);
    const updatedList =
      idx > -1
        ? current.map((item, i) => (i === idx ? testimonial : item))
        : [testimonial, ...current];
    const next: CategoryTestimonials = {
      ...prev,
      [category]: updatedList,
    };
    setCategoryTestimonials(next);
    try {
      await syncCategoryTestimonials(next);
    } catch (err) {
      setCategoryTestimonials(prev);
      throw err;
    }
  };

  const deleteCategoryTestimonial = async (
    category: ProductCategory,
    testimonialId: string
  ) => {
    const prev = categoryTestimonials;
    const current = prev[category] || [];
    const next: CategoryTestimonials = {
      ...prev,
      [category]: current.filter((item) => item.id !== testimonialId),
    };
    setCategoryTestimonials(next);
    try {
      await syncCategoryTestimonials(next);
    } catch (err) {
      setCategoryTestimonials(prev);
      throw err;
    }
  };

  const reorderCategoryTestimonials = async (
    category: ProductCategory,
    orderedTestimonials: Testimonial[]
  ) => {
    const prev = categoryTestimonials;
    const next: CategoryTestimonials = {
      ...prev,
      [category]: orderedTestimonials,
    };
    setCategoryTestimonials(next);
    try {
      await syncCategoryTestimonials(next);
    } catch (err) {
      setCategoryTestimonials(prev);
      throw err;
    }
  };

  const addToCart = (productId: string) => {
    const product = products.find((p) => p.id === productId);
    if (!product) return;
    const cleanName = CLEAN_PACKAGE_NAMES[product.id] || product.name;
    setCart((prev) => {
      const existing = prev.find((item) => item.id === productId);
      if (existing) {
        return prev.map((item) =>
          item.id === productId
            ? { ...item, name: cleanName, qty: item.qty + 1 }
            : item
        );
      }
      return [...prev, { ...product, name: cleanName, qty: 1 }];
    });
  };

  const updateCartQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === productId ? { ...item, qty: item.qty + delta } : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const clearCart = () => setCart([]);

  const placeOrder = async (order: Order) => {
    let savedOrder = order;
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ order }),
      });
      if (!res.ok) {
        throw new Error(
          language === 'en'
            ? 'Could not submit your care request. Please verify your payment screenshot and try again.'
            : 'Imeshindwa kutuma maombi yako. Hakikisha picha ya risiti na jaribu tena.'
        );
      }
      const data = (await res.json()) as { order?: Order };
      if (data.order) {
        savedOrder = data.order;
      }
    } catch (err) {
      // Only fall back to local cache when network itself is unreachable
      if (err instanceof Error && !(err instanceof TypeError)) {
        throw err;
      }
    }

    setOrders((prev) => [savedOrder, ...prev]);
    setLastTicket(savedOrder.ticket);
    setCart([]);

    const prevMy = readStorage<Order[]>(STORAGE_KEYS.myOrders, []);
    writeStorage(STORAGE_KEYS.myOrders, [savedOrder, ...prevMy].slice(0, 25));
  };

  const approveOrder = async (ticket: string): Promise<Order | undefined> => {
    const prevOrders = orders;
    let updated: Order | undefined;
    setOrders((prev) =>
      prev.map((o) => {
        if (o.ticket === ticket) {
          updated = { ...o, status: 'Imeidhinishwa' };
          return updated;
        }
        return o;
      })
    );
    try {
      const res = await fetch(
        `/api/orders/${encodeURIComponent(ticket)}/approve`,
        { method: 'PATCH' }
      );
      if (!res.ok) {
        throw new Error(
          language === 'en'
            ? 'Could not approve payment on server. Please try again.'
            : 'Imeshindwa kuthibitisha malipo kwenye seva. Jaribu tena.'
        );
      }
      const data = (await res.json()) as { order?: Order; orders?: Order[] };
      if (Array.isArray(data.orders)) setOrders(data.orders);
      if (data.order) updated = data.order;
      return updated;
    } catch (err) {
      setOrders(prevOrders);
      if (err instanceof TypeError) {
        throw new Error(
          language === 'en'
            ? 'No connection to server. Connect to the internet to approve payments.'
            : 'Hakuna mawasiliano na seva. Unganisha mtandao kuthibitisha malipo.'
        );
      }
      throw err;
    }
  };

  const syncProducts = async (nextProducts: Product[]) => {
    await putJson('/api/products', { products: nextProducts });
    writeStorage(STORAGE_KEYS.products, nextProducts);
  };

  const upsertProduct = async (product: Product) => {
    const prev = products;
    const idx = prev.findIndex((p) => p.id === product.id);
    const nextProducts =
      idx > -1
        ? prev.map((p, i) => (i === idx ? product : p))
        : [product, ...prev];
    setProducts(nextProducts);
    try {
      await syncProducts(nextProducts);
    } catch (err) {
      setProducts(prev);
      throw err;
    }
  };

  const deleteProduct = async (productId: string) => {
    const prev = products;
    const nextProducts = prev.filter((p) => p.id !== productId);
    setProducts(nextProducts);
    try {
      await syncProducts(nextProducts);
    } catch (err) {
      setProducts(prev);
      throw err;
    }
  };

  const updatePaymentConfig = async (config: PaymentConfig) => {
    await putJson('/api/payment', { paymentConfig: config });
    setPaymentConfig(config);
    writeStorage(STORAGE_KEYS.payment, config);
  };

  const updateAdminProfile = async (profile: AdminProfile) => {
    const safeProf = sanitizePublicProfile(profile);
    await putJson('/api/admin-profile', { adminProfile: safeProf });
    setAdminProfile(safeProf);
    writeStorage(STORAGE_KEYS.adminProfile, safeProf);
  };

  const updateCenterContent = async (content: CenterContent) => {
    await putJson('/api/center-content', { centerContent: content });
    setCenterContent(content);
    writeStorage(STORAGE_KEYS.centerContent, content);
  };

  const syncHealthReadings = async (next: HealthReading[]) => {
    await putJson('/api/health-readings', { healthReadings: next });
  };

  const upsertHealthReading = async (reading: HealthReading) => {
    const idx = healthReadings.findIndex((r) => r.id === reading.id);
    const next =
      idx > -1
        ? healthReadings.map((r, i) => (i === idx ? reading : r))
        : [...healthReadings, reading];
    setHealthReadings(next);
    await syncHealthReadings(next);
  };

  const deleteHealthReading = async (readingId: string) => {
    const next = healthReadings.filter((r) => r.id !== readingId);
    setHealthReadings(next);
    await syncHealthReadings(next);
  };

  const findOrderByTicket = useCallback(
    (ticket: string) => {
      const clean = ticket.trim().toUpperCase();
      if (!clean) return undefined;
      const inMem = orders.find((o) => o.ticket.toUpperCase() === clean);
      if (inMem) return inMem;
      const myCached = readStorage<Order[]>(STORAGE_KEYS.myOrders, []);
      return myCached.find((o) => o.ticket.toUpperCase() === clean);
    },
    [orders]
  );

  const trackOrderOnline = useCallback(
    async (ticket: string): Promise<Order | undefined> => {
      const clean = ticket.trim().toUpperCase();
      if (!clean) return undefined;
      try {
        const res = await fetch(
          `/api/orders/track/${encodeURIComponent(clean)}`
        );
        if (res.ok) {
          const data = (await res.json()) as { order?: Order };
          if (data.order) return data.order;
        }
        if (res.status === 404) {
          return undefined;
        }
      } catch {
        // Offline fallback
      }
      return findOrderByTicket(clean);
    },
    [findOrderByTicket]
  );

  return (
    <StoreContext.Provider
      value={{
        language,
        setLanguage,
        toggleLanguage,
        t: TRANSLATIONS[language] || TRANSLATIONS.sw,
        products,
        categoryTestimonials,
        orders,
        paymentConfig,
        adminProfile,
        centerContent,
        healthReadings,
        cart,
        lastTicket,
        isHydrated,
        getTestimonialsForCategory,
        upsertCategoryTestimonial,
        deleteCategoryTestimonial,
        reorderCategoryTestimonials,
        addToCart,
        updateCartQty,
        clearCart,
        placeOrder,
        approveOrder,
        upsertProduct,
        deleteProduct,
        updatePaymentConfig,
        updateAdminProfile,
        updateCenterContent,
        upsertHealthReading,
        deleteHealthReading,
        uploadMediaFile,
        findOrderByTicket,
        trackOrderOnline,
        refreshAdminData,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}
