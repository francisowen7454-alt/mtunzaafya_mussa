import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { useStore } from '../context/StoreContext';
import { HERO_IMAGE_URL } from '../data/defaults';
import { SafeImage } from './SafeImage';

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

const DROP_WORD_CONTAINER = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.065,
      delayChildren: 0.08,
    },
  },
};

const DROP_WORD_ITEM = {
  hidden: { opacity: 0, y: -32, scale: 0.95 },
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

export function HeroSection() {
  const { paymentConfig, language, t, centerContent } = useStore();
  const isEn = language === 'en';
  const waText = isEn
    ? `Hello ${centerContent.centerName} Online Health Center, I would like advice about your Diabetes and Blood Pressure care programs.`
    : `Habari Kituo cha Afya Mtandaoni ${centerContent.centerName}, nahitaji ushauri kuhusu huduma za Kisukari na Pressure.`;
  const waHref = `https://wa.me/${paymentConfig.whatsapp}?text=${encodeURIComponent(
    waText
  )}`;

  const heroTitle = isEn ? centerContent.heroTitleEn : centerContent.heroTitleSw;
  const heroWords = heroTitle.trim().split(/\s+/);

  const [vitalTick, setVitalTick] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => {
      setVitalTick((prev) => (prev + 1) % 3);
    }, 3400);
    return () => window.clearInterval(timer);
  }, []);

  const bpCycle = ['120/80', '119/78', '122/80'];
  const sugarCycle = ['5.4', '5.2', '5.5'];

  return (
    <section className="relative bg-light-surface-container-low border-b border-light-outline-variant overflow-hidden">
      {/* Subtle Translucent Consultation Scene Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <motion.div
          animate={{ scale: [1.01, 1.07, 1.01], x: [0, -10, 0] }}
          transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
          className="w-full h-full opacity-18"
        >
          <img
            src={HERO_IMAGE_URL}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-r from-light-surface-container-low/95 via-light-surface-container-low/82 to-light-surface-container-low/75" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-7 sm:py-10 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
        {/* Left Column: Drop-from-top Key Phrases + Minimal Actions */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <motion.span
            initial={{ opacity: 0, y: -22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 230, damping: 20 }}
            className="inline-flex items-center gap-1.5 self-start text-light-primary font-label text-label-sm"
          >
            <motion.span
              animate={{ scale: [1, 1.15, 1] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
              className="material-symbols-outlined text-body-md"
              aria-hidden="true"
            >
              local_hospital
            </motion.span>
            <span>{t.heroKicker}</span>
          </motion.span>

          <motion.h1
            key={heroTitle}
            variants={DROP_WORD_CONTAINER}
            initial="hidden"
            animate="visible"
            className="font-headline text-display-lg-mobile sm:text-display-lg text-light-on-surface text-balance flex flex-wrap gap-x-2.5 gap-y-1"
          >
            {heroWords.map((word, idx) => (
              <motion.span
                key={`${word}-${idx}`}
                variants={DROP_WORD_ITEM}
                className="inline-block"
              >
                {word}
              </motion.span>
            ))}
          </motion.h1>

          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.42, duration: 0.45, ease: EASE_OUT }}
            className="flex flex-wrap items-center gap-3 pt-1"
          >
            <motion.a
              href="#kituo-huduma"
              whileHover={{ scale: 1.03, y: -1 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.16, ease: EASE_OUT }}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg transition-colors duration-state-change hover:bg-light-primary-container whitespace-nowrap shrink-0"
            >
              <span>{t.heroBrowseBtn}</span>
              <motion.span
                animate={{ y: [0, 3, 0] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                className="material-symbols-outlined text-title-md"
                aria-hidden="true"
              >
                arrow_downward
              </motion.span>
            </motion.a>
            <motion.a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ scale: 1.03, y: -1 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.16, ease: EASE_OUT }}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-light-surface-container-lowest/90 backdrop-blur-sm border border-light-outline-variant text-light-primary font-label text-label-lg transition-colors duration-state-change hover:bg-light-surface-variant whitespace-nowrap shrink-0"
            >
              <span
                className="material-symbols-outlined text-title-md"
                aria-hidden="true"
              >
                chat
              </span>
              <span>{t.heroWhatsappBtn}</span>
            </motion.a>
          </motion.div>
        </div>

        {/* Right Column: Drop-Down Health Indicators + Live Visual Frame */}
        <div className="lg:col-span-5 flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-3">
            {/* Pressure Indicator Drop-In */}
            <motion.a
              href="#cat-pressure"
              initial={{ opacity: 0, y: -30 }}
              animate={{ opacity: 1, y: [0, -3, 0] }}
              transition={{
                opacity: { duration: 0.45, delay: 0.2 },
                y: {
                  duration: 4.2,
                  delay: 0.2,
                  repeat: Infinity,
                  ease: 'easeInOut',
                },
              }}
              className="p-3.5 rounded-xl bg-light-surface-container-lowest/90 backdrop-blur-md border border-light-outline-variant hover:border-light-primary flex flex-col gap-1 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  {t.vitalPressureTitle}
                </span>
                <motion.span
                  animate={{ scale: [1, 1.22, 1, 1.12, 1] }}
                  transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
                  className="material-symbols-outlined text-title-md text-light-tertiary"
                  aria-hidden="true"
                >
                  monitor_heart
                </motion.span>
              </div>
              <div className="flex items-baseline gap-1">
                <motion.span
                  key={bpCycle[vitalTick]}
                  initial={{ opacity: 0.35, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="font-mono text-title-lg text-light-on-surface tabular-nums"
                >
                  {bpCycle[vitalTick]}
                </motion.span>
                <span className="font-mono text-label-sm text-light-on-surface-variant">
                  mmHg
                </span>
              </div>
              <span className="font-label text-label-sm text-light-secondary">
                {t.vitalPressureStatus}
              </span>
            </motion.a>

            {/* Diabetes Indicator Drop-In */}
            <motion.a
              href="#cat-kisukari"
              initial={{ opacity: 0, y: -30 }}
              animate={{ opacity: 1, y: [0, 3, 0] }}
              transition={{
                opacity: { duration: 0.45, delay: 0.3 },
                y: {
                  duration: 4.5,
                  delay: 0.3,
                  repeat: Infinity,
                  ease: 'easeInOut',
                },
              }}
              className="p-3.5 rounded-xl bg-light-surface-container-lowest/90 backdrop-blur-md border border-light-outline-variant hover:border-light-primary flex flex-col gap-1 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  {t.vitalSugarTitle}
                </span>
                <motion.span
                  animate={{ y: [0, -2.5, 0] }}
                  transition={{ duration: 2.3, repeat: Infinity, ease: 'easeInOut' }}
                  className="material-symbols-outlined text-title-md text-light-primary"
                  aria-hidden="true"
                >
                  bloodtype
                </motion.span>
              </div>
              <div className="flex items-baseline gap-1">
                <motion.span
                  key={sugarCycle[vitalTick]}
                  initial={{ opacity: 0.35, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="font-mono text-title-lg text-light-on-surface tabular-nums"
                >
                  {sugarCycle[vitalTick]}
                </motion.span>
                <span className="font-mono text-label-sm text-light-on-surface-variant">
                  mmol/L
                </span>
              </div>
              <span className="font-label text-label-sm text-light-secondary">
                {t.vitalSugarStatus}
              </span>
            </motion.a>
          </div>

          <motion.div
            initial={{ opacity: 0, y: -24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 190, damping: 20, delay: 0.38 }}
            className="relative rounded-xl overflow-hidden border border-light-outline-variant bg-light-surface-container-lowest h-36 sm:h-40"
          >
            <motion.div
              animate={{ scale: [1, 1.06, 1] }}
              transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
              className="w-full h-full"
            >
              <SafeImage
                src={HERO_IMAGE_URL}
                alt={centerContent.centerName}
                fallbackLabel={centerContent.centerName}
                className="w-full h-full object-cover"
              />
            </motion.div>
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent px-4 py-2.5 flex items-center justify-between text-white">
              <span className="font-label text-label-sm">
                {t.vitalConsultationTag}
              </span>
              <motion.svg
                aria-hidden="true"
                viewBox="0 0 90 20"
                className="w-20 h-4 text-brand-leaf overflow-visible"
              >
                <motion.path
                  d="M0 10 H18 L24 10 L30 3 L37 17 L44 6 L50 12 L56 10 H90"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: [0, 1, 1] }}
                  transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                />
              </motion.svg>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
