import type {
  AdminProfile,
  CategoryTestimonials,
  CenterContent,
  HealthReading,
  Order,
  PaymentConfig,
  Product,
} from '../types/mtunzaafya';

export const BRAND_LOGO_URL =
  '/assets/aistudio/WhatsApp_Image_2026-12-04_at_2.10.33_PM_c17b2c6e.jpeg';

export const HERO_IMAGE_URL =
  '/src/assets/images/patient_care_backdrop_1796428663393.jpg';

export const KISUKARI_FALLBACK_IMAGE =
  '/src/assets/images/kisukari_basic_1796621605490.jpg';

export const PRESSURE_FALLBACK_IMAGE =
  '/src/assets/images/pressure_basic_1796621606852.jpg';

export function resolveHealthyImageUrl(
  url: string | undefined,
  category: 'Kisukari' | 'Pressure',
  productId?: string
): string {
  const byId: Record<string, string> = {
    'kisukari-1': '/src/assets/images/kisukari_basic_1796621605490.jpg',
    'kisukari-2': '/src/assets/images/kisukari_complete_1796621606581.jpg',
    'kisukari-3': '/src/assets/images/kisukari_special_1796621606932.jpg',
    'pressure-1': '/src/assets/images/pressure_bundle_3_1796640001.jpeg',
    'pressure-2': '/src/assets/images/pressure_bundle_5_1796640002.jpeg',
    'pressure-3': '/src/assets/images/pressure_bundle_7_1796640003.jpeg',
  };
  const fallback =
    (productId && byId[productId]) ||
    (category === 'Kisukari'
      ? KISUKARI_FALLBACK_IMAGE
      : PRESSURE_FALLBACK_IMAGE);

  if (!url || url.includes('lh3.googleusercontent.com/aida/')) {
    return fallback;
  }
  return url;
}

export const DEFAULT_CENTER_CONTENT: CenterContent = {
  centerName: 'MTUNZAAFYA',
  sloganSw: 'Kituo cha Afya Mtandaoni • Afya Bora, Maisha Bora',
  sloganEn: 'Online Health Center • Better Health, Better Life',
  welcomeTitleSw: 'Karibu Kwenye Kituo cha Afya Mtandaoni — MtunzaAfya',
  welcomeTitleEn: 'Welcome to MtunzaAfya Online Health Center',
  welcomeSubtitleSw:
    'Kituo chetu cha afya mtandaoni kinakupa uangalizi wa kitaalamu, ushauri wa lishe, na programu asilia za kudhibiti Kisukari na Shinikizo la Damu (Pressure) popote ulipo.',
  welcomeSubtitleEn:
    'Our online health center provides guided wellness care, nutrition counseling, and natural programs to help manage Diabetes (Kisukari) and Blood Pressure safely from home.',
  kisukariTitleSw: 'Kitengo cha Kisukari (Diabetes Care)',
  kisukariTitleEn: 'Diabetes Care Unit (Kisukari)',
  kisukariDescSw:
    'Programu mahususi za kusawazisha kiwango cha sukari mwilini, kupunguza ganzi na uchovu, na kurejesha nguvu za mwili kwa njia salama ya asili.',
  kisukariDescEn:
    'Targeted botanical care programs designed to balance blood sugar levels, ease fatigue, and support healthy daily energy naturally.',
  pressureTitleSw: 'Kitengo cha Presha (Blood Pressure Care)',
  pressureTitleEn: 'Blood Pressure Unit (Presha)',
  pressureDescSw:
    'Uangalizi wa shinikizo la damu kupitia virutubisho asilia vya kutuliza mishipa ya damu, kuboresha mzunguko wa damu na kulinda afya ya moyo.',
  pressureDescEn:
    'Gentle natural formulations and care routines supporting calm blood vessels, healthy circulation, and cardiovascular balance.',
  heroTitleSw: 'Chagua Programu ya Tiba na Uangalizi wa Afya Yako',
  heroTitleEn: 'Choose Your Online Health Care Program',
  heroDescSw:
    'Pata huduma ya tiba asilia iliyoandaliwa na wataalamu wetu wa kituo cha afya mtandaoni kwa ajili ya kudhibiti sukari na shinikizo la damu. Chagua huduma inayokufaa na uanze matibabu leo.',
  heroDescEn:
    'Receive professionally prepared natural wellness programs from our online health center to support healthy blood sugar and blood pressure. Select your care plan and begin today.',
};

