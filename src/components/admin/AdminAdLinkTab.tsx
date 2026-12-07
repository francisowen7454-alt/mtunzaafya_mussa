import { useStore } from '../../context/StoreContext';
import { PWAInstallButton } from '../PWAInstallButton';

interface AdminAdLinkTabProps {
  adShareUrl: string;
  copiedAdLink: boolean;
  onCopyAdLink: () => void;
}

export function AdminAdLinkTab({
  adShareUrl,
  copiedAdLink,
  onCopyAdLink,
}: AdminAdLinkTabProps) {
  const { language, centerContent } = useStore();
  const isEn = language === 'en';

  return (
    <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-md bg-light-surface-variant text-light-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              campaign
            </span>
          </div>
          <div>
            <h2 className="font-headline text-title-lg text-light-on-surface">
              {isEn
                ? 'Online Health Center Ad Link'
                : 'Link ya Matangazo ya Kituo (Mitandao ya Kijamii)'}
            </h2>
            <p className="font-body text-label-sm text-light-on-surface-variant">
              {isEn
                ? 'Share on Facebook, Instagram, TikTok, or WhatsApp'
                : 'Weka link hii kwenye Facebook, Instagram, TikTok, au WhatsApp'}
            </p>
          </div>
        </div>

        <p className="font-body text-body-md text-light-on-surface-variant">
          {isEn ? (
            <>
              Visitors tapping this link arrive at the{' '}
              <strong>{centerContent.centerName} Online Health Center</strong>{' '}
              with all your edited care programs, pricing, images, and
              testimonials. Admin access is completely locked on this link —
              tapping the <strong>{centerContent.centerName}</strong> logo will
              never open the Admin Dashboard.
            </>
          ) : (
            <>
              Mteja atakayegusa link hii ataingia moja kwa moja kwenye{' '}
              <strong>
                Kituo cha Afya Mtandaoni ({centerContent.centerName})
              </strong>{' '}
              kuona huduma, gharama, picha, na shuhuda zote ulizohariri. Mfumo
              wa Admin umefungwa kabisa kwenye link hii — hata akigusa nembo au
              jina la <strong>{centerContent.centerName}</strong> hatoweza
              kuingia kwenye dashibodi.
            </>
          )}
        </p>

        <div className="p-3.5 rounded-lg bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between gap-3">
          <code className="font-mono text-mono-md text-light-primary truncate">
            {adShareUrl}
          </code>
          <button
            type="button"
            onClick={onCopyAdLink}
            className="px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copiedAdLink
              ? isEn
                ? 'Copied!'
                : 'Imenakiliwa!'
              : isEn
                ? 'Copy Link'
                : 'Nakili Link'}
          </button>
        </div>

        <a
          href={adShareUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-primary font-label text-label-lg hover:bg-light-surface-variant"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            open_in_new
          </span>
          <span>
            {isEn
              ? 'Preview Public Health Center Link'
              : 'Jaribu Link ya Kituo (Mwonekano wa Mteja)'}
          </span>
        </a>
        <a
          href={`intent://${adShareUrl.replace(/^https?:\/\//, '')}#Intent;scheme=https;package=com.android.chrome;end`}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            open_in_browser
          </span>
          <span>
            {isEn ? 'Open in Chrome (Android)' : 'Fungua Kwenye Chrome (Android)'}
          </span>
        </a>
      </div>

      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 flex flex-col gap-4 justify-between">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-md bg-light-surface-variant text-light-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                install_desktop
              </span>
            </div>
            <div>
              <h2 className="font-headline text-title-lg text-light-on-surface">
                {isEn
                  ? 'Download System to Your Device'
                  : 'Pakua Mfumo Kwenye Kifaa Chako'}
              </h2>
              <p className="font-body text-label-sm text-light-on-surface-variant">
                {isEn
                  ? 'Mobile (Android / iPhone) & Desktop / PC'
                  : 'Simu (Android / iPhone) & Kompyuta / PC'}
              </p>
            </div>
          </div>

          <p className="font-body text-body-md text-light-on-surface-variant">
            {isEn
              ? `Install ${centerContent.centerName} as an app on your phone or computer to access the Online Health Center and Admin Dashboard anytime, even on low connectivity.`
              : `Sakinisha ${centerContent.centerName} kama App kamili kwenye simu au kompyuta yako ili kufungua Kituo cha Afya Mtandaoni na dashibodi ya Admin haraka wakati wowote, hata ukiwa na mtandao hafifu.`}
          </p>
        </div>

        <PWAInstallButton />
      </div>
    </section>
  );
}
