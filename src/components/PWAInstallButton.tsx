import { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export function PWAInstallButton({ compact = false }: PWAInstallButtonProps) {
  const { language, t } = useStore();
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) return;
    }
    setShowGuide(true);
  };

  const inIframe =
    typeof window !== 'undefined' && window.self !== window.top;

  const isEn = language === 'en';

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={
          compact
            ? 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-primary font-label text-label-sm hover:bg-light-surface-variant whitespace-nowrap shrink-0 cursor-pointer'
            : 'w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container whitespace-nowrap shrink-0 cursor-pointer'
        }
      >
        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
          download
        </span>
        <span>
          {isIOS
            ? isEn
              ? 'Install (iPhone/iPad)'
              : 'Pakua (iPhone/iPad)'
            : isEn
              ? 'Install App (Phone / PC)'
              : 'Pakua App (Simu / PC)'}
        </span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 bg-light-on-surface/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={
            isEn
              ? 'Install MtunzaAfya on Your Device'
              : 'Pakua MtunzaAfya kwenye Kifaa Chako'
          }
        >
          <div
            className="absolute inset-0"
            onClick={() => setShowGuide(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between pb-3 border-b border-light-outline-variant">
              <h3 className="font-headline text-title-lg text-light-on-surface">
                {isEn
                  ? 'Install App on Phone or Computer'
                  : 'Pakua Mfumo Kwenye Simu au Kompyuta'}
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label={t.closeBtn}
                className="w-8 h-8 rounded-full bg-light-surface-container-low flex items-center justify-center cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            {isIOS ? (
              <div className="flex flex-col gap-2 font-body text-body-md text-light-on-surface-variant">
                {isEn ? (
                  <>
                    <p>
                      1. Tap the <strong>Share</strong> button (upward arrow) in
                      Safari.
                    </p>
                    <p>
                      2. Scroll down and select{' '}
                      <strong>Add to Home Screen</strong> to install MtunzaAfya on
                      your iPhone or iPad.
                    </p>
                  </>
                ) : (
                  <>
                    <p>
                      1. Bonyeza kitufe cha <strong>Share</strong> (mshale wa
                      juu) kwenye kivinjari cha Safari.
                    </p>
                    <p>
                      2. Shuka chini kisha chagua{' '}
                      <strong>Add to Home Screen</strong> ili kuweka app ya
                      MtunzaAfya kwenye simu yako.
                    </p>
                  </>
                )}
              </div>
            ) : (
              <div className="flex flex-col gap-2.5 font-body text-body-md text-light-on-surface-variant">
                {isEn ? (
                  <>
                    <p>
                      <strong>On Phone (Android / Chrome):</strong> Tap the
                      three-dot menu at the top right, then choose{' '}
                      <strong>Install App / Add to Home Screen</strong>.
                    </p>
                    <p>
                      <strong>On PC / Desktop (Chrome / Edge):</strong> Click the{' '}
                      <strong>Install</strong> icon on the right side of the
                      address bar or browser menu &rarr;{' '}
                      <strong>Install MtunzaAfya</strong>.
                    </p>
                  </>
                ) : (
                  <>
                    <p>
                      <strong>Kwenye Simu (Android / Chrome):</strong> Bonyeza
                      nukta tatu juu kulia kisha chagua{' '}
                      <strong>Install App / Add to Home Screen</strong>.
                    </p>
                    <p>
                      <strong>Kwenye Kompyuta / PC (Chrome / Edge):</strong>{' '}
                      Bonyeza alama ya <strong>Install</strong> kulia mwa sehemu
                      ya anwani (URL bar) au menyu ya kivinjari &rarr;{' '}
                      <strong>Install MtunzaAfya</strong>.
                    </p>
                  </>
                )}
                {inIframe && typeof window !== 'undefined' && (
                  <a
                    href={window.location.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      open_in_new
                    </span>
                    <span>
                      {isEn
                        ? 'Open in New Tab to Install Directly'
                        : 'Fungua Dirisha Jipya Kupakua Moja kwa Moja'}
                    </span>
                  </a>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full py-2.5 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-lg text-light-on-surface hover:bg-light-surface-variant cursor-pointer"
            >
              {isEn ? 'Got It' : 'Sawa, Nimeelewa'}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
