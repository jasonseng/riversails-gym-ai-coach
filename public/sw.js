const CACHE_PREFIX = 'riversails-gym-ai-';
const STATIC_CACHE = `${CACHE_PREFIX}shell-v12`;
const MEDIA_CACHE = `${CACHE_PREFIX}media-v5`;
const FALLBACK_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
];

async function precacheShell() {
  const cache = await caches.open(STATIC_CACHE);
  let assetList = FALLBACK_ASSETS;
  try {
    const res = await fetch('./precache-manifest.json', { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.assets) && data.assets.length > 0) {
        assetList = data.assets;
      }
    }
  } catch {
    // Use fallback list if manifest unavailable in dev
  }

  await Promise.all(
    assetList.map((url) =>
      cache.add(new Request(url, { cache: 'reload' })).catch(() => undefined)
    )
  );
}

self.addEventListener('install', (event) => {
  event.waitUntil(precacheShell().then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        // Strictly scope cleanup to Riversails-owned caches only (never touch sibling GitHub Pages apps)
        Promise.all(
          keys
            .filter((k) => k.startsWith(CACHE_PREFIX) && k !== STATIC_CACHE && k !== MEDIA_CACHE)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  const data = event.data || {};
  if (data.type === 'SKIP_WAITING') {
    self.skipWaiting();
    return;
  }
  if (data.type === 'PURGE_SHELL_CACHE') {
    event.waitUntil(
      caches
        .keys()
        .then((keys) =>
          Promise.all(
            keys
              .filter((k) => k.startsWith(`${CACHE_PREFIX}shell-`))
              .map((k) => caches.delete(k))
          )
        )
        .then(() => {
          if (event.ports && event.ports[0]) {
            event.ports[0].postMessage({ ok: true });
          }
        })
    );
  }
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Scope fetches to this app's base directory on shared GitHub Pages origins
  const scopePath = new URL(self.registration.scope).pathname;
  if (!url.pathname.startsWith(scopePath)) return;

  const isNavigation =
    request.mode === 'navigate' ||
    url.pathname === scopePath ||
    url.pathname.endsWith('/index.html');

  if (isNavigation) {
    event.respondWith(
      fetch(new Request(request.url, { cache: 'no-store' }))
        .then((response) => {
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(STATIC_CACHE).then((cache) => cache.put('./index.html', clone));
          }
          return response;
        })
        .catch(() => caches.match('./index.html').then((c) => c || caches.match(request)))
    );
    return;
  }

  const isVideo = url.pathname.endsWith('.mp4') || url.pathname.endsWith('.webm');
  if (isVideo && request.headers.has('range')) {
    event.respondWith(
      caches.match(request.url).then((cached) => cached || fetch(request))
    );
    return;
  }

  const isExerciseMedia = url.pathname.includes('/exercises/');
  const targetCache = isExerciseMedia ? MEDIA_CACHE : STATIC_CACHE;

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (response && response.status === 200) {
          const clone = response.clone();
          caches.open(targetCache).then((cache) => cache.put(request, clone));
        }
        return response;
      });
    })
  );
});
