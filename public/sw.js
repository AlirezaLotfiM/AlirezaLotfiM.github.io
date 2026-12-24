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
      return (await caches.match('/offline.html')) || (await caches.match('/'));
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
      return (await caches.match('/offline.html')) || (await caches.match('/'));
    }
    throw error;
  }
};

// Serve the exact public page on slow connections while refreshing it in the background.
function publicPage(event) {
  const request = event.request;
  const cache = caches.open(RUNTIME_CACHE);
  const saved = cache.then(async store =>
    (await store.match(request)) || (await caches.match(request, { cacheName: STATIC_CACHE }))
  ).catch(() => undefined);
  const online = fetch(request, { cache: 'no-cache' });
  event.waitUntil(online.then(response => {
    if (!response.ok || response.redirected || !response.headers.get('content-type')?.includes('text/html') ||
        /no-store|private/i.test(response.headers.get('cache-control') || '')) return;
    const copy = response.clone();
    return cache.then(store => store.put(request, copy));
  }).catch(() => {}));

  const fresh = online.then(async response =>
    response.status >= 500 ? (await saved) || response : response
  ).catch(async () => (await saved) || (await caches.match('/offline.html')) || Response.error());
  const fallback = saved.then(async page => {
    if (!page) return fresh;
    const age = Date.now() - Date.parse(page.headers.get('date'));
    if (age >= 0 && age < 60000) return page;
    await new Promise(resolve => setTimeout(resolve, 450));
    return page;
  });
  return Promise.race([fresh, fallback]);
}

self.addEventListener('fetch', (event) => {
  const requestUrl = new URL(event.request.url);

  if (!requestUrl.protocol.startsWith('http')) return;

  if (isNavigationRequest(event.request)) {
    if (event.request.method === 'GET' && requestUrl.origin === self.location.origin &&
        !requestUrl.search && requestUrl.pathname.endsWith('/') && event.request.cache !== 'reload') {
      event.respondWith(publicPage(event));
      return;
    }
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
