import { useStore } from '../context/StoreContext';

export function LanguageToggle() {
  const { language, setLanguage } = useStore();

  return (
    <div
      role="group"
      aria-label={language === 'en' ? 'Switch language' : 'Badili lugha'}
      className="inline-flex items-center p-0.5 rounded-full bg-light-surface-container-low border border-light-outline-variant shrink-0"
    >
      <span
        className="material-symbols-outlined text-body-md text-light-primary pl-2 pr-1 hidden sm:inline"
        aria-hidden="true"
      >
        translate
      </span>
      <button
        type="button"
        onClick={() => setLanguage('sw')}
        aria-pressed={language === 'sw'}
        title="Kiswahili"
        className={`px-2.5 sm:px-3 py-1 rounded-full font-label text-label-sm transition-colors duration-state-change whitespace-nowrap cursor-pointer ${
          language === 'sw'
            ? 'bg-light-primary text-light-on-primary'
            : 'text-light-on-surface-variant hover:text-light-on-surface'
        }`}
      >
        <span className="sm:hidden">SW</span>
        <span className="hidden sm:inline">Kiswahili</span>
      </button>
      <button
        type="button"
        onClick={() => setLanguage('en')}
        aria-pressed={language === 'en'}
        title="English"
        className={`px-2.5 sm:px-3 py-1 rounded-full font-label text-label-sm transition-colors duration-state-change whitespace-nowrap cursor-pointer ${
          language === 'en'
            ? 'bg-light-primary text-light-on-primary'
            : 'text-light-on-surface-variant hover:text-light-on-surface'
        }`}
      >
        <span className="sm:hidden">EN</span>
        <span className="hidden sm:inline">English</span>
      </button>
    </div>
  );
}

