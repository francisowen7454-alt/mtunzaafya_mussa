import { Language } from '../types/mtunzaafya';

export const TRANSLATIONS: Record<
  Language,
  {
    brandSlogan: string;
    welcomeKicker: string;
    welcomeTitle: string;
    welcomeSubtitle: string;
    welcomeKisukariTitle: string;
    welcomeKisukariDesc: string;
    welcomePressureTitle: string;
    welcomePressureDesc: string;
    welcomeEnterStore: string;
    welcomeTrackOrder: string;
    vitalPressureTitle: string;
    vitalPressureStatus: string;
    vitalSugarTitle: string;
    vitalSugarStatus: string;
    vitalConsultationTag: string;
    welcomeStep1Title: string;
    welcomeStep1Desc: string;
    welcomeStep2Title: string;
    welcomeStep2Desc: string;
    welcomeStep3Title: string;
    welcomeStep3Desc: string;
    searchPlaceholder: string;
    trackTicketBtn: string;
    trackTicketShort: string;
    cartBtn: string;
    heroKicker: string;
    heroTitle: string;
    heroDesc: string;
    heroBrowseBtn: string;
    heroWhatsappBtn: string;
    categoryKisukari: string;
    categoryPressure: string;
    inStock: string;
    customerTestimonial: string;
    readAll: string;
    buyNow: string;
    addToCart: string;
    addedToCart: string;
    noProductsFound: string;
    showAllPackages: string;
    welcomeBackLink: string;
    cartTitle: string;
    step1Label: string;
    step2Label: string;
    step3Label: string;
    step4Label: string;
    emptyCart: string;
    totalPayment: string;
    step1Heading: string;
    cartWarningEmpty: string;
    fullNameLabel: string;
    fullNamePlaceholder: string;
    phoneWhatsappLabel: string;
    countryLabel: string;
    regionLabel: string;
    districtLabel: string;
    transportTzLabel: string;
    cityIntlLabel: string;
    cityIntlPlaceholder: string;
    transportIntlLabel: string;
    generateTicketBtn: string;
    yourTicketNumber: string;
    verifyInfoTitle: string;
    customerLabel: string;
    locationLabel: string;
    transportLabel: string;
    packagesLabel: string;
    totalLabel: string;
    editInfoBtn: string;
    confirmPayBtn: string;
    paymentInstructionsTitle: string;
    networkCompanyLabel: string;
    accountNameLabel: string;
    uploadScreenshotLabel: string;
    backBtn: string;
    submitOrderBtn: string;
    orderPendingTitle: string;
    orderPendingNotice: string;
    sendWhatsappAdminBtn: string;
    trackTicketStatusBtn: string;
    testimonialsModalSubtitle: string;
    noTestimonialsYet: string;
    trackerModalTitle: string;
    trackerPlaceholder: string;
    checkBtn: string;
    trackerHint: string;
    ticketNotFound: string;
    orderApprovedBadge: string;
    orderPendingBadge: string;
    adminNavProducts: string;
    adminNavTestimonials: string;
    adminNavClients: string;
    adminNavOrders: string;
    adminNavPayment: string;
    adminNavProfile: string;
    adminNavAdLink: string;
    backToStore: string;
    adminHeaderTitle: string;
    adminHeaderDesc: string;
    addPackageBtn: string;
    manageTestimonialsTitle: string;
    manageTestimonialsDesc: string;
    kisukariSectionLabel: string;
    pressureSectionLabel: string;
    kisukariTestiNote: string;
    pressureTestiNote: string;
    authorPlaceholder: string;
    testimonialTextPlaceholder: string;
    uploadMediaHint: string;
    photoBtn: string;
    videoBtn: string;
    audioBtn: string;
    uploadingFile: string;
    removeMedia: string;
    saveTestimonialBtn: string;
    updateTestimonialBtn: string;
    cancelBtn: string;
    editBtn: string;
    deleteBtn: string;
    closeBtn: string;
    offlineNotice: string;
  }
