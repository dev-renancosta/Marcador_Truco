const BASE = '/Marcador_Truco/';
// Filled in by the precacheBuildAssets plugin in vite.config.ts
const BUILD_ID = '__BUILD_ID__';
const BUILD_ASSETS = [/* __BUILD_ASSETS__ */];
const CACHE_NAME = 'truco-cache-' + BUILD_ID;
const PRECACHE_URLS = [BASE, ...BUILD_ASSETS.map(file => BASE + file)];

// Pre-cache on install
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(PRECACHE_URLS.map(url => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

// Clear old caches on activate
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames
          .filter(name => name !== CACHE_NAME)
          .map(name => caches.delete(name))
      );
    }).then(() => clients.claim())
  );
});

// Safari asks for audio in byte ranges and refuses a plain 200 from the cache
async function asRange(request, response) {
  const match = /^bytes=(\d+)-(\d*)$/.exec(request.headers.get('range') || '');
  if (!match) return response;
  const body = await response.arrayBuffer();
  const start = Number(match[1]);
  const end = match[2] ? Math.min(Number(match[2]), body.byteLength - 1) : body.byteLength - 1;
  if (start > end) return new Response('', { status: 416 });
  return new Response(body.slice(start, end + 1), {
    status: 206,
    headers: {
      'Content-Type': response.headers.get('Content-Type') || 'application/octet-stream',
      'Content-Range': `bytes ${start}-${end}/${body.byteLength}`,
      'Content-Length': String(end - start + 1),
      'Accept-Ranges': 'bytes',
    },
  });
}

// Network-first with cache fallback
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);

  // Skip non-GET, cross-origin, and dev server requests
  if (
    event.request.method !== 'GET' ||
    url.origin !== location.origin ||
    url.pathname.startsWith('/@') ||
    url.pathname.startsWith('/node_modules') ||
    url.pathname.includes('hot-update') ||
    url.pathname.startsWith('/src/')
  ) {
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then(response => {
        if (response && response.status === 200) {
          const resClone = response.clone();
          caches.open(CACHE_NAME).then(cache => {
            cache.put(event.request, resClone);
          });
        }
        return response;
      })
      .catch(() => {
        return caches.match(event.request).then(cachedResponse => {
          if (cachedResponse) return asRange(event.request, cachedResponse);
          if (event.request.mode === 'navigate') {
            return caches.match(BASE + 'index.html');
          }
          return new Response('', { status: 408 });
        });
      })
  );
});
