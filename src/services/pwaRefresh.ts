const SHELL_CACHE_PREFIX = 'riversails-gym-ai-shell-';

/**
 * Safely force-refreshes the standalone PWA shell without touching user workout logs,
 * IndexedDB history, API keys, or Google Sheets URL settings.
 */
export async function forceRefreshApp(): Promise<void> {
  if (!navigator.onLine) {
    window.location.reload();
    return;
  }

  const refreshWork = async () => {
    try {
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(
          keys
            .filter((k) => k.startsWith(SHELL_CACHE_PREFIX))
            .map((k) => caches.delete(k))
        );
      }
    } catch {
      // Continue best-effort even if Cache API is restricted
    }

    try {
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(
          regs.map(async (reg) => {
            if (reg.waiting) {
              reg.waiting.postMessage({ type: 'SKIP_WAITING' });
            }
            await reg.update().catch(() => undefined);
            if (reg.waiting) {
              reg.waiting.postMessage({ type: 'SKIP_WAITING' });
            }
          })
        );
      }
    } catch {
      // Ignore SW update failure on spotty condo basement reception
    }
  };

  // Never let a slow network hang the Refresh button in the gym
  await Promise.race([
    refreshWork(),
    new Promise<void>((resolve) => window.setTimeout(resolve, 1200)),
  ]);

  try {
    const url = new URL(window.location.href);
    url.searchParams.set('_r', Date.now().toString(36));
    window.location.replace(url.toString());
  } catch {
    window.location.reload();
  }
}