export const DEFAULT_CATEGORY_TESTIMONIALS: CategoryTestimonials = {
  Kisukari: [],
  Pressure: [],
};

export const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 'kisukari-1',
    name: 'Kisukari — Bidhaa 3',
    category: 'Kisukari',
    duration: 'Siku 15',
    badge: 'Dozi ya Siku 15',
    price: 680000,
    image: KISUKARI_FALLBACK_IMAGE,
    description:
      'Inaboresha kinga ya mwili, inasaidia mzunguko wa damu na kuondoa ganzi, inasaidia kongosho kuzalisha kiwango cha insulini kinachohitajika na mwili, na inasaidia kuvunjwavunjwa kwa sukari iliyozidi kwenye damu.',
    testimonials: [],
  },
  {
    id: 'kisukari-2',
    name: 'Kisukari — Bidhaa 5',
    category: 'Kisukari',
    duration: 'Siku 30',
    badge: 'Dozi ya Siku 30',
    price: 880000,
    image: '/src/assets/images/kisukari_complete_1796621606581.jpg',
    description:
      'Inaboresha kinga ya mwili, inasaidia mzunguko wa damu na kuondoa ganzi, inasaidia kongosho kuzalisha kiwango cha insulini kinachohitajika na mwili, na inasaidia kuvunjwavunjwa kwa sukari iliyozidi kwenye damu.',
    testimonials: [],
  },
  {
    id: 'kisukari-3',
    name: 'Kisukari — Bidhaa 6',
    category: 'Kisukari',
    duration: 'Siku 60',
    badge: 'Dozi ya Siku 60',
    price: 1440000,
    image: '/src/assets/images/kisukari_special_1796621606932.jpg',
    description:
      'Inaboresha kinga ya mwili, inasaidia mzunguko wa damu na kuondoa ganzi, inasaidia kongosho kuzalisha kiwango cha insulini kinachohitajika na mwili, na inasaidia kuvunjwavunjwa kwa sukari iliyozidi kwenye damu.',
    testimonials: [],
  },
  {
    id: 'pressure-1',
    name: 'Pressure — Bidhaa 3',
    category: 'Pressure',
    duration: 'Siku 15',
    badge: 'Dozi ya Siku 15',
    price: 320000,
    image: '/src/assets/images/pressure_bundle_3_1796640001.jpeg',
    description:
      'Inasaidia kuboresha kinga ya mwili, kuboresha mzunguko wa damu, kusaidia ufanyaji kazi wa figo na kuchuja sumu mwilini, na kuweka kiwango cha pressure sawa.',
    testimonials: [],
  },
  {
    id: 'pressure-2',
    name: 'Pressure — Bidhaa 5',
    category: 'Pressure',
    duration: 'Siku 30',
    badge: 'Dozi ya Siku 30',
    price: 970000,
    image: '/src/assets/images/pressure_bundle_5_1796640002.jpeg',
    description:
      'Inasaidia kuboresha kinga ya mwili, kuboresha mzunguko wa damu, kusaidia ufanyaji kazi wa figo na kuchuja sumu mwilini, na kuweka kiwango cha pressure sawa.',
    testimonials: [],
  },
  {
    id: 'pressure-3',
    name: 'Pressure — Bidhaa 6',
    category: 'Pressure',
    duration: 'Siku 60',
    badge: 'Dozi ya Siku 60',
    price: 1100000,
    image: '/src/assets/images/pressure_bundle_7_1796640003.jpeg',
    description:
      'Inasaidia kuboresha kinga ya mwili, kuboresha mzunguko wa damu, kusaidia ufanyaji kazi wa figo na kuchuja sumu mwilini, na kuweka kiwango cha pressure sawa.',
    testimonials: [],
  },
];

export const DEFAULT_ORDERS: Order[] = [];

export const DEFAULT_PAYMENT: PaymentConfig = {
  type: 'Lipa Namba',
  company: 'M-Pesa (Vodacom)',
  number: '5489210',
  accountName: 'MTUNZAAFYA HEALTH CENTER',
  whatsapp: '255718939765',
};

export const DEFAULT_ADMIN_PROFILE: AdminProfile = {
  fullName: 'Msimamizi wa MtunzaAfya',
  role: 'Mkurugenzi & Mtaalamu wa Lishe Asilia',
  location: 'Dar Es Salaam, Tanzania',
  phone: '+255 718 939 765',
  email: 'tzmussa66@gmail.com',
};

