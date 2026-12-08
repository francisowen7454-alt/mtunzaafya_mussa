import { useStore } from '../context/StoreContext';
import { BRAND_LOGO_URL } from '../data/defaults';
import { LanguageToggle } from './LanguageToggle';
import { SafeImage } from './SafeImage';

export function Footer() {
  const { adminProfile, centerContent, language } = useStore();
  const slogan = language === 'en' ? centerContent.sloganEn : centerContent.sloganSw;

  return (
    <footer className="bg-light-surface-container-lowest border-t border-light-outline-variant mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-7 sm:py-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-3">
          <SafeImage
            src={BRAND_LOGO_URL}
            alt={centerContent.centerName}
            className="w-12 h-12 rounded-md object-contain bg-white p-0.5 border border-light-outline-variant shrink-0"
          />
          <div>
            <p className="font-headline text-title-md text-light-primary">
              {centerContent.centerName}
            </p>
            <p className="font-body text-label-sm text-light-on-surface-variant">
              {slogan}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 text-body-md text-light-on-surface-variant">
          <div className="inline-flex items-center gap-2">
            <span
              className="material-symbols-outlined text-title-md text-light-primary"
              aria-hidden="true"
            >
              location_on
            </span>
            <span aria-label={adminProfile.location}>{adminProfile.location}</span>
          </div>

          <a
            href={`tel:${adminProfile.phone.replace(/\s+/g, '')}`}
            className="inline-flex items-center gap-2 hover:text-light-primary transition-colors"
          >
            <span
              className="material-symbols-outlined text-title-md text-light-primary"
              aria-hidden="true"
            >
              call
            </span>
            <span className="font-mono tabular-nums" aria-label={adminProfile.phone}>{adminProfile.phone}</span>
          </a>

          <a
            href={`mailto:${adminProfile.email}`}
            className="inline-flex items-center gap-2 hover:text-light-primary transition-colors"
          >
            <span
              className="material-symbols-outlined text-title-md text-light-primary"
              aria-hidden="true"
            >
              mail
            </span>
            <span aria-label={adminProfile.email}>{adminProfile.email}</span>
          </a>

          <LanguageToggle />
        </div>
      </div>
    </footer>
  );
}
