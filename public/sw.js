'use strict';

const CACHE_VERSION = 'v3';
const SHELL_CACHE = `marcelrojas-shell-${CACHE_VERSION}`;
const RUNTIME_CACHE = `marcelrojas-runtime-${CACHE_VERSION}`;
const FONT_CACHE = `marcelrojas-fonts-${CACHE_VERSION}`;
const ACTIVE_CACHES = new Set([SHELL_CACHE, RUNTIME_CACHE, FONT_CACHE]);
const MAX_RUNTIME_ENTRIES = 60;

// Keep install precache lean (avoid eagerly downloading ~864 KB of variable fonts).
const PRECACHE_URLS = [
  '/',
  '/offline/',
  '/favicon.svg',
  '/manifest.webmanifest',
];

async function trimCache(cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length <= maxEntries) return;
  const excess = keys.slice(0, keys.length - maxEntries);
  await Promise.all(excess.map((key) => cache.delete(key)));
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) => cache.addAll(PRECACHE_URLS))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) =>
      Promise.all(
        cacheNames
          .filter((name) => !ACTIVE_CACHES.has(name))
          .map((name) => caches.delete(name))
      )
    )
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname === '/sw.js') return;

  // Navigation requests: Network-First with cached page fallback, then /offline/.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok && response.type === 'basic') {
            const copy = response.clone();
            caches.open(RUNTIME_CACHE).then(async (cache) => {
              await cache.put(request, copy);
              await trimCache(RUNTIME_CACHE, MAX_RUNTIME_ENTRIES);
            });
          }
          return response;
        })
        .catch(async () => {
          return (
            (await caches.match(request)) ||
            (await caches.match('/offline/')) ||
            (await caches.match('/'))
          );
        })
    );
    return;
  }

  // Immutable hashed Astro bundles and fonts: Cache-First.
  if (url.pathname.startsWith('/_astro/') || url.pathname.startsWith('/fonts/')) {
    const targetCache = url.pathname.startsWith('/fonts/') ? FONT_CACHE : RUNTIME_CACHE;
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          if (response && response.ok && response.type === 'basic') {
            const copy = response.clone();
            caches.open(targetCache).then(async (cache) => {
              await cache.put(request, copy);
              if (targetCache === RUNTIME_CACHE) {
                await trimCache(RUNTIME_CACHE, MAX_RUNTIME_ENTRIES);
              }
            });
          }
          return response;
        });
      })
    );
    return;
  }

  // Other same-origin static assets (manifest, icons, images): Stale-While-Revalidate.
  event.respondWith(
    caches.match(request).then((cached) => {
      const networkFetch = fetch(request)
        .then((response) => {
          if (response && response.ok && response.type === 'basic') {
            const copy = response.clone();
            caches.open(RUNTIME_CACHE).then(async (cache) => {
              await cache.put(request, copy);
              await trimCache(RUNTIME_CACHE, MAX_RUNTIME_ENTRIES);
            });
          }
          return response;
        })
        .catch(() => cached);

      return cached || networkFetch;
    })
  );
});
