import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';

// Clean up cache-busting ?_r=... param after a forced standalone PWA refresh
try {
  const url = new URL(window.location.href);
  if (url.searchParams.has('_r')) {
    url.searchParams.delete('_r');
    const clean = `${url.pathname}${url.search}${url.hash}`;
    window.history.replaceState({}, '', clean);
  }
} catch {
  // Ignore history API restrictions
}

// Register offline Service Worker for reliable condo gym reception & auto-update on new deploys
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('./sw.js')
      .then((reg) => {
        const notifyUpdateReady = () => {
          window.dispatchEvent(new CustomEvent('rs-sw-update-ready'));
        };

        if (reg.waiting && navigator.serviceWorker.controller) {
          notifyUpdateReady();
        }

        reg.addEventListener('updatefound', () => {
          const worker = reg.installing;
          if (!worker) return;
          worker.addEventListener('statechange', () => {
            if (worker.state === 'installed' && navigator.serviceWorker.controller) {
              notifyUpdateReady();
            }
          });
        });

        reg.update().catch(() => {});

        // Standalone PWAs stay suspended instead of reloading on reopen; check for updates on resume!
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') {
            reg.update().catch(() => {});
          }
        });
      })
      .catch(() => {
        // Ignore registration error in restricted preview contexts
      });
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
