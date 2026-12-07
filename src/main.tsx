import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

const BUILD_VERSION = 'v5';
const BUILD_VERSION_KEY = 'mtunzaafya_build_v';

try {
  localStorage.removeItem('mtunzaafya_admin_auth');
  localStorage.removeItem('mtunzaafya_admin_pin');
  const rawProf = localStorage.getItem('mtunzaafya_admin_profile');
  if (rawProf && rawProf.includes('"pin"')) {
    const parsed = JSON.parse(rawProf) as Record<string, unknown>;
    delete parsed.pin;
    localStorage.setItem('mtunzaafya_admin_profile', JSON.stringify(parsed));
  }
} catch {
  // Ignore storage access errors
}

if ('serviceWorker' in navigator) {
  if (import.meta.env.DEV) {
    navigator.serviceWorker.getRegistrations().then((regs) => {
      for (const reg of regs) {
        void reg.unregister();
      }
    });
  } else {
    void (async () => {
      try {
        let prevVersion = '';
        try {
          prevVersion = localStorage.getItem(BUILD_VERSION_KEY) || '';
        } catch {
          prevVersion = BUILD_VERSION;
        }

        if (prevVersion !== BUILD_VERSION) {
          const regs = await navigator.serviceWorker.getRegistrations();
          await Promise.all(regs.map((reg) => reg.unregister()));
          if ('caches' in window) {
            const keys = await caches.keys();
            await Promise.all(keys.map((key) => caches.delete(key)));
          }
          try {
            localStorage.setItem(BUILD_VERSION_KEY, BUILD_VERSION);
          } catch {
            // ignore
          }
          if (regs.length > 0) {
            window.location.reload();
            return;
          }
        } else if ('caches' in window) {
          const keys = await caches.keys();
          await Promise.all(
            keys
              .filter(
                (key) =>
                  key.includes('workbox') && !key.includes('mtunzaafya-v5')
              )
              .map((key) => caches.delete(key))
          );
        }

        let refreshing = false;
        navigator.serviceWorker.addEventListener('controllerchange', () => {
          if (!refreshing) {
            refreshing = true;
            window.location.reload();
          }
        });

        const reg = await navigator.serviceWorker.register('/sw.js', {
          scope: '/',
          updateViaCache: 'none',
        });
        void reg.update();
      } catch {
        // Ignore SW errors in restricted frames
      }
    })();
  }
}

createRoot(document.getElementById('root')!).render(<App />);
