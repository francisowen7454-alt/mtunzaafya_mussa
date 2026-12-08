import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { useStore } from '../context/StoreContext';
import { BRAND_LOGO_URL, HERO_IMAGE_URL } from '../data/defaults';
import { ProductCategory } from '../types/mtunzaafya';
import { Footer } from './Footer';
import { LanguageToggle } from './LanguageToggle';
import { PWAInstallButton } from './PWAInstallButton';
import { SafeImage } from './SafeImage';

interface WelcomePageProps {
  onEnterStore: (focusCategory?: ProductCategory) => void;
  onOpenTracker: () => void;
  onTriggerAdmin: () => void;
  isPublicStoreOnly: boolean;
}

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

const DROP_WORD_CONTAINER = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.075,
      delayChildren: 0.12,
    },
  },
};

const DROP_WORD_ITEM = {
  hidden: { opacity: 0, y: -38, scale: 0.94 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: 'spring' as const,
      stiffness: 240,
      damping: 20,
    },
  },
};

export function WelcomePage({
  onEnterStore,
  onOpenTracker,
  onTriggerAdmin,
  isPublicStoreOnly,
}: WelcomePageProps) {
  const { language, t, centerContent } = useStore();
  const isEn = language === 'en';

  const slogan = isEn ? centerContent.sloganEn : centerContent.sloganSw;
  const welcomeTitle = isEn
    ? centerContent.welcomeTitleEn
    : centerContent.welcomeTitleSw;
  const kisukariTitle = isEn
    ? centerContent.kisukariTitleEn
    : centerContent.kisukariTitleSw;
  const pressureTitle = isEn
    ? centerContent.pressureTitleEn
    : centerContent.pressureTitleSw;

  const headlineWords = welcomeTitle.trim().split(/\s+/);

  // Live gentle vital-readings cycle showcasing stabilized Blood Pressure & Blood Sugar
  const [vitalPhase, setVitalPhase] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => {
      setVitalPhase((prev) => (prev + 1) % 3);
    }, 3200);
    return () => window.clearInterval(timer);
  }, []);

  const bpReadings = ['120/80', '118/78', '121/79'];
  const sugarReadings = ['5.4', '5.2', '5.5'];
  const currentBp = bpReadings[vitalPhase];
  const currentSugar = sugarReadings[vitalPhase];

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface overflow-x-hidden">
      {/* Minimal Top Bar */}
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest/90 backdrop-blur-md border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          {isPublicStoreOnly ? (
            <div className="flex items-center gap-3 select-none min-w-0">
              <SafeImage
                src={BRAND_LOGO_URL}
                alt={centerContent.centerName}
                eager
                className="w-11 h-11 rounded-md object-contain bg-white p-0.5 border border-light-outline-variant shrink-0"
              />
              <span className="font-headline text-title-md sm:text-title-lg text-light-primary tracking-tight whitespace-nowrap truncate">
                {centerContent.centerName}
              </span>
            </div>
          ) : (
            <div
              role="button"
              tabIndex={0}
              onClick={onTriggerAdmin}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onTriggerAdmin();
                }
              }}
              className="flex items-center gap-3 rounded-md p-1 -ml-1 cursor-pointer hover:bg-light-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary min-w-0"
            >
              <SafeImage
                src={BRAND_LOGO_URL}
                alt={centerContent.centerName}
                eager
                className="w-11 h-11 rounded-md object-contain bg-white p-0.5 border border-light-outline-variant shrink-0"
              />
              <span className="font-headline text-title-md sm:text-title-lg text-light-primary tracking-tight whitespace-nowrap truncate">
                {centerContent.centerName}
              </span>
            </div>
          )}

          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            {!isPublicStoreOnly && <PWAInstallButton compact />}
            <LanguageToggle />
            <motion.button
              type="button"
              onClick={() => onEnterStore()}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.16, ease: EASE_OUT }}
              className="px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm sm:text-label-lg hover:bg-light-primary-container transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.welcomeEnterStore}
            </motion.button>
          </div>
        </div>
      </header>

      {/* Main Front Page with Translucent Patient Care Backdrop */}
      <main className="relative flex-1 flex items-center overflow-hidden">
        {/* Transparent / Translucent Patient Consultation & Medicine Backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <motion.div
            animate={{
              scale: [1.02, 1.08, 1.02],
              x: [0, -14, 0],
            }}
            transition={{
              duration: 20,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="w-full h-full opacity-25 sm:opacity-30"
          >
            <img
              src={HERO_IMAGE_URL}
              alt=""
              decoding="async"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
          </motion.div>
          {/* Frosted Contrast Veil keeping foreground typography razor-sharp */}
          <div className="absolute inset-0 bg-gradient-to-r from-light-surface/92 via-light-surface/80 to-light-surface/68" />
          <div className="absolute inset-0 bg-gradient-to-b from-light-surface/40 via-transparent to-light-surface/85" />
        </div>

        <section className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 py-10 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: Minimal, Remarkable Drop-From-Top Copy & Quick Unit Shortcuts */}
          <div className="lg:col-span-7 flex flex-col items-start gap-6">
            {/* Emblem + Kicker Drop */}
            <motion.div
              initial={{ opacity: 0, y: -26 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 220, damping: 20 }}
              className="flex items-center gap-3.5"
            >
              <div
                role={isPublicStoreOnly ? undefined : 'button'}
                tabIndex={isPublicStoreOnly ? undefined : 0}
                onClick={isPublicStoreOnly ? undefined : onTriggerAdmin}
                onKeyDown={
                  isPublicStoreOnly
                    ? undefined
                    : (e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onTriggerAdmin();
                        }
                      }
                }
                className={`relative shrink-0 rounded-xl ${
                  isPublicStoreOnly
                    ? ''
                    : 'cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary'
                }`}
              >
                <motion.span
                  aria-hidden="true"
                  animate={{ scale: [1, 1.36], opacity: [0.42, 0] }}
                  transition={{
                    duration: 2.6,
                    repeat: Infinity,
                    ease: 'easeOut',
                  }}
                  className="absolute inset-0 rounded-xl border-2 border-brand-leaf pointer-events-none"
                />
                <SafeImage
                  src={BRAND_LOGO_URL}
                  alt={centerContent.centerName}
                  eager
                  className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-contain bg-white p-1 border border-light-outline-variant"
                />
              </div>
              <div className="flex flex-col">
                <span className="font-label text-label-sm text-light-primary">
                  {t.welcomeKicker}
                </span>
                <span className="font-body text-body-md text-light-on-surface-variant">
                  {slogan}
                </span>
              </div>
            </motion.div>

            {/* Drop-From-Top Word-by-Word Headline */}
            <motion.h1
              key={welcomeTitle}
              variants={DROP_WORD_CONTAINER}
              initial="hidden"
              animate="visible"
              className="font-headline text-display-lg-mobile sm:text-display-lg text-light-on-surface text-balance flex flex-wrap gap-x-2.5 gap-y-1"
            >
              {headlineWords.map((word, idx) => (
                <motion.span
                  key={`${word}-${idx}`}
                  variants={DROP_WORD_ITEM}
                  className="inline-block"
                >
                  {word}
                </motion.span>
              ))}
            </motion.h1>

            {/* Compact Dual Care Unit Selectors (Minimal Words) */}
            <motion.div
              initial={{ opacity: 0, y: -18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45, duration: 0.5, ease: EASE_OUT }}
              className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 w-full max-w-xl"
            >
              <motion.button
                type="button"
                onClick={() => onEnterStore('Kisukari')}
                whileHover={{ y: -4, scale: 1.015 }}
                whileTap={{ scale: 0.985 }}
                className="text-left px-4 py-3.5 rounded-xl bg-light-surface-container-lowest/90 backdrop-blur-md border border-light-outline-variant hover:border-light-primary flex items-center justify-between gap-3 cursor-pointer transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <motion.span
                    animate={{ y: [0, -2.5, 0] }}
                    transition={{
                      duration: 2.5,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    className="material-symbols-outlined text-headline-md text-light-primary shrink-0"
                    aria-hidden="true"
                  >
                    bloodtype
                  </motion.span>
                  <span className="font-headline text-title-md text-light-on-surface truncate">
                    {kisukariTitle}
                  </span>
                </div>
                <motion.span
                  animate={{ x: [0, 3, 0] }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                  className="material-symbols-outlined text-title-md text-light-primary shrink-0"
                  aria-hidden="true"
                >
                  arrow_outward
                </motion.span>
              </motion.button>

              <motion.button
                type="button"
                onClick={() => onEnterStore('Pressure')}
                whileHover={{ y: -4, scale: 1.015 }}
                whileTap={{ scale: 0.985 }}
                className="text-left px-4 py-3.5 rounded-xl bg-light-surface-container-lowest/90 backdrop-blur-md border border-light-outline-variant hover:border-light-primary flex items-center justify-between gap-3 cursor-pointer transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <motion.span
                    animate={{ scale: [1, 1.2, 1, 1.12, 1] }}
                    transition={{
                      duration: 1.8,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    className="material-symbols-outlined text-headline-md text-light-primary shrink-0"
                    aria-hidden="true"
                  >
                    favorite
                  </motion.span>
                  <span className="font-headline text-title-md text-light-on-surface truncate">
                    {pressureTitle}
                  </span>
                </div>
                <motion.span
                  animate={{ x: [0, 3, 0] }}
                  transition={{
                    duration: 2,
                    delay: 0.35,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className="material-symbols-outlined text-title-md text-light-primary shrink-0"
                  aria-hidden="true"
                >
                  arrow_outward
                </motion.span>
              </motion.button>
            </motion.div>

            {/* Primary & Ticket Actions */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.45, ease: EASE_OUT }}
              className="flex flex-wrap items-center gap-3"
            >
              <motion.button
                type="button"
                onClick={() => onEnterStore()}
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.97 }}
                className="relative overflow-hidden inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <motion.span
                  aria-hidden="true"
                  animate={{ x: ['-120%', '240%'] }}
                  transition={{
                    duration: 3.2,
                    repeat: Infinity,
                    repeatDelay: 1.6,
                    ease: 'easeInOut',
                  }}
                  className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/25 to-transparent -skew-x-12"
                />
                <span className="relative z-10">{t.welcomeEnterStore}</span>
                <motion.span
                  animate={{ x: [0, 4, 0] }}
                  transition={{
                    duration: 1.6,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className="relative z-10 material-symbols-outlined text-title-md"
                  aria-hidden="true"
                >
                  arrow_forward
                </motion.span>
              </motion.button>

              <motion.button
                type="button"
                onClick={onOpenTracker}
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-light-surface-container-lowest/90 backdrop-blur-md border border-light-outline-variant text-light-primary font-label text-label-lg hover:bg-light-surface-variant transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span
                  className="material-symbols-outlined text-title-md"
                  aria-hidden="true"
                >
                  confirmation_number
                </span>
                <span>{t.welcomeTrackOrder}</span>
              </motion.button>
            </motion.div>
          </div>

          {/* Right Column: Patient Consultation Frame + Live Animated Pressure & Kisukari Vitals */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            {/* Translucent Patient Care Consultation Window */}
            <motion.div
              initial={{ opacity: 0, y: -28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 180, damping: 20, delay: 0.2 }}
              className="relative rounded-2xl overflow-hidden border border-light-outline-variant/80 bg-light-surface-container-lowest/60 backdrop-blur-md"
            >
              <div className="relative h-56 sm:h-64 overflow-hidden">
                <motion.div
                  animate={{ scale: [1, 1.06, 1] }}
                  transition={{
                    duration: 16,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className="w-full h-full"
                >
                  <SafeImage
                    src={HERO_IMAGE_URL}
                    alt={`${centerContent.centerName} — ${t.vitalConsultationTag}`}
                    fallbackLabel={centerContent.centerName}
                    eager
                    className="w-full h-full object-cover"
                  />
                </motion.div>
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent px-5 py-3.5 flex items-center justify-between text-white">
                  <span className="font-headline text-title-md">
                    {t.vitalConsultationTag}
                  </span>
                  <motion.svg
                    aria-hidden="true"
                    viewBox="0 0 110 24"
                    className="w-24 h-5 text-brand-leaf overflow-visible"
                  >
                    <motion.path
                      d="M0 12 H24 L31 12 L37 3 L45 21 L52 7 L58 14 L65 12 H110"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: [0, 1, 1] }}
                      transition={{
                        duration: 2.8,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                    />
                  </motion.svg>
                </div>
              </div>
            </motion.div>

            {/* Animated Vitals Row: Vipimo vya Presha na Kisukari */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* Animated Pressure Monitor Card */}
              <motion.div
                initial={{ opacity: 0, y: -32 }}
                animate={{ opacity: 1, y: [0, -5, 0] }}
                transition={{
                  opacity: { duration: 0.5, delay: 0.35 },
                  y: {
                    duration: 4.5,
                    delay: 0.35,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  },
                }}
                onClick={() => onEnterStore('Pressure')}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onEnterStore('Pressure');
                  }
                }}
                className="p-4 rounded-2xl bg-light-surface-container-lowest/88 backdrop-blur-md border border-light-outline-variant hover:border-light-primary flex flex-col gap-2 cursor-pointer transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    {t.vitalPressureTitle}
                  </span>
                  <motion.span
                    animate={{ scale: [1, 1.24, 1, 1.15, 1] }}
                    transition={{
                      duration: 1.6,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    className="material-symbols-outlined text-title-lg text-light-tertiary"
                    aria-hidden="true"
                  >
                    monitor_heart
                  </motion.span>
                </div>

                <div className="flex items-baseline gap-1.5">
                  <motion.span
                    key={currentBp}
                    initial={{ opacity: 0.4, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, ease: EASE_OUT }}
                    className="font-mono text-headline-md text-light-on-surface tabular-nums"
                  >
                    {currentBp}
                  </motion.span>
                  <span className="font-mono text-label-sm text-light-on-surface-variant">
                    mmHg
                  </span>
                </div>

                {/* Animated Pressure Stability Curve */}
                <div className="h-1.5 w-full rounded-full bg-light-surface-variant overflow-hidden">
                  <motion.div
                    animate={{ scaleX: [0.55, 0.78, 0.68, 0.75] }}
                    transition={{
                      duration: 4.2,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    style={{ transformOrigin: '0% 50%' }}
                    className="h-full rounded-full bg-light-primary"
                  />
                </div>
                <span className="font-label text-label-sm text-light-secondary">
                  {t.vitalPressureStatus}
                </span>
              </motion.div>

              {/* Animated Kisukari (Glucose) Monitor Card */}
              <motion.div
                initial={{ opacity: 0, y: -32 }}
                animate={{ opacity: 1, y: [0, 5, 0] }}
                transition={{
                  opacity: { duration: 0.5, delay: 0.45 },
                  y: {
                    duration: 4.8,
                    delay: 0.45,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  },
                }}
                onClick={() => onEnterStore('Kisukari')}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onEnterStore('Kisukari');
                  }
                }}
                className="p-4 rounded-2xl bg-light-surface-container-lowest/88 backdrop-blur-md border border-light-outline-variant hover:border-light-primary flex flex-col gap-2 cursor-pointer transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    {t.vitalSugarTitle}
                  </span>
                  <motion.span
                    animate={{ y: [0, -3, 0] }}
                    transition={{
                      duration: 2.4,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    className="material-symbols-outlined text-title-lg text-light-primary"
                    aria-hidden="true"
                  >
                    bloodtype
                  </motion.span>
                </div>

                <div className="flex items-baseline gap-1.5">
                  <motion.span
                    key={currentSugar}
                    initial={{ opacity: 0.4, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, ease: EASE_OUT }}
                    className="font-mono text-headline-md text-light-on-surface tabular-nums"
                  >
                    {currentSugar}
                  </motion.span>
                  <span className="font-mono text-label-sm text-light-on-surface-variant">
                    mmol/L
                  </span>
                </div>

                {/* Animated Glucose Balance Bar */}
                <div className="h-1.5 w-full rounded-full bg-light-surface-variant overflow-hidden">
                  <motion.div
                    animate={{ scaleX: [0.62, 0.72, 0.65, 0.7] }}
                    transition={{
                      duration: 4.6,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    style={{ transformOrigin: '0% 50%' }}
                    className="h-full rounded-full bg-brand-leaf"
                  />
                </div>
                <span className="font-label text-label-sm text-light-secondary">
                  {t.vitalSugarStatus}
                </span>
              </motion.div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