const DEFAULT_PRODUCT_EN: Record<
  string,
  { name: string; duration: string; badge?: string; description: string }
> = {
  'kisukari-1': {
    name: 'Diabetes — 3 Products',
    duration: '15 Days',
    badge: '15-Day Plan',
    description:
      'Supports immune health, healthy blood circulation, relief from numbness, pancreatic insulin support, and clearing excess sugar from the blood.',
  },
  'kisukari-2': {
    name: 'Diabetes — 5 Products',
    duration: '30 Days',
    badge: '30-Day Plan',
    description:
      'Supports immune health, healthy blood circulation, relief from numbness, pancreatic insulin support, and clearing excess sugar from the blood.',
  },
  'kisukari-3': {
    name: 'Diabetes — 6 Products',
    duration: '60 Days',
    badge: '60-Day Plan',
    description:
      'Supports immune health, healthy blood circulation, relief from numbness, pancreatic insulin support, and clearing excess sugar from the blood.',
  },
  'pressure-1': {
    name: 'Blood Pressure — 3 Products',
    duration: '15 Days',
    badge: '15-Day Plan',
    description:
      'Supports immune health, healthy circulation, kidney function and toxin filtration, and balanced blood pressure.',
  },
  'pressure-2': {
    name: 'Blood Pressure — 5 Products',
    duration: '30 Days',
    badge: '30-Day Plan',
    description:
      'Supports immune health, healthy circulation, kidney function and toxin filtration, and balanced blood pressure.',
  },
  'pressure-3': {
    name: 'Blood Pressure — 6 Products',
    duration: '60 Days',
    badge: '60-Day Plan',
    description:
      'Supports immune health, healthy circulation, kidney function and toxin filtration, and balanced blood pressure.',
  },
};

export function getLocalizedProductFields(
  product: Product,
  language: 'sw' | 'en'
): { name: string; duration: string; badge?: string; description: string } {
  if (language !== 'en') {
    return {
      name: product.name,
      duration: product.duration,
      badge: product.badge,
      description: product.description,
    };
  }
  const defaultsMatch = DEFAULT_PRODUCTS.find((d) => d.id === product.id);
  const enCopy = DEFAULT_PRODUCT_EN[product.id];
  if (!defaultsMatch || !enCopy) {
    return {
      name: product.name,
      duration: product.duration,
      badge: product.badge,
      description: product.description,
    };
  }

  const knownSwahiliName =
    /kisukari|pressure|presha|package|bidhaa|diabetes/i.test(product.name) ||
    /programu|mwanzo|kamili|maalum/i.test(product.name);
  const knownSwahiliFields =
    /siku|mwanzo|kamili|maalum|bidhaa|mwili|damu|presha|kisukari/i.test(
      `${product.duration} ${product.badge || ''} ${product.description}`
    );

  if (knownSwahiliName && knownSwahiliFields) {
    return enCopy;
  }

  return {
    name: product.name === defaultsMatch.name ? enCopy.name : product.name,
    duration:
      product.duration === defaultsMatch.duration
        ? enCopy.duration
        : product.duration,
    badge:
      product.badge === defaultsMatch.badge ? enCopy.badge : product.badge,
    description:
      product.description === defaultsMatch.description
        ? enCopy.description
        : product.description,
  };
}

export const DEFAULT_HEALTH_READINGS: HealthReading[] = [];

export const COUNTRIES = [
  { value: 'Tanzania', label: 'Tanzania' },
  { value: 'Kenya', label: 'Kenya' },
  { value: 'Uganda', label: 'Uganda' },
  { value: 'Rwanda', label: 'Rwanda' },
  { value: 'Burundi', label: 'Burundi' },
  { value: 'DRC', label: 'DRC Congo' },
  { value: 'South Africa', label: 'South Africa' },
  { value: 'United Kingdom', label: 'United Kingdom (UK)' },
  { value: 'United States', label: 'United States (USA)' },
  { value: 'UAE', label: 'UAE / Dubai' },
  { value: 'Nchi Nyingine', label: 'Nchi Nyingine (Worldwide)' },
];