> = {
  sw: {
    brandSlogan: 'Kituo cha Afya Mtandaoni • Afya Bora, Maisha Bora',
    welcomeKicker: 'Kituo cha Afya Mtandaoni • Tiba & Lishe Asilia',
    welcomeTitle: 'Karibu Kwenye Kituo cha Afya Mtandaoni — MtunzaAfya',
    welcomeSubtitle:
      'Kituo chetu cha afya mtandaoni kinakupa uangalizi wa kitaalamu, ushauri wa lishe, na programu asilia za kudhibiti Kisukari na Shinikizo la Damu (Pressure) popote ulipo.',
    welcomeKisukariTitle: 'Kitengo cha Kisukari (Diabetes Care)',
    welcomeKisukariDesc:
      'Programu mahususi za kusawazisha kiwango cha sukari mwilini, kupunguza ganzi na uchovu, na kurejesha nguvu za mwili kwa njia salama ya asili.',
    welcomePressureTitle: 'Kitengo cha Presha (Blood Pressure Care)',
    welcomePressureDesc:
      'Uangalizi wa shinikizo la damu kupitia virutubisho asilia vya kutuliza mishipa ya damu, kuboresha mzunguko wa damu na kulinda afya ya moyo.',
    welcomeEnterStore: 'Ingia Kituoni Sasa',
    welcomeTrackOrder: 'Fuatilia Tiketi Yako',
    vitalPressureTitle: 'Kipimo cha Presha',
    vitalPressureStatus: 'Kawaida • Utulivu',
    vitalSugarTitle: 'Kipimo cha Sukari',
    vitalSugarStatus: 'Imetulia • Salama',
    vitalConsultationTag: 'Ushauri & Tiba Asilia',
    welcomeStep1Title: '01. Chagua Huduma ya Afya',
    welcomeStep1Desc: 'Chagua programu ya Kisukari au Presha kulingana na mahitaji yako.',
    welcomeStep2Title: '02. Pata Tiketi & Maelekezo',
    welcomeStep2Desc: 'Thibitisha mahali ulipo, usafiri na namba ya malipo ya kituo.',
    welcomeStep3Title: '03. Uangalizi & Ufuatiliaji',
    welcomeStep3Desc: 'Fuatilia hali ya tiketi yako na uwasiliane na mtaalamu WhatsApp.',
    searchPlaceholder: 'Tafuta huduma ya Kisukari au Pressure...',
    trackTicketBtn: 'Fuatilia Tiketi',
    trackTicketShort: 'Tiketi',
    cartBtn: 'Huduma Zangu',
    heroKicker: 'Kituo cha Afya Mtandaoni • Kisukari & Pressure',
    heroTitle: 'Chagua Programu ya Tiba na Uangalizi wa Afya Yako',
    heroDesc:
      'Pata huduma ya tiba asilia iliyoandaliwa na wataalamu wetu wa kituo cha afya mtandaoni kwa ajili ya kudhibiti sukari na shinikizo la damu. Chagua huduma inayokufaa na uanze matibabu leo.',
    heroBrowseBtn: 'Angalia Huduma za Kituo',
    heroWhatsappBtn: 'Ongea na Mtaalamu WhatsApp',
    categoryKisukari: 'Huduma za Kisukari',
    categoryPressure: 'Huduma za Pressure (Presha)',
    inStock: 'Huduma Inapatikana',
    customerTestimonial: 'Ushuhuda wa Mteja',
    readAll: 'Soma zote',
    buyNow: 'Pata Huduma Sasa',
    addToCart: 'Ongeza Kwenye Orodha',
    addedToCart: 'Imeongezwa Kwenye Orodha',
    noProductsFound: 'Hakuna huduma iliyopatikana kwa utafutaji huo.',
    showAllPackages: 'Onyesha Huduma Zote',
    welcomeBackLink: 'Mapokezi',
    cartTitle: 'Orodha ya Huduma & Malipo',
    step1Label: 'Hatua 1 kati ya 3 • Eneo na Usafirishaji',
    step2Label: 'Hatua 2 kati ya 3 • Tiketi & Uhakiki',
    step3Label: 'Hatua 3 kati ya 3 • Malipo & Risiti',
    step4Label: 'Imepokelewa • Inasubiri Uthibitisho',
    emptyCart:
      'Orodha yako ya huduma iko wazi. Chagua programu kituoni ili kuendelea.',
    totalPayment: 'Jumla ya Malipo (TZS)',
    step1Heading: '1. Taarifa za Mteja & Ufikishaji',
    cartWarningEmpty: 'Ongeza angalau huduma moja kwenye orodha yako kwanza.',
    fullNameLabel: 'Jina Kamili',
    fullNamePlaceholder: 'Mfano: Asha Juma',
    phoneWhatsappLabel: 'Namba ya Simu (WhatsApp)',
    countryLabel: 'Nchi Uliyopo',
    regionLabel: 'Mkoa (Tanzania)',
    districtLabel: 'Wilaya',
    transportTzLabel: 'Aina ya Usafiri / Basi / Kampuni (Tanzania)',
    cityIntlLabel: 'Mji / Jimbo / Anwani Kamili',
    cityIntlPlaceholder: 'Mfano: Nairobi, Westlands',
    transportIntlLabel: 'Kampuni ya Usafirishaji (Worldwide)',
    generateTicketBtn: 'Tengeneza Tiketi & Hakiki Taarifa',
    yourTicketNumber: 'Namba Yako ya Tiketi',
    verifyInfoTitle: 'Hakiki Taarifa Zako',
    customerLabel: 'Mteja',
    locationLabel: 'Eneo',
    transportLabel: 'Usafiri',
    packagesLabel: 'Programu / Huduma',
    totalLabel: 'Jumla ya Fedha',
    editInfoBtn: 'Hariri Taarifa',
    confirmPayBtn: 'Ziko Sahihi • Lipa',
    paymentInstructionsTitle: 'Maelekezo ya Malipo ya Kituo',
    networkCompanyLabel: 'Mtandao / Kampuni',
    accountNameLabel: 'Jina Litakalotokea',
    uploadScreenshotLabel: 'Pakia Screenshot ya Muamala',
    backBtn: 'Rudi',
    submitOrderBtn: 'Tuma Maombi & Screenshot (WhatsApp)',
    orderPendingTitle: 'Maombi Yanasubiri Uthibitisho (Pending Approval)',
    orderPendingNotice:
      'Tuma taarifa WhatsApp kwa Msimamizi wa Kituo na tumia namba yako ya tiketi kufuatilia mara malipo yakithibitishwa.',
    sendWhatsappAdminBtn: 'Tuma Ujumbe WhatsApp Kituoni',
    trackTicketStatusBtn: 'Fuatilia Hali ya Tiketi',
    testimonialsModalSubtitle:
      'Shuhuda za picha, video, sauti na maoni ya wateja waliotibiwa kituoni',
    noTestimonialsYet: 'Bado hakuna shuhuda zilizoongezwa.',
    trackerModalTitle: 'Fuatilia Hali ya Huduma / Tiketi',
    trackerPlaceholder: 'Weka Tiketi (Mfano: MTA-2026-4829)',
    checkBtn: 'Angalia',
    trackerHint:
      'Ingiza namba yako ya tiketi kuona kama malipo yako yanasubiri au yameidhinishwa na Kituo.',
    ticketNotFound: 'haijapatikana. Hakikisha umeandika kwa usahihi.',
    orderApprovedBadge: 'Malipo Yameidhinishwa!',
    orderPendingBadge: 'Malipo Yanasubiri Uthibitisho (Pending)',
    adminNavProducts: 'Huduma & Packages',
    adminNavTestimonials: 'Manage Testimonials (Shuhuda)',
    adminNavClients: 'Wateja & Malipo Yao',
    adminNavOrders: 'Maombi & Uthibitisho',
    adminNavPayment: 'Mipangilio ya Malipo',
    adminNavProfile: 'Taarifa za Kituo & Admin',
    adminNavAdLink: 'Link ya Matangazo & App',
    backToStore: 'Rudi Kituoni',
    adminHeaderTitle: 'Usimamizi wa Kituo cha Afya — MtunzaAfya',
    adminHeaderDesc:
      'Hariri huduma na bei kwa hela (TZS), shuhuda za Kisukari & Pressure, wateja waliolipia, maudhui ya kituo, mawasiliano yako na link ya matangazo.',
    addPackageBtn: 'Ongeza Huduma / Package',
    manageTestimonialsTitle: 'Manage Testimonials (Simamia Shuhuda)',
    manageTestimonialsDesc:
      'Chagua sehemu ya Kisukari au Pressure hapa chini. Shuhuda yoyote utakayoongeza itaonekana kwenye huduma zote za kundi hilo.',
    kisukariSectionLabel: 'Shuhuda za Kisukari',
    pressureSectionLabel: 'Shuhuda za Pressure (Presha)',
    kisukariTestiNote:
      'Shuhuda hizi huonekana moja kwa moja kwenye huduma zote za Kisukari.',
    pressureTestiNote:
      'Shuhuda hizi huonekana moja kwa moja kwenye huduma zote za Pressure.',
    authorPlaceholder: 'Mfano: Asha Juma, Dodoma',
    testimonialTextPlaceholder: 'Andika ushuhuda wa mteja hapa...',
    uploadMediaHint: 'Pakia Media ya Shuhuda (Picha, Video au Sauti)',
    photoBtn: 'Picha',
    videoBtn: 'Video',
    audioBtn: 'Sauti',
    uploadingFile: 'Inapakia faili...',
    removeMedia: 'Ondoa Media',
    saveTestimonialBtn: 'Hifadhi Shuhuda',
    updateTestimonialBtn: 'Sasisha Shuhuda',
    cancelBtn: 'Ghairi',
    editBtn: 'Hariri',
    deleteBtn: 'Futa',
    closeBtn: 'Funga',
    offlineNotice:
      'Hali ya Nje ya Mtandao — Taarifa za kituo zilizohifadhiwa zinatumika.',
  },
  en: {
    brandSlogan: 'Online Health Center • Better Health, Better Life',
    welcomeKicker: 'Online Health Center • Natural Care & Nutrition',
    welcomeTitle: 'Welcome to MtunzaAfya Online Health Center',
    welcomeSubtitle:
      'Our online health center provides guided wellness care, nutrition counseling, and natural programs to help manage Diabetes (Kisukari) and Blood Pressure safely from home.',
    welcomeKisukariTitle: 'Diabetes Care Unit (Kisukari)',
    welcomeKisukariDesc:
      'Targeted botanical care programs designed to balance blood sugar levels, ease fatigue, and support healthy daily energy naturally.',
    welcomePressureTitle: 'Blood Pressure Unit (Presha)',
    welcomePressureDesc:
      'Gentle natural formulations and care routines supporting calm blood vessels, healthy circulation, and cardiovascular balance.',
    welcomeEnterStore: 'Enter Health Center',
    welcomeTrackOrder: 'Track Your Ticket',
    vitalPressureTitle: 'Blood Pressure',
    vitalPressureStatus: 'Normal • Calm',
    vitalSugarTitle: 'Blood Sugar',
    vitalSugarStatus: 'Balanced • Safe',
    vitalConsultationTag: 'Guided Care & Remedies',
    welcomeStep1Title: '01. Select Care Program',
    welcomeStep1Desc: 'Choose a Diabetes or Blood Pressure program tailored to your needs.',
    welcomeStep2Title: '02. Get Care Ticket & Details',
    welcomeStep2Desc: 'Confirm your delivery region and official clinic payment details.',
    welcomeStep3Title: '03. Guided Follow-Up',
    welcomeStep3Desc: 'Track your ticket approval status and consult our specialists on WhatsApp.',
    searchPlaceholder: 'Search Diabetes or Blood Pressure care...',
    trackTicketBtn: 'Track Ticket',
    trackTicketShort: 'Ticket',
    cartBtn: 'My Care Plan',
    heroKicker: 'Online Health Center • Diabetes & Blood Pressure',
    heroTitle: 'Choose Your Online Health Care Program',
    heroDesc:
      'Receive professionally prepared natural wellness programs from our online health center to support healthy blood sugar and blood pressure. Select your care plan and begin today.',
    heroBrowseBtn: 'Explore Care Programs',
    heroWhatsappBtn: 'Consult Specialist on WhatsApp',
    categoryKisukari: 'Diabetes Care Programs (Kisukari)',
    categoryPressure: 'Blood Pressure Care Programs (Pressure)',
    inStock: 'Available',
    customerTestimonial: 'Patient Testimonial',
    readAll: 'Read all',
    buyNow: 'Start Care Now',
    addToCart: 'Add to Care List',
    addedToCart: 'Added to Care List',
    noProductsFound: 'No care programs matched your search.',
    showAllPackages: 'Show All Programs',
    welcomeBackLink: 'Reception',
    cartTitle: 'Care List & Payment',
    step1Label: 'Step 1 of 3 • Location & Delivery',
    step2Label: 'Step 2 of 3 • Ticket & Review',
    step3Label: 'Step 3 of 3 • Payment & Receipt',
    step4Label: 'Submitted • Pending Approval',
    emptyCart:
      'Your care list is empty. Select a program in the health center to continue.',
    totalPayment: 'Total Amount (TZS)',
    step1Heading: '1. Patient & Delivery Details',
    cartWarningEmpty: 'Please add at least one care program first.',
    fullNameLabel: 'Full Name',
    fullNamePlaceholder: 'Example: Asha Juma',
    phoneWhatsappLabel: 'Phone Number (WhatsApp)',
    countryLabel: 'Country',
    regionLabel: 'Region (Tanzania)',
    districtLabel: 'District',
    transportTzLabel: 'Delivery / Bus / Courier (Tanzania)',
    cityIntlLabel: 'City / State / Full Address',
    cityIntlPlaceholder: 'Example: Nairobi, Westlands',
    transportIntlLabel: 'International Courier',
    generateTicketBtn: 'Generate Ticket & Review',
    yourTicketNumber: 'Your Ticket Number',
    verifyInfoTitle: 'Review Your Care Details',
    customerLabel: 'Patient',
    locationLabel: 'Location',
    transportLabel: 'Transport',
    packagesLabel: 'Programs',
    totalLabel: 'Total Amount',
    editInfoBtn: 'Edit Details',
    confirmPayBtn: 'Looks Good • Pay',
    paymentInstructionsTitle: 'Health Center Payment Instructions',
    networkCompanyLabel: 'Network / Provider',
    accountNameLabel: 'Account Name',
    uploadScreenshotLabel: 'Upload Payment Screenshot',
    backBtn: 'Back',
    submitOrderBtn: 'Submit Request & Receipt (WhatsApp)',
    orderPendingTitle: 'Request Pending Admin Approval',
    orderPendingNotice:
      'Send your details on WhatsApp to our Health Center Admin and track your ticket once payment is verified.',
    sendWhatsappAdminBtn: 'Send Details via WhatsApp',
    trackTicketStatusBtn: 'Track Ticket Status',
    testimonialsModalSubtitle:
      'Photos, videos, audio clips, and reviews from patients treated at the center',
    noTestimonialsYet: 'No testimonials have been added yet.',
    trackerModalTitle: 'Track Care Request / Ticket',
    trackerPlaceholder: 'Enter Ticket (e.g. MTA-2026-4829)',
    checkBtn: 'Check',
    trackerHint:
      'Enter your ticket number to check if your payment is pending or approved by the Health Center.',
    ticketNotFound: 'was not found. Please verify the ticket code.',
    orderApprovedBadge: 'Payment Approved!',
    orderPendingBadge: 'Pending Payment Verification',
    adminNavProducts: 'Care Programs & Prices',
    adminNavTestimonials: 'Manage Testimonials',
    adminNavClients: 'Clients & Payments',
    adminNavOrders: 'Requests & Approvals',
    adminNavPayment: 'Payment Settings',
    adminNavProfile: 'Center Content & Admin Info',
    adminNavAdLink: 'Social Ad Link & App',
    backToStore: 'Back to Health Center',
    adminHeaderTitle: 'Online Health Center Management — MtunzaAfya',
    adminHeaderDesc:
      'Manage care programs with formatted TZS pricing, Kisukari & Pressure testimonials, paying client counts, center copy, contact info, and your social ad link.',
    addPackageBtn: 'Add Care Program',
    manageTestimonialsTitle: 'Manage Testimonials',
    manageTestimonialsDesc:
      'Select Diabetes (Kisukari) or Blood Pressure (Pressure) below. Testimonials added to a section appear on every care program in that category.',
    kisukariSectionLabel: 'Kisukari (Diabetes) Testimonials',
    pressureSectionLabel: 'Pressure (Blood Pressure) Testimonials',
    kisukariTestiNote:
      'These testimonials appear dynamically across all Kisukari programs.',
    pressureTestiNote:
      'These testimonials appear dynamically across all Pressure programs.',
    authorPlaceholder: 'Example: Asha Juma, Dodoma',
    testimonialTextPlaceholder: 'Write patient testimonial text here...',
    uploadMediaHint: 'Upload Testimonial Media (Photo, Video, or Audio)',
    photoBtn: 'Photo',
    videoBtn: 'Video',
    audioBtn: 'Audio',
    uploadingFile: 'Uploading file...',
    removeMedia: 'Remove Media',
    saveTestimonialBtn: 'Save Testimonial',
    updateTestimonialBtn: 'Update Testimonial',
    cancelBtn: 'Cancel',
    editBtn: 'Edit',
    deleteBtn: 'Delete',
    closeBtn: 'Close',
    offlineNotice: 'Offline Mode — Cached health center data is active.',
  },
};
