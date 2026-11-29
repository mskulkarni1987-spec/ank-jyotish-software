// ==============================================================================
// अंक ज्योतिष फलादेश - Service Worker (100% Offline PWA for Android & Mobile)
// वास्तुसौख्यम कन्सल्टन्सी
// ==============================================================================

const CACHE_NAME = 'ank-jyotish-v1';

const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './styles.css',
  './data.js',
  './app.js',
  './manifest.json',
  './logo.svg',
  './logo.png',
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
  './assets/fonts/mukta_0.woff2',
  './assets/fonts/mukta_1.woff2',
  './assets/fonts/mukta_2.woff2',
  './assets/fonts/mukta_3.woff2',
  './assets/bracelets/bracelet_photo_1.png',
  './assets/bracelets/bracelet_photo_2.png',
  './assets/bracelets/bracelet_photo_3.png',
  './assets/bracelets/bracelet_photo_4.png',
  './assets/bracelets/bracelet_photo_5.png',
  './assets/bracelets/bracelet_photo_6.png',
  './assets/bracelets/bracelet_photo_7.png',
  './assets/bracelets/bracelet_photo_8.png',
  './assets/bracelets/bracelet_photo_9.png',
  './assets/bracelets/bracelet_1.svg',
  './assets/bracelets/bracelet_2.svg',
  './assets/bracelets/bracelet_3.svg',
  './assets/bracelets/bracelet_4.svg',
  './assets/bracelets/bracelet_5.svg',
  './assets/bracelets/bracelet_6.svg',
  './assets/bracelets/bracelet_7.svg',
  './assets/bracelets/bracelet_8.svg',
  './assets/bracelets/bracelet_9.svg',
  './assets/gems/gem_1.svg',
  './assets/gems/gem_2.svg',
  './assets/gems/gem_3.svg',
  './assets/gems/gem_4.svg',
  './assets/gems/gem_5.svg',
  './assets/gems/gem_6.svg',
  './assets/gems/gem_7.svg',
  './assets/gems/gem_8.svg',
  './assets/gems/gem_9.svg',
  './assets/crystals/citrine.png',
  './assets/crystals/pyrite.png',
  './assets/crystals/clear_quartz.png',
  './assets/crystals/tigereye.png',
  './assets/crystals/sunstone.png',
  './assets/crystals/moonstone.png',
  './assets/crystals/rose_quartz.png',
  './assets/crystals/amethyst.png',
  './assets/crystals/jade.png',
  './assets/crystals/green_aventurine.png',
  './assets/crystals/tourmaline.png',
  './assets/crystals/hematite.png',
  './assets/crystals/smoky_quartz.png',
  './assets/crystals/lapis.png',
  './assets/crystals/carnelian.png',
  './assets/crystals/red_jasper.png',
  './assets/crystals/howlite.png',
  './assets/crystals/labradorite.png',
  './assets/crystals/malachite.png',
  './assets/crystals/obsidian.png'
];

// Install: Cache all assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[SW] Pre-caching offline assets...');
      return cache.addAll(ASSETS_TO_CACHE).catch((err) => {
        console.warn('[SW] Some assets could not be pre-cached:', err);
      });
    }).then(() => self.skipWaiting())
  );
});

// Activate: Clean old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((k) => {
          if (k !== CACHE_NAME) {
            console.log('[SW] Deleting old cache:', k);
            return caches.delete(k);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch: Cache-first, fallback to network
self.addEventListener('fetch', (event) => {
  // Only handle GET requests
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }
      return fetch(event.request).then((networkResponse) => {
        if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
          return networkResponse;
        }
        const responseToCache = networkResponse.clone();
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(event.request, responseToCache);
        });
        return networkResponse;
      }).catch(() => {
        // Fallback for HTML navigation
        if (event.request.headers.get('accept') && event.request.headers.get('accept').includes('text/html')) {
          return caches.match('./index.html');
        }
      });
    })
  );
});