export const TZ_REGIONS = [
  { value: 'Dar es Salaam', label: 'Dar es Salaam' },
  { value: 'Arusha', label: 'Arusha' },
  { value: 'Dodoma', label: 'Dodoma' },
  { value: 'Mwanza', label: 'Mwanza' },
  { value: 'Mbeya', label: 'Mbeya' },
  { value: 'Morogoro', label: 'Morogoro' },
  { value: 'Tanga', label: 'Tanga' },
  { value: 'Kilimanjaro', label: 'Kilimanjaro' },
  { value: 'Kagera', label: 'Kagera' },
  { value: 'Mara', label: 'Mara' },
  { value: 'Shinyanga', label: 'Shinyanga' },
  { value: 'Tabora', label: 'Tabora' },
  { value: 'Kigoma', label: 'Kigoma' },
  { value: 'Rukwa', label: 'Rukwa' },
  { value: 'Katavi', label: 'Katavi' },
  { value: 'Ruvuma', label: 'Ruvuma' },
  { value: 'Iringa', label: 'Iringa' },
  { value: 'Njombe', label: 'Njombe' },
  { value: 'Songwe', label: 'Songwe' },
  { value: 'Lindi', label: 'Lindi' },
  { value: 'Mtwara', label: 'Mtwara' },
  { value: 'Pwani', label: 'Pwani' },
  { value: 'Singida', label: 'Singida' },
  { value: 'Manyara', label: 'Manyara' },
  { value: 'Geita', label: 'Geita' },
  { value: 'Simiyu', label: 'Simiyu' },
  { value: 'Mjini Magharibi', label: 'Zanzibar — Mjini Magharibi' },
  { value: 'Kaskazini Unguja', label: 'Zanzibar — Kaskazini Unguja' },
  { value: 'Kusini Unguja', label: 'Zanzibar — Kusini Unguja' },
  { value: 'Kaskazini Pemba', label: 'Pemba — Kaskazini' },
  { value: 'Kusini Pemba', label: 'Pemba — Kusini' },
];

export const TZ_REGIONS_DISTRICTS: Record<string, string[]> = {
  Arusha: ['Arusha Jiji', 'Arusha Vijijini', 'Karatu', 'Longido', 'Meru', 'Monduli', 'Ngorongoro'],
  'Dar es Salaam': ['Ilala', 'Kinondoni', 'Temeke', 'Ubungo', 'Kigamboni'],
  Dodoma: ['Dodoma Jiji', 'Bahi', 'Chamwino', 'Chemba', 'Kondoa', 'Kondoa Mji', 'Kongwa', 'Mpwapwa'],
  Geita: ['Bukombe', 'Chato', 'Geita', 'Geita Mji', 'Mbogwe', "Nyang'hwale"],
  Iringa: ['Iringa Manispaa', 'Iringa Vijijini', 'Kilolo', 'Mafinga Mji', 'Mufindi'],
  Kagera: ['Biharamulo', 'Bukoba Manispaa', 'Bukoba Vijijini', 'Karagwe', 'Kyerwa', 'Missenyi', 'Muleba', 'Ngara'],
  Katavi: ['Mlele', 'Mpanda Mji', 'Mpimbwe', 'Nsimbo', 'Tanganyika'],
  Kigoma: ['Buhigwe', 'Kakonko', 'Kasulu', 'Kasulu Mji', 'Kibondo', 'Kigoma-Ujiji Manispaa', 'Kigoma Vijijini', 'Uvinza'],
  Kilimanjaro: ['Hai', 'Moshi Manispaa', 'Moshi Vijijini', 'Mwanga', 'Rombo', 'Same', 'Siha'],
  Lindi: ['Kilwa', 'Lindi Manispaa', 'Mtama', 'Liwale', 'Nachingwea', 'Ruangwa'],
  Manyara: ['Babati Mji', 'Babati Vijijini', 'Hanang', 'Kiteto', 'Mbulu', 'Mbulu Mji', 'Simanjiro'],
  Mara: ['Bunda', 'Bunda Mji', 'Butiama', 'Musoma Manispaa', 'Musoma Vijijini', 'Rorya', 'Serengeti', 'Tarime', 'Tarime Mji'],
  Mbeya: ['Busokelo', 'Chunya', 'Kyela', 'Mbarali', 'Mbeya Jiji', 'Mbeya Vijijini', 'Rungwe'],
  Morogoro: ['Gairo', 'Ifakara Mji', 'Kilosa', 'Malinyi', 'Mlimba', 'Morogoro Manispaa', 'Morogoro Vijijini', 'Mvomero', 'Ulanga'],
  Mtwara: ['Masasi', 'Masasi Mji', 'Mtwara-Mikindani Manispaa', 'Mtwara Vijijini', 'Nanyamba Mji', 'Nanyumbu', 'Newala', 'Newala Mji', 'Tandahimba'],
  Mwanza: ['Buchosa', 'Ilemela', 'Kwimba', 'Magu', 'Misungwi', 'Nyamagana', 'Sengerema', 'Ukerewe'],
  Njombe: ['Ludewa', 'Makambako Mji', 'Makete', 'Njombe Mji', 'Njombe Vijijini', "Wanging'ombe"],
  Pwani: ['Bagamoyo', 'Chalinze', 'Kibaha Mji', 'Kibaha Vijijini', 'Kibiti', 'Kisarawe', 'Mafia', 'Mkuranga', 'Rufiji'],
  Rukwa: ['Kalambo', 'Nkasi', 'Sumbawanga Manispaa', 'Sumbawanga Vijijini'],
  Ruvuma: ['Madaba', 'Mbinga', 'Mbinga Mji', 'Namtumbo', 'Nyasa', 'Songea Manispaa', 'Songea Vijijini', 'Tunduru'],
  Shinyanga: ['Kahama Manispaa', 'Kishapu', 'Msalala', 'Shinyanga Manispaa', 'Shinyanga Vijijini', 'Ushetu'],
  Simiyu: ['Bariadi', 'Bariadi Mji', 'Busega', 'Itilima', 'Maswa', 'Meatu'],
  Singida: ['Ikungi', 'Iramba', 'Itigi', 'Manyoni', 'Mkalama', 'Singida Manispaa', 'Singida Vijijini'],
  Songwe: ['Ileje', 'Mbozi', 'Momba', 'Songwe', 'Tunduma Mji'],
  Tabora: ['Igunga', 'Kaliua', 'Nzega', 'Nzega Mji', 'Sikonge', 'Tabora Manispaa', 'Urambo', 'Uyui'],
  Tanga: ['Bumbuli', 'Handeni', 'Handeni Mji', 'Kilindi', 'Korogwe', 'Korogwe Mji', 'Lushoto', 'Mkinga', 'Muheza', 'Pangani', 'Tanga Jiji'],
  'Mjini Magharibi': ['Magharibi A', 'Magharibi B', 'Mjini'],
  'Kaskazini Unguja': ['Kaskazini A', 'Kaskazini B'],
  'Kusini Unguja': ['Kati', 'Kusini'],
  'Kaskazini Pemba': ['Micheweni', 'Wete'],
  'Kusini Pemba': ['Chake Chake', 'Mkoani'],
};

