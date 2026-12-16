const BASE = '/Marcador_Truco/';
// Filled in by the precacheBuildAssets plugin in vite.config.ts
const BUILD_ID = '4e32791c93';
const BUILD_ASSETS = ["arte/caramelo.webp", "arte/papel.webp", "arte/pato.webp", "arte/tia.webp", "arte/tiozao.webp", "arte/trofeu.webp", "arte/vovo.webp", "assets/archivo-latin-wdth-normal-DY7AcnAa.woff2", "assets/index-FXRrfiP1.css", "assets/index-aJfq01kj.js", "icon-192.png", "icon-512.png", "icon-maskable-192.png", "icon-maskable-512.png", "index.html", "manifest.json", "sounds/correu-1.mp3", "sounds/correu-2.mp3", "sounds/dez-1.mp3", "sounds/doze-1.mp3", "sounds/doze-2.mp3", "sounds/ferro-1.mp3", "sounds/lisa-1.mp3", "sounds/nove-1.mp3", "sounds/nove-2.mp3", "sounds/onze-1.mp3", "sounds/seis-1.mp3", "sounds/seis-2.mp3", "sounds/seis-3.mp3", "sounds/toma-2.mp3", "sounds/toma-3.mp3", "sounds/truco-1.mp3", "sounds/truco-2.mp3", "sounds/truco-3.mp3", "sounds/truco-4.mp3", "sounds/vitoria-1.mp3", "sounds/vitoria-2.mp3"];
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
