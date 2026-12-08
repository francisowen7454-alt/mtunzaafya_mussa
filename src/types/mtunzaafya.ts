export type Language = 'sw' | 'en';

export type ProductCategory = 'Kisukari' | 'Pressure';

export type TestimonialMediaType = 'none' | 'image' | 'video' | 'audio';

export interface Testimonial {
  id: string;
  author: string;
  text: string;
  mediaType?: TestimonialMediaType;
  mediaUrl?: string;
}

export type CategoryTestimonials = Record<ProductCategory, Testimonial[]>;

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  duration: string;
  badge?: string;
  price: number;
  image: string;
  description: string;
  testimonials: Testimonial[];
}

export interface CartItem extends Product {
  qty: number;
}

export type OrderStatus = 'Inasubiri Uthibitisho' | 'Imeidhinishwa';

export interface Order {
  ticket: string;
  name: string;
  phone: string;
  country?: string;
  location: string;
  transport: string;
  items: string;
  total: number;
  status: OrderStatus;
  createdAt?: string;
  screenshot?: string;
  paymentScreenshotConfirmed?: boolean;
}

export interface PaymentConfig {
  type: 'Lipa Namba' | 'Namba ya Kawaida';
  company: string;
  number: string;
  accountName: string;
  whatsapp: string;
}

export interface AdminProfile {
  fullName: string;
  role: string;
  location: string;
  phone: string;
  email: string;
}

export interface CenterContent {
  centerName: string;
  sloganSw: string;
  sloganEn: string;
  welcomeTitleSw: string;
  welcomeTitleEn: string;
  welcomeSubtitleSw: string;
  welcomeSubtitleEn: string;
  kisukariTitleSw: string;
  kisukariTitleEn: string;
  kisukariDescSw: string;
  kisukariDescEn: string;
  pressureTitleSw: string;
  pressureTitleEn: string;
  pressureDescSw: string;
  pressureDescEn: string;
  heroTitleSw: string;
  heroTitleEn: string;
  heroDescSw: string;
  heroDescEn: string;
}

export interface HealthReading {
  id: string;
  patientName: string;
  phone: string;
  dateLabel: string;
  systolic: number;
  diastolic: number;
  glucose: number;
  notes?: string;
}

export type FilterCategory = 'all' | ProductCategory;
