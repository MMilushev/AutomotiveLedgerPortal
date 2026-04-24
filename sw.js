// Engine Bay — Service Worker
// Cache-first strategy. Bump CACHE_VERSION on every deploy to trigger an update.
// The app calls registration.update() on demand via the "Check for updates" button.

const CACHE_VERSION = 'eb-v0.1.0';
const CACHE_NAME = `engine-bay-${CACHE_VERSION}`;

// Every asset we want to work offline. Keep this list in sync with <script>/<link>
// tags in index.html and all data files.
const PRECACHE_URLS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon.svg',

  './src/css/styles.css',

  './src/js/registry.js',
  './src/js/db.js',
  './src/js/router.js',
  './src/js/ui.js',
  './src/js/updater.js',
  './src/js/app.js',

  './src/js/views/portal.js',
  './src/js/views/engine.js',
  './src/js/views/vehicle.js',
  './src/js/views/garage.js',
  './src/js/views/ledger.js',
  './src/js/views/profile.js',

  './data/engines/cr14de.js',
  './data/engines/cr12de.js',
  './data/vehicles/micra-k12.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k.startsWith('engine-bay-') && k !== CACHE_NAME)
          .map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

// Cache-first. Falls back to network, then updates cache in background.
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Only handle same-origin requests. External assets (none expected) go direct.
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) {
        // Revalidate silently
        fetch(req).then((fresh) => {
          if (fresh && fresh.status === 200) {
            caches.open(CACHE_NAME).then((c) => c.put(req, fresh.clone()));
          }
        }).catch(() => {});
        return cached;
      }
      return fetch(req).then((resp) => {
        if (resp && resp.status === 200) {
          const clone = resp.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, clone));
        }
        return resp;
      }).catch(() => caches.match('./index.html'));
    })
  );
});

// Message handshake so the app can force an activation after update.
self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