export const TZ_TRANSPORT_GROUPS = [
  {
    label: 'Delivery ya Haraka (Ndani ya Mkoa)',
    options: [
      { value: 'Bodaboda / Bajaji Delivery', label: 'Bodaboda / Bajaji Delivery' },
      { value: 'Gari la Ofisi (Dar es Salaam)', label: 'Gari la Ofisi (Dar es Salaam)' },
    ],
  },
  {
    label: 'Mabasi ya Kati, Kaskazini & Pwani',
    options: [
      { value: 'Basi — Shabiby Line', label: 'Shabiby Line' },
      { value: 'Basi — Dar Express', label: 'Dar Express' },
      { value: 'Basi — Kilimanjaro Express', label: 'Kilimanjaro Express' },
      { value: 'Basi — Tahmeed Coach', label: 'Tahmeed Coach' },
      { value: 'Basi — Abood Bus', label: 'Abood Bus' },
      { value: 'Basi — Esther Luxury Coach', label: 'Esther Luxury Coach' },
      { value: 'Basi — BM Coach', label: 'BM Coach' },
      { value: 'Basi — Kimbinyiko International', label: 'Kimbinyiko International' },
      { value: 'Basi — ABC Upper Class', label: 'ABC Upper Class' },
      { value: 'Basi — Tilisho Safari', label: 'Tilisho Safari' },
      { value: 'Basi — Kidia One', label: 'Kidia One' },
      { value: 'Basi — Machame Safari', label: 'Machame Safari' },
      { value: 'Basi — Marangu Coach', label: 'Marangu Coach' },
      { value: 'Basi — Lim Safari', label: 'Lim Safari' },
      { value: 'Basi — Arusha Express', label: 'Arusha Express' },
      { value: 'Basi — Capricon', label: 'Capricon' },
      { value: 'Basi — Ngorika', label: 'Ngorika' },
      { value: 'Basi — Buffalo Coach', label: 'Buffalo Coach' },
      { value: 'Basi — Ratco Express', label: 'Ratco Express' },
      { value: 'Basi — Tashriff', label: 'Tashriff' },
      { value: 'Basi — Simba Mtoto', label: 'Simba Mtoto' },
      { value: 'Basi — Chakito', label: 'Chakito' },
      { value: 'Basi — Al Saedy', label: 'Al Saedy' },
      { value: 'Basi — Mtei Express', label: 'Mtei Express' },
      { value: 'Basi — Baraka Classic', label: 'Baraka Classic' },
    ],
  },
  {
    label: 'Mabasi ya Nyanda za Juu Kusini & Kusini',
    options: [
      { value: 'Basi — New Force', label: 'New Force' },
      { value: 'Basi — Sauli Luxury', label: 'Sauli Luxury' },
      { value: 'Basi — Super Feo', label: 'Super Feo' },
      { value: 'Basi — Selous Express', label: 'Selous Express' },
      { value: 'Basi — Maning Nice', label: 'Maning Nice' },
      { value: 'Basi — Golden Deer', label: 'Golden Deer' },
      { value: 'Basi — Majinjah Express', label: 'Majinjah Express' },
      { value: 'Basi — Happy Nation', label: 'Happy Nation' },
      { value: 'Basi — Hood Bus', label: 'Hood Bus' },
      { value: 'Basi — Ndenjela', label: 'Ndenjela' },
      { value: 'Basi — Kyela Express', label: 'Kyela Express' },
      { value: 'Basi — Rungwe Express', label: 'Rungwe Express' },
      { value: 'Basi — Luwinzo', label: 'Luwinzo' },
      { value: 'Basi — Upendo', label: 'Upendo' },
      { value: 'Basi — Mash Poa', label: 'Mash Poa' },
    ],
  },
  {
    label: 'Mabasi ya Kanda ya Ziwa & Magharibi',
    options: [
      { value: "Basi — Ally's Star", label: "Ally's Star" },
      { value: 'Basi — Zuberi Express', label: 'Zuberi Express' },
      { value: 'Basi — Katarama Express', label: 'Katarama Express' },
      { value: 'Basi — Saratoga Express', label: 'Saratoga Express' },
      { value: 'Basi — Classic Coach', label: 'Classic Coach' },
      { value: 'Basi — Princess Muro', label: 'Princess Muro' },
      { value: 'Basi — Frester', label: 'Frester' },
      { value: 'Basi — Osaka', label: 'Osaka' },
      { value: 'Basi — Mohamed Trans', label: 'Mohamed Trans' },
      { value: 'Basi — Adventure Connection', label: 'Adventure Connection' },
      { value: 'Basi — Kandahar', label: 'Kandahar' },
      { value: 'Basi — Bunda Express', label: 'Bunda Express' },
      { value: 'Basi — J4 Express', label: 'J4 Express' },
      { value: 'Basi — Zakaria', label: 'Zakaria' },
      { value: 'Basi — Mkombozi', label: 'Mkombozi' },
    ],
  },
  {
    label: 'Kampuni za Usafirishaji (Courier)',
    options: [
      { value: 'EMS Tanzania Posta', label: 'EMS Tanzania Posta' },
      { value: 'G4S Courier Tanzania', label: 'G4S Courier Tanzania' },
      { value: 'DHL Tanzania', label: 'DHL Tanzania' },
      { value: 'Wells Fargo Courier', label: 'Wells Fargo Courier' },
      { value: 'FedEx Tanzania', label: 'FedEx Tanzania' },
    ],
  },
];

export const INTL_TRANSPORTS = [
  'DHL Express Worldwide',
  'FedEx International Priority',
  'Aramex Global',
  'UPS Worldwide',
  'EMS International Posta',
];

export function formatTZS(amount: number): string {
  const num = Number.isFinite(Number(amount)) ? Number(amount) : 0;
  return `TZS ${num.toLocaleString('en-US')}/=`;
}

export function formatMoneyDigits(digits: string | number): string {
  const numeric = String(digits).replace(/[^0-9]/g, '');
  if (!numeric) return '';
  return Number(numeric).toLocaleString('en-US');
}

export function parseMoneyDigits(formatted: string): number {
  const numeric = formatted.replace(/[^0-9]/g, '');
  return numeric ? Number(numeric) : 0;
}
