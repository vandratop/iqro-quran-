const CACHE_NAME = 'iqro-quran-v22';
const MUROTAL_AUDIO_CACHE = 'iqro-murotal-audio-v1';
const ASSETS_TO_CACHE = [
  '/manifest.json',
  '/favicon-32x32.png',
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png',
  '/icons/apple-touch-icon.png',
  '/assets/aistudio/IQRO_Quran_logo_1848fd23.jpg',
  '/assets/iqro-quran-icon.svg',
];

function fetchWithTimeout(request, timeoutMs) {
  const controller = new AbortController();
  const timerId = setTimeout(() => controller.abort(), timeoutMs);
  return fetch(request, { signal: controller.signal }).finally(() => {
    clearTimeout(timerId);
  });
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return Promise.allSettled(ASSETS_TO_CACHE.map((asset) => cache.add(asset)));
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME && cacheName !== MUROTAL_AUDIO_CACHE) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || !data.type) return;

  if (data.type === 'CACHE_MUROTAL_AUDIO' && typeof data.url === 'string') {
    event.waitUntil(
      caches.open(MUROTAL_AUDIO_CACHE).then(async (cache) => {
        const existing = await cache.match(data.url);
        if (!existing) {
          const response = await fetch(data.url, { mode: 'cors' });
          if (response.ok) {
            await cache.put(data.url, response);
          }
        }
      }).catch(() => undefined)
    );
  } else if (data.type === 'REMOVE_MUROTAL_AUDIO' && typeof data.url === 'string') {
    event.waitUntil(
      caches.open(MUROTAL_AUDIO_CACHE).then((cache) => cache.delete(data.url)).catch(() => undefined)
    );
  }
});

