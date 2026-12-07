import { BRAND_LOGO_URL } from '../data/defaults';
import { useStore } from '../context/StoreContext';
import { LanguageToggle } from './LanguageToggle';
import { SafeImage } from './SafeImage';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onOpenCart: () => void;
  onOpenTracker: () => void;
  onTriggerAdmin: () => void;
  isPublicStoreOnly?: boolean;
}

export function Header({
  searchQuery,
  onSearchChange,
  onOpenCart,
  onOpenTracker,
  onTriggerAdmin,
  isPublicStoreOnly = false,
}: HeaderProps) {
  const { cart, t, language, centerContent } = useStore();
  const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const slogan = language === 'en' ? centerContent.sloganEn : centerContent.sloganSw;

  return (
    <header className="sticky top-0 z-30 bg-light-surface-container-lowest/95 backdrop-blur-sm border-b border-light-outline-variant">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 sm:py-3 flex items-center justify-between gap-2.5 sm:gap-5">
        {/* Brand Logo & Health Center Name (Locked on public ad links) */}
        {isPublicStoreOnly ? (
          <div className="flex items-center gap-2.5 sm:gap-3 text-left p-1 -ml-1 shrink-0 select-none">
            <SafeImage
              src={BRAND_LOGO_URL}
              alt={`Nembo ya ${centerContent.centerName}`}
              eager
              className="w-10 h-10 sm:w-12 sm:h-12 rounded-md object-contain bg-white p-0.5 border border-light-outline-variant shrink-0"
            />
            <div className="flex flex-col">
              <span className="font-headline text-title-md sm:text-title-lg text-light-primary tracking-tight whitespace-nowrap">
                {centerContent.centerName}
              </span>
              <p className="font-body text-label-sm text-light-on-surface-variant whitespace-nowrap hidden sm:block">
                {slogan}
              </p>
            </div>
          </div>
        ) : (
          <div
            role="button"
            tabIndex={0}
            title={centerContent.centerName}
            onClick={onTriggerAdmin}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onTriggerAdmin();
              }
            }}
            className="flex items-center gap-2.5 sm:gap-3 text-left rounded-md p-1 -ml-1 cursor-pointer transition-colors duration-state-change hover:bg-light-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary shrink-0"
          >
            <SafeImage
              src={BRAND_LOGO_URL}
              alt={`Nembo ya ${centerContent.centerName}`}
              eager
              className="w-10 h-10 sm:w-12 sm:h-12 rounded-md object-contain bg-white p-0.5 border border-light-outline-variant shrink-0"
            />
            <div className="flex flex-col">
              <span className="font-headline text-title-md sm:text-title-lg text-light-primary tracking-tight whitespace-nowrap">
                {centerContent.centerName}
              </span>
              <p className="font-body text-label-sm text-light-on-surface-variant whitespace-nowrap hidden sm:block">
                {slogan}
              </p>
            </div>
          </div>
        )}

        {/* Search Input (Desktop & Tablet) */}
        <div className="hidden md:block flex-1 max-w-md">
          <label className="relative flex items-center w-full">
            <span
              aria-hidden="true"
              className="material-symbols-outlined absolute left-3.5 text-light-on-surface-variant text-title-md"
            >
              search
            </span>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full pl-10 pr-4 py-2 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-body text-body-md placeholder:text-light-on-surface-variant focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
            />
          </label>
        </div>

        {/* Language, Ticket Tracker, & Care Plan Buttons */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <LanguageToggle />

          <button
            type="button"
            onClick={onOpenTracker}
            className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-sm sm:text-label-lg transition-colors duration-state-change hover:bg-light-surface-variant whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span
              className="material-symbols-outlined text-title-md text-light-primary"
              aria-hidden="true"
            >
              confirmation_number
            </span>
            <span className="hidden sm:inline">{t.trackTicketBtn}</span>
            <span className="sm:hidden">{t.trackTicketShort}</span>
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-label text-label-sm sm:text-label-lg transition-colors duration-state-change hover:bg-light-surface-variant whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span
              className="material-symbols-outlined text-title-md text-light-primary"
              aria-hidden="true"
            >
              medical_services
            </span>
            <span className="hidden sm:inline">{t.cartBtn}</span>
            <span
              role="status"
              className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-light-primary text-light-on-primary font-mono text-label-sm tabular-nums"
            >
              {totalCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
