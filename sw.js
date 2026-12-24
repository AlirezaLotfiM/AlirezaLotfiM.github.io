const swUrl = new URL(self.location.href);
const SW_VERSION = (swUrl.searchParams.get('v') || 'dev') + '-al';
const CACHE_PREFIX = 'damoon-portfolio';
const STATIC_CACHE = `${CACHE_PREFIX}-static-${SW_VERSION}`;
const RUNTIME_CACHE = `${CACHE_PREFIX}-runtime-${SW_VERSION}`;
const PEYDA_FONT_URL = ['localhost', '127.0.0.1', '[::1]'].includes(swUrl.hostname)
  ? '/fonts/PeydaWebVF.woff2'
  : 'https://portfolio-data.alirezalotfimoghaddam.ir/Fonts/PeydaWebVF.woff2';

const APP_SHELL = [
  '/',
  '/index.html',
  '/manifest.json',
  '/favicon.ico',
  '/favicon.svg',
  '/favicon-96.png?v=al',
  '/apple-touch-icon.png',
  '/Damoon-d.jpg',
  '/Damoon-d.webp',
  '/pwa-192x192.png?v=al',
  '/pwa-512x512.png?v=al',
  '/offline.html',
  '/llms.txt',
  '/llms-full.txt',
  '/ai-catalog.json',
  '/dynamicData/profile.json',
  '/dynamicData/projects.json',
  '/dynamicData/experience.json',
  '/dynamicData/skills.json',
  PEYDA_FONT_URL
];

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then(async (cache) => {
      for (const url of APP_SHELL) {
        try {
          const res = await fetch(url, { mode: url.startsWith('http') ? 'cors' : 'same-origin' });
          if (res && (res.ok || res.type === 'opaque')) {
            await cache.put(url, res);
          }
        } catch (e) {
          console.warn('Pre-cache skip:', url, e);
        }
      }
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const cacheNames = await caches.keys();
    await Promise.all(
      cacheNames.map((cacheName) => {
        if (!cacheName.startsWith(CACHE_PREFIX)) return Promise.resolve(false);
        if (cacheName === STATIC_CACHE || cacheName === RUNTIME_CACHE) return Promise.resolve(false);
        return caches.delete(cacheName);
      })
    );
    await self.clients.claim();
  })());
});

const isNavigationRequest = (request) => request.mode === 'navigate';
const isCacheableRequest = (requestUrl, request) =>
  request.method === 'GET' &&
  (requestUrl.origin === self.location.origin || requestUrl.hostname === 'portfolio-data.alirezalotfimoghaddam.ir') &&
  !requestUrl.pathname.startsWith('/dynamicData/');

const networkFirst = async (request, cacheName) => {
  const cache = await caches.open(cacheName);

  try {
    const response = await fetch(request, { cache: 'no-store' });
    if (response && response.ok && request.method === 'GET') {
      cache.put(request, response.clone());
    }
    return response;
  } catch (error) {
    const cached = await cache.match(request);
    if (cached) return cached;

    if (isNavigationRequest(request)) {
      return (await caches.match('/offline.html')) || (await caches.match('/index.html'));
    }

    throw error;
  }
};

const staleWhileRevalidate = async (request, cacheName) => {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);

  if (cached) {
    fetch(request)
      .then((response) => {
        if (response && response.ok && request.method === 'GET') {
          cache.put(request, response.clone());
        }
      })
      .catch(() => {});
    return cached;
  }

  try {
    const response = await fetch(request);
    if (response && response.ok && request.method === 'GET') {
      cache.put(request, response.clone());
    }
    return response;
  } catch (error) {
    if (isNavigationRequest(request)) {
      return (await caches.match('/offline.html')) || (await caches.match('/index.html'));
    }
    throw error;
  }
};

self.addEventListener('fetch', (event) => {
  const requestUrl = new URL(event.request.url);

  if (!requestUrl.protocol.startsWith('http')) return;

  if (isNavigationRequest(event.request)) {
    event.respondWith(networkFirst(event.request, RUNTIME_CACHE));
    return;
  }

  // Caching dynamic configuration data via networkFirst strategy
  if (requestUrl.pathname.includes('dynamicData') || requestUrl.href.includes('dynamicData')) {
    event.respondWith(networkFirst(event.request, RUNTIME_CACHE));
    return;
  }

  if (!isCacheableRequest(requestUrl, event.request)) {
    event.respondWith(fetch(event.request));
    return;
  }

  event.respondWith(staleWhileRevalidate(event.request, RUNTIME_CACHE));
});
