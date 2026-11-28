const CACHE_NAME = 'iqro-quran-v3';
const MUROTAL_AUDIO_CACHE = 'iqro-murotal-audio-v1';
const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/manifest.json',
  '/index.css',
  '/index.tsx',
  'https://cdn.tailwindcss.com',
  'https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Poppins:wght@300;400;600&display=swap'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE).catch(() => undefined);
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

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Never intercept non-GET requests or local backend API calls
  if (request.method !== 'GET' || (url.origin === self.location.origin && url.pathname.startsWith('/api/'))) {
    return;
  }

  // Serve cached Murotal MP3 audio offline (with HTTP Range support for seeking)
  if (url.pathname.endsWith('.mp3')) {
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

  // Strategy for Quran & Reciter metadata APIs (Cache with network refresh / offline fallback)
  if (url.origin === 'https://api.alquran.cloud' || url.hostname.endsWith('mp3quran.net')) {
    event.respondWith(
      caches.open(CACHE_NAME).then((cache) => {
        return fetch(request)
          .then((networkResponse) => {
            if (networkResponse && networkResponse.ok) {
              cache.put(request, networkResponse.clone());
            }
            return networkResponse;
          })
          .catch(() => cache.match(request));
      })
    );
    return;
  }

  // Strategy for static assets
  event.respondWith(
    caches.match(request).then((response) => {
      return response || fetch(request).then((networkResponse) => {
        if (request.method === 'GET' && networkResponse && networkResponse.status === 200) {
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(request, responseToCache);
          });
        }
        return networkResponse;
      });
    }).catch(() => {
      if (request.mode === 'navigate') {
        return caches.match('/index.html');
      }
    })
  );
});