async function buildRangeAudioResponse(cachedResponse, rangeHeader) {
  const buffer = await cachedResponse.arrayBuffer();
  const total = buffer.byteLength;
  const match = /bytes=(\d+)-(\d*)/.exec(rangeHeader || '');
  if (!match) return cachedResponse;

  const start = Number(match[1]);
  const end = match[2] ? Math.min(Number(match[2]), total - 1) : total - 1;
  if (Number.isNaN(start) || start >= total || end < start) {
    return new Response(null, {
      status: 416,
      headers: { 'Content-Range': `bytes */${total}` },
    });
  }

  const sliced = buffer.slice(start, end + 1);
  return new Response(sliced, {
    status: 206,
    statusText: 'Partial Content',
    headers: {
      'Content-Type': cachedResponse.headers.get('Content-Type') || 'audio/mpeg',
      'Content-Range': `bytes ${start}-${end}/${total}`,
      'Content-Length': String(sliced.byteLength),
      'Accept-Ranges': 'bytes',
    },
  });
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request);

  const networkPromise = fetch(request)
    .then((networkResponse) => {
      if (networkResponse && (networkResponse.ok || networkResponse.type === 'opaque')) {
        cache.put(request, networkResponse.clone());
      }
      return networkResponse;
    })
    .catch(() => undefined);

  if (cached) {
    return cached;
  }

  const fresh = await networkPromise;
  return fresh || Response.error();
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Never intercept non-GET requests or local backend API / Firebase Auth handler calls
  if (
    request.method !== 'GET' ||
    (url.origin === self.location.origin &&
      (url.pathname.startsWith('/api/') ||
        url.pathname.startsWith('/__/auth/') ||
        url.pathname.startsWith('/__/firebase/')))
  ) {
    return;
  }

  // Never intercept Google OAuth, Firebase CDN/Auth/Firestore, Pi SDK, or Google Workspace APIs
  if (
    url.hostname === 'accounts.google.com' ||
    url.hostname === 'apis.google.com' ||
    url.hostname === 'www.google.com' ||
    url.hostname === 'www.gstatic.com' ||
    url.hostname === 'sdk.minepi.com' ||
    url.hostname.endsWith('.firebaseapp.com') ||
    url.hostname.endsWith('.firebaseio.com') ||
    url.hostname.endsWith('.firebase.com') ||
    (url.hostname.endsWith('.googleapis.com') && url.hostname !== 'fonts.googleapis.com')
  ) {
    return;
  }

  // Never cache Vite dev module files, timestamped chunks, or HMR resources
  if (
    url.origin === self.location.origin &&
    (url.pathname.startsWith('/@') ||
      url.pathname.startsWith('/node_modules/') ||
      url.pathname.endsWith('.tsx') ||
      url.pathname.endsWith('.ts') ||
      url.pathname === '/_aistudio-iframe.js' ||
      url.searchParams.has('t') ||
      url.searchParams.has('v') ||
      url.pathname === '/sw.js')
  ) {
    return;
  }

  // Serve cached Murotal MP3 audio offline (with HTTP Range support for seeking)
  // Let cross-origin ayah streams (cdn.islamic.network / everyayah.com) bypass SW so Chrome handles Range media natively
  if (url.pathname.endsWith('.mp3')) {
    if (
      url.origin !== self.location.origin &&
      !url.hostname.endsWith('mp3quran.net') &&
      !url.hostname.endsWith('holol.com')
    ) {
      return;
    }
    event.respondWith(
      caches.open(MUROTAL_AUDIO_CACHE).then(async (audioCache) => {
        const cached = await audioCache.match(url.href);
        if (cached) {
          const rangeHeader = request.headers.get('range');
          return rangeHeader ? buildRangeAudioResponse(cached, rangeHeader) : cached;
        }
        return fetch(request);
      })
    );
    return;
  }

  // Google Fonts: Stale-While-Revalidate for fast reloads on unstable networks
  if (
    url.hostname === 'fonts.googleapis.com' ||
    url.hostname === 'fonts.gstatic.com'
  ) {
    event.respondWith(staleWhileRevalidate(request));
    return;
  }

  // Strategy for Quran & Reciter metadata APIs: fast-timeout Network-First with cache fallback
  if (url.origin === 'https://api.alquran.cloud' || url.hostname.endsWith('mp3quran.net')) {
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        try {
          const networkResponse = await fetchWithTimeout(request, 10000);
          if (networkResponse && networkResponse.ok) {
            cache.put(request, networkResponse.clone());
          }
          return networkResponse;
        } catch {
          const cached = await cache.match(request);
          return cached || Response.error();
        }
      })
    );
    return;
  }

  // HTML navigations: Network-First (8000ms, no-store) -> cached page fallback keyed by pathname
  if (request.mode === 'navigate') {
    const isStaticDoc =
      url.origin === self.location.origin &&
      (url.pathname === '/page.html' ||
        url.pathname === '/privacy.html' ||
        url.pathname === '/terms.html');
    const cacheKey = isStaticDoc ? url.pathname : '/index.html';

    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        try {
          const freshReq = new Request(request.url, {
            method: 'GET',
            headers: request.headers,
            cache: 'no-store',
          });
          const networkResponse = await fetchWithTimeout(freshReq, 8000);
          if (networkResponse && networkResponse.status === 200) {
            cache.put(cacheKey, networkResponse.clone());
          }
          return networkResponse;
        } catch {
          const cached =
            (await cache.match(request)) ||
            (await cache.match(cacheKey)) ||
            (!isStaticDoc ? await cache.match('/') : undefined);
          return cached || Response.error();
        }
      })
    );
    return;
  }

  // Same-origin static assets (JS, CSS, images, icons, JSON): Stale-While-Revalidate for instant reload
  if (
    url.origin === self.location.origin &&
    (url.pathname.startsWith('/assets/') ||
      /\.(js|css|png|jpg|jpeg|gif|svg|webp|woff2?|json)$/i.test(url.pathname))
  ) {
    event.respondWith(staleWhileRevalidate(request));
    return;
  }

  // Default fallback: Network-First with timeout
  event.respondWith(
    fetchWithTimeout(request, 3000)
      .then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200 && url.origin === self.location.origin) {
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(request, responseToCache);
          });
        }
        return networkResponse;
      })
      .catch(async () => {
        const cached = await caches.match(request);
        return cached || Response.error();
      })
  );
});
