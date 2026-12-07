import { useEffect, useState } from 'react';
import { useStore } from '../context/StoreContext';

export function OfflineIndicator() {
  const { t } = useStore();
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-lg bg-warning px-3.5 py-2 text-label-sm font-label text-on-warning shadow-lg"
    >
      <span className="material-symbols-outlined text-body-md" aria-hidden="true">
        cloud_off
      </span>
      <span>{t.offlineNotice}</span>
    </div>
  );
}
