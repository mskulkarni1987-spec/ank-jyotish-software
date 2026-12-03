// ==============================================================================
// अंक ज्योतिष फलादेश - Service Worker (Network-First for Realtime Updates + 100% Offline PWA)
// वास्तुसौख्यम कन्सल्टन्सी
// ==============================================================================

const CACHE_NAME = 'ank-jyotish-v12';

const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './styles.css',
  './data.js',
  './app.js',
  './manifest.json',
  './logo.svg',
  './logo.png',
  './vastusaukhyam_logo.png',
  './icon.ico',
  './icon-144.png',
  './icon-192.png',
  './icon-512.png',
  './assets/fontawesome/css/all.min.css',
  './assets/fontawesome/webfonts/fa-solid-900.woff2',
  './assets/fontawesome/webfonts/fa-solid-900.ttf',
  './assets/fontawesome/webfonts/fa-regular-400.woff2',
  './assets/fontawesome/webfonts/fa-regular-400.ttf',
  './assets/fonts/mukta.css',
  './assets/fonts/kalam.css',
  './assets/fonts/kalam_0.woff2',
  './assets/fonts/kalam_3.woff2',
  './assets/fonts/kalam_5.woff2',
  './assets/fonts/kalam_6.woff2',
  './assets/fonts/kalam_8.woff2',
  './assets/fonts/mukta_0.woff2',
  './assets/fonts/mukta_1.woff2',
  './assets/fonts/mukta_2.woff2',
  './assets/fonts/mukta_3.woff2'
];

// Install: Pre-cache core assets & skip waiting immediately
self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[SW] Pre-caching core assets for v4...');
      return cache.addAll(ASSETS_TO_CACHE).catch((err) => {
        console.warn('[SW] Non-critical cache warning:', err);
      });
    })
  );
});

// Activate: Immediately purge all old versions and claim clients
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((k) => {
          if (k !== CACHE_NAME) {
            console.log('[SW] Purging old cache:', k);
            return caches.delete(k);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch: NETWORK-FIRST strategy for HTML, JS, CSS (guarantees latest updates)
// Cache fallback for offline usage
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  const isCodeAsset = url.pathname.endsWith('.html') || 
                      url.pathname.endsWith('.js') || 
                      url.pathname.endsWith('.css') || 
                      event.request.mode === 'navigate';

  if (isCodeAsset) {
    // Network first: always fetch latest from GitHub / Render
    event.respondWith(
      fetch(event.request).then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200) {
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, responseToCache));
        }
        return networkResponse;
      }).catch(() => {
        // Fallback to cache if offline
        return caches.match(event.request).then((cached) => {
          if (cached) return cached;
          if (event.request.mode === 'navigate') return caches.match('./index.html');
        });
      })
    );
  } else {
    // Cache first for heavy fonts and static media
    event.respondWith(
      caches.match(event.request).then((cached) => {
        if (cached) return cached;
        return fetch(event.request).then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const responseToCache = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, responseToCache));
          }
          return networkResponse;
        });
      })
    );
  }
});
